/**
 * Seal Encryption Service
 * Encrypts sensitive NPC secrets using Mystenlabs Seal
 * https://seal.mystenlabs.com
 */

import axios from 'axios';

const SEAL_ENDPOINT = process.env.NEXT_PUBLIC_SEAL_ENDPOINT || 'https://seal-testnet.mystenlabs.com';
const SEAL_API_KEY = process.env.SEAL_API_KEY || '';

export interface EncryptedSecret {
  ciphertext: string;
  nonce: string;
  version: string;
}

export interface DecryptedSecret {
  secrets: Record<string, string>;
}

/**
 * Encrypt secrets using Seal
 */
export async function encryptSecrets(secrets: Record<string, string>): Promise<EncryptedSecret> {
  try {
    const payload = JSON.stringify(secrets);
    
    const response = await axios.post(
      `${SEAL_ENDPOINT}/api/v1/seal/encrypt`,
      {
        plaintext: Buffer.from(payload).toString('base64'),
      },
      {
        headers: {
          'Authorization': `Bearer ${SEAL_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return {
      ciphertext: response.data.ciphertext,
      nonce: response.data.nonce || '',
      version: '1.0',
    };
  } catch (error) {
    console.error('Seal encryption error:', error);
    throw new Error('Failed to encrypt secrets with Seal');
  }
}

/**
 * Decrypt secrets using Seal (server-side only)
 */
export async function decryptSecrets(
  ciphertext: string,
  nonce: string,
  authorizedAddress?: string
): Promise<Record<string, string>> {
  try {
    // Verify authorization if address provided
    if (authorizedAddress) {
      // TODO: Verify caller is authorized in Supabase
    }

    const response = await axios.post(
      `${SEAL_ENDPOINT}/api/v1/seal/decrypt`,
      {
        ciphertext,
        nonce,
      },
      {
        headers: {
          'Authorization': `Bearer ${SEAL_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const plaintext = Buffer.from(response.data.plaintext, 'base64').toString('utf-8');
    return JSON.parse(plaintext);
  } catch (error) {
    console.error('Seal decryption error:', error);
    throw new Error('Failed to decrypt secrets with Seal');
  }
}

/**
 * Hash secrets for on-chain storage
 * This creates a deterministic hash for verification
 */
export function hashSecrets(secrets: Record<string, string>): string {
  const crypto = require('crypto');
  const payload = JSON.stringify(secrets);
  return crypto.createHash('sha256').update(payload).digest('hex');
}

/**
 * Create a secrets hash from encrypted data
 * Used to store a verifiable hash on-chain
 */
export function createSecretsHash(encrypted: EncryptedSecret): string {
  const crypto = require('crypto');
  const payload = `${encrypted.ciphertext}:${encrypted.nonce}`;
  return crypto.createHash('sha256').update(payload).digest('hex');
}
