import type { NextApiRequest, NextApiResponse } from 'next'
import { supabase } from '@/lib/supabase'
import { getAiChat } from '@/lib/groq-ai'
import { decryptWithSeal } from '@/lib/seal'
import { fetchFromWalrus, getWalrusUrl } from '@/lib/walrus'

interface ChatRequest {
  npcId: string
  userId: string
  message: string
  conversationId?: string
}

interface ChatResponse {
  success: boolean
  response?: string
  conversationId?: string
  error?: string
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ChatResponse>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' })
  }

  try {
    const { npcId, userId, message, conversationId } = req.body as ChatRequest

    // Validate required fields
    if (!npcId || !userId || !message) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields (npcId, userId, message)',
      })
    }

    // 1. Fetch NPC data
    const { data: npcData, error: npcError } = await supabase
      .from('npcs')
      .select('*')
      .eq('id', npcId)
      .single()

    if (npcError || !npcData) {
      return res.status(404).json({
        success: false,
        error: 'NPC not found',
      })
    }

    // 2. Check if user is authorized to access secrets
    let decryptedSecrets = ''
    if (npcData.secrets && npcData.wallet_address === userId) {
      try {
        const encryptedSecrets = JSON.parse(npcData.secrets)
        decryptedSecrets = await decryptWithSeal(encryptedSecrets, userId)
      } catch (error) {
        console.error('Decryption error:', error)
        // Continue without secrets
      }
    }

    // 3. Prepare NPC context
    const npcContext = {
      name: npcData.name,
      description: npcData.description,
      personality: npcData.personality,
      worldSense: npcData.world_sense || [],
      secrets: decryptedSecrets,
    }

    // 4. Fetch conversation history if exists
    let conversationId_ = conversationId
    let messages: any[] = []

    if (conversationId_) {
      const { data: conv } = await supabase
        .from('conversations')
        .select('messages')
        .eq('id', conversationId_)
        .single()

      if (conv) {
        messages = conv.messages || []
      }
    } else {
      // Create new conversation
      const { data: newConv } = await supabase
        .from('conversations')
        .insert([
          {
            user_id: userId,
            npc_id: npcId,
            messages: [],
          },
        ])
        .select()

      conversationId_ = newConv?.[0]?.id
    }

    // 5. Get AI response from Groq
    const aiChat = getAiChat()
    const npcResponse = await aiChat.chat(npcContext, message, messages)

    // 6. Update conversation with both messages
    const updatedMessages = [
      ...messages,
      { role: 'user', content: message, timestamp: new Date().toISOString() },
      { role: 'assistant', content: npcResponse, timestamp: new Date().toISOString() },
    ]

    if (conversationId_) {
      await supabase
        .from('conversations')
        .update({
          messages: updatedMessages,
          updated_at: new Date().toISOString(),
        })
        .eq('id', conversationId_)
    }

    // 7. Increment interaction count
    await supabase
      .from('npcs')
      .update({
        interaction_count: (npcData.interaction_count || 0) + 1,
      })
      .eq('id', npcId)

    return res.status(200).json({
      success: true,
      response: npcResponse,
      conversationId: conversationId_,
    })
  } catch (error) {
    console.error('Chat error:', error)
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Chat failed',
    })
  }
}
