/**
 * POST /api/mint
 * Mint NPC to Sui blockchain
 */

import { NextApiRequest, NextApiResponse } from 'next';
import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';
import { Transaction } from '@mysten/sui.js/transactions';
import { createSupabaseClient } from '@/lib/supabase';
import { encryptSecrets, createSecretsHash } from '@/lib/seal-encryption';
import { uploadAvatarFromURL } from '@/lib/walrus-storage';

const SUI_NETWORK = process.env.NEXT_PUBLIC_SUI_NETWORK || 'testnet';
const PACKAGE_ID = process.env.NEXT_PUBLIC_SUI_PACKAGE_ID || '';

interface MintRequest {
  npcName: string;
  description: string;
  avatarUrl: string;
  personality: {
    friendly: number;
    chatty: number;
    genius: number;
  };
  worldSense: string[];
  secrets?: Record<string, string>;
  walletAddress: string;
  signedTransaction?: string; // Client would sign and send back
}

interface MintResponse {
  success: boolean;
  transactionDigest?: string;
  objectId?: string;
  blobId?: string;
  error?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<MintResponse>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  try {
    const {
      npcName,
      description,
      avatarUrl,
      personality,
      worldSense,
      secrets,
      walletAddress,
    } = req.body as MintRequest;

    // Validate inputs
    if (!npcName || !description || !avatarUrl || !personality || !walletAddress) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    // Validate personality values
    if (
      personality.friendly < 0 || personality.friendly > 100 ||
      personality.chatty < 0 || personality.chatty > 100 ||
      personality.genius < 0 || personality.genius > 100
    ) {
      return res.status(400).json({ success: false, error: 'Invalid personality values' });
    }

    // Step 1: Upload avatar to Walrus
    console.log('Uploading avatar to Walrus...');
    const walrusBlob = await uploadAvatarFromURL(avatarUrl, npcName);
    console.log(`Avatar uploaded: ${walrusBlob.blobId}`);

    // Step 2: Encrypt secrets
    let secretsHash = '';
    if (secrets) {
      console.log('Encrypting secrets with Seal...');
      const encrypted = await encryptSecrets(secrets);
      secretsHash = createSecretsHash(encrypted);
      console.log(`Secrets encrypted and hashed`);
    }

    // Step 3: Build and sign transaction
    console.log('Building Sui transaction...');
    const client = new SuiClient({
      url: getFullnodeUrl(SUI_NETWORK as 'testnet' | 'mainnet'),
    });

    const tx = new Transaction();

    // Call Sui Move contract to mint NPC
    tx.moveCall({
      target: `${PACKAGE_ID}::npc::mint`,
      arguments: [
        tx.pure.string(npcName),
        tx.pure.string(description),
        tx.pure.string(walrusBlob.blobId),
        tx.pure.string(secretsHash),
        tx.pure.u8(personality.friendly),
        tx.pure.u8(personality.chatty),
        tx.pure.u8(personality.genius),
        tx.pure.vector('string', worldSense),
      ],
    });

    // For production, the client would sign this transaction
    // For now, we're preparing it and the client will handle signing via wallet
    console.log('Transaction prepared for signing');

    // Step 4: Save to Supabase (pending mint)
    const supabase = createSupabaseClient();

    const { data, error: dbError } = await supabase
      .from('npcs')
      .insert({
        creator_id: walletAddress,
        name: npcName,
        description: description,
        avatar_url: walrusBlob.url,
        avatar_blob_id: walrusBlob.blobId,
        secrets_hash: secretsHash,
        personality: personality,
        world_sense: worldSense,
        sui_object_id: null, // Will be updated after minting
        transaction_digest: null, // Will be updated after minting
        is_listed: false,
        interaction_count: 0,
      })
      .select()
      .single();

    if (dbError) {
      console.error('Database error:', dbError);
      return res.status(500).json({ success: false, error: 'Failed to save NPC data' });
    }

    // Return transaction for client to sign and execute
    return res.status(200).json({
      success: true,
      blobId: walrusBlob.blobId,
      // Client will need to:
      // 1. Sign the transaction with their wallet
      // 2. Execute it on Sui
      // 3. Send back the transaction digest to POST /api/mint/confirm
    });
  } catch (error) {
    console.error('Mint error:', error);
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Minting failed',
    });
  }
}
