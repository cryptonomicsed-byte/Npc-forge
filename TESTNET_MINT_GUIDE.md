# Mythics NPC Forge - Testnet Mint Guide

Complete guide to mint your first NPC on Sui testnet.

## Prerequisites

- Node.js 18+
- npm or yarn
- Sui Wallet browser extension
- Testnet SUI coins (0.5 SUI minimum)

## Step 1: Install Sui Wallet

### Browser Extension
- **Chrome**: [Sui Wallet](https://chrome.google.com/webstore/detail/sui-wallet/opnbnmnfloceeeggodlnlklilnonljao)
- **Firefox**: [Sui Wallet](https://addons.mozilla.org/en-US/firefox/addon/sui-wallet/)
- **Edge**: Search "Sui Wallet" in Edge store

### Setup
1. Click "Create a new wallet"
2. Save your 12-word recovery phrase somewhere safe
3. Create a password
4. Click Settings → Network → Select "Testnet"

## Step 2: Get Testnet SUI Coins

### Method 1: Sui Faucet (Recommended)
1. Open [Sui Testnet Faucet](https://faucet.testnet.sui.io/)
2. Log in with your wallet
3. Click "Request SUI"
4. You'll receive 1 test SUI (~50 cents value)

### Method 2: Via CLI
```bash
sui client faucet
```

### Verify
- Open Sui Wallet extension
- You should see ~1 SUI in balance

## Step 3: Get Your API Keys

### Groq API Key (5 minutes)
1. Go to [Groq Console](https://console.groq.com)
2. Sign up / Log in
3. Click "API Keys" in the sidebar
4. Click "Create New API Key"
5. Copy the key (format: `gsk_...`)

### Supabase Keys (10 minutes)
1. Go to [Supabase](https://supabase.com)
2. Sign up / Log in
3. Create a new project (or use existing)
4. Go to Settings → API
5. Copy:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`

### Walrus & Seal
- Walrus testnet is public (no keys needed)
- Seal testnet is public (no keys needed)

## Step 4: Setup Your Environment

### Clone and Install
```bash
git clone <repo-url>
cd mythics-npc-forge
npm install
```

### Configure Environment
```bash
cp .env.example .env.local
```

Edit `.env.local`:
```bash
# Sui
NEXT_PUBLIC_SUI_NETWORK=testnet
NEXT_PUBLIC_SUI_PACKAGE_ID=0x... # Your Move package ID (see Step 5)

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Groq
GROQ_API_KEY=gsk_...
NEXT_PUBLIC_GROQ_MODEL=llama-3.3-70b-versatile
```

## Step 5: Deploy Move Package

### Install Sui CLI
```bash
cargo install --locked --git https://github.com/MystenLabs/sui.git --branch testnet sui
```

### Deploy to Testnet
```bash
cd move
sui client publish --gas-budget 100000000
```

### Get Package ID
From the output, find:
```
Published Objects:
  ID: 0x... <- This is your PACKAGE_ID
```

Update in `.env.local`:
```bash
NEXT_PUBLIC_SUI_PACKAGE_ID=0x...
```

## Step 6: Setup Supabase Database

### Create Tables
Go to Supabase dashboard → SQL Editor → paste this:

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sui_address TEXT UNIQUE NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- NPCs table
CREATE TABLE npcs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  avatar_url TEXT,
  avatar_blob_id TEXT,
  secrets_hash TEXT,
  personality JSONB DEFAULT '{"friendly": 50, "chatty": 50, "genius": 50}'::jsonb,
  world_sense TEXT[] DEFAULT ARRAY[]::TEXT[],
  sui_object_id TEXT,
  transaction_digest TEXT,
  marketplace_price NUMERIC DEFAULT 0,
  is_listed BOOLEAN DEFAULT FALSE,
  interaction_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Conversations table
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  npc_id UUID REFERENCES npcs(id) ON DELETE CASCADE,
  messages JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_npcs_creator_id ON npcs(creator_id);
CREATE INDEX idx_npcs_sui_object_id ON npcs(sui_object_id);
CREATE INDEX idx_conversations_user_id ON conversations(user_id);
CREATE INDEX idx_conversations_npc_id ON conversations(npc_id);
```

## Step 7: Run the Application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Step 8: Mint Your First NPC

### Connect Wallet
1. Click "Connect Wallet" button
2. Select Sui Wallet extension
3. Approve the connection
4. You should see your address and balance

### Create NPC
1. Click "Create" or "Create Wizard"
2. **Step 1 - Avatar**:
   - Generate or upload avatar
   - Customize appearance
   - Click "Save Avatar"
3. **Step 2 - Personality**:
   - Adjust personality sliders:
     - Friendly: 0-100 (Hostile to Friendly)
     - Chatty: 0-100 (Quiet to Chatty)
     - Genius: 0-100 (Naive to Genius)
   - Select world sense topics (crypto, news, weather, sports)
   - Enter NPC name and description
   - Click "Continue"
4. **Step 3 - Launch**:
   - Review details
   - Click "Mint Soul"
   - Approve transaction in Sui Wallet
   - Wait 10-30 seconds for confirmation

### Success!
- See success modal with:
  - NPC preview
  - Sui Object ID
  - Sui Explorer link
  - QR code for importing to games
  - Share buttons

## Step 9: Verify On-Chain

### Via Explorer
1. From success modal, click "View on Explorer"
2. Or visit: `https://testnet.suivision.xyz/object/{OBJECT_ID}`
3. Verify NPC is on-chain with personality traits

### Via Dashboard
1. Click "Dashboard"
2. See your minted NPC
3. Click to view details
4. Open chat panel and send a message
5. Get AI response in your language

## Step 10: Chat with Your NPC

### Send Message
1. On Dashboard, click your NPC
2. Open chat panel (right side)
3. Type a message in any language
4. Click send (→)
5. Get AI response within 2-5 seconds

### Features
- Auto-language detection
- Personality-aware responses
- Multi-language support (English, Spanish, French, German, Japanese, Chinese)
- Conversation memory

## Troubleshooting

### Wallet Won't Connect
- Make sure Sui Wallet extension is installed
- Switch to Testnet in wallet settings
- Try disconnecting and reconnecting
- Clear browser cache if needed

### Insufficient Gas
- You need at least 0.5 SUI
- Request more from faucet at [faucet.testnet.sui.io](https://faucet.testnet.sui.io/)
- Wait a few seconds for coins to arrive

### Transaction Fails
- Check you have enough gas
- Try again with fresh page refresh
- Check transaction on Explorer for error details

### Avatar Upload Fails
- Check file is valid GLB format
- File size should be under 50MB
- Check internet connection

### Chat Not Responding
- Verify GROQ_API_KEY is valid
- Check API key hasn't hit rate limits
- Ensure NPC was created successfully

### Object ID Shows "pending"
- This is normal if transaction is slow
- Check Explorer with transaction digest
- Refresh page after a few seconds

## Performance Tips

1. **Fast Minting**: Avatar upload takes 2-5s, mint takes 10-30s total
2. **Chat Speed**: Groq responses typically 2-5s
3. **Wallet**: Keep extension open during transactions
4. **Network**: Use stable internet connection

## What's Next?

After minting:
- [ ] Chat with your NPC
- [ ] List on marketplace
- [ ] Share NPC with friends (QR code)
- [ ] Import to games (Overworld, Cosmocadia)
- [ ] Check Explorer for on-chain data

## Common Questions

**Q: Can I change personality after minting?**
A: Not yet. Plan to add editing in Phase 2.

**Q: Is my NPC permanent?**
A: Yes! It's stored on-chain on Sui testnet permanently.

**Q: Can I trade my NPC?**
A: Phase 2 feature coming soon with marketplace.

**Q: What if I lose my wallet?**
A: Use your recovery phrase to restore wallet. NPC is on-chain.

**Q: Can I mint multiple NPCs?**
A: Yes! Create as many as you want (need gas for each).

## Resources

- **Sui Docs**: https://docs.sui.io/
- **Sui Explorer**: https://testnet.suivision.xyz/
- **Groq API**: https://console.groq.com/docs
- **Supabase**: https://supabase.com/docs
- **Walrus**: https://docs.walrus.space/
- **Sui CLI**: https://docs.sui.io/guides/developer/getting-started/sui-install

## Support

- GitHub Issues: [Create issue](https://github.com/mythics/npc-forge)
- Discord: Join community
- Twitter: @MythicsNPC

---

**Ready?** Start at Step 1 and you'll have your first NPC minted in ~60 minutes!

**Have questions?** Check Troubleshooting or create an issue on GitHub.

Mint your NPC. Own it forever. 🚀✨
