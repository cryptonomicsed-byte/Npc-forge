# API Reference - Mythics NPC Forge

## Base URL

```
https://mythics-npc-forge.vercel.app/api
```

## Authentication

All requests require a valid Sui wallet address in the `X-Wallet-Address` header:

```bash
curl -H "X-Wallet-Address: 0x..." https://mythics-npc-forge.vercel.app/api/npcs
```

## Endpoints

### NPCs

#### GET /api/npcs

Get all NPCs or filter by creator/status.

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `creatorId` | UUID | Filter by creator wallet |
| `listed` | boolean | Show only listed NPCs |
| `limit` | number | Results per page (default: 20) |
| `offset` | number | Pagination offset (default: 0) |

**Example:**
```bash
curl "https://mythics-npc-forge.vercel.app/api/npcs?listed=true&limit=10"
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "creator_id": "uuid",
      "name": "Eldoria",
      "description": "Ancient elf mage",
      "avatar_url": "https://...",
      "animation_urls": [],
      "personality": {
        "friendly": 65,
        "chatty": 70,
        "genius": 95
      },
      "world_sense": ["News Junkie", "Crypto Whisperer"],
      "sui_object_id": "0x...",
      "wallet_address": "0x...",
      "marketplace_price": 0.05,
      "is_listed": true,
      "interaction_count": 342,
      "created_at": "2024-01-20T08:15:00Z",
      "mint_timestamp": "2024-01-20T08:15:00Z"
    }
  ],
  "total": 42,
  "limit": 10,
  "offset": 0
}
```

**Status Codes:**
- `200` - Success
- `400` - Bad request
- `401` - Unauthorized
- `500` - Server error

---

#### GET /api/npcs/{id}

Get a specific NPC by ID.

**Example:**
```bash
curl "https://mythics-npc-forge.vercel.app/api/npcs/uuid-123"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Eldoria",
    ...
  }
}
```

---

#### POST /api/npcs

Create a new NPC (not yet minted).

**Request Body:**
```json
{
  "creator_id": "uuid",
  "name": "MyNPC",
  "description": "A cool NPC",
  "avatar_url": "https://avatars.readyplayerme.com/...",
  "animation_urls": [],
  "personality": {
    "friendly": 75,
    "chatty": 60,
    "genius": 80
  },
  "world_sense": ["News Junkie"],
  "secrets": "Secret data here"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "created_at": "2024-01-25T10:00:00Z",
    ...
  }
}
```

**Status Codes:**
- `201` - Created
- `400` - Invalid request
- `401` - Unauthorized
- `500` - Server error

---

#### PUT /api/npcs/{id}

Update an NPC (only by creator).

**Request Body:**
```json
{
  "name": "UpdatedName",
  "description": "Updated description",
  "personality": {
    "friendly": 80,
    "chatty": 65,
    "genius": 85
  },
  "marketplace_price": 0.05,
  "is_listed": true
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "updated_at": "2024-01-25T11:00:00Z",
    ...
  }
}
```

---

#### DELETE /api/npcs/{id}

Delete an NPC (only by creator, only if not minted).

**Example:**
```bash
curl -X DELETE "https://mythics-npc-forge.vercel.app/api/npcs/uuid" \
  -H "X-Wallet-Address: 0x..."
```

**Response:**
```json
{
  "success": true,
  "message": "NPC deleted"
}
```

---

### Minting

#### POST /api/mint

Mint an NPC as an NFT on Sui blockchain.

**Request Body:**
```json
{
  "npc_id": "uuid",
  "wallet_address": "0x...",
  "signature": "0x...",
  "transaction_options": {
    "budget": "30000000"
  }
}
```

**Response:**
```json
{
  "success": true,
  "transactionDigest": "0xabcd...",
  "suiObjectId": "0x1234...",
  "npc": {
    "id": "uuid",
    "sui_object_id": "0x1234...",
    "mint_timestamp": "2024-01-25T10:30:00Z",
    "transaction_digest": "0xabcd..."
  }
}
```

**Status Codes:**
- `201` - Minted successfully
- `400` - Invalid request
- `401` - Unauthorized
- `402` - Insufficient balance
- `500` - Mint failed

---

#### GET /api/mint/status/{transactionDigest}

Check the status of a minting transaction.

**Example:**
```bash
curl "https://mythics-npc-forge.vercel.app/api/mint/status/0xabcd..."
```

**Response:**
```json
{
  "success": true,
  "status": "confirmed",
  "transactionDigest": "0xabcd...",
  "suiObjectId": "0x1234...",
  "timestamp": "2024-01-25T10:30:00Z"
}
```

**Status Values:**
- `pending` - Transaction not yet confirmed
- `confirmed` - Transaction confirmed on-chain
- `failed` - Transaction failed
- `not_found` - Transaction not found

---

### Chat

#### POST /api/chat

Send a message to an NPC and get a response.

**Request Body:**
```json
{
  "npc_id": "uuid",
  "user_id": "uuid",
  "message": "Hello, how are you?",
  "conversation_id": "uuid" // optional
}
```

**Response:**
```json
{
  "success": true,
  "conversation_id": "uuid",
  "user_message": {
    "id": "msg-001",
    "sender": "user",
    "content": "Hello, how are you?",
    "timestamp": "2024-01-25T10:45:00Z"
  },
  "npc_response": {
    "id": "msg-002",
    "sender": "npc",
    "content": "I'm doing well! How can I help you today?",
    "timestamp": "2024-01-25T10:45:15Z"
  }
}
```

---

#### GET /api/chat/{conversationId}

Get chat history for a conversation.

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `limit` | number | Messages to return (default: 50) |
| `offset` | number | Pagination offset (default: 0) |

**Example:**
```bash
curl "https://mythics-npc-forge.vercel.app/api/chat/conv-123?limit=20"
```

**Response:**
```json
{
  "success": true,
  "conversation_id": "conv-123",
  "npc_id": "uuid",
  "user_id": "uuid",
  "messages": [
    {
      "id": "msg-001",
      "sender": "user",
      "content": "Hello!",
      "timestamp": "2024-01-25T10:45:00Z"
    },
    {
      "id": "msg-002",
      "sender": "npc",
      "content": "Hi there!",
      "timestamp": "2024-01-25T10:45:15Z"
    }
  ],
  "total": 2
}
```

---

### Users

#### GET /api/users/{walletAddress}

Get user profile by wallet address.

**Example:**
```bash
curl "https://mythics-npc-forge.vercel.app/api/users/0x..."
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "sui_address": "0x...",
    "display_name": "Loremaster",
    "avatar_url": "https://...",
    "npc_count": 5,
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

---

#### POST /api/users

Create a new user profile.

**Request Body:**
```json
{
  "sui_address": "0x...",
  "display_name": "Loremaster",
  "avatar_url": "https://..."
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "sui_address": "0x...",
    "display_name": "Loremaster",
    "created_at": "2024-01-25T10:00:00Z"
  }
}
```

---

#### PUT /api/users/{id}

Update user profile.

**Request Body:**
```json
{
  "display_name": "NewName",
  "avatar_url": "https://..."
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "display_name": "NewName",
    "updated_at": "2024-01-25T11:00:00Z"
  }
}
```

---

### Marketplace

#### GET /api/marketplace

Get all listed NPCs with marketplace data.

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `sort` | string | `price`, `recent`, `popular` |
| `world_sense` | string | Filter by world sense tag |
| `min_price` | number | Minimum price in SUI |
| `max_price` | number | Maximum price in SUI |
| `limit` | number | Results per page (default: 20) |
| `offset` | number | Pagination offset (default: 0) |

**Example:**
```bash
curl "https://mythics-npc-forge.vercel.app/api/marketplace?sort=price&max_price=0.1&limit=10"
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Eldoria",
      "marketplace_price": 0.05,
      "interaction_count": 342,
      "world_sense": ["News Junkie"],
      ...
    }
  ],
  "total": 42,
  "limit": 10,
  "offset": 0
}
```

---

#### POST /api/marketplace/buy

Purchase an NPC from the marketplace.

**Request Body:**
```json
{
  "npc_id": "uuid",
  "buyer_wallet": "0x...",
  "signature": "0x...",
  "transaction_options": {
    "budget": "30000000"
  }
}
```

**Response:**
```json
{
  "success": true,
  "transactionDigest": "0x...",
  "npc": {
    "id": "uuid",
    "name": "Eldoria",
    "new_owner": "0x..."
  },
  "transaction": {
    "digest": "0x...",
    "amount": "0.05 SUI",
    "timestamp": "2024-01-25T11:30:00Z"
  }
}
```

---

## Error Responses

### Standard Error Format

All errors follow this format:

```json
{
  "success": false,
  "error": "Error message here",
  "code": "ERROR_CODE"
}
```

### Common Error Codes

| Code | Status | Description |
|------|--------|-------------|
| `INVALID_REQUEST` | 400 | Request validation failed |
| `UNAUTHORIZED` | 401 | Missing or invalid authentication |
| `INSUFFICIENT_FUNDS` | 402 | Wallet has insufficient balance |
| `NOT_FOUND` | 404 | Resource not found |
| `ALREADY_EXISTS` | 409 | Resource already exists |
| `INTERNAL_ERROR` | 500 | Server error |
| `BLOCKCHAIN_ERROR` | 502 | Sui blockchain error |
| `TIMEOUT` | 504 | Request timeout |

### Example Error Response

```json
{
  "success": false,
  "error": "Insufficient balance. Required: 0.01 SUI, Available: 0.005 SUI",
  "code": "INSUFFICIENT_FUNDS"
}
```

---

## Rate Limiting

All endpoints are rate limited:

- **Public endpoints** (GET): 100 requests per minute
- **User endpoints** (POST/PUT): 20 requests per minute
- **Mint endpoint**: 5 requests per minute

Rate limit headers:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 87
X-RateLimit-Reset: 1674654000
```

When rate limited, you'll receive a `429` status code:

```json
{
  "success": false,
  "error": "Rate limit exceeded",
  "retryAfter": 60
}
```

---

## Webhooks

### Configure Webhook

POST `/api/webhooks/register` to receive events:

```json
{
  "url": "https://your-server.com/webhooks",
  "events": ["npc.minted", "npc.listed", "npc.sold"],
  "secret": "your-webhook-secret"
}
```

### Webhook Events

#### npc.minted
Triggered when an NPC is minted.

```json
{
  "event": "npc.minted",
  "timestamp": "2024-01-25T10:30:00Z",
  "data": {
    "npc_id": "uuid",
    "creator_wallet": "0x...",
    "sui_object_id": "0x...",
    "transaction_digest": "0x..."
  }
}
```

#### npc.listed
Triggered when an NPC is listed on marketplace.

```json
{
  "event": "npc.listed",
  "timestamp": "2024-01-25T11:00:00Z",
  "data": {
    "npc_id": "uuid",
    "price": 0.05,
    "creator_wallet": "0x..."
  }
}
```

#### npc.sold
Triggered when an NPC is sold.

```json
{
  "event": "npc.sold",
  "timestamp": "2024-01-25T12:00:00Z",
  "data": {
    "npc_id": "uuid",
    "seller_wallet": "0x...",
    "buyer_wallet": "0x...",
    "price": 0.05,
    "transaction_digest": "0x..."
  }
}
```

---

## Code Examples

### JavaScript/TypeScript

```typescript
import axios from 'axios'

const api = axios.create({
  baseURL: 'https://mythics-npc-forge.vercel.app/api',
  headers: {
    'X-Wallet-Address': '0x...',
    'Content-Type': 'application/json',
  },
})

// Get all NPCs
const npcs = await api.get('/npcs?listed=true')
console.log(npcs.data)

// Mint an NPC
const mint = await api.post('/mint', {
  npc_id: 'uuid',
  wallet_address: '0x...',
  signature: '0x...',
})
console.log(mint.data)

// Chat with NPC
const chat = await api.post('/chat', {
  npc_id: 'uuid',
  user_id: 'uuid',
  message: 'Hello!',
})
console.log(chat.data)
```

### Python

```python
import requests

BASE_URL = 'https://mythics-npc-forge.vercel.app/api'
WALLET = '0x...'

headers = {
    'X-Wallet-Address': WALLET,
    'Content-Type': 'application/json',
}

# Get NPCs
response = requests.get(f'{BASE_URL}/npcs', params={'listed': True}, headers=headers)
npcs = response.json()

# Mint NPC
mint_data = {
    'npc_id': 'uuid',
    'wallet_address': WALLET,
    'signature': '0x...',
}
response = requests.post(f'{BASE_URL}/mint', json=mint_data, headers=headers)
result = response.json()
```

---

## Support

- **Documentation**: See README.md and ARCHITECTURE.md
- **Issues**: Create an issue on GitHub
- **Discord**: Join our community
- **Email**: support@mythics.io

---

**Last updated**: 2024-01-25
