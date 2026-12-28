# ⚡ Multiverse Auction 3D

A full **3D Marvel Comics-inspired Live Multiplayer Card Auction & Arena Clash** game built for **desktop & mobile browsers**.

## ✨ Key Features
- **True 3D Multiverse Vault Arena** (Three.js + Custom GLSL Shaders):
  - Holographic iridescent foil trading cards with real 3D physical thickness & drag-to-inspect/flip
  - Hero-specific floating 3D signature artifacts (6 orbiting Infinity Gems for Thanos, Stark Arc Reactor rings for Iron Man, twin golden Eldritch Mandalas for Doctor Strange/Wong, Storm lightning shards for Thor, Chaos Reality Rings for Scarlet Witch)
  - Reactive cosmic arena floor with shockwaves, volumetric spotlights, sweeping energy pulses
  - 3D animated **Auction Gavel Slam** with hit-stop camera shake & golden starburst VFX
  - 3D Player Seat Pods with physical glowing credit chip stacks & lightning bid beams
- **Live Online Multiplayer (Cross-Phone Ready!)**:
  - **Authoritative Node.js + Socket.IO Server** (`server/index.js`) with room codes, reconnect sync, chat, and comic emotes
  - **PeerJS WebRTC P2P Fallback** built right in — even on static hosts (GitHub Pages / Vercel), friends on different phones enter the same 4-letter room code and play live!
  - One-tap **Copy Invite Link** (`?room=XXXX` auto-join) + built-in **QR Code** scanner card
  - **Quick Solo** (3 smart AI rivals with distinct personalities: Synergy, Aggressive, Sniper, Balanced) & **Pass & Play**
- **Deep Strategic Mechanics**:
  - 24 iconic hero & villain cards across 6 Factions (`AVENGERS`, `COSMIC`, `MYSTIC`, `MUTANTS`, `STREET`, `VILLAIN`) & 5 Rarities
  - **Anti-Snipe Hammer Timer** (bids under 4s reset timer to 4.5s)
  - **Classified Mystery Lots** (revealed when the hammer drops!) & **Multiverse Events** (30% Rebate, Bonus PWR, Vibranium Drop)
  - **3-Lane Squad Formation** across Stark Tower, Asgard Bridge & Sanctum Sanctorum + **Infinity Relics** shop
  - **Cinematic 3D Battle Clash** showdown with lightning, shockwaves & comic pop effects (`BOOM!`, `KRAAK!`, `POW!`, `SNAP!`)
- **Full Game Progression & Polish**:
  - Procedural **Web Audio Synthesizer** (no external MP3 failures!) + Haptic feedback on phones
  - **3D Card Vault (24)** interactive gallery with faction filters
  - LocalStorage **Player Profile, XP/Ranks, Achievements & 4 Unlockable 3D Foil Skins**
  - **PWA Manifest** (Add to Home Screen on Android & iOS)
  - Ultra-light **~1.1 MB** build (well under 1000 MB limit — loads instantaneously on 4G/5G!)

## 🚀 Run Locally
```bash
npm install
npm run start
```
Open `http://localhost:3001` (or your LAN IP like `http://192.168.x.x:3001` from phones on the same Wi-Fi!).

## 🌐 Play Online From Anywhere (Different Phones)
Deploy directly to **Render**, **Railway**, or **Fly.io** (using `npm run start` and `PORT` env var) for authoritative Socket.IO rooms — OR deploy the `dist/` folder statically to **GitHub Pages / Netlify / Vercel** and friends connect live automatically via PeerJS WebRTC using the 4-letter Room Code or QR code!
