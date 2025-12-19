'use client'

import { motion } from 'framer-motion'

interface LeaderboardEntry {
  rank: number
  name: string
  value: string | number
  badge: string
}

const LEADERBOARD_DATA = {
  talkative: [
    { rank: 1, name: 'Eldoria', value: 342, badge: '🗣️' },
    { rank: 2, name: 'Torvin', value: 512, badge: '🗣️' },
    { rank: 3, name: 'Zyx', value: 156, badge: '🗣️' },
  ] as LeaderboardEntry[],
  richest: [
    { rank: 1, name: 'Cryptodragon', value: '12.5 SUI', badge: '💰' },
    { rank: 2, name: 'Goldleaf', value: '8.3 SUI', badge: '💰' },
    { rank: 3, name: 'Silverfang', value: '5.1 SUI', badge: '💰' },
  ] as LeaderboardEntry[],
  deadliest: [
    { rank: 1, name: 'Vorgrim', value: '487 kills', badge: '⚔️' },
    { rank: 2, name: 'Shadowbane', value: '402 kills', badge: '⚔️' },
    { rank: 3, name: 'Frostbite', value: '328 kills', badge: '⚔️' },
  ] as LeaderboardEntry[],
}

export default function Leaderboard() {
  const containers = [
    { title: 'Most Talkative', data: LEADERBOARD_DATA.talkative, icon: '🗣️' },
    { title: 'Richest Wallets', data: LEADERBOARD_DATA.richest, icon: '💰' },
    { title: 'Deadliest Bosses', data: LEADERBOARD_DATA.deadliest, icon: '⚔️' },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {containers.map((container, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.1 }}
          className="rounded-xl overflow-hidden bg-dark-800 border border-glow-purple border-opacity-30 hover:border-opacity-100 transition-all duration-300 p-4"
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">{container.icon}</span>
            <h3 className="text-lg font-bold text-white">{container.title}</h3>
          </div>

          <div className="space-y-3">
            {container.data.map((entry, i) => (
              <motion.div
                key={i}
                whileHover={{ x: 4 }}
                className="flex items-center justify-between p-3 rounded-lg bg-dark-700 hover:bg-dark-600 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="text-xl font-bold text-glow-cyan w-6 text-center">
                    {entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : '🥉'}
                  </div>
                  <span className="font-semibold text-white">{entry.name}</span>
                </div>
                <span className="text-sm font-bold text-glow-pink">{entry.value}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  )
}
