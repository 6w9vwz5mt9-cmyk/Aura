-- ============================================================
-- AI Companion Builder — Supabase Schema
-- Run this in your Supabase SQL editor
-- ============================================================

-- Enable extensions
create extension if not exists "uuid-ossp";

-- ============================================================
-- USERS (extends Supabase auth.users)
-- ============================================================
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text unique not null,
  username text unique,
  avatar_url text,
  full_name text,
  plan text default 'free' check (plan in ('free', 'premium')),
  credits integer default 10,
  total_messages_sent integer default 0,
  streak_days integer default 0,
  last_active_at timestamptz default now(),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- COMPANIONS
-- ============================================================
create table public.companions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  avatar_style text default 'adventurer',
  avatar_seed text,
  -- Appearance
  hair_color text,
  hair_style text,
  eye_color text,
  skin_tone text,
  style text, -- e.g. 'casual', 'elegant', 'sporty'
  -- Personality
  personality_traits text[] default '{}',
  communication_style text default 'warm', -- 'warm', 'playful', 'intellectual', 'mysterious'
  love_language text default 'words', -- 'words', 'acts', 'quality_time', 'gifts', 'touch'
  -- Interests
  interests text[] default '{}',
  -- Relationship
  relationship_level text default 'stranger' check (
    relationship_level in ('stranger', 'friend', 'crush', 'girlfriend', 'partner')
  ),
  relationship_xp integer default 0,
  -- AI persona
  system_prompt text,
  -- Status
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- MESSAGES
-- ============================================================
create table public.messages (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  companion_id uuid references public.companions(id) on delete cascade not null,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  tokens_used integer default 0,
  created_at timestamptz default now()
);

-- ============================================================
-- PHOTOS
-- ============================================================
create table public.photos (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  companion_id uuid references public.companions(id) on delete cascade not null,
  image_url text,
  prompt text,
  style text, -- 'casual', 'romantic', 'adventure', 'cozy'
  credits_spent integer default 5,
  is_favorite boolean default false,
  created_at timestamptz default now()
);

-- ============================================================
-- SUBSCRIPTIONS
-- ============================================================
create table public.subscriptions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  stripe_price_id text,
  plan text default 'free' check (plan in ('free', 'premium')),
  status text default 'active' check (status in ('active', 'canceled', 'past_due', 'trialing')),
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- CREDIT TRANSACTIONS
-- ============================================================
create table public.credit_transactions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  amount integer not null, -- positive = added, negative = spent
  type text not null check (type in ('purchase', 'spend', 'bonus', 'refund')),
  description text,
  stripe_payment_intent_id text,
  created_at timestamptz default now()
);

-- ============================================================
-- RELATIONSHIP PROGRESS LOG
-- ============================================================
create table public.relationship_events (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  companion_id uuid references public.companions(id) on delete cascade not null,
  event_type text not null check (event_type in ('message', 'photo_request', 'daily_login', 'gift', 'special_interaction')),
  xp_gained integer default 0,
  new_level text,
  created_at timestamptz default now()
);

-- ============================================================
-- INDEXES
-- ============================================================
create index idx_companions_user_id on public.companions(user_id);
create index idx_messages_companion_id on public.messages(companion_id);
create index idx_messages_user_id on public.messages(user_id);
create index idx_messages_created_at on public.messages(created_at desc);
create index idx_photos_user_id on public.photos(user_id);
create index idx_photos_companion_id on public.photos(companion_id);
create index idx_credit_transactions_user_id on public.credit_transactions(user_id);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table public.profiles enable row level security;
alter table public.companions enable row level security;
alter table public.messages enable row level security;
alter table public.photos enable row level security;
alter table public.subscriptions enable row level security;
alter table public.credit_transactions enable row level security;
alter table public.relationship_events enable row level security;

-- Profiles policies
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

-- Companions policies
create policy "Users can CRUD own companions" on public.companions
  for all using (auth.uid() = user_id);

-- Messages policies
create policy "Users can CRUD own messages" on public.messages
  for all using (auth.uid() = user_id);

-- Photos policies
create policy "Users can CRUD own photos" on public.photos
  for all using (auth.uid() = user_id);

-- Subscriptions policies
create policy "Users can view own subscriptions" on public.subscriptions
  for select using (auth.uid() = user_id);

-- Credit transactions policies
create policy "Users can view own transactions" on public.credit_transactions
  for select using (auth.uid() = user_id);

-- Relationship events policies
create policy "Users can view own relationship events" on public.relationship_events
  for all using (auth.uid() = user_id);

-- ============================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name'
  );
  -- Give welcome credits
  insert into public.credit_transactions (user_id, amount, type, description)
  values (new.id, 10, 'bonus', 'Welcome bonus credits');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Update relationship level based on XP
create or replace function public.calculate_relationship_level(xp integer)
returns text as $$
begin
  if xp >= 5000 then return 'partner';
  elsif xp >= 2000 then return 'girlfriend';
  elsif xp >= 800 then return 'crush';
  elsif xp >= 200 then return 'friend';
  else return 'stranger';
  end if;
end;
$$ language plpgsql;

-- Add XP and update relationship level
create or replace function public.add_relationship_xp(
  p_companion_id uuid,
  p_user_id uuid,
  p_xp integer,
  p_event_type text
)
returns void as $$
declare
  current_xp integer;
  new_xp integer;
  new_level text;
  old_level text;
begin
  select relationship_xp, relationship_level
  into current_xp, old_level
  from public.companions
  where id = p_companion_id and user_id = p_user_id;

  new_xp := current_xp + p_xp;
  new_level := public.calculate_relationship_level(new_xp);

  update public.companions
  set relationship_xp = new_xp, relationship_level = new_level, updated_at = now()
  where id = p_companion_id;

  insert into public.relationship_events (user_id, companion_id, event_type, xp_gained, new_level)
  values (p_user_id, p_companion_id, p_event_type, p_xp, new_level);
end;
$$ language plpgsql security definer;

-- Spend credits function
create or replace function public.spend_credits(
  p_user_id uuid,
  p_amount integer,
  p_description text
)
returns boolean as $$
declare
  current_credits integer;
begin
  select credits into current_credits from public.profiles where id = p_user_id;
  
  if current_credits < p_amount then
    return false;
  end if;
  
  update public.profiles set credits = credits - p_amount where id = p_user_id;
  
  insert into public.credit_transactions (user_id, amount, type, description)
  values (p_user_id, -p_amount, 'spend', p_description);
  
  return true;
end;
$$ language plpgsql security definer;

-- Update updated_at timestamp
create or replace function public.update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_updated_at before update on public.profiles
  for each row execute procedure public.update_updated_at();
create trigger companions_updated_at before update on public.companions
  for each row execute procedure public.update_updated_at();
create trigger subscriptions_updated_at before update on public.subscriptions
  for each row execute procedure public.update_updated_at();
