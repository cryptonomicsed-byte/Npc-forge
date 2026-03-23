![Version](https://img.shields.io/badge/version-v1.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Layer](https://img.shields.io/badge/layer-Agentic-blueviolet)
# Mythics - NPC Forge

Mint your living NPC in 19 seconds. Create fully rigged 3D avatars with RAG AI brains, on-chain wallets, memories, and personalities. Own them forever on Sui.

## Features

- **🎨 AI Avatar Creator**: Powered by Ready Player Me with auto-rigging via Mixamo
- **🧠 Groq LLM Brain**: Llama 3.3 70B powered intelligent NPC chat with personality
- **⛓️ On-Chain NFT**: Permanent ownership as Sui blockchain NFTs
- **💬 Real-time Chat**: Live conversations with AI-powered NPCs
- **🎮 Game Ready**: Import into Overworld, Cosmocadia, and other games
- **💰 Marketplace**: Buy, sell, and trade NPCs
- **🔐 Sui Wallet Auth**: Real wallet integration with testnet support
- **📦 Walrus Storage**: Decentralized avatar storage on Walrus
- **🔒 Seal Encryption**: Encrypted NPC secrets on-chain
- **🌍 Multilingual**: Auto-detect and respond in player's language

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS with dark fantasy theme
- **3D/Animation**: Three.js, Framer Motion
- **Blockchain**: Sui SDK, Dapp Kit, Walrus SDK
- **Backend**: Supabase (PostgreSQL)
- **Storage**: Walrus (decentralized)
- **Encryption**: Seal (on-chain secrets)
- **AI/LLM**: Groq (Llama 3 70B)

## Quick Start - Mint Your First NPC in 60 Minutes

👉 **[COMPLETE TESTNET MINT GUIDE](./TESTNET_MINT_GUIDE.md)** ← Start here!

### Prerequisites

- Node.js 18+
- npm or yarn
- Sui Wallet browser extension
- Testnet SUI coins (0.5 minimum)

### Installation

```bash
npm install
```

### Environment Setup

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

**Required environment variables:**

#### Sui Testnet
- `NEXT_PUBLIC_SUI_NETWORK=testnet`
- Get testnet SUI: Use [Sui Testnet Faucet](https://testnet.suiscan.xyz/faucet) or Discord #faucet channel
- `NEXT_PUBLIC_SUI_PACKAGE_ID`: Your deployed Move package ID

#### Supabase
- `NEXT_PUBLIC_SUPABASE_URL`: [Create project](https://app.supabase.com)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Found in project settings
- `SUPABASE_SERVICE_ROLE_KEY`: For server-side operations

#### Walrus (Storage)
- `NEXT_PUBLIC_WALRUS_ENDPOINT=https://walrus-testnet-rpc.allthatnode.com:8000`
- [Walrus Testnet RPC](https://docs.walrus.space/usage/testnet) for decentralized avatar storage

#### Seal (Encryption)
- `NEXT_PUBLIC_SEAL_ENDPOINT=https://seal-testnet.mystenlabs.com`
- Encrypts NPC secrets on-chain

#### Groq (AI Chat)
- `GROQ_API_KEY`: Get free API key at [console.groq.com](https://console.groq.com)
- `NEXT_PUBLIC_GROQ_MODEL=llama-3.3-70b-versatile` (default - multilingual)

#### Ready Player Me
- `NEXT_PUBLIC_RPM_PARTNER_URL`: [Create partner account](https://readyplayerme.com)

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/                    # Next.js app router pages
│   ├── page.tsx           # Landing page
│   ├── create/            # Create wizard
│   ├── dashboard/         # User dashboard with AI chat
│   └── marketplace/       # Marketplace
├── components/            # React components
│   ├── Header.tsx
│   ├── NPCCard.tsx
│   ├── CreateWizard.tsx
│   ├── Leaderboard.tsx
│   ├── LiveFeed.tsx
│   └── steps/             # Create wizard steps
├── hooks/                 # Custom hooks
│   └── useSuiWallet.ts    # Wallet integration with balance
├── lib/                   # Utilities & integrations
│   ├── supabase.ts       # Database client
│   ├── sui-wallet.ts     # Sui blockchain utilities
│   ├── walrus.ts         # Decentralized storage
│   ├── seal.ts           # Encryption service
│   └── groq-ai.ts        # Llama 3 AI chat
├── pages/api/            # API routes
│   ├── npcs.ts           # NPC CRUD
│   ├── mint-npc.ts       # On-chain minting (Walrus + Seal)
│   └── chat-npc.ts       # Groq-powered AI chat
└── styles/               # Global styles
```

## Database Schema

### Users
- `id` (UUID, primary key)
- `sui_address` (text, unique)
- `display_name` (text)
- `avatar_url` (text)
- `created_at` (timestamp)
- `updated_at` (timestamp)

### NPCs
- `id` (UUID, primary key)
- `creator_id` (UUID, foreign key to users)
- `name` (text)
- `description` (text)
- `avatar_url` (text)
- `animation_urls` (text[])
- `personality` (jsonb) - {friendly: 0-100, chatty: 0-100, genius: 0-100}
- `world_sense` (text[]) - Weather Oracle, Crypto Whisperer, News Junkie, Sports Sage
- `secrets` (text, encrypted)
- `sui_object_id` (text, unique)
- `wallet_address` (text)
- `transaction_digest` (text)
- `marketplace_price` (numeric)
- `is_listed` (boolean)
- `interaction_count` (bigint)
- `created_at` (timestamp)
- `updated_at` (timestamp)

### Conversations
- `id` (UUID, primary key)
- `user_id` (UUID, foreign key to users)
- `npc_id` (UUID, foreign key to npcs)
- `messages` (jsonb)
- `created_at` (timestamp)
- `updated_at` (timestamp)

## Minting Flow

1. **Avatar Creation**: User creates avatar via Ready Player Me
2. **Personality Setup**: Configure personality traits, world sense, secrets
3. **Wallet Connection**: Connect Sui wallet (testnet)
4. **Encryption**: Secrets encrypted via Seal, avatar uploaded to Walrus
5. **Mint Transaction**: Pay 0.01 SUI to mint NFT on-chain
6. **Storage**: NPC stored on Sui blockchain with Walrus references
7. **Success**: Get QR code for game import + share buttons

## Testnet Setup Instructions

### 1. Get Testnet SUI Coins

```bash
# Option A: Use Sui CLI
sui client faucet

# Option B: Discord Faucet
# Join https://discord.gg/sui and use /faucet command in #faucet channel

# Option C: Web Faucet
# https://testnet.suiscan.xyz/faucet
```

### 2. Create Supabase Project

1. Go to https://app.supabase.com
2. Click "New project"
3. Name: "mythics-npc-forge"
4. Password: Generate a strong one
5. Copy your project URL and anon key to `.env.local`

### 3. Create Groq API Key

1. Visit https://console.groq.com
2. Sign up or login
3. Create new API key
4. Add to `.env.local` as `GROQ_API_KEY`

### 4. Deploy Move Contract (Optional for Testnet)

```bash
# Install Sui CLI
brew install sui-cli  # macOS
# or follow https://docs.sui.io/guides/developer/getting-started

# Create Move package
sui move new mythics_npc

# Deploy to testnet
cd mythics_npc
sui client publish --gas-budget 30000000

# Copy the package ID to .env.local
NEXT_PUBLIC_SUI_PACKAGE_ID=0x...
```

### 5. Configure Ready Player Me

1. Go to https://readyplayerme.com
2. Create partner account
3. Copy partner URL to `.env.local`

## Integration Points

### Ready Player Me
- Partner URL for avatar creation
- Auto-rig with Mixamo animations
- Avatar URL export

### Sui Blockchain
- zkLogin for wallet-only auth
- NFT minting via Sui Move contract
- On-chain metadata storage

### Zapier (Backend Ready)
- Trigger workflows on NPC mint
- Webhook for backend processing
- Discord notifications
- Email confirmations

## Sample Data

The app includes pre-loaded sample NPCs for testing:
- **Eldoria**: Ancient elf mage (95% genius, cryptic)
- **Zyx**: Cyberpunk AI (88% genius, poker-faced)
- **Torvin**: Friendly dwarf (92% friendly, talkative)
- **Cryptodragon**: Blockchain expert (98% genius)

## Development Notes

### Mock Authentication
Currently uses localStorage for wallet address. Replace with actual Sui wallet integration:

```typescript
// In useSuiWallet.ts
if ((window as any).suiWallet) {
  const result = await (window as any).suiWallet.requestPermissions()
}
```

### Mock Minting
Minting currently returns simulated transaction results. Connect to actual Sui transactions:

```typescript
// In LaunchStep.tsx
// Replace with actual Sui contract call
const tx = await suiClient.signAndExecuteTransaction({...})
```

### Encryption
Secrets field is currently stored in plain text. Encrypt before storage:

```typescript
// TODO: Implement encryption
const encryptedSecrets = await encrypt(npcData.secrets, userPublicKey)
```

## Deployment

### Vercel (Recommended)

```bash
vercel
```

### Docker

```bash
docker build -t mythics .
docker run -p 3000:3000 mythics
```

## Future Enhancements

- [ ] Full Sui smart contract integration
- [ ] IPFS storage for avatars and animations
- [ ] Advanced RAG system with vector embeddings
- [ ] Real-time AI chat with streaming
- [ ] NFT marketplaces integration
- [ ] Leaderboard rankings
- [ ] Guilds and communities
- [ ] NPC evolution system
- [ ] Multi-player quests
- [ ] Custom world sense plugins

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT - See LICENSE file for details

## Support

- GitHub Issues: [Create an issue](https://github.com/mythics/npc-forge/issues)
- Discord: [Join our community](#)
- Twitter: [@MythicsNPC](#)

## Roadmap

- **Q1 2024**: Alpha launch on testnet
- **Q2 2024**: Ready Player Me integration complete
- **Q3 2024**: Marketplace MVP
- **Q4 2024**: Mainnet launch

---

**Built with 🔮 for creators who want to mint legends.**

## The Agent Wallet Tooling

NPC Forge provides open tooling for managing Non-Player Character (NPC) agent wallets and digital identities within the Technosis ecosystem. It simplifies the creation, configuration, and secure storage of agent-specific credentials and on-chain assets.


---

## Part of the Technosis Sovereign Ecosystem

This component is an open utility for a larger architecture for creating and coordinating sovereign AI. For more information, see the [organism-core repository](https://github.com/Bino-Elgua/organism-core).

Àṣẹ.
