// Walrus Decentralized Storage Integration
// For uploading avatar GLBs and NPC data

export interface WalrusUploadResponse {
  blobId: string
  blobUrl: string
  expirationTime: number
}

export async function uploadToWalrus(file: File): Promise<WalrusUploadResponse> {
  const endpoint = process.env.NEXT_PUBLIC_WALRUS_ENDPOINT || 'https://walrus-testnet-rpc.allthatnode.com:8000'

  try {
    const formData = new FormData()
    formData.append('file', file)

    const response = await fetch(`${endpoint}/v1/blobs`, {
      method: 'PUT',
      body: formData,
      headers: {
        'Accept': 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`Walrus upload failed: ${response.statusText}`)
    }

    const data = await response.json()

    return {
      blobId: data.blobId || data.blob_id,
      blobUrl: `${endpoint}/v1/blobs/${data.blobId || data.blob_id}`,
      expirationTime: data.expirationTime || Date.now() + 30 * 24 * 60 * 60 * 1000, // 30 days
    }
  } catch (error) {
    console.error('Walrus upload error:', error)
    throw error
  }
}

export async function fetchFromWalrus(blobId: string): Promise<ArrayBuffer> {
  const endpoint = process.env.NEXT_PUBLIC_WALRUS_ENDPOINT || 'https://walrus-testnet-rpc.allthatnode.com:8000'

  try {
    const response = await fetch(`${endpoint}/v1/blobs/${blobId}`)

    if (!response.ok) {
      throw new Error(`Walrus fetch failed: ${response.statusText}`)
    }

    return await response.arrayBuffer()
  } catch (error) {
    console.error('Walrus fetch error:', error)
    throw error
  }
}

export function getWalrusUrl(blobId: string): string {
  const endpoint = process.env.NEXT_PUBLIC_WALRUS_ENDPOINT || 'https://walrus-testnet-rpc.allthatnode.com:8000'
  return `${endpoint}/v1/blobs/${blobId}`
}
