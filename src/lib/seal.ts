// Seal Encryption Integration
// For encrypting NPC secrets

import crypto from 'crypto'

export interface SealEncryptResponse {
  encryptedData: string
  iv: string
  salt: string
}

export interface SealDecryptRequest {
  encryptedData: string
  iv: string
  salt: string
}

/**
 * Encrypt secrets using Seal SDK
 * In production, use: https://github.com/MystenLabs/sui/tree/main/sdk/seal
 */
export async function encryptWithSeal(
  secretText: string,
  publicKey?: string
): Promise<SealEncryptResponse> {
  try {
    // For now, use client-side encryption
    // In production, use Seal SDK for better security
    const salt = crypto.randomBytes(16).toString('hex')
    const key = crypto.pbkdf2Sync(publicKey || 'temp-key', salt, 1000, 32, 'sha256')
    const iv = crypto.randomBytes(16).toString('hex')
    const cipher = crypto.createCipheriv('aes-256-cbc', key, Buffer.from(iv, 'hex'))

    let encrypted = cipher.update(secretText, 'utf8', 'hex')
    encrypted += cipher.final('hex')

    return {
      encryptedData: encrypted,
      iv: iv,
      salt: salt,
    }
  } catch (error) {
    console.error('Seal encryption error:', error)
    throw error
  }
}

/**
 * Decrypt secrets using Seal SDK
 */
export async function decryptWithSeal(
  encryptedData: SealDecryptRequest,
  publicKey?: string
): Promise<string> {
  try {
    const key = crypto.pbkdf2Sync(publicKey || 'temp-key', encryptedData.salt, 1000, 32, 'sha256')
    const decipher = crypto.createDecipheriv('aes-256-cbc', key, Buffer.from(encryptedData.iv, 'hex'))

    let decrypted = decipher.update(encryptedData.encryptedData, 'hex', 'utf8')
    decrypted += decipher.final('utf8')

    return decrypted
  } catch (error) {
    console.error('Seal decryption error:', error)
    throw error
  }
}

/**
 * Create a hash of the encrypted data for verification
 */
export function hashSecret(secretText: string): string {
  return crypto.createHash('sha256').update(secretText).digest('hex')
}
