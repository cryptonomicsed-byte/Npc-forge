# Mythics NPC Forge - Sui Testnet Setup Guide

Complete guide to set up and run Mythics NPC Forge with real Sui blockchain integration on testnet.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Sui Wallet Setup](#sui-wallet-setup)
3. [API Keys & Configuration](#api-keys--configuration)
4. [Move Package Deployment](#move-package-deployment)
5. [Running the Application](#running-the-application)
6. [Testing the Full Flow](#testing-the-full-flow)
7. [Troubleshooting](#troubleshooting)

## Prerequisites

- **Node.js**: 18.x or higher
- **npm/yarn**: Package manager
- **Sui CLI**: Install via `cargo install --locked --git https://github.com/MystenLabs/sui.git --branch devnet sui`
- **Git**: For cloning and version control

## Sui Wallet Setup

### 1. Install Sui Wallet Extension

- Chrome: [Sui Wallet Extension](https://chrome.google.com/webstore/detail/sui-wallet/opnbnmnfloceeeggodlnlklilnonljao)
- Firefox: [Sui Wallet Extension](https://addons.mozilla.org/en-US/firefox/addon/sui-wallet/)

### 2. Create a Testnet Wallet

1. Open Sui Wallet extension
2. Click "Create a new wallet"
3. Save your recovery phrase securely (12-word passphrase)
4. Set a password
5. Go to Settings → Network and select **Testnet**

### 3. Get Testnet SUI Coins

Use the official Sui testnet faucet:

```bash
# Using Sui CLI
sui client faucet

# Or visit the faucet web UI
# https://faucet.testnet.sui.io/
```

Your wallet should receive 1 test SUI. You can verify by checking your wallet extension.

## API Keys & Configuration

### 1. Groq API Key

1. Sign up at [Groq Console](https://console.groq.com)
2. Go to API Keys section
3. Create a new API key
4. Copy the key (format: `gsk_...`)

### 2. Walrus Configuration

Walrus testnet endpoints are public:
- RPC: `https://walrus-testnet-rpc.allthatnode.com:8000`
- Aggregator: `https://aggregator-testnet.walrus.space`

No API key needed for testnet.

### 3. Seal Configuration

Seal testnet endpoints are public:
- Endpoint: `https://seal-testnet.mystenlabs.com`

For production, you may need to register at [Seal](https://seal.mystenlabs.com).

### 4. Supabase Setup

1. Create a project at [supabase.com](https://supabase.com)
2. Go to Settings → API
3. Copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public key` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Go to Settings → Database
5. Copy the service role key → `SUPABASE_SERVICE_ROLE_KEY`

### 5. Ready Player Me (Optional)

1. Sign up at [Ready Player Me](https://readyplayerme.com)
2. Get your partner URL from settings
3. Add to `.env.local`

### 6. Environment File

Create `.env.local`:

```bash
# Sui Configuration
NEXT_PUBLIC_SUI_NETWORK=testnet
NEXT_PUBLIC_SUI_PACKAGE_ID=0x...  # Will be filled after deploying Move package
NEXT_PUBLIC_SUI_MODULE=mythics_npc
NEXT_PUBLIC_MINT_COST=0.01

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...

# Walrus (Testnet - no keys needed)
NEXT_PUBLIC_WALRUS_ENDPOINT=https://walrus-testnet-rpc.allthatnode.com:8000
WALRUS_AGGREGATOR_ENDPOINT=https://aggregator-testnet.walrus.space

# Seal (Testnet - no keys needed)
NEXT_PUBLIC_SEAL_ENDPOINT=https://seal-testnet.mystenlabs.com

# Groq LLM
GROQ_API_KEY=gsk_...
NEXT_PUBLIC_GROQ_MODEL=llama-3-70b-versatile

# Ready Player Me (Optional)
NEXT_PUBLIC_RPM_PARTNER_URL=https://readyplayerme.com/api/partners/...
```

## Move Package Deployment

### 1. Initialize Sui

```bash
sui client new-env --alias testnet --rpc https://fullnode.testnet.sui.io:443
sui client switch --env testnet
```

### 2. Deploy the NPC Package

```bash
cd move
sui client publish --gas-budget 100000000
```

This will:
- Compile the Move package
- Deploy to Sui testnet
- Output the Package ID

### 3. Update Environment

Copy the Package ID from deployment output:

```bash
# In .env.local
NEXT_PUBLIC_SUI_PACKAGE_ID=0x...
```

### 4. Verify Deployment

```bash
# Check your packages
sui client objects

# Or view in explorer
# https://testnet.suivision.xyz/object/0x...
```

## Supabase Database Setup

### 1. Create Tables

Run these migrations in Supabase SQL Editor:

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
  personality JSONB DEFAULT '{
    "friendly": 50,
    "chatty": 50,
    "genius": 50
  }'::jsonb,
  world_sense TEXT[] DEFAULT ARRAY[]::TEXT[],
  sui_object_id TEXT,
  wallet_address TEXT,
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

-- Create indexes for performance
CREATE INDEX idx_npcs_creator_id ON npcs(creator_id);
CREATE INDEX idx_npcs_sui_object_id ON npcs(sui_object_id);
CREATE INDEX idx_conversations_user_id ON conversations(user_id);
CREATE INDEX idx_conversations_npc_id ON conversations(npc_id);
```

### 2. Enable Row Level Security (Optional)

```sql
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE npcs ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;

-- Example policy: users can only see their own NPCs
CREATE POLICY "Users can read own NPCs"
  ON npcs FOR SELECT
  USING (creator_id = auth.uid());
```

## Running the Application

### 1. Install Dependencies

```bash
npm install
# or
yarn install
```

### 2. Start Development Server

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000)

### 3. Connect Your Wallet

1. Click "Connect Wallet" in the header
2. Select your Sui Wallet
3. Approve the connection
4. You should see your wallet address and balance

## Testing the Full Flow

### Test 1: Create and Mint an NPC

1. Navigate to Create Wizard
2. **Step 1 - Avatar**: 
   - Click "Generate Avatar"
   - Customize the avatar in Ready Player Me
   - Save
3. **Step 2 - Personality**:
   - Set personality traits with sliders
   - Select world sense topics
   - Enter NPC name and description
4. **Step 3 - Launch**:
   - Click "Mint Soul"
   - Approve transaction in your wallet
   - Wait for confirmation (~10-30 seconds)
5. **Success Modal**:
   - See your minted NPC object ID
   - View on Sui Explorer
   - Share on social media

### Test 2: Chat with Your NPC

1. Go to Dashboard
2. Click on your minted NPC
3. Open the chat panel
4. Send messages
5. See AI responses from Groq LLM
6. Responses should be in your detected language

### Test 3: Marketplace

1. Go to Marketplace
2. You should see your minted NPC
3. Try listing it for sale
4. Filter and sort NPCs

### Test 4: Integration Verification

Check these features work:

- ✅ Wallet connects and shows balance
- ✅ Avatar uploads to Walrus (check blob ID in NPC details)
- ✅ Secrets encrypted via Seal (check secrets_hash in database)
- ✅ NPC mints to Sui testnet (check sui_object_id)
- ✅ Chat gets Groq responses (check conversation in database)
- ✅ Correct language detection (test with different languages)

## Troubleshooting

### Wallet Not Connecting

- Ensure Sui Wallet extension is installed
- Switch to Testnet in wallet settings
- Try disconnecting and reconnecting
- Clear browser cache and reload

### Insufficient Gas

- Request more testnet SUI via faucet
- Minimum: 0.1 SUI for safe minting

### Transaction Stuck

- Wait up to 1 minute for confirmation
- Check transaction digest in [Sui Explorer](https://testnet.suivision.xyz/)
- If still stuck, try again with fresh gas

### Walrus Upload Fails

- Check internet connection
- Verify avatar file is valid GLB format
- Check WALRUS_ENDPOINT in environment

### Seal Encryption Issues

- Ensure SEAL_ENDPOINT is correct
- Check that secrets are valid JSON

### Groq Chat Not Working

- Verify GROQ_API_KEY is valid
- Check rate limits on Groq Console
- Ensure npc context is properly formatted

### Supabase Errors

- Verify database tables are created
- Check Supabase API keys are correct
- Ensure RLS policies aren't blocking queries
- Check database connection in logs

## Production Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for:
- Vercel deployment
- Docker containerization
- Environment variable configuration
- Database migrations
- Security considerations

## Additional Resources

- [Sui Documentation](https://docs.sui.io/)
- [Sui Testnet Faucet](https://faucet.testnet.sui.io/)
- [Sui Explorer (Testnet)](https://testnet.suivision.xyz/)
- [Groq API Docs](https://console.groq.com/docs)
- [Supabase Docs](https://supabase.com/docs)
- [Walrus Docs](https://docs.walrus.space/)
- [Seal Docs](https://docs.seal.mystenlabs.com/)

## Support

- GitHub Issues: [Create an issue](https://github.com/mythics/npc-forge/issues)
- Discord: [Join community](https://discord.gg/mythics)
- Twitter: [@MythicsNPC](https://twitter.com/MythicsNPC)
