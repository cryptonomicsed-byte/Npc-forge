/**
 * Walrus Storage Service
 * Upload and manage avatar GLB files on Walrus decentralized storage
 * https://walrus.space
 */

import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';

const WALRUS_ENDPOINT = process.env.NEXT_PUBLIC_WALRUS_ENDPOINT || 'https://walrus-testnet-rpc.allthatnode.com:8000';
const WALRUS_AGGREGATOR = process.env.WALRUS_AGGREGATOR_ENDPOINT || 'https://aggregator-testnet.walrus.space';

export interface WalrusBlob {
  blobId: string;
  url: string;
  size: number;
  mimeType: string;
  uploadedAt: string;
}

/**
 * Upload avatar GLB file to Walrus
 */
export async function uploadAvatarGLB(filePath: string, metadata?: Record<string, string>): Promise<WalrusBlob> {
  try {
    // Read file
    const fileBuffer = fs.readFileSync(filePath);
    const fileName = path.basename(filePath);

    // Create form data
    const formData = new FormData();
    formData.append('file', fileBuffer, fileName);

    if (metadata) {
      formData.append('metadata', JSON.stringify(metadata));
    }

    // Upload to Walrus
    const response = await axios.post(`${WALRUS_ENDPOINT}/v1/blobs`, formData, {
      headers: formData.getHeaders(),
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });

    const blobId = response.data.blobId || response.data.blob_id;
    const size = fileBuffer.length;
    const mimeType = 'model/gltf-binary';

    return {
      blobId,
      url: `${WALRUS_AGGREGATOR}/blobs/${blobId}`,
      size,
      mimeType,
      uploadedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Walrus upload error:', error);
    throw new Error('Failed to upload avatar to Walrus');
  }
}

/**
 * Upload avatar from URL
 */
export async function uploadAvatarFromURL(
  avatarUrl: string,
  npcName: string
): Promise<WalrusBlob> {
  try {
    // Download avatar
    const response = await axios.get(avatarUrl, {
      responseType: 'arraybuffer',
    });

    const fileBuffer = Buffer.from(response.data);

    // Create form data
    const formData = new FormData();
    formData.append('file', fileBuffer, `${npcName}-avatar.glb`);
    formData.append('metadata', JSON.stringify({
      npcName,
      originalUrl: avatarUrl,
      uploadedAt: new Date().toISOString(),
    }));

    // Upload to Walrus
    const uploadResponse = await axios.post(
      `${WALRUS_ENDPOINT}/v1/blobs`,
      formData,
      {
        headers: formData.getHeaders(),
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
      }
    );

    const blobId = uploadResponse.data.blobId || uploadResponse.data.blob_id;

    return {
      blobId,
      url: `${WALRUS_AGGREGATOR}/blobs/${blobId}`,
      size: fileBuffer.length,
      mimeType: 'model/gltf-binary',
      uploadedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Walrus upload from URL error:', error);
    throw new Error('Failed to upload avatar from URL to Walrus');
  }
}

/**
 * Get blob metadata from Walrus
 */
export async function getBlobMetadata(blobId: string): Promise<Record<string, string>> {
  try {
    const response = await axios.get(
      `${WALRUS_ENDPOINT}/v1/blobs/${blobId}/metadata`
    );

    return response.data.metadata || {};
  } catch (error) {
    console.error('Walrus metadata error:', error);
    throw new Error(`Failed to fetch blob metadata for ${blobId}`);
  }
}

/**
 * Get blob size from Walrus
 */
export async function getBlobSize(blobId: string): Promise<number> {
  try {
    const response = await axios.head(
      `${WALRUS_AGGREGATOR}/blobs/${blobId}`
    );

    return parseInt(response.headers['content-length'] || '0', 10);
  } catch (error) {
    console.error('Walrus size check error:', error);
    return 0;
  }
}

/**
 * Delete blob from Walrus (if deletable)
 */
export async function deleteBlob(blobId: string): Promise<boolean> {
  try {
    await axios.delete(`${WALRUS_ENDPOINT}/v1/blobs/${blobId}`);
    return true;
  } catch (error) {
    console.error('Walrus delete error:', error);
    return false;
  }
}

/**
 * Construct Walrus blob URL
 */
export function getWalrusBlobUrl(blobId: string): string {
  return `${WALRUS_AGGREGATOR}/blobs/${blobId}`;
}
