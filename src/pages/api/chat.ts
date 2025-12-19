/**
 * POST /api/chat
 * Chat with NPC using Groq LLM with RAG
 */

import { NextApiRequest, NextApiResponse } from 'next';
import { createSupabaseClient } from '@/lib/supabase';
import { chatWithNPC, ChatMessage, NPCContext } from '@/lib/groq-chat';
import { decryptSecrets } from '@/lib/seal-encryption';
import { getBlobMetadata } from '@/lib/walrus-storage';

interface ChatRequest {
  npcId: string;
  userId: string;
  message: string;
  conversationId?: string;
}

interface ChatResponse {
  success: boolean;
  message?: string;
  conversationId?: string;
  error?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ChatResponse>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  try {
    const { npcId, userId, message, conversationId } = req.body as ChatRequest;

    if (!npcId || !userId || !message) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    const supabase = createSupabaseClient();

    // Fetch NPC data
    const { data: npcData, error: npcError } = await supabase
      .from('npcs')
      .select('*')
      .eq('id', npcId)
      .single();

    if (npcError || !npcData) {
      return res.status(404).json({ success: false, error: 'NPC not found' });
    }

    // Fetch conversation history
    let chatHistory: ChatMessage[] = [];
    let convId = conversationId;

    if (conversationId) {
      const { data: convData, error: convError } = await supabase
        .from('conversations')
        .select('messages')
        .eq('id', conversationId)
        .single();

      if (!convError && convData?.messages) {
        chatHistory = convData.messages;
      }
    } else {
      // Create new conversation
      const { data: newConv, error: createError } = await supabase
        .from('conversations')
        .insert({
          user_id: userId,
          npc_id: npcId,
          messages: [],
        })
        .select('id')
        .single();

      if (!createError && newConv) {
        convId = newConv.id;
      }
    }

    // Try to decrypt secrets if user is owner
    let decryptedSecrets: Record<string, string> | undefined;
    if (npcData.creator_id === userId && npcData.secrets_hash) {
      try {
        // In production, would decrypt from Seal using encrypted version
        // For now, we'll skip actual decryption
        // decryptedSecrets = await decryptSecrets(npcData.secrets_hash);
      } catch (e) {
        console.error('Failed to decrypt secrets:', e);
      }
    }

    // Build NPC context
    const npcContext: NPCContext = {
      npcName: npcData.name,
      personality: npcData.personality,
      description: npcData.description,
      worldSense: npcData.world_sense || [],
      secrets: decryptedSecrets ? JSON.stringify(decryptedSecrets) : undefined,
    };

    // Get response from Groq
    const response = await chatWithNPC(message, npcContext, chatHistory);

    // Update conversation history
    const updatedMessages: ChatMessage[] = [
      ...chatHistory,
      { role: 'user', content: message },
      { role: 'assistant', content: response },
    ];

    if (convId) {
      await supabase
        .from('conversations')
        .update({ messages: updatedMessages })
        .eq('id', convId);
    }

    // Increment interaction count
    await supabase
      .from('npcs')
      .update({
        interaction_count: (npcData.interaction_count || 0) + 1,
      })
      .eq('id', npcId);

    return res.status(200).json({
      success: true,
      message: response,
      conversationId: convId,
    });
  } catch (error) {
    console.error('Chat error:', error);
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Chat failed',
    });
  }
}
