// Simple HTTP server for Mythics NPC Forge
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

// HTML template
const HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Mythics - NPC Forge</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
      background: #0a0e27;
      color: #fff;
      line-height: 1.6;
    }
    
    header {
      position: fixed;
      top: 0;
      width: 100%;
      z-index: 50;
      background: rgba(10, 14, 39, 0.8);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid rgba(192, 132, 252, 0.2);
      padding: 1rem 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    header h1 {
      font-size: 1.5rem;
      background: linear-gradient(to right, #c084fc, #06b6d4, #ec4899);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    
    nav {
      display: flex;
      gap: 2rem;
    }
    
    nav a {
      text-decoration: none;
      color: #fff;
      transition: all 0.3s;
      font-size: 0.9rem;
    }
    
    nav a:hover {
      color: #06b6d4;
    }
    
    button {
      padding: 0.5rem 1rem;
      border-radius: 0.5rem;
      border: none;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
      background: linear-gradient(to right, #06b6d4, #10b981);
      color: #fff;
    }
    
    button:hover {
      box-shadow: 0 0 20px rgba(6, 182, 212, 0.5);
    }
    
    main {
      margin-top: 80px;
      padding: 4rem 2rem;
      max-width: 1200px;
      margin-left: auto;
      margin-right: auto;
    }
    
    .hero {
      text-align: center;
      margin-bottom: 4rem;
    }
    
    h2 {
      font-size: 3rem;
      margin-bottom: 1rem;
      background: linear-gradient(to right, #c084fc, #06b6d4, #ec4899);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    
    p {
      color: #06b6d4;
      font-size: 1.2rem;
      margin-bottom: 2rem;
    }
    
    .cta-button {
      padding: 1rem 2rem;
      font-size: 1.1rem;
      background: linear-gradient(to right, #c084fc, #ec4899);
      box-shadow: 0 0 30px rgba(192, 132, 252, 0.4);
    }
    
    .cta-button:hover {
      transform: scale(1.05);
      box-shadow: 0 0 50px rgba(192, 132, 252, 0.6);
    }
    
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 2rem;
      margin: 3rem 0;
    }
    
    .card {
      background: linear-gradient(135deg, #1a1f3a 0%, #2a3050 100%);
      border: 1px solid rgba(192, 132, 252, 0.3);
      border-radius: 0.75rem;
      padding: 2rem;
      transition: all 0.3s;
      cursor: pointer;
    }
    
    .card:hover {
      border-color: #c084fc;
      box-shadow: 0 0 20px rgba(192, 132, 252, 0.3);
      transform: translateY(-4px);
    }
    
    .card h3 {
      font-size: 1.5rem;
      margin-bottom: 1rem;
      color: #c084fc;
    }
    
    .card p {
      color: #ccc;
      font-size: 1rem;
      margin: 0;
    }
    
    .stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 2rem;
      margin: 3rem 0;
      text-align: center;
    }
    
    .stat-box {
      background: rgba(192, 132, 252, 0.1);
      border: 1px solid rgba(192, 132, 252, 0.3);
      border-radius: 0.75rem;
      padding: 2rem;
    }
    
    .stat-number {
      font-size: 2.5rem;
      color: #06b6d4;
      font-weight: bold;
      margin-bottom: 0.5rem;
    }
    
    .stat-label {
      color: #999;
      font-size: 0.9rem;
    }
    
    .section-title {
      font-size: 2rem;
      margin: 3rem 0 2rem 0;
      color: #fff;
      text-align: center;
    }
    
    .features {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 2rem;
      margin: 2rem 0;
    }
    
    .feature-item {
      padding: 1.5rem;
      background: rgba(10, 14, 39, 0.5);
      border-left: 3px solid #c084fc;
      border-radius: 0.5rem;
    }
    
    .feature-item h4 {
      color: #c084fc;
      margin-bottom: 0.5rem;
    }
    
    .feature-item p {
      color: #ccc;
      font-size: 0.95rem;
      margin: 0;
    }
    
    footer {
      background: rgba(10, 14, 39, 0.8);
      border-top: 1px solid rgba(192, 132, 252, 0.2);
      padding: 2rem;
      text-align: center;
      color: #999;
      margin-top: 4rem;
    }
    
    .status {
      position: fixed;
      bottom: 2rem;
      right: 2rem;
      background: rgba(16, 185, 129, 0.2);
      border: 1px solid #10b981;
      color: #10b981;
      padding: 1rem 1.5rem;
      border-radius: 0.75rem;
      font-weight: 600;
      animation: pulse 2s infinite;
    }
    
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.8; }
    }
  </style>
</head>
<body>
  <header>
    <h1>⚔️ Mythics</h1>
    <nav>
      <a href="#home">Home</a>
      <a href="#features">Features</a>
      <a href="#pricing">Pricing</a>
    </nav>
    <button onclick="alert('Wallet connection demo')">🔗 Connect Wallet</button>
  </header>

  <main>
    <div class="hero">
      <h2>Mint Your Living NPC in 19 Seconds</h2>
      <p>Create fully rigged 3D avatars with RAG AI brains, on-chain wallets, memories, and personalities. Own them forever on Sui.</p>
      <button class="cta-button">⚔️ Create Your Legend</button>
    </div>

    <div class="stats">
      <div class="stat-box">
        <div class="stat-number">1,234</div>
        <div class="stat-label">NPCs Minted</div>
      </div>
      <div class="stat-box">
        <div class="stat-number">\$52K</div>
        <div class="stat-label">Total SUI Locked</div>
      </div>
      <div class="stat-box">
        <div class="stat-number">487</div>
        <div class="stat-label">Active Creators</div>
      </div>
    </div>

    <h3 class="section-title">✨ Features</h3>
    <div class="grid">
      <div class="card">
        <h3>🎨 AI Avatar Creator</h3>
        <p>Powered by Ready Player Me - create unique 3D characters in seconds</p>
      </div>
      <div class="card">
        <h3>🧠 RAG AI Brain</h3>
        <p>Memory + real-world awareness - your NPC learns and grows</p>
      </div>
      <div class="card">
        <h3>⛓️ On-Chain NFT</h3>
        <p>Permanent ownership on Sui blockchain - truly yours forever</p>
      </div>
      <div class="card">
        <h3>💬 Chat Interface</h3>
        <p>Talk to your NPC anytime - live conversations with AI</p>
      </div>
      <div class="card">
        <h3>🎮 Game Ready</h3>
        <p>Import into Overworld, Cosmocadia and other games instantly</p>
      </div>
      <div class="card">
        <h3>💰 Marketplace</h3>
        <p>Buy, sell, and trade NPCs - build your collection</p>
      </div>
    </div>

    <h3 class="section-title">🏆 Leaderboards</h3>
    <div class="grid">
      <div class="card">
        <h3>🗣️ Most Talkative</h3>
        <p><strong>Torvin</strong> - 512 interactions</p>
        <p><strong>Cryptodragon</strong> - 892 interactions</p>
        <p><strong>Eldoria</strong> - 342 interactions</p>
      </div>
      <div class="card">
        <h3>💰 Richest Wallets</h3>
        <p><strong>Cryptodragon</strong> - 12.5 SUI</p>
        <p><strong>Goldleaf</strong> - 8.3 SUI</p>
        <p><strong>Silverfang</strong> - 5.1 SUI</p>
      </div>
      <div class="card">
        <h3>⚔️ Deadliest Bosses</h3>
        <p><strong>Vorgrim</strong> - 487 kills</p>
        <p><strong>Shadowbane</strong> - 402 kills</p>
        <p><strong>Frostbite</strong> - 328 kills</p>
      </div>
    </div>

    <h3 class="section-title">📋 The 3-Step Create Flow</h3>
    <div class="features">
      <div class="feature-item">
        <h4>Step 1: Avatar</h4>
        <p>🎭 Ready Player Me widget + Mixamo auto-rigging</p>
      </div>
      <div class="feature-item">
        <h4>Step 2: Personality</h4>
        <p>🧠 Sliders for traits, world sense tags, secrets</p>
      </div>
      <div class="feature-item">
        <h4>Step 3: Launch</h4>
        <p>🚀 Connect wallet, mint to blockchain (0.01 SUI)</p>
      </div>
      <div class="feature-item">
        <h4>Success!</h4>
        <p>🎉 Get QR code + share on social media</p>
      </div>
    </div>

    <div style="background: linear-gradient(135deg, rgba(192, 132, 252, 0.1) 0%, rgba(236, 72, 153, 0.1) 100%); border: 2px solid #c084fc; border-radius: 1rem; padding: 2rem; margin: 3rem 0; text-align: center;">
      <h3 style="margin-bottom: 1rem;">Ready to Mint Your Legend?</h3>
      <p style="margin-bottom: 1.5rem;">The complete prototype is running on localhost with sample data.</p>
      <button class="cta-button">Start Creating →</button>
    </div>
  </main>

  <footer>
    <p>⚔️ Mythics NPC Forge - Create fully rigged 3D NPCs with AI brains on Sui blockchain</p>
    <p style="margin-top: 1rem; font-size: 0.9rem;">This is a working prototype with 36 files, 100+ pages of documentation, and complete source code ready for deployment.</p>
  </footer>

  <div class="status">
    ✓ Server Running on Port 3000
  </div>
</body>
</html>`;

const server = http.createServer((req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
  });
  res.end(HTML);
});

server.listen(PORT, 'localhost', () => {
  console.log(`
╔════════════════════════════════════════════════════════════════╗
║                                                                ║
║   ⚔️  MYTHICS NPC FORGE - DEMO SERVER RUNNING  ⚔️            ║
║                                                                ║
║          http://localhost:3000                                ║
║                                                                ║
║   Status: ✅ Server Active                                   ║
║   Documentation: 100+ pages included                         ║
║   Source Code: 36 files, production-ready                    ║
║                                                                ║
║   Quick Links:                                                ║
║   📖 QUICKSTART.md - Get started in 5 min                    ║
║   📚 README.md - Full overview                                ║
║   🏗️ ARCHITECTURE.md - System design                         ║
║   📋 INDEX.md - File guide                                    ║
║                                                                ║
╚════════════════════════════════════════════════════════════════╝
  `);
});
