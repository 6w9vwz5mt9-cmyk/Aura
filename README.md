# 💕 Aura — AI Companion Builder

A full-stack SaaS platform where users create, customize, and connect with AI companions. Built for scale with Next.js, Supabase, and Stripe.

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone <your-repo>
cd ai-companion-builder
npm install
```

### 2. Set Up Supabase

1. Go to [supabase.com](https://supabase.com) → Create new project
2. Go to **SQL Editor** → Run the schema in `supabase/schema.sql`
3. Enable **Email Auth** in Authentication → Providers
4. Copy your project URL and anon key

### 3. Set Up Stripe

1. Go to [stripe.com](https://stripe.com) → Create account
2. Create these products in the Stripe Dashboard:
   - **Premium Monthly** → Recurring, $19.99/month
   - **100 Credits Pack** → One-time, $4.99
   - **500 Credits Pack** → One-time, $19.99
   - **1000 Credits Pack** → One-time, $34.99
3. Copy the price IDs for each

### 4. Set Up Environment

```bash
cp .env.local.example .env.local
```

Fill in your `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...
SUPABASE_SERVICE_ROLE_KEY=eyJxxx...

NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx

STRIPE_PREMIUM_MONTHLY_PRICE_ID=price_xxx
STRIPE_CREDITS_100_PRICE_ID=price_xxx
STRIPE_CREDITS_500_PRICE_ID=price_xxx
STRIPE_CREDITS_1000_PRICE_ID=price_xxx

OPENAI_API_KEY=sk-xxx  # Optional for dev, required for production

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 6. Set Up Stripe Webhooks (for local testing)

```bash
# Install Stripe CLI
brew install stripe/stripe-cli/stripe

# Forward webhooks to your local server
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

---

## 📁 Project Structure

```
src/
├── app/
│   ├── (dashboard)/        # Protected dashboard routes
│   │   ├── layout.tsx      # Sidebar navigation
│   │   ├── dashboard/      # Main dashboard
│   │   ├── chat/           # AI chat interface
│   │   ├── gallery/        # Photo gallery
│   │   ├── subscription/   # Plans & credits
│   │   └── settings/       # Account settings
│   ├── api/
│   │   ├── chat/           # AI conversation endpoint
│   │   └── stripe/         # Payment endpoints
│   ├── auth/callback/      # Supabase auth callback
│   ├── create-companion/   # Companion builder
│   ├── login/              # Auth pages
│   ├── signup/
│   └── page.tsx            # Landing page
├── lib/
│   ├── supabase.ts         # Database client
│   ├── stripe.ts           # Payment config
│   └── utils.ts            # Utilities & constants
└── middleware.ts            # Auth protection
```

---

## 🗄️ Database Schema

| Table | Description |
|-------|-------------|
| `profiles` | User accounts with plan/credits |
| `companions` | AI companion data & personality |
| `messages` | Chat history |
| `photos` | Generated photo gallery |
| `subscriptions` | Stripe subscription records |
| `credit_transactions` | Credit purchase/spend history |
| `relationship_events` | XP tracking & level ups |

---

## 🎯 Features Implemented

### ✅ Authentication
- Email/password signup & login
- Supabase auth with auto profile creation
- Protected routes via middleware
- Welcome credits on signup

### ✅ Companion Builder (4-step flow)
- Step 1: Physical appearance customization
- Step 2: Personality traits & communication style
- Step 3: Interests selection
- Step 4: Name & confirmation
- Saved to Supabase with AI system prompt generation

### ✅ Dashboard
- Companion overview with relationship level
- XP progress bar
- Stats (messages, streak, photos)
- Recent conversation preview

### ✅ Chat System
- Real-time chat UI with bubbles
- Typing animation
- AI responses (via OpenAI GPT-3.5/4)
- Fallback responses for dev mode
- Relationship XP gain per message
- Message history from database

### ✅ Photo Gallery
- Style selection (6 styles)
- Credit spending system
- Favorite photos
- Gallery grid view

### ✅ Relationship Progression
- 5 levels: Stranger → Friend → Crush → Girlfriend → Partner
- XP-based progression
- Database-tracked events
- Visual progress indicators

### ✅ Subscription System
- Free vs Premium plans
- Stripe Checkout integration
- Webhook handling for upgrades/cancellations

### ✅ Credits System
- 3 credit pack options
- Stripe one-time payments
- Spend tracking via Supabase RPC

---

## 🔌 Connecting Real AI

The chat API at `/api/chat/route.ts` is ready for OpenAI. Just add your key:

```env
OPENAI_API_KEY=sk-xxx
```

To switch models, edit the API route:
```typescript
model: 'gpt-4-turbo-preview',  // Upgrade for better conversations
```

---

## 📈 Growth Features to Add

### Viral
- Referral system (give & get credits)
- Share companion card on social
- "My companion said..." shareable quotes

### Retention  
- Daily login streak rewards
- Special events & holidays
- Push notifications (Companion misses you!)
- Weekly relationship recap email

### Monetization
- Gift system (premium users send virtual gifts)
- Companion voice messages (ElevenLabs)
- Custom companion avatars (image gen)
- Exclusive outfits/accessories (cosmetics)

---

## 🚢 Deploy to Production

```bash
# Deploy to Vercel
npx vercel

# Set environment variables in Vercel dashboard
# Update Stripe webhook to your production URL
# Update NEXT_PUBLIC_APP_URL in env vars
```

---

## 📝 Notes

- Photo generation is mocked with DiceBear avatars. Connect DALL-E, Stable Diffusion, or Replicate for real AI photos.
- The middleware provides basic auth protection. Add rate limiting for production.
- Add email notifications with Resend or Postmark for engagement.

---

Built with ❤️ using Next.js 14, Supabase, Stripe, and Tailwind CSS
