'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface AvatarStepProps {
  data: any
  onUpdate: (data: any) => void
  onNext: () => void
}

export default function AvatarStep({ data, onUpdate, onNext }: AvatarStepProps) {
  const [rpmUrl, setRpmUrl] = useState(data.avatarUrl)
  const [showMixamo, setShowMixamo] = useState(false)

  const handleRpmCallback = (url: string) => {
    setRpmUrl(url)
    onUpdate({ ...data, avatarUrl: url })
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">Step 1: Create Your Avatar</h2>
        <p className="text-glow-cyan">Design a fully rigged 3D character</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Ready Player Me widget */}
        <motion.div
          className="rounded-xl overflow-hidden bg-dark-800 border-2 border-glow-purple border-opacity-30 p-6 space-y-4"
          whileHover={{ borderColor: '#c084fc' }}
        >
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <span>🎭</span> Ready Player Me
          </h3>
          <p className="text-sm text-gray-400 mb-4">
            Click below to create your custom avatar. It only takes 30 seconds.
          </p>

          {rpmUrl ? (
            <div className="w-full h-48 rounded-lg overflow-hidden bg-dark-700">
              <img
                src={rpmUrl}
                alt="Avatar preview"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="w-full h-48 rounded-lg bg-dark-700 flex items-center justify-center border border-dashed border-glow-purple border-opacity-50">
              <div className="text-center">
                <p className="text-4xl mb-2">👤</p>
                <p className="text-sm text-gray-400">Avatar preview</p>
              </div>
            </div>
          )}

          <a
            href={process.env.NEXT_PUBLIC_RPM_PARTNER_URL || 'https://readyplayerme.com'}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3 px-4 rounded-lg bg-gradient-to-r from-glow-cyan to-glow-emerald text-white font-semibold text-center hover:shadow-glow-cyan transition"
          >
            Open Avatar Creator →
          </a>

          <p className="text-xs text-gray-500 text-center">
            You'll be redirected. Copy the avatar URL and paste it below.
          </p>

          <input
            type="text"
            placeholder="Paste avatar URL here..."
            value={rpmUrl}
            onChange={(e) => handleRpmCallback(e.target.value)}
            className="w-full px-4 py-2 rounded-lg bg-dark-700 border border-glow-cyan border-opacity-30 text-white placeholder-gray-500 focus:outline-none focus:border-glow-cyan focus:border-opacity-100"
          />
        </motion.div>

        {/* Mixamo animations */}
        <motion.div
          className="rounded-xl overflow-hidden bg-dark-800 border-2 border-glow-cyan border-opacity-30 p-6 space-y-4"
          whileHover={{ borderColor: '#06b6d4' }}
        >
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <span>🎬</span> Auto-Rig with Mixamo
          </h3>
          <p className="text-sm text-gray-400 mb-4">
            Add professional animations to your avatar automatically.
          </p>

          <div className="space-y-3">
            {['Idle', 'Talk', 'Gesture', 'Walk'].map((anim) => (
              <motion.button
                key={anim}
                className="w-full py-2 px-4 rounded-lg bg-glow-cyan bg-opacity-20 text-glow-cyan hover:bg-opacity-40 transition text-sm font-semibold"
                whileHover={{ x: 4 }}
                onClick={() => setShowMixamo(true)}
              >
                ▶ {anim} Animation
              </motion.button>
            ))}
          </div>

          <p className="text-xs text-gray-500 mt-4">
            Mixamo requires your avatar URL. Animations will be auto-applied.
          </p>

          <div className="p-3 rounded-lg bg-glow-emerald bg-opacity-10 border border-glow-emerald border-opacity-30">
            <p className="text-xs text-glow-emerald font-semibold">
              ✓ Auto-rig enabled when avatar is set
            </p>
          </div>
        </motion.div>
      </div>

      {/* Next button */}
      <div className="flex justify-end">
        <motion.button
          onClick={onNext}
          disabled={!rpmUrl}
          className={`px-8 py-3 rounded-lg font-semibold transition ${
            rpmUrl
              ? 'bg-gradient-to-r from-glow-purple to-glow-pink text-white hover:shadow-glow-purple'
              : 'bg-dark-700 text-gray-500 cursor-not-allowed'
          }`}
          whileHover={rpmUrl ? { scale: 1.05 } : {}}
        >
          Next: Personality →
        </motion.button>
      </div>
    </div>
  )
}
