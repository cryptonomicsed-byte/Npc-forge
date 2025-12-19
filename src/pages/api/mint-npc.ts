/**
 * POST /api/mint-npc
 * Prepare NPC minting transaction for client signing
 */

import { NextApiRequest, NextApiResponse } from 'next';
import { createSupabaseClient } from '@/lib/supabase';
import { uploadAvatarFromURL } from '@/lib/walrus-upload';
import crypto from 'crypto';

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
}

interface MintResponse {
  success: boolean;
  transactionData?: {
    target: string;
    arguments: Array<string | number | string[]>;
  };
  npcId?: string;
  blobId?: string;
  secretsHash?: string;
  error?: string;
}

/**
 * Hash secrets using SHA256
 */
function hashSecrets(secrets: Record<string, string>): string {
  const payload = JSON.stringify(secrets);
  return crypto.createHash('sha256').update(payload).digest('hex');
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

    console.log('Starting NPC mint process for:', npcName);

    // Step 1: Upload avatar to Walrus
    console.log('Uploading avatar to Walrus...');
    const walrusBlob = await uploadAvatarFromURL(avatarUrl, npcName);
    console.log(`Avatar uploaded with blob ID: ${walrusBlob.blobId}`);

    // Step 2: Hash secrets
    let secretsHash = '';
    if (secrets && Object.keys(secrets).length > 0) {
      secretsHash = hashSecrets(secrets);
      console.log(`Secrets hashed: ${secretsHash.substring(0, 16)}...`);
    }

    // Step 3: Save NPC record to Supabase (pending mint)
    const supabase = createSupabaseClient();

    const { data: npcData, error: dbError } = await supabase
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
        sui_object_id: null, // Will be filled after minting
        transaction_digest: null,
        is_listed: false,
        interaction_count: 0,
      })
      .select('id')
      .single();

    if (dbError || !npcData) {
      console.error('Database error:', dbError);
      return res.status(500).json({ success: false, error: 'Failed to save NPC data' });
    }

    const npcId = npcData.id;
    console.log(`NPC record created in Supabase: ${npcId}`);

    // Step 4: Prepare transaction data for client
    // Client will use signAndExecuteTransactionBlock with this data
    const transactionData = {
      target: `${process.env.NEXT_PUBLIC_SUI_PACKAGE_ID}::mythics_npc::mint`,
      arguments: [
        npcName,
        description,
        walrusBlob.blobId,
        secretsHash,
        personality.friendly,
        personality.chatty,
        personality.genius,
        worldSense,
      ],
    };

    return res.status(200).json({
      success: true,
      transactionData,
      npcId,
      blobId: walrusBlob.blobId,
      secretsHash,
    });
  } catch (error) {
    console.error('Mint preparation error:', error);
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Minting preparation failed',
    });
  }
}
