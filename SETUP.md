# Setup Guide - Mythics NPC Forge

## 1. Database Setup (Supabase)

### Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Copy your `Project URL` and `Anon Key`

### Run Database Migrations

Execute these SQL commands in your Supabase SQL editor:

```sql
-- Create users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sui_address TEXT UNIQUE NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create NPCs table
CREATE TABLE npcs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  avatar_url TEXT,
  animation_urls TEXT[],
  personality JSONB DEFAULT '{"friendly":50,"chatty":50,"genius":50}',
  world_sense TEXT[],
  secrets TEXT,
  sui_object_id TEXT UNIQUE,
  wallet_address TEXT,
  transaction_digest TEXT,
  marketplace_price NUMERIC,
  is_listed BOOLEAN DEFAULT FALSE,
  interaction_count BIGINT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create conversations table
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  npc_id UUID NOT NULL REFERENCES npcs(id) ON DELETE CASCADE,
  messages JSONB DEFAULT '[]',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_npcs_creator_id ON npcs(creator_id);
CREATE INDEX idx_npcs_is_listed ON npcs(is_listed);
CREATE INDEX idx_conversations_user_id ON conversations(user_id);
CREATE INDEX idx_conversations_npc_id ON conversations(npc_id);
```

## 2. Sui Setup

### Install Sui CLI

```bash
# macOS
brew install sui

# Linux
curl -fsSL https://docs.sui.io/guides/developer/getting-started/sui-install | bash
```

### Create Sui Testnet Wallet

```bash
sui client new
```

Get testnet SUI coins:
1. Go to [Discord Sui Faucet](https://discord.gg/sui)
2. Use `!faucet <your-address>`

### Deploy Move Contract

Create `sources/mythics_npc.move`:

```move
module mythics::npc_forge {
    use sui::object::{Self, UID};
    use sui::tx_context::TxContext;

    public struct NPC has key, store {
        id: UID,
        name: String,
        description: String,
        avatar_url: String,
        personality: Personality,
        wallet: address,
    }

    public struct Personality has store, copy {
        friendly: u8,
        chatty: u8,
        genius: u8,
    }

    public fun mint_npc(
        name: String,
        description: String,
        avatar_url: String,
        friendly: u8,
        chatty: u8,
        genius: u8,
        ctx: &mut TxContext,
    ): NPC {
        let npc = NPC {
            id: object::new(ctx),
            name,
            description,
            avatar_url,
            personality: Personality {
                friendly,
                chatty,
                genius,
            },
            wallet: tx_context::sender(ctx),
        };
        npc
    }
}
```

Deploy:

```bash
cd move
sui move publish --gas-budget 30000000
```

Save the returned package ID to `.env.local`:

```
NEXT_PUBLIC_SUI_PACKAGE_ID=0x...
```

## 3. Ready Player Me Setup

1. Go to [readyplayerme.com](https://readyplayerme.com)
2. Create a partner account
3. Get your partner URL
4. Add to `.env.local`:

```
NEXT_PUBLIC_RPM_PARTNER_URL=https://readyplayerme.com/api/partners/...
```

## 4. Zapier Integration (Optional)

### Create Zapier Webhook

1. Create a Zap with "Webhooks by Zapier" as trigger
2. Get your webhook URL
3. In the mint API, POST to this URL:

```typescript
// In src/pages/api/mint.ts
await fetch(process.env.ZAPIER_WEBHOOK_URL, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    npcName: npcData.name,
    creatorAddress: walletAddress,
    suiObjectId,
    transactionDigest,
  }),
})
```

## 5. Environment Variables

Create `.env.local`:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Sui
NEXT_PUBLIC_SUI_NETWORK=testnet
NEXT_PUBLIC_SUI_PACKAGE_ID=0x...
NEXT_PUBLIC_SUI_MODULE=mythics_npc
NEXT_PUBLIC_MINT_COST=0.01

# Ready Player Me
NEXT_PUBLIC_RPM_PARTNER_URL=https://...

# Zapier (optional)
ZAPIER_WEBHOOK_URL=https://hooks.zapier.com/...
```

## 6. Local Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## 7. Testing

### Test Create Flow

1. Navigate to `/create`
2. Enter avatar URL: `https://avatars.readyplayerme.com/test.glb`
3. Fill personality form
4. Click "Mint Soul" (uses mock transaction)

### Test Dashboard

1. Connect wallet (uses mock address)
2. See sample NPCs
3. Chat with NPC

### Test Marketplace

1. Browse all listed NPCs
2. Filter by world sense
3. Sort by price/popularity

## 8. Deployment

### Vercel

```bash
npm run build
vercel
```

### Docker

```bash
docker build -t mythics .
docker run -p 3000:3000 mythics
```

## 9. Troubleshooting

### Supabase Connection Error
- Verify URL and anon key are correct
- Check CORS settings in Supabase dashboard

### Sui Wallet Not Connecting
- Ensure Sui Wallet extension is installed
- Switch to testnet in wallet settings
- Make sure you have testnet SUI coins

### Avatar Not Loading
- Verify Ready Player Me URL format
- Check image proxy settings in next.config.js

### Build Errors
- Delete `node_modules` and `.next`
- Run `npm install` again
- Clear npm cache: `npm cache clean --force`

## Next Steps

1. **Implement Real Minting**: Connect to actual Sui transactions
2. **Add Encryption**: Secure secrets field before storage
3. **Enable IPFS**: Store avatars and metadata on IPFS
4. **Build RAG System**: Integrate vector embeddings for AI brain
5. **Add Streaming Chat**: Real-time AI responses
6. **Connect Marketplaces**: Integrate with Magic Eden or other platforms

---

Need help? Check the README.md or create an issue on GitHub.
