/**
 * POST /api/mint-confirm
 * Confirm minted transaction and update NPC with object ID
 */

import { NextApiRequest, NextApiResponse } from 'next';
import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';
import { createSupabaseClient } from '@/lib/supabase';

const SUI_NETWORK = (process.env.NEXT_PUBLIC_SUI_NETWORK || 'testnet') as 'testnet' | 'mainnet';

interface ConfirmRequest {
  transactionDigest: string;
  npcId: string;
  walletAddress: string;
}

interface ConfirmResponse {
  success: boolean;
  objectId?: string;
  explorerUrl?: string;
  error?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ConfirmResponse>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  try {
    const { transactionDigest, npcId, walletAddress } = req.body as ConfirmRequest;

    if (!transactionDigest || !npcId || !walletAddress) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    console.log(`Confirming mint transaction: ${transactionDigest}`);

    const client = new SuiClient({
      url: getFullnodeUrl(SUI_NETWORK),
    });

    // Poll for transaction result
    let maxAttempts = 60;
    let transactionResult = null;

    while (maxAttempts > 0) {
      try {
        transactionResult = await client.getTransactionBlock({
          digest: transactionDigest,
          options: {
            showObjectChanges: true,
            showEffects: true,
          },
        });

        if (transactionResult?.effects?.status?.status === 'success') {
          console.log('Transaction confirmed!');
          break;
        }
      } catch (e) {
        console.log(`Waiting for transaction... (${maxAttempts} attempts left)`);
      }

      maxAttempts--;
      if (maxAttempts > 0) {
        await new Promise((resolve) => setTimeout(resolve, 1000)); // Wait 1 second
      }
    }

    if (!transactionResult) {
      return res.status(404).json({
        success: false,
        error: 'Transaction not found. Please check the transaction digest.',
      });
    }

    // Check if transaction was successful
    if (transactionResult.effects?.status?.status !== 'success') {
      return res.status(400).json({
        success: false,
        error: `Transaction failed: ${transactionResult.effects?.status?.error}`,
      });
    }

    // Extract NPC object ID from transaction
    let npcObjectId = '';

    if (transactionResult.objectChanges) {
      for (const change of transactionResult.objectChanges) {
        if (change.type === 'created' && 'objectType' in change && 'objectId' in change) {
          if (change.objectType.includes('mythics_npc::MythicNPC')) {
            npcObjectId = change.objectId;
            break;
          }
        }
      }
    }

    if (!npcObjectId) {
      console.warn('Could not find NPC object ID in transaction changes');
      // This might happen if transaction structure is different
      // Still mark as success but without object ID
      npcObjectId = 'pending';
    }

    // Update NPC in Supabase
    const supabase = createSupabaseClient();

    const { error: updateError } = await supabase
      .from('npcs')
      .update({
        sui_object_id: npcObjectId,
        transaction_digest: transactionDigest,
      })
      .eq('id', npcId);

    if (updateError) {
      console.error('Database update error:', updateError);
      return res.status(500).json({
        success: false,
        error: 'Failed to update NPC with object ID',
      });
    }

    const explorerUrl = `https://${SUI_NETWORK === 'mainnet' ? 'suivision.xyz' : 'testnet.suivision.xyz'}/object/${npcObjectId}`;

    return res.status(200).json({
      success: true,
      objectId: npcObjectId,
      explorerUrl,
    });
  } catch (error) {
    console.error('Confirm error:', error);
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Confirmation failed',
    });
  }
}
