'use client'

import { motion } from 'framer-motion'

interface PersonalityStepProps {
  data: any
  onUpdate: (data: any) => void
  onNext: () => void
  onBack: () => void
}

const WORLD_SENSE_OPTIONS = [
  { id: 'weather', label: '🌤️ Weather Oracle', icon: '🌤️' },
  { id: 'crypto', label: '💰 Crypto Whisperer', icon: '💰' },
  { id: 'news', label: '📰 News Junkie', icon: '📰' },
  { id: 'sports', label: '⚽ Sports Sage', icon: '⚽' },
]

export default function PersonalityStep({
  data,
  onUpdate,
  onNext,
  onBack,
}: PersonalityStepProps) {
  const updatePersonality = (key: string, value: number) => {
    onUpdate({
      ...data,
      personality: { ...data.personality, [key]: value },
    })
  }

  const toggleWorldSense = (id: string) => {
    const newSenses = data.worldSense.includes(id)
      ? data.worldSense.filter((s: string) => s !== id)
      : [...data.worldSense, id]
    onUpdate({ ...data, worldSense: newSenses })
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">Step 2: Personality & Brain</h2>
        <p className="text-glow-cyan">Give your NPC a unique personality with AI brain</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Name & Description */}
        <motion.div className="md:col-span-2 space-y-4 rounded-xl bg-dark-800 border border-glow-purple border-opacity-30 p-6">
          <h3 className="font-bold text-white text-lg">Basic Info</h3>

          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">
              NPC Name
            </label>
            <input
              type="text"
              value={data.name}
              onChange={(e) => onUpdate({ ...data, name: e.target.value })}
              placeholder="e.g., Eldoria, Zyx, Torvin"
              maxLength={30}
              className="w-full px-4 py-2 rounded-lg bg-dark-700 border border-glow-cyan border-opacity-30 text-white placeholder-gray-500 focus:outline-none focus:border-glow-cyan focus:border-opacity-100"
            />
            <p className="text-xs text-gray-500 mt-1">{data.name.length}/30</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">
              One-line Vibe/Description
            </label>
            <input
              type="text"
              value={data.description}
              onChange={(e) => onUpdate({ ...data, description: e.target.value })}
              placeholder="e.g., Ancient elf mage with cryptic knowledge"
              maxLength={100}
              className="w-full px-4 py-2 rounded-lg bg-dark-700 border border-glow-cyan border-opacity-30 text-white placeholder-gray-500 focus:outline-none focus:border-glow-cyan focus:border-opacity-100"
            />
            <p className="text-xs text-gray-500 mt-1">{data.description.length}/100</p>
          </div>
        </motion.div>

        {/* Personality Sliders */}
        <motion.div className="space-y-4 rounded-xl bg-dark-800 border border-glow-purple border-opacity-30 p-6">
          <h3 className="font-bold text-white text-lg">Personality Traits</h3>

          {/* Friendly-Hostile */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-semibold text-gray-300">
                Friendly ↔ Hostile
              </label>
              <span className="text-glow-cyan font-bold">{data.personality.friendly}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={data.personality.friendly}
              onChange={(e) => updatePersonality('friendly', Number(e.target.value))}
              className="w-full h-2 bg-dark-700 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>😊 Friendly</span>
              <span>😠 Hostile</span>
            </div>
          </div>

          {/* Quiet-Chatty */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-semibold text-gray-300">
                Quiet ↔ Chatty
              </label>
              <span className="text-glow-cyan font-bold">{data.personality.chatty}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={data.personality.chatty}
              onChange={(e) => updatePersonality('chatty', Number(e.target.value))}
              className="w-full h-2 bg-dark-700 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>🤐 Quiet</span>
              <span>🗣️ Chatty</span>
            </div>
          </div>

          {/* Naive-Genius */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-semibold text-gray-300">
                Naive ↔ Genius
              </label>
              <span className="text-glow-cyan font-bold">{data.personality.genius}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={data.personality.genius}
              onChange={(e) => updatePersonality('genius', Number(e.target.value))}
              className="w-full h-2 bg-dark-700 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>🤔 Naive</span>
              <span>🧠 Genius</span>
            </div>
          </div>
        </motion.div>

        {/* World Sense */}
        <motion.div className="space-y-4 rounded-xl bg-dark-800 border border-glow-cyan border-opacity-30 p-6">
          <h3 className="font-bold text-white text-lg">World Sense</h3>
          <p className="text-xs text-gray-400 mb-3">
            What can your NPC sense about the world?
          </p>

          <div className="space-y-2">
            {WORLD_SENSE_OPTIONS.map((option) => (
              <motion.button
                key={option.id}
                onClick={() => toggleWorldSense(option.id)}
                className={`w-full p-3 rounded-lg font-semibold text-left transition text-sm ${
                  data.worldSense.includes(option.id)
                    ? 'bg-glow-cyan text-dark-900 border border-glow-cyan'
                    : 'bg-dark-700 text-gray-300 border border-gray-600 hover:border-glow-cyan'
                }`}
                whileHover={{ x: 4 }}
              >
                <span className="mr-2">{option.icon}</span>
                {option.label}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Secrets */}
        <motion.div className="md:col-span-2 space-y-4 rounded-xl bg-dark-800 border border-glow-pink border-opacity-30 p-6">
          <h3 className="font-bold text-white text-lg">Secrets (Encrypted)</h3>
          <p className="text-xs text-gray-400 mb-2">
            Hidden memories and secrets. These will be encrypted on-chain.
          </p>
          <textarea
            value={data.secrets}
            onChange={(e) => onUpdate({ ...data, secrets: e.target.value })}
            placeholder="What secret does your NPC keep? E.g., 'Has a hidden treasure map', 'Remembers every transaction', 'Knows the truth about...'  "
            maxLength={500}
            className="w-full px-4 py-2 rounded-lg bg-dark-700 border border-glow-pink border-opacity-30 text-white placeholder-gray-500 focus:outline-none focus:border-glow-pink focus:border-opacity-100 h-32 resize-none"
          />
          <p className="text-xs text-gray-500">{data.secrets.length}/500</p>
        </motion.div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between gap-4">
        <motion.button
          onClick={onBack}
          className="px-8 py-3 rounded-lg bg-dark-700 text-gray-300 font-semibold hover:bg-dark-600 transition"
          whileHover={{ scale: 1.05 }}
        >
          ← Back
        </motion.button>
        <motion.button
          onClick={onNext}
          disabled={!data.name || !data.description}
          className={`px-8 py-3 rounded-lg font-semibold transition ${
            data.name && data.description
              ? 'bg-gradient-to-r from-glow-purple to-glow-pink text-white hover:shadow-glow-purple'
              : 'bg-dark-700 text-gray-500 cursor-not-allowed'
          }`}
          whileHover={data.name && data.description ? { scale: 1.05 } : {}}
        >
          Next: Launch →
        </motion.button>
      </div>
    </div>
  )
}
