'use client'

import Image from 'next/image'
import { NPC } from '@/lib/supabase'
import { motion } from 'framer-motion'

interface NPCCardProps {
  npc: NPC
  variant?: 'small' | 'large'
  onEdit?: () => void
  onList?: () => void
}

export default function NPCCard({ npc, variant = 'small', onEdit, onList }: NPCCardProps) {
  const isSmall = variant === 'small'

  return (
    <motion.div
      className={`relative group rounded-xl overflow-hidden ${
        isSmall ? 'h-80' : 'h-96'
      } bg-dark-800 border border-glow-purple border-opacity-30 hover:border-opacity-100 transition-all duration-300 shadow-lg hover:shadow-glow-purple`}
      whileHover={{ scale: 1.02 }}
    >
      {/* Background animated gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-glow-purple/10 via-dark-800 to-glow-cyan/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      {/* Avatar */}
      <div className="relative h-48 w-full overflow-hidden bg-dark-700">
        <Image
          src={npc.avatar_url}
          alt={npc.name}
          fill
          className="object-cover object-center group-hover:scale-110 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-800 to-transparent" />
      </div>

      {/* Content */}
      <div className={`relative p-4 flex flex-col justify-between h-${isSmall ? '32' : '48'}`}>
        <div>
          <h3 className="text-lg font-bold text-white mb-1">{npc.name}</h3>
          <p className="text-sm text-glow-cyan line-clamp-2">{npc.description}</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 mb-3 text-xs">
          <div className="text-center">
            <div className="text-glow-purple font-bold">{npc.interaction_count}</div>
            <div className="text-gray-400">Talks</div>
          </div>
          <div className="text-center">
            <div className="text-glow-cyan font-bold">
              {npc.personality.chatty}
            </div>
            <div className="text-gray-400">Chatty</div>
          </div>
          <div className="text-center">
            <div className="text-glow-pink font-bold">{npc.personality.genius}</div>
            <div className="text-gray-400">Genius</div>
          </div>
        </div>

        {/* Tags */}
        {npc.world_sense.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {npc.world_sense.slice(0, 2).map((tag, i) => (
              <span
                key={i}
                className="text-xs px-2 py-1 rounded-full bg-glow-purple bg-opacity-20 text-glow-purple"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          {onEdit && (
            <button
              onClick={onEdit}
              className="flex-1 py-2 px-3 text-xs font-semibold rounded-lg bg-glow-purple bg-opacity-20 text-glow-purple hover:bg-opacity-40 transition"
            >
              Edit
            </button>
          )}
          {onList && (
            <button
              onClick={onList}
              className="flex-1 py-2 px-3 text-xs font-semibold rounded-lg bg-glow-cyan bg-opacity-20 text-glow-cyan hover:bg-opacity-40 transition"
            >
              List
            </button>
          )}
        </div>
      </div>

      {/* Minted badge */}
      {npc.sui_object_id && (
        <div className="absolute top-3 right-3 px-2 py-1 rounded-lg bg-glow-emerald bg-opacity-20 text-glow-emerald text-xs font-bold">
          ✓ Minted
        </div>
      )}
    </motion.div>
  )
}
