# Mythics NPC Forge - Implementation Guide

This guide explains how to integrate the new on-chain and AI features into your existing Mythics NPC Forge application.

## Files Created

### 1. **Smart Contracts**
- `move/Move.toml` - Move package configuration
- `move/sources/npc.move` - NPC minting contract

### 2. **Backend Services**
- `src/lib/seal-encryption.ts` - Secret encryption via Seal
- `src/lib/walrus-storage.ts` - Avatar upload to Walrus
- `src/lib/groq-chat.ts` - AI chat with Groq LLM
- `src/pages/api/mint.ts` - Mint endpoint
- `src/pages/api/mint/confirm.ts` - Mint confirmation endpoint
- `src/pages/api/chat.ts` - Chat endpoint

### 3. **Frontend Components**
- `src/hooks/useSuiWalletReal.ts` - Real wallet integration
- `src/components/MintSuccessModal.tsx` - Success modal with sharing
- `src/components/NPCChatPanel.tsx` - Live chat component

### 4. **Documentation**
- `TESTNET_SETUP.md` - Complete Sui testnet setup guide
- `IMPLEMENTATION_GUIDE.md` - This file

## Integration Steps

### Step 1: Update Dependencies

Add these packages to `package.json`:

```json
{
  "dependencies": {
    "form-data": "^4.0.0"
  }
}
```

Then run:
```bash
npm install
```

### Step 2: Create Supabase Tables

Run the SQL migrations from [TESTNET_SETUP.md](./TESTNET_SETUP.md#supabase-database-setup) in your Supabase SQL Editor.

### Step 3: Deploy Move Package

```bash
cd move
sui client publish --gas-budget 100000000
```

Save the Package ID for your `.env.local`.

### Step 4: Set Environment Variables

Copy `.env.example` to `.env.local` and fill in:

```bash
# Sui
NEXT_PUBLIC_SUI_NETWORK=testnet
NEXT_PUBLIC_SUI_PACKAGE_ID=0x... # From Step 3
NEXT_PUBLIC_SUI_MODULE=mythics_npc
NEXT_PUBLIC_MINT_COST=0.01

# Supabase
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...

# APIs (testnet endpoints provided)
NEXT_PUBLIC_WALRUS_ENDPOINT=https://walrus-testnet-rpc.allthatnode.com:8000
WALRUS_AGGREGATOR_ENDPOINT=https://aggregator-testnet.walrus.space
NEXT_PUBLIC_SEAL_ENDPOINT=https://seal-testnet.mystenlabs.com

# Groq
GROQ_API_KEY=gsk_...
NEXT_PUBLIC_GROQ_MODEL=llama-3-70b-versatile
```

### Step 5: Update LaunchStep Component

In `src/components/steps/LaunchStep.tsx`, replace the mock minting logic:

```tsx
import { useSuiWalletReal } from '@/hooks/useSuiWalletReal';
import { Transaction } from '@mysten/sui.js/transactions';

// In component:
const { state: walletState, signAndExecuteTransaction } = useSuiWalletReal();

const handleMint = async () => {
  try {
    // Build transaction
    const tx = new Transaction();
    
    // Call API to prepare transaction
    const response = await fetch('/api/mint', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        npcName: formData.name,
        description: formData.description,
        avatarUrl: formData.avatarUrl,
        personality: formData.personality,
        worldSense: formData.worldSense,
        secrets: formData.secrets,
        walletAddress: walletState.account?.address,
      }),
    });

    const result = await response.json();
    
    if (result.success) {
      // Sign and execute transaction
      const digest = await signAndExecuteTransaction(tx);
      
      // Confirm mint
      const confirmResponse = await fetch('/api/mint/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionDigest: digest,
          npcId: result.npcId,
          walletAddress: walletState.account?.address,
        }),
      });
      
      const confirmed = await confirmResponse.json();
      
      if (confirmed.success) {
        // Show success modal
        setShowSuccessModal(true);
      }
    }
  } catch (error) {
    console.error('Mint failed:', error);
  }
};
```

### Step 6: Update Header Wallet Connection

In `src/components/Header.tsx`, replace wallet connection:

```tsx
import { useSuiWalletReal } from '@/hooks/useSuiWalletReal';

// In component:
const { state: walletState, connect, disconnect } = useSuiWalletReal();

// Replace mock wallet UI with:
{walletState.connected ? (
  <>
    <span className="text-sm text-gray-300">
      {walletState.account?.address?.substring(0, 6)}...{walletState.account?.address?.substring(-4)}
    </span>
    <span className="text-xs text-gray-500">
      {walletState.balance?.substring(0, 5)} SUI
    </span>
    <button onClick={disconnect} className="text-red-400 hover:text-red-300">
      Disconnect
    </button>
  </>
) : (
  <button onClick={connect} className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded">
    Connect Wallet
  </button>
)}
```

### Step 7: Update Dashboard Component

In `src/app/dashboard/page.tsx`, add chat panel:

```tsx
import NPCChatPanel from '@/components/NPCChatPanel';
import { useState } from 'react';

// In component:
const [selectedNPCForChat, setSelectedNPCForChat] = useState<string | null>(null);

// In JSX:
<div className="grid grid-cols-3 gap-4">
  <div className="col-span-2">
    {/* NPC list */}
  </div>
  {selectedNPCForChat && (
    <NPCChatPanel
      npcId={selectedNPCForChat}
      npcName={selectedNPCs[selectedNPCForChat]?.name}
      npcAvatar={selectedNPCs[selectedNPCForChat]?.avatar_url}
      onClose={() => setSelectedNPCForChat(null)}
    />
  )}
</div>
```

### Step 8: Add Success Modal to LaunchStep

In `src/components/steps/LaunchStep.tsx`:

```tsx
import MintSuccessModal from '@/components/MintSuccessModal';

// In component:
const [mintedNPC, setMintedNPC] = useState<any>(null);

// After successful mint:
setMintedNPC({
  id: result.npcId,
  name: formData.name,
  description: formData.description,
  avatar_url: formData.avatarUrl,
  sui_object_id: confirmed.objectId,
  transaction_digest: digest,
});

// In JSX:
{mintedNPC && (
  <MintSuccessModal
    npc={mintedNPC}
    onClose={() => {
      setMintedNPC(null);
      router.push('/dashboard');
    }}
  />
)}
```

## Feature Integration Details

### Avatar Upload to Walrus

```typescript
import { uploadAvatarFromURL } from '@/lib/walrus-storage';

// Upload in mint flow:
const walrusBlob = await uploadAvatarFromURL(avatarUrl, npcName);
console.log(`Avatar blob ID: ${walrusBlob.blobId}`);
console.log(`Access URL: ${walrusBlob.url}`);
```

### Secret Encryption with Seal

```typescript
import { encryptSecrets, createSecretsHash } from '@/lib/seal-encryption';

// Encrypt secrets before minting:
const secrets = {
  private_key: "...",
  api_key: "...",
};

const encrypted = await encryptSecrets(secrets);
const secretsHash = createSecretsHash(encrypted);

// Store secretsHash on-chain, encrypted locally
```

### AI Chat with Auto-Language Detection

```typescript
import { chatWithNPC } from '@/lib/groq-chat';

const response = await chatWithNPC(userMessage, {
  npcName: 'Eldoria',
  personality: { friendly: 80, chatty: 70, genius: 85 },
  description: 'Ancient elf mage',
  worldSense: ['crypto', 'news'],
});

// Response is automatically:
// - In detected language
// - Personality-aware
// - Contextual to world sense
```

## Testing

### Test Minting Flow

1. Connect Sui Wallet (testnet)
2. Request testnet SUI from faucet
3. Go to Create → Launch → Mint Soul
4. Approve transaction in wallet
5. Verify in Supabase: `npcs` table has `sui_object_id` and `avatar_blob_id`
6. Verify in Walrus: Visit blob URL from `avatar_blob_id`
7. View in Sui Explorer: Use `sui_object_id`

### Test Chat Flow

1. Go to Dashboard
2. Click on minted NPC
3. Open chat panel
4. Send message
5. Verify response appears within 5 seconds
6. Check Supabase: `conversations` table has messages

## Troubleshooting

### Move Compilation Error

```bash
# Clear cache and retry
rm -rf move/.sui
cd move
sui client publish --gas-budget 100000000
```

### Groq API Rate Limited

- Wait before retrying
- Check Groq Console for usage
- May need paid tier for production

### Walrus Upload Fails

- Check file is valid GLB
- Verify internet connection
- Check endpoint in `.env.local`

### Chat Returns Empty

- Verify GROQ_API_KEY is valid
- Check API key has access to llama-3-70b
- Ensure NPC context is properly formatted

### Wallet Won't Connect

- Ensure Sui Wallet extension installed
- Switch to Testnet in wallet
- Clear browser cache
- Try different browser if persists

## Next Steps

### Phase 2 Features

- [ ] NPC memory/long-term context
- [ ] Vector embeddings for lore RAG
- [ ] IPFS integration for better persistence
- [ ] On-chain personality evolution
- [ ] Community guilds and groups
- [ ] Trading fees and royalties

### Production Deployment

- [ ] Mainnet Move contract deployment
- [ ] Production Supabase instance
- [ ] Real user authentication
- [ ] Rate limiting and DDoS protection
- [ ] Backup and disaster recovery
- [ ] Monitoring and alerting

### Security Hardening

- [ ] Backend validation of all inputs
- [ ] Rate limiting on chat endpoint
- [ ] Encrypt sensitive data at rest
- [ ] Audit smart contract
- [ ] Implement access controls
- [ ] Add API key rotation

## Support & Resources

- **GitHub Issues**: [mythics/npc-forge](https://github.com/mythics/npc-forge/issues)
- **Documentation**: See README.md and TESTNET_SETUP.md
- **Discord**: [Join community](#)
- **Sui Docs**: [https://docs.sui.io](https://docs.sui.io)
- **Groq API**: [https://console.groq.com](https://console.groq.com)

---

**Need Help?** Check the troubleshooting section or create an issue on GitHub.
