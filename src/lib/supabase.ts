import { createClientComponentClient, createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          username: string | null
          avatar_url: string | null
          full_name: string | null
          plan: 'free' | 'premium'
          credits: number
          total_messages_sent: number
          streak_days: number
          last_active_at: string
          created_at: string
          updated_at: string
        }
        Insert: Partial<Database['public']['Tables']['profiles']['Row']>
        Update: Partial<Database['public']['Tables']['profiles']['Row']>
      }
      companions: {
        Row: {
          id: string
          user_id: string
          name: string
          avatar_style: string
          avatar_seed: string | null
          hair_color: string | null
          hair_style: string | null
          eye_color: string | null
          skin_tone: string | null
          style: string | null
          personality_traits: string[]
          communication_style: string
          love_language: string
          interests: string[]
          relationship_level: 'stranger' | 'friend' | 'crush' | 'girlfriend' | 'partner'
          relationship_xp: number
          system_prompt: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: Partial<Database['public']['Tables']['companions']['Row']>
        Update: Partial<Database['public']['Tables']['companions']['Row']>
      }
      messages: {
        Row: {
          id: string
          user_id: string
          companion_id: string
          role: 'user' | 'assistant'
          content: string
          tokens_used: number
          created_at: string
        }
        Insert: Partial<Database['public']['Tables']['messages']['Row']>
        Update: Partial<Database['public']['Tables']['messages']['Row']>
      }
      photos: {
        Row: {
          id: string
          user_id: string
          companion_id: string
          image_url: string | null
          prompt: string | null
          style: string | null
          credits_spent: number
          is_favorite: boolean
          created_at: string
        }
        Insert: Partial<Database['public']['Tables']['photos']['Row']>
        Update: Partial<Database['public']['Tables']['photos']['Row']>
      }
    }
  }
}

export const createClient = () => createClientComponentClient<Database>()

export const createServerClient = () =>
  createServerComponentClient<Database>({ cookies })
