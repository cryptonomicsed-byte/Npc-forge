# Quick Start - Mythics NPC Forge

Get up and running in 5 minutes.

## Prerequisites

- Node.js 18+ installed
- npm or yarn
- Git

## 1. Clone & Install

```bash
cd mythics-npc-forge
npm install
```

## 2. Setup Environment

Create `.env.local`:

```bash
# Quick test setup (uses mock data)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
NEXT_PUBLIC_SUI_NETWORK=testnet
NEXT_PUBLIC_MINT_COST=0.01
NEXT_PUBLIC_RPM_PARTNER_URL=https://readyplayerme.com
```

For full setup, see [SETUP.md](./SETUP.md)

## 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 4. Test the Flow

### Landing Page
- View leaderboards
- See live feed of recent NPCs
- Click "Create Your Legend"

### Create Page
1. **Avatar Step**
   - Use sample URL: `https://avatars.readyplayerme.com/1.png`
   - Click "Next: Personality →"

2. **Personality Step**
   - Enter name: "MyNPC"
   - Enter description: "My test NPC"
   - Adjust sliders (defaults work)
   - Select world sense tags
   - Add a secret
   - Click "Next: Launch →"

3. **Launch Step**
   - Click "Connect Wallet" (uses mock address)
   - Click "Mint Soul"
   - See success popup with QR code

### Dashboard
- Click "Dashboard" in header
- See your created NPCs
- Click an NPC to open chat
- Type messages and chat with NPC

### Marketplace
- Click "Marketplace" in header
- Browse listed NPCs
- Sort by price/popularity
- Filter by world sense

## Key Features to Test

✓ Landing page with leaderboards and live feed
✓ 3-step create wizard with all inputs
✓ Wallet connection (mock)
✓ NPC minting (mock transaction)
✓ Success popup with QR code
✓ Dashboard with owned NPCs
✓ Chat interface
✓ Marketplace with filtering

## Sample Data

App includes 5 sample NPCs:
- **Eldoria** - Ancient elf mage
- **Zyx** - Cyberpunk AI
- **Torvin** - Friendly dwarf
- **Cryptodragon** - Blockchain expert
- **Solaris** - Mysterious seer

All visible in leaderboard, live feed, and marketplace.

## Customize

### Change Colors

Edit `tailwind.config.ts`:

```typescript
colors: {
  glow: {
    purple: '#c084fc',    // Change these
    cyan: '#06b6d4',
    pink: '#ec4899',
  }
}
```

### Change Sample Data

Edit `src/components/LiveFeed.tsx` and `src/app/marketplace/page.tsx`:

```typescript
const SAMPLE_NPCS: NPC[] = [
  // Add your sample NPCs here
]
```

### Change Mint Cost

Edit `.env.local`:

```
NEXT_PUBLIC_MINT_COST=0.05  # Change from 0.01
```

## Build for Production

```bash
npm run build
npm start
```

## Deploy to Vercel

```bash
vercel
```

## Troubleshooting

### Port 3000 Already in Use
```bash
npm run dev -- -p 3001
```

### Module Not Found Errors
```bash
rm -rf node_modules .next
npm install
npm run dev
```

### Styling Not Applying
```bash
# Tailwind needs to rebuild
npx tailwindcss -i ./src/app/globals.css -o ./src/output.css
```

## Next Steps

1. **Connect Real Database**
   - Set up Supabase
   - Run migrations in [SETUP.md](./SETUP.md)

2. **Implement Real Minting**
   - Deploy Sui Move contract
   - Replace mock mint with actual transactions

3. **Add AI Chat**
   - Integrate OpenAI/Claude API
   - Implement RAG system

4. **Deploy to Production**
   - Set up domain
   - Configure Sui mainnet
   - Deploy to Vercel

## Documentation

- [README.md](./README.md) - Full project overview
- [SETUP.md](./SETUP.md) - Detailed setup guide
- [ARCHITECTURE.md](./ARCHITECTURE.md) - System architecture
- [SAMPLE_DATA.json](./SAMPLE_DATA.json) - Sample data structure

## Support

- Check README for features and tech stack
- See SETUP.md for database/blockchain setup
- Review ARCHITECTURE.md for system design

## Demo Mode

Everything works with mock data. To see it without setup:

1. Run `npm run dev`
2. All pages fully functional
3. No real blockchain transactions
4. No database required

Perfect for testing UI/UX and functionality before connecting real services.

---

**Happy creating! ⚔️**
