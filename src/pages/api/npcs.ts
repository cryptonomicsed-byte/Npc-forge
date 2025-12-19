import type { NextApiRequest, NextApiResponse } from 'next'
import { supabase } from '@/lib/supabase'

type ResponseData = {
  success: boolean
  data?: any
  error?: string
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>
) {
  const { method } = req

  try {
    if (method === 'GET') {
      // Get all NPCs or filter by creator
      const { creatorId, listed } = req.query

      let query = supabase.from('npcs').select('*')

      if (creatorId) {
        query = query.eq('creator_id', creatorId)
      }

      if (listed === 'true') {
        query = query.eq('is_listed', true)
      }

      const { data, error } = await query

      if (error) throw error

      return res.status(200).json({
        success: true,
        data,
      })
    }

    if (method === 'POST') {
      // Create new NPC
      const npcData = req.body

      const { data, error } = await supabase
        .from('npcs')
        .insert([npcData])
        .select()

      if (error) throw error

      return res.status(201).json({
        success: true,
        data: data?.[0],
      })
    }

    if (method === 'PUT') {
      // Update NPC
      const { id } = req.query
      const updates = req.body

      const { data, error } = await supabase
        .from('npcs')
        .update(updates)
        .eq('id', id)
        .select()

      if (error) throw error

      return res.status(200).json({
        success: true,
        data: data?.[0],
      })
    }

    return res.status(405).json({
      success: false,
      error: 'Method not allowed',
    })
  } catch (error) {
    console.error('API error:', error)
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Internal server error',
    })
  }
}
