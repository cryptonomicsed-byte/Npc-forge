/**
 * POST /api/mint/confirm
 * Confirm mint transaction and update NPC with Sui object ID
 */

import { NextApiRequest, NextApiResponse } from 'next';
import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';
import { createSupabaseClient } from '@/lib/supabase';

const SUI_NETWORK = process.env.NEXT_PUBLIC_SUI_NETWORK || 'testnet';

interface ConfirmRequest {
  transactionDigest: string;
  npcId: string;
  walletAddress: string;
}

interface ConfirmResponse {
  success: boolean;
  objectId?: string;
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

    // Wait for transaction to be confirmed
    const client = new SuiClient({
      url: getFullnodeUrl(SUI_NETWORK as 'testnet' | 'mainnet'),
    });

    console.log(`Waiting for transaction: ${transactionDigest}`);
    
    // Poll for transaction result
    let maxAttempts = 30;
    let transactionResult = null;
    
    while (maxAttempts > 0) {
      try {
        transactionResult = await client.getTransactionBlock({
          digest: transactionDigest,
          options: {
            showObjectChanges: true,
          },
        });

        if (transactionResult) {
          break;
        }
      } catch (e) {
        console.log('Transaction not yet available, retrying...');
      }

      maxAttempts--;
      await new Promise((resolve) => setTimeout(resolve, 1000)); // Wait 1 second
    }

    if (!transactionResult) {
      return res.status(404).json({
        success: false,
        error: 'Transaction not found. Please try again later.',
      });
    }

    // Extract NPC object ID from transaction
    let npcObjectId = '';
    
    if (transactionResult.objectChanges) {
      for (const change of transactionResult.objectChanges) {
        if (change.type === 'created' && 'objectType' in change) {
          if (change.objectType.includes('::npc::NPC')) {
            npcObjectId = change.objectId;
            break;
          }
        }
      }
    }

    if (!npcObjectId) {
      return res.status(400).json({
        success: false,
        error: 'Could not find NPC object in transaction',
      });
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

    return res.status(200).json({
      success: true,
      objectId: npcObjectId,
    });
  } catch (error) {
    console.error('Confirm error:', error);
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Confirmation failed',
    });
  }
}
