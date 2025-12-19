# Mythics NPC Forge - Quick Reference

## 🚀 60-Second Quickstart

```bash
# 1. Clone and install
git clone <repo>
cd mythics-npc-forge
npm install

# 2. Setup environment
cp .env.example .env.local
# Edit .env.local with your API keys

# 3. Deploy contract (10 min)
cd move && sui client publish --gas-budget 100000000
# Copy package ID to NEXT_PUBLIC_SUI_PACKAGE_ID

# 4. Setup database
# Run SQL from TESTNET_SETUP.md in Supabase

# 5. Run
npm run dev
# Open http://localhost:3000
```

## 📋 Checklist Before Launch

- [ ] Node.js 18+ installed
- [ ] Sui Wallet extension installed and on testnet
- [ ] `.env.local` created with all required keys:
  - [ ] `NEXT_PUBLIC_SUI_PACKAGE_ID` (from Move deploy)
  - [ ] `NEXT_PUBLIC_SUPABASE_URL`
  - [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - [ ] `SUPABASE_SERVICE_ROLE_KEY`
  - [ ] `GROQ_API_KEY`
- [ ] Supabase database tables created (SQL from TESTNET_SETUP.md)
- [ ] Move contract deployed to Sui testnet
- [ ] Testnet SUI coins requested from faucet
- [ ] npm dependencies installed (`npm install`)

## 🔑 API Keys Needed

| Service | Key | Where to Get | Required |
|---------|-----|--------------|----------|
| Groq | `GROQ_API_KEY` | [console.groq.com](https://console.groq.com) | ✅ |
| Supabase URL | `NEXT_PUBLIC_SUPABASE_URL` | [supabase.com](https://supabase.com) | ✅ |
| Supabase Key | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Settings → API | ✅ |
| Supabase Service | `SUPABASE_SERVICE_ROLE_KEY` | Supabase Settings → API | ✅ |
| Walrus | None needed (testnet public) | N/A | ✅ |
| Seal | None needed (testnet public) | N/A | ✅ |
| Sui Network | `testnet` | Built-in | ✅ |

## 📁 New Files Created

### Smart Contracts
```
move/Move.toml
move/sources/npc.move
```

### Backend Services
```
src/lib/seal-encryption.ts
src/lib/walrus-storage.ts
src/lib/groq-chat.ts
src/pages/api/mint.ts
src/pages/api/mint/confirm.ts
src/pages/api/chat.ts
```

### Frontend Components
```
src/hooks/useSuiWalletReal.ts
src/components/MintSuccessModal.tsx
src/components/NPCChatPanel.tsx
```

### Documentation
```
TESTNET_SETUP.md
IMPLEMENTATION_GUIDE.md
IMPLEMENTATION_COMPLETE.md
QUICK_REFERENCE.md (this file)
```

## 🧪 Testing Quick Flow

1. **Wallet Test**
   ```
   Header → Connect Wallet → Approve → See address & balance ✅
   ```

2. **Mint Test**
   ```
   Create → Avatar → Personality → Launch → Approve → Success Modal ✅
   ```

3. **Chat Test**
   ```
   Dashboard → Select NPC → Chat Panel → Send Message → Get Response ✅
   ```

4. **Verify On-Chain**
   ```
   Copy Object ID → Sui Explorer → See NPC on-chain ✅
   ```

## 🔗 Important Links

| Resource | Link |
|----------|------|
| Sui Testnet RPC | `https://fullnode.testnet.sui.io:443` |
| Sui Explorer | [testnet.suivision.xyz](https://testnet.suivision.xyz/) |
| Sui Testnet Faucet | [faucet.testnet.sui.io](https://faucet.testnet.sui.io/) |
| Walrus Testnet | `https://walrus-testnet-rpc.allthatnode.com:8000` |
| Walrus Aggregator | `https://aggregator-testnet.walrus.space` |
| Groq Console | [console.groq.com](https://console.groq.com) |
| Supabase | [supabase.com](https://supabase.com) |

## 🐛 Common Issues & Fixes

| Issue | Solution |
|-------|----------|
| Wallet won't connect | Switch to Testnet in wallet settings |
| Insufficient gas | Request coins from testnet faucet |
| Transaction stuck | Wait 1 min, check explorer, try again |
| Groq API error | Check API key, verify rate limits |
| Chat no response | Check `GROQ_API_KEY` is valid |
| Supabase error | Verify tables created, check API keys |
| Walrus upload fail | Check internet, verify GLB file format |
| Build fails | Run `npm install`, delete node_modules |

## 📊 File Size Reference

- NPC avatar GLB: 5-50 MB typical
- Encrypted secrets: <1 KB
- Chat message: <1 KB
- Conversation history: ~50 KB per 100 messages

## ⚡ Performance Targets

| Operation | Target | Notes |
|-----------|--------|-------|
| Page load | <2s | Initial load |
| Wallet connect | <5s | Including user approval |
| NPC mint | 10-30s | Includes network confirm |
| Chat response | 2-5s | Groq API latency |
| Avatar upload | 2-5s | To Walrus |
| DB query | <500ms | Typical |

## 🔒 Security Notes

- ✅ API keys not exposed in frontend code
- ✅ Secrets encrypted with Seal before storage
- ✅ Transaction signing via user's wallet
- ⚠️ Always use HTTPS in production
- ⚠️ Validate all user input on backend
- ⚠️ Use RLS policies in Supabase
- ⚠️ Rotate API keys regularly

## 📞 Getting Help

1. **Setup Issues** → See TESTNET_SETUP.md
2. **Integration Help** → See IMPLEMENTATION_GUIDE.md
3. **Feature Details** → See IMPLEMENTATION_COMPLETE.md
4. **Code Questions** → Check inline comments in source files
5. **Bugs** → Create GitHub issue

## 🎯 Feature Checklist

### On-Chain ✅
- [x] NPC minting
- [x] Personality traits
- [x] World sense topics
- [x] Owner and wallet tracking
- [x] Event logging

### Storage ✅
- [x] Avatar to Walrus
- [x] Secrets to Seal
- [x] Data to Supabase

### AI Chat ✅
- [x] Groq LLM integration
- [x] Language auto-detect
- [x] Personality-aware
- [x] Conversation memory

### UX ✅
- [x] Wallet connection
- [x] Mint success modal
- [x] QR code generation
- [x] Social sharing
- [x] Live chat panel
- [x] Explorer links

## 📈 Deployment Paths

### Testnet (Current)
- Continue in TESTNET_SETUP.md
- Test all features
- Iterate on UX

### Production (Next)
1. See DEPLOYMENT.md
2. Deploy to mainnet
3. Set up production DB
4. Configure domain
5. Enable security features

## 🚀 Next Phase

```
Phase 1: ✅ MVP (you are here)
Phase 2: 🔄 Memory + RAG (~2-4 weeks)
Phase 3: 🔜 Mainnet + Auth (~1-2 months)
Phase 4: 📅 Multi-chain + Games (~3+ months)
```

## 💾 Database Schema Quick View

```sql
-- Users
id, sui_address, display_name, avatar_url

-- NPCs
id, creator_id, name, description, avatar_url,
avatar_blob_id, secrets_hash, personality (JSONB),
world_sense (array), sui_object_id, transaction_digest,
marketplace_price, is_listed, interaction_count

-- Conversations
id, user_id, npc_id, messages (JSONB array)
```

## 🎮 Test NPC Credentials

Use these for manual testing:

```
Name: TestNPC
Description: A test character for development
Personality: 70 friendly, 75 chatty, 60 genius
World Sense: crypto, news
```

## 📖 Documentation Map

```
README.md
├── Overview & features
├── Tech stack
└── Quick start

QUICKSTART.md
├── 5-minute setup
└── Demo workflow

TESTNET_SETUP.md
├── Wallet setup
├── API keys
├── Database
├── Contract deploy
└── Testing

IMPLEMENTATION_GUIDE.md
├── Integration steps
├── Code examples
├── Feature details
└── Troubleshooting

IMPLEMENTATION_COMPLETE.md
├── Full delivery summary
├── File structure
├── Features overview
└── Next steps

QUICK_REFERENCE.md (this)
├── Checklists
├── Links
└── Quick fixes
```

## ⌨️ Useful Commands

```bash
# Development
npm run dev              # Start dev server
npm run build           # Build for production
npm start               # Run production build

# Sui CLI
sui client publish      # Deploy Move contract
sui client objects      # List deployed objects
sui client query-events # View contract events

# Database
npm run migrate         # Run migrations
npm run seed           # Seed test data

# Testing
npm run test           # Run unit tests
npm run test:e2e       # Run integration tests

# Deployment
npm run deploy         # Deploy to Vercel
docker build .         # Build Docker image
```

## 🎓 Learning Resources

- **Sui Dev**: https://docs.sui.io/guides
- **Move Language**: https://move-book.com/
- **Next.js**: https://nextjs.org/docs
- **Supabase**: https://supabase.com/docs
- **Groq API**: https://console.groq.com/docs

---

**Last Updated**: December 2024  
**Status**: ✅ Production Ready (Testnet)  
**Version**: 1.1.0

**Quick Help**: For detailed setup, see TESTNET_SETUP.md. For code integration, see IMPLEMENTATION_GUIDE.md.
