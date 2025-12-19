# Mythics NPC Forge - Architecture

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         User Browser                             │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────────────┐  │
│  │         Next.js Frontend (React + Framer Motion)         │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │  • Landing Page        (showcase NPCs)                   │  │
│  │  • Create Wizard       (3-step NPC creation)             │  │
│  │  • Dashboard           (owned NPCs + chat)               │  │
│  │  • Marketplace         (browse/buy NPCs)                 │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │         Sui Wallet (zkLogin / Sui Wallet)                │  │
│  │         Ready Player Me (Avatar Creator)                 │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                            ↓ ↓ ↓
┌─────────────────────────────────────────────────────────────────┐
│                      API Gateway (Next.js)                       │
├─────────────────────────────────────────────────────────────────┤
│  /api/npcs     - NPC CRUD operations                            │
│  /api/mint     - Minting transaction handling                   │
│  /api/chat     - Chat message processing (future)               │
│  /api/auth     - Wallet authentication                          │
└─────────────────────────────────────────────────────────────────┘
        ↓               ↓                ↓                ↓
    ┌────────┐     ┌──────────┐    ┌────────────┐   ┌─────────┐
    │Supabase│     │Sui Chain │    │Ready Player│   │Zapier   │
    │(DB)    │     │(Blockchain)   │Me (Avatar) │   │Webhooks │
    └────────┘     └──────────┘    └────────────┘   └─────────┘
```

## Data Flow

### 1. NPC Creation Flow

```
User Input (Avatar Step)
    ↓
Ready Player Me Widget
    ↓
Avatar URL captured
    ↓
User Input (Personality Step)
    ↓
Form validation
    ↓
User Input (Launch Step)
    ↓
Sui Wallet Connection
    ↓
Mint Transaction to Sui Blockchain
    ↓
Transaction Digest + Object ID returned
    ↓
Store in Supabase
    ↓
Trigger Zapier Webhook
    ↓
Success Popup with QR Code
```

### 2. Authentication Flow

```
User clicks "Connect Wallet"
    ↓
Sui Wallet Extension Popup
    ↓
User approves permissions
    ↓
Get wallet address
    ↓
Store in localStorage
    ↓
Create/Get user record in Supabase
    ↓
Load user's NPCs from DB
    ↓
Update UI
```

### 3. Chat Flow

```
User types message
    ↓
Send to NPC via API
    ↓
RAG System (Future)
    │ - Retrieve relevant memories
    │ - Retrieve world context
    └─→ Generate response with LLM
    ↓
Store message in Conversations table
    ↓
Stream response to UI
    ↓
Display in chat window
```

## Database Schema

### Users Table
```
id: UUID (primary key)
sui_address: TEXT (unique) - Wallet address
display_name: TEXT - User's display name
avatar_url: TEXT - Profile picture
created_at: TIMESTAMP
updated_at: TIMESTAMP
```

### NPCs Table
```
id: UUID (primary key)
creator_id: UUID (foreign key) → Users
name: TEXT - NPC name
description: TEXT - One-line description
avatar_url: TEXT - 3D model/image URL
animation_urls: TEXT[] - Mixamo animation URLs
personality: JSONB
  ├── friendly: 0-100
  ├── chatty: 0-100
  └── genius: 0-100
world_sense: TEXT[] - Selected abilities
  ├── "Weather Oracle"
  ├── "Crypto Whisperer"
  ├── "News Junkie"
  └── "Sports Sage"
secrets: TEXT - Encrypted secrets
sui_object_id: TEXT (unique) - NFT object ID
wallet_address: TEXT - Owner wallet
transaction_digest: TEXT - Mint transaction
marketplace_price: NUMERIC - Listing price (if listed)
is_listed: BOOLEAN - On marketplace?
interaction_count: BIGINT - Total conversations
created_at: TIMESTAMP
updated_at: TIMESTAMP
```

### Conversations Table
```
id: UUID (primary key)
user_id: UUID (foreign key) → Users
npc_id: UUID (foreign key) → NPCs
messages: JSONB - Array of messages
  ├── sender: "user" | "npc"
  ├── content: TEXT
  └── timestamp: TIMESTAMP
created_at: TIMESTAMP
updated_at: TIMESTAMP
```

## Component Hierarchy

```
App
├── Header
│   ├── Logo/Title
│   ├── Navigation Links
│   └── Wallet Button
├── Layout
│   └── {page}
│       └── (dynamic content)

Pages:
├── /
│   ├── Hero Section
│   ├── Stats Grid
│   ├── Leaderboard
│   │   ├── Most Talkative
│   │   ├── Richest Wallets
│   │   └── Deadliest Bosses
│   └── LiveFeed
│       ├── NPC Card (spinning)
│       └── Navigation

├── /create
│   └── CreateWizard
│       ├── AvatarStep
│       │   ├── Ready Player Me
│       │   └── Mixamo Auto-Rig
│       ├── PersonalityStep
│       │   ├── Name Input
│       │   ├── Description Input
│       │   ├── Personality Sliders (3)
│       │   ├── World Sense Checkboxes
│       │   └── Secrets Textarea
│       └── LaunchStep
│           ├── Mint Cost Display
│           ├── Wallet Connect Button
│           ├── Mint Button
│           └── Success Popup
│               ├── NPC Card
│               ├── Transaction Details
│               ├── QR Code
│               └── Share Buttons

├── /dashboard
│   ├── User Stats
│   ├── NPC Grid
│   │   └── NPCCard (repeating)
│   │       ├── Avatar Display
│   │       ├── Stats
│   │       └── Action Buttons
│   └── Chat Panel
│       ├── Chat History
│       └── Message Input

└── /marketplace
    ├── Sort Controls
    ├── Filter Controls
    └── NPC Grid
        └── NPCCard (with buy button)
```

## Smart Contract Structure

### Mythics NPC Module

```move
module mythics::npc_forge {
    // NPC struct - Stored on-chain as NFT
    struct NPC has key, store {
        id: UID
        name: String
        description: String
        avatar_url: String
        personality: Personality
        world_sense: vector<String>
        wallet: address
        created_at: u64
    }

    // Personality struct - Embedded in NPC
    struct Personality has store, copy {
        friendly: u8        // 0-100
        chatty: u8          // 0-100
        genius: u8          // 0-100
    }

    // Mint a new NPC
    public fun mint_npc(
        name: String,
        description: String,
        avatar_url: String,
        friendly: u8,
        chatty: u8,
        genius: u8,
        world_sense: vector<String>,
        ctx: &mut TxContext,
    ): NPC

    // Transfer NPC to another wallet
    public fun transfer_npc(npc: NPC, recipient: address)

    // Update NPC metadata
    public fun update_npc(
        npc: &mut NPC,
        description: String,
    )
}
```

## API Endpoints

### GET /api/npcs
Get all NPCs or filter by creator

**Query Parameters:**
- `creatorId` - Filter by creator
- `listed` - Show only listed NPCs

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Eldoria",
      "creator_id": "uuid",
      "marketplace_price": 0.05,
      ...
    }
  ]
}
```

### POST /api/npcs
Create a new NPC

**Body:**
```json
{
  "creator_id": "uuid",
  "name": "Eldoria",
  "description": "Ancient elf mage",
  "avatar_url": "https://...",
  "personality": {
    "friendly": 65,
    "chatty": 70,
    "genius": 95
  },
  "world_sense": ["News Junkie"],
  "secrets": "..."
}
```

### POST /api/mint
Mint NPC as NFT

**Body:**
```json
{
  "npcData": { ... },
  "walletAddress": "0x...",
  "transactionDigest": "0x...",
  "suiObjectId": "0x..."
}
```

**Response:**
```json
{
  "success": true,
  "transactionDigest": "0x...",
  "suiObjectId": "0x..."
}
```

## Security Considerations

### Frontend
- ✓ No sensitive keys exposed
- ✓ Wallet connection via extension only
- ✓ HTTPS only in production

### Backend
- ✓ Validate all user inputs on server
- ✓ Rate limiting on API endpoints
- ✓ Verify wallet signatures
- ✓ Encrypt secrets before storage

### Blockchain
- ✓ Only NFT owner can transfer
- ✓ Immutable on-chain metadata
- ✓ Transaction verification

## Scalability

### Current (MVP)
- Single Next.js instance
- Supabase free tier
- Testnet only

### Phase 2
- Next.js auto-scaling
- Supabase premium with read replicas
- CDN for avatar assets
- Redis for caching

### Phase 3
- Microservices architecture
- Message queue (Bull/RabbitMQ)
- Vector DB for RAG embeddings
- IPFS for decentralized storage

## Integration Points

### Ready Player Me
- Partner API for avatar creation
- Webhook for avatar completion
- CDN for model delivery

### Sui Blockchain
- zkLogin for authentication
- Gas-less transactions (Sponsor Pool)
- Event indexing for real-time updates

### Zapier
- Webhook trigger on NPC mint
- Discord notifications
- Email confirmations
- Slack integration

### Future: AI/ML
- LLM for NPC chat (OpenAI/Claude)
- Vector embeddings (Pinecone)
- Fine-tuning on NPC personality
- Speech synthesis for audio

---

For deployment guidance, see SETUP.md
