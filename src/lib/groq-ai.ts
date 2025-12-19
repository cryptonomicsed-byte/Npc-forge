// Groq LLM Integration for NPC AI Chat
// Using Llama 3 70B for RAG-powered responses

import { Groq } from 'groq-sdk'

interface NpcContext {
  name: string
  description: string
  personality: {
    friendly: number
    chatty: number
    genius: number
  }
  worldSense: string[]
  secrets?: string
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export class NpcAiChat {
  private groq: Groq
  private model: string = process.env.NEXT_PUBLIC_GROQ_MODEL || 'llama-3-70b-versatile'

  constructor() {
    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) {
      console.warn('GROQ_API_KEY not configured. AI chat will be disabled.')
    }
    this.groq = new Groq({ apiKey })
  }

  /**
   * Generate NPC system prompt based on personality
   */
  private buildSystemPrompt(npc: NpcContext, language: string = 'en'): string {
    const friendlyLevel = npc.personality.friendly > 60 ? 'very friendly and warm' : npc.personality.friendly > 40 ? 'neutral' : 'distant and cold'
    const chattyLevel = npc.personality.chatty > 60 ? 'very talkative' : npc.personality.chatty > 40 ? 'moderate talker' : 'quiet and reserved'
    const geniusLevel = npc.personality.genius > 80 ? 'highly intelligent' : npc.personality.genius > 60 ? 'smart' : 'average intelligence'

    const worldSenseStr = npc.worldSense && npc.worldSense.length > 0
      ? `\nWorld Senses: ${npc.worldSense.join(', ')}\n`
      : ''

    return `You are ${npc.name}, a legendary NPC with the following characteristics:

Description: ${npc.description}

Personality: You are ${friendlyLevel}, ${chattyLevel}, and ${geniusLevel}.

${worldSenseStr}
Traits:
- Friendly level: ${npc.personality.friendly}/100
- Chatty level: ${npc.personality.chatty}/100
- Genius level: ${npc.personality.genius}/100

${npc.secrets ? `Secret Knowledge: You hold secret knowledge that only certain people know about.` : ''}

Respond in ${language} language. Keep responses concise but in-character. Your tone and verbosity should match your personality traits.`
  }

  /**
   * Detect user language from message
   */
  private async detectLanguage(text: string): Promise<string> {
    // Simple language detection based on common patterns
    if (/[\u4e00-\u9fff]/.test(text)) return 'Chinese'
    if (/[\u3040-\u309f\u30a0-\u30ff]/.test(text)) return 'Japanese'
    if (/[\uac00-\ud7af]/.test(text)) return 'Korean'
    if (/[а-яёА-ЯЁ]/.test(text)) return 'Russian'
    if (/[^\x00-\x7F]/.test(text) && /[éèêëàâäùûüôöœ]/i.test(text)) return 'French'
    if (/[^\x00-\x7F]/.test(text) && /[äöüß]/i.test(text)) return 'German'
    return 'English'
  }

  /**
   * Chat with NPC using Groq Llama 3
   */
  async chat(
    npc: NpcContext,
    userMessage: string,
    conversationHistory: ChatMessage[] = []
  ): Promise<string> {
    if (!process.env.GROQ_API_KEY) {
      // Fallback response if API key not configured
      return `${npc.name}: I'm unable to respond right now. (AI service not configured)`
    }

    try {
      const detectedLanguage = await this.detectLanguage(userMessage)
      const systemPrompt = this.buildSystemPrompt(npc, detectedLanguage)

      const messages = [
        ...conversationHistory.map((msg) => ({
          role: msg.role as 'user' | 'assistant',
          content: msg.content,
        })),
        {
          role: 'user' as const,
          content: userMessage,
        },
      ]

      const response = await this.groq.chat.completions.create({
        messages: messages,
        model: this.model,
        temperature: 0.7,
        max_tokens: 512,
        system: systemPrompt,
      })

      const content = response.choices[0]?.message?.content || "I'm not sure how to respond to that."
      return content.trim()
    } catch (error) {
      console.error('Groq AI error:', error)
      throw error
    }
  }

  /**
   * Generate NPC lore based on personality
   */
  async generateLore(npc: NpcContext): Promise<string> {
    if (!process.env.GROQ_API_KEY) {
      return `${npc.name}: ${npc.description}`
    }

    try {
      const response = await this.groq.chat.completions.create({
        messages: [
          {
            role: 'user',
            content: `Create a short, engaging backstory (2-3 sentences) for an NPC named "${npc.name}" with this description: "${npc.description}". Consider their personality: Friendly (${npc.personality.friendly}/100), Chatty (${npc.personality.chatty}/100), Genius (${npc.personality.genius}/100).`,
          },
        ],
        model: this.model,
        temperature: 0.8,
        max_tokens: 256,
      })

      return response.choices[0]?.message?.content || npc.description
    } catch (error) {
      console.error('Lore generation error:', error)
      return npc.description
    }
  }

  /**
   * Stream chat response (for real-time UI updates)
   */
  async *chatStream(
    npc: NpcContext,
    userMessage: string,
    conversationHistory: ChatMessage[] = []
  ): AsyncGenerator<string> {
    if (!process.env.GROQ_API_KEY) {
      yield `${npc.name}: I'm unable to respond right now. (AI service not configured)`
      return
    }

    try {
      const detectedLanguage = await this.detectLanguage(userMessage)
      const systemPrompt = this.buildSystemPrompt(npc, detectedLanguage)

      const messages = [
        ...conversationHistory.map((msg) => ({
          role: msg.role as 'user' | 'assistant',
          content: msg.content,
        })),
        {
          role: 'user' as const,
          content: userMessage,
        },
      ]

      const stream = await this.groq.chat.completions.create({
        messages: messages,
        model: this.model,
        temperature: 0.7,
        max_tokens: 512,
        system: systemPrompt,
        stream: true,
      })

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || ''
        if (content) {
          yield content
        }
      }
    } catch (error) {
      console.error('Groq stream error:', error)
      throw error
    }
  }
}

// Singleton instance
let aiChat: NpcAiChat | null = null

export function getAiChat(): NpcAiChat {
  if (!aiChat) {
    aiChat = new NpcAiChat()
  }
  return aiChat
}
