'use client'

import { motion } from 'framer-motion'
import CreateWizard from '@/components/CreateWizard'

export default function CreatePage() {
  return (
    <main className="min-h-screen pt-20 pb-20 px-4">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl font-bold text-white mb-2">Create Your Legend</h1>
          <p className="text-glow-cyan text-lg">
            Build your unique NPC in three simple steps
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <CreateWizard />
        </motion.div>
      </div>
    </main>
  )
}
