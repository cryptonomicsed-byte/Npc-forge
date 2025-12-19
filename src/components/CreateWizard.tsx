'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import AvatarStep from './steps/AvatarStep'
import PersonalityStep from './steps/PersonalityStep'
import LaunchStep from './steps/LaunchStep'

type Step = 'avatar' | 'personality' | 'launch'

interface WizardData {
  avatarUrl: string
  name: string
  description: string
  personality: {
    friendly: number
    chatty: number
    genius: number
  }
  worldSense: string[]
  secrets: string
}

export default function CreateWizard() {
  const [step, setStep] = useState<Step>('avatar')
  const [data, setData] = useState<WizardData>({
    avatarUrl: '',
    name: '',
    description: '',
    personality: { friendly: 50, chatty: 50, genius: 50 },
    worldSense: [],
    secrets: '',
  })

  const steps: { id: Step; title: string; icon: string }[] = [
    { id: 'avatar', title: 'Avatar', icon: '🎨' },
    { id: 'personality', title: 'Personality & Brain', icon: '🧠' },
    { id: 'launch', title: 'Launch', icon: '🚀' },
  ]

  const currentStepIndex = steps.findIndex((s) => s.id === step)

  return (
    <div className="space-y-8">
      {/* Step indicators */}
      <div className="flex justify-between items-center">
        {steps.map((s, idx) => (
          <div key={s.id} className="flex items-center flex-1">
            <motion.button
              onClick={() => setStep(s.id)}
              className={`w-12 h-12 rounded-full font-bold text-lg flex items-center justify-center relative z-10 transition-all ${
                step === s.id
                  ? 'bg-gradient-to-r from-glow-purple to-glow-pink text-white shadow-glow-purple'
                  : idx < currentStepIndex
                    ? 'bg-glow-emerald text-white'
                    : 'bg-dark-700 text-gray-400 border border-gray-600'
              }`}
              whileHover={{ scale: 1.05 }}
            >
              {s.icon}
            </motion.button>
            <div className="ml-3 hidden md:block">
              <p className="font-semibold text-white text-sm">{s.title}</p>
            </div>
            {idx < steps.length - 1 && (
              <div
                className={`flex-1 h-1 mx-4 rounded-full ${
                  idx < currentStepIndex
                    ? 'bg-glow-emerald'
                    : 'bg-dark-700'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step content */}
      <motion.div
        key={step}
        initial={{ opacity: 0, x: 10 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -10 }}
      >
        {step === 'avatar' && (
          <AvatarStep
            data={data}
            onUpdate={setData}
            onNext={() => setStep('personality')}
          />
        )}

        {step === 'personality' && (
          <PersonalityStep
            data={data}
            onUpdate={setData}
            onNext={() => setStep('launch')}
            onBack={() => setStep('avatar')}
          />
        )}

        {step === 'launch' && (
          <LaunchStep
            data={data}
            onBack={() => setStep('personality')}
          />
        )}
      </motion.div>
    </div>
  )
}
