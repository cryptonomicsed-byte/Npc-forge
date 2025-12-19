/**
 * Walrus Upload Service
 * Upload avatars to Walrus using @mysten/walrus-sdk
 */

import { WalrusClient, readFileStream } from '@mysten/walrus-sdk';
import fs from 'fs';
import path from 'path';

const WALRUS_RPC_URL = process.env.NEXT_PUBLIC_WALRUS_ENDPOINT || 'https://walrus-testnet-rpc.allthatnode.com:8000';
const WALRUS_AGGREGATOR = process.env.NEXT_PUBLIC_WALRUS_AGGREGATOR || 'https://aggregator-testnet.walrus.space';

export interface WalrusBlob {
  blobId: string;
  url: string;
  size: number;
  uploadedAt: string;
}

/**
 * Upload avatar GLB file to Walrus
 */
export async function uploadAvatarGLB(
  filePath: string,
  metadata?: Record<string, string>
): Promise<WalrusBlob> {
  try {
    const client = new WalrusClient({
      rpcUrl: WALRUS_RPC_URL,
    });

    const fileBuffer = fs.readFileSync(filePath);
    const fileName = path.basename(filePath);
    const size = fileBuffer.length;

    // Upload file to Walrus
    const response = await client.uploadFile(fileBuffer, {
      fileName,
      metadata,
    });

    const blobId = response.blobId || response.blob_id;

    return {
      blobId,
      url: `${WALRUS_AGGREGATOR}/blobs/${blobId}`,
      size,
      uploadedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Walrus upload error:', error);
    throw new Error('Failed to upload avatar to Walrus');
  }
}

/**
 * Upload avatar from URL to Walrus
 */
export async function uploadAvatarFromURL(
  avatarUrl: string,
  npcName: string
): Promise<WalrusBlob> {
  try {
    // Download avatar
    const response = await fetch(avatarUrl);
    
    if (!response.ok) {
      throw new Error(`Failed to download avatar: ${response.statusText}`);
    }

    const blob = await response.blob();
    const fileBuffer = Buffer.from(await blob.arrayBuffer());

    const client = new WalrusClient({
      rpcUrl: WALRUS_RPC_URL,
    });

    // Upload to Walrus
    const uploadResponse = await client.uploadFile(fileBuffer, {
      fileName: `${npcName}-avatar.glb`,
      metadata: {
        npcName,
        originalUrl: avatarUrl,
        uploadedAt: new Date().toISOString(),
      },
    });

    const blobId = uploadResponse.blobId || uploadResponse.blob_id;

    return {
      blobId,
      url: `${WALRUS_AGGREGATOR}/blobs/${blobId}`,
      size: fileBuffer.length,
      uploadedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Walrus upload from URL error:', error);
    throw new Error('Failed to upload avatar from URL to Walrus');
  }
}

/**
 * Construct Walrus blob URL
 */
export function getWalrusBlobUrl(blobId: string): string {
  return `${WALRUS_AGGREGATOR}/blobs/${blobId}`;
}

/**
 * Check if blob is accessible
 */
export async function isBlobAccessible(blobId: string): Promise<boolean> {
  try {
    const response = await fetch(getWalrusBlobUrl(blobId), { method: 'HEAD' });
    return response.ok;
  } catch {
    return false;
  }
}
