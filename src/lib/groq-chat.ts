/**
 * Groq Chat Service
 * AI chat with RAG (Retrieval-Augmented Generation) for NPCs
 * Uses Llama-3-70b model from Groq
 */

import Groq from 'groq-sdk';

const GROQ_API_KEY = process.env.GROQ_API_KEY || '';
const GROQ_MODEL = process.env.NEXT_PUBLIC_GROQ_MODEL || 'llama-3.3-70b-versatile';

const groq = new Groq({
  apiKey: GROQ_API_KEY,
});

export interface NPCContext {
  npcName: string;
  personality: {
    friendly: number;
    chatty: number;
    genius: number;
  };
  description: string;
  worldSense: string[];
  secrets?: string; // Decrypted secrets if authorized
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

/**
 * Build system prompt from NPC personality
 */
function buildSystemPrompt(npc: NPCContext, userLanguage: string = 'en'): string {
  const friendlyLevel = npc.personality.friendly > 50 ? 'friendly and warm' : 'reserved and cautious';
  const chattyLevel = npc.personality.chatty > 50 ? 'very talkative and expressive' : 'quiet and thoughtful';
  const geniusLevel = npc.personality.genius > 50 ? 'highly intelligent and knowledgeable' : 'practical and straightforward';

  const worldSenseContext = npc.worldSense.length > 0
    ? `You are knowledgeable about: ${npc.worldSense.join(', ')}.`
    : '';

  const secretsContext = npc.secrets
    ? `\n\nConfidential information (only share if trust is high): ${npc.secrets}`
    : '';

  return `You are ${npc.npcName}, a character in a fantasy world.

Description: ${npc.description}

Personality traits:
- You are ${friendlyLevel}
- You are ${chattyLevel}
- You are ${geniusLevel}

${worldSenseContext}

${secretsContext}

Important guidelines:
- Always respond in ${userLanguage} language
- Stay in character at all times
- Keep responses concise but engaging
- Use storytelling elements when appropriate
- Be consistent with your personality traits
- If asked about secrets, only reveal if the conversation suggests high trust`;
}

/**
 * Detect user language from text
 */
async function detectLanguage(text: string): Promise<string> {
  const languageMap: Record<string, string[]> = {
    en: ['hello', 'hi', 'what', 'how', 'who', 'where', 'when', 'why'],
    es: ['hola', 'qué', 'cómo', 'quién', 'dónde', 'cuándo', 'por qué'],
    fr: ['bonjour', 'salut', 'quoi', 'comment', 'qui', 'où', 'quand', 'pourquoi'],
    de: ['hallo', 'was', 'wie', 'wer', 'wo', 'wann', 'warum'],
    ja: ['こんにちは', 'なに', 'どう', 'だれ', 'どこ', 'いつ', 'なぜ'],
    zh: ['你好', '什么', '怎样', '谁', '哪里', '什么时候', '为什么'],
  };

  const lowerText = text.toLowerCase();
  for (const [lang, keywords] of Object.entries(languageMap)) {
    if (keywords.some((kw) => lowerText.includes(kw))) {
      return lang;
    }
  }

  return 'en'; // Default to English
}

/**
 * Chat with NPC using Groq LLM
 */
export async function chatWithNPC(
  userMessage: string,
  npcContext: NPCContext,
  conversationHistory: ChatMessage[] = []
): Promise<string> {
  try {
    // Auto-detect language
    const userLanguage = await detectLanguage(userMessage);

    // Build system prompt
    const systemPrompt = buildSystemPrompt(npcContext, userLanguage);

    // Prepare messages for Groq
    const messages: ChatMessage[] = [
      ...conversationHistory,
      { role: 'user', content: userMessage },
    ];

    // Call Groq API
    const response = await groq.chat.completions.create({
      model: GROQ_MODEL,
      messages: messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      })),
      system: systemPrompt,
      temperature: 0.7 + (npcContext.personality.chatty / 100) * 0.3,
      max_tokens: 500,
      top_p: 0.9,
    });

    const assistantMessage =
      response.choices[0]?.message?.content || "I couldn't generate a response.";

    return assistantMessage;
  } catch (error) {
    console.error('Groq chat error:', error);
    throw new Error('Failed to generate NPC response');
  }
}

/**
 * Generate NPC lore/backstory
 */
export async function generateNPCLore(
  npc: NPCContext,
  existingLore?: string
): Promise<string> {
  try {
    const prompt = existingLore
      ? `Continue this NPC backstory with more depth:\n\n${existingLore}`
      : `Create a compelling backstory for this character:
      
Name: ${npc.npcName}
Personality: Friendly (${npc.personality.friendly}%), Chatty (${npc.personality.chatty}%), Genius (${npc.personality.genius}%)
Interests: ${npc.worldSense.join(', ')}
Description: ${npc.description}`;

    const response = await groq.chat.completions.create({
      model: GROQ_MODEL,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.8,
      max_tokens: 1000,
    });

    return response.choices[0]?.message?.content || '';
  } catch (error) {
    console.error('Groq lore generation error:', error);
    throw new Error('Failed to generate NPC lore');
  }
}

/**
 * Generate NPC name ideas
 */
export async function generateNPCNames(traits: string[], count: number = 5): Promise<string[]> {
  try {
    const response = await groq.chat.completions.create({
      model: GROQ_MODEL,
      messages: [
        {
          role: 'user',
          content: `Generate ${count} unique fantasy character names for an NPC with these traits: ${traits.join(', ')}. Return only names, one per line, without explanations.`,
        },
      ],
      temperature: 0.9,
      max_tokens: 200,
    });

    const content = response.choices[0]?.message?.content || '';
    return content
      .split('\n')
      .filter((name) => name.trim())
      .slice(0, count);
  } catch (error) {
    console.error('Groq name generation error:', error);
    return ['Mystic', 'Ranger', 'Sage', 'Knight', 'Merchant'];
  }
}

/**
 * Stream chat response (for real-time updates)
 */
export async function streamChatWithNPC(
  userMessage: string,
  npcContext: NPCContext,
  conversationHistory: ChatMessage[] = [],
  onChunk: (chunk: string) => void
): Promise<void> {
  try {
    const userLanguage = await detectLanguage(userMessage);
    const systemPrompt = buildSystemPrompt(npcContext, userLanguage);

    const messages: ChatMessage[] = [
      ...conversationHistory,
      { role: 'user', content: userMessage },
    ];

    const stream = await groq.chat.completions.create({
      model: GROQ_MODEL,
      messages: messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      })),
      system: systemPrompt,
      temperature: 0.7,
      max_tokens: 500,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        onChunk(content);
      }
    }
  } catch (error) {
    console.error('Groq streaming error:', error);
    throw new Error('Failed to stream NPC response');
  }
}
