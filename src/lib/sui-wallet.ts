import { getFullnodeUrl, SuiClient } from '@mysten/sui.js/client'
import { SuiObjectChange } from '@mysten/sui.js/bcs'

export const suiNetwork = (process.env.NEXT_PUBLIC_SUI_NETWORK || 'testnet') as 'mainnet' | 'testnet' | 'devnet'
export const suiClient = new SuiClient({ url: getFullnodeUrl(suiNetwork) })

export const MINT_COST = parseFloat(process.env.NEXT_PUBLIC_MINT_COST || '0.01')

export interface SuiWalletState {
  address: string | null
  connected: boolean
}

export async function connectSuiWallet(): Promise<string | null> {
  try {
    // This will be handled by @mysten/zklogin or Sui Wallet adapter
    // For now, returning null - actual implementation in hook
    return null
  } catch (error) {
    console.error('Wallet connection failed:', error)
    return null
  }
}

export async function mintNPC(
  npcData: {
    name: string
    description: string
    avatarUrl: string
    personality: { friendly: number; chatty: number; genius: number }
    worldSense: string[]
    secrets: string
    creatorAddress: string
  }
) {
  try {
    // This would be the actual transaction to mint the NFT
    // Using Sui Move contract
    console.log('Minting NPC:', npcData)
    
    // Return mock transaction result
    return {
      digest: 'mock_digest_' + Date.now(),
      objectId: 'mock_object_' + Date.now(),
      success: true,
    }
  } catch (error) {
    console.error('Mint failed:', error)
    throw error
  }
}

export function generateQRCodeUrl(suiObjectId: string): string {
  return `https://qr.example.com/api/generate?data=sui://npc/${suiObjectId}`
}
