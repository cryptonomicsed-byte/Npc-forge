/**
 * MintSuccessModal Component
 * Displays after successful NPC minting with sharing and explorer links
 */

'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode.react';
import { motion } from 'framer-motion';

interface NPC {
  id: string;
  name: string;
  description: string;
  avatar_url: string;
  sui_object_id: string;
  transaction_digest: string;
}

interface MintSuccessModalProps {
  npc: NPC;
  onClose: () => void;
  suiNetwork?: 'testnet' | 'mainnet';
}

export default function MintSuccessModal({
  npc,
  onClose,
  suiNetwork = 'testnet',
}: MintSuccessModalProps) {
  const [copied, setCopied] = useState(false);
  const explorerUrl = `https://${suiNetwork === 'mainnet' ? 'suivision.xyz' : 'testnet.suivision.xyz'}/object/${npc.sui_object_id}`;
  const transactionUrl = `https://${suiNetwork === 'mainnet' ? 'suivision.xyz' : 'testnet.suivision.xyz'}/txblock/${npc.transaction_digest}`;
  const importUrl = `https://overworld.cosmocadia.com/import?npc=${npc.sui_object_id}`;

  const handleCopyObjectId = () => {
    navigator.clipboard.writeText(npc.sui_object_id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = (platform: 'twitter' | 'discord') => {
    const text = `I just minted ${npc.name}, a living AI NPC on Sui! 🧠⛓️\nSui Object ID: ${npc.sui_object_id}\n\n`;
    const hashtags = '#Sui #MythicsNPC #NFT #Web3';

    let shareUrl = '';
    if (platform === 'twitter') {
      shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text + hashtags)}&url=${encodeURIComponent(explorerUrl)}`;
    } else if (platform === 'discord') {
      shareUrl = `https://discordapp.com/channels/@me`;
      // For Discord, we just copy the message to clipboard
      navigator.clipboard.writeText(`${text}\n${explorerUrl}`);
      alert('Share message copied! Paste in Discord.');
      return;
    }

    window.open(shareUrl, '_blank', 'width=550,height=420');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', damping: 20 }}
        className="bg-gradient-to-b from-slate-900 to-black border-2 border-purple-500/50 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-4">
          <h2 className="text-3xl font-bold text-white">✨ Soul Minted Successfully!</h2>
          <p className="text-purple-100 text-sm">Your NPC is now on the Sui blockchain</p>
        </div>

        <div className="p-6 space-y-6">
          {/* NPC Preview */}
          <div className="flex gap-6 items-start">
            <div className="flex-shrink-0">
              {npc.avatar_url && (
                <img
                  src={npc.avatar_url}
                  alt={npc.name}
                  className="w-32 h-32 rounded-xl object-cover border-2 border-purple-500"
                />
              )}
            </div>
            <div className="flex-1 space-y-2">
              <h3 className="text-2xl font-bold text-white">{npc.name}</h3>
              <p className="text-gray-300 text-sm">{npc.description}</p>
              <div className="pt-2">
                <button
                  onClick={handleCopyObjectId}
                  className="text-xs font-mono bg-slate-800 hover:bg-slate-700 text-purple-400 px-3 py-1 rounded transition"
                  title="Click to copy"
                >
                  {copied ? '✓ Copied!' : npc.sui_object_id.substring(0, 12) + '...'}
                </button>
              </div>
            </div>
          </div>

          {/* QR Code */}
          <div className="flex justify-center">
            <div className="bg-white p-4 rounded-lg">
              <QRCode
                value={importUrl}
                size={150}
                level="H"
                includeMargin
              />
            </div>
          </div>
          <p className="text-center text-gray-400 text-xs">
            Scan to import into Overworld/Cosmocadia
          </p>

          {/* Action Links */}
          <div className="grid grid-cols-2 gap-3">
            <a
              href={explorerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg text-center transition"
            >
              🔗 View on Explorer
            </a>
            <a
              href={transactionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-cyan-600 hover:bg-cyan-700 text-white font-semibold py-2 px-4 rounded-lg text-center transition"
            >
              📜 Transaction
            </a>
          </div>

          {/* Share Buttons */}
          <div className="space-y-2">
            <p className="text-gray-400 text-sm font-semibold">Share your soul:</p>
            <div className="flex gap-3">
              <button
                onClick={() => handleShare('twitter')}
                className="flex-1 bg-sky-500 hover:bg-sky-600 text-white font-semibold py-2 px-4 rounded-lg transition flex items-center justify-center gap-2"
              >
                <span>𝕏</span> Twitter
              </button>
              <button
                onClick={() => handleShare('discord')}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition flex items-center justify-center gap-2"
              >
                <span>💬</span> Discord
              </button>
            </div>
          </div>

          {/* Object ID Full */}
          <div className="bg-slate-800 rounded-lg p-4 space-y-2">
            <p className="text-gray-400 text-xs font-semibold">Sui Object ID</p>
            <p className="text-white font-mono text-xs break-all">{npc.sui_object_id}</p>
          </div>

          {/* Transaction Digest */}
          <div className="bg-slate-800 rounded-lg p-4 space-y-2">
            <p className="text-gray-400 text-xs font-semibold">Transaction Digest</p>
            <p className="text-white font-mono text-xs break-all">{npc.transaction_digest}</p>
          </div>

          {/* Next Steps */}
          <div className="bg-purple-900/30 border border-purple-500/30 rounded-lg p-4 space-y-2">
            <p className="text-purple-300 font-semibold text-sm">Next Steps:</p>
            <ul className="text-gray-300 text-sm space-y-1 list-disc list-inside">
              <li>Go to Dashboard to chat with your NPC</li>
              <li>List on marketplace to earn when others interact</li>
              <li>Import into Overworld or other metaverse games</li>
              <li>Share with friends and build a community</li>
            </ul>
          </div>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-3 rounded-lg transition"
          >
            Go to Dashboard
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
