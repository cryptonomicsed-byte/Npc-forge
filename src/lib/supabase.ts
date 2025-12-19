import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database schema types
export interface User {
  id: string
  sui_address: string
  display_name: string
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface NPC {
  id: string
  creator_id: string
  name: string
  description: string
  avatar_url: string
  animation_urls: string[]
  personality: {
    friendly: number // 0-100
    chatty: number // 0-100
    genius: number // 0-100
  }
  world_sense: string[]
  secrets: string
  sui_object_id: string | null
  mint_timestamp: string | null
  wallet_address: string | null
  transaction_digest: string | null
  marketplace_price: number | null
  is_listed: boolean
  interaction_count: number
  created_at: string
  updated_at: string
}

export interface Conversation {
  id: string
  user_id: string
  npc_id: string
  messages: Message[]
  created_at: string
  updated_at: string
}

export interface Message {
  id: string
  conversation_id: string
  sender: 'user' | 'npc'
  content: string
  timestamp: string
}
