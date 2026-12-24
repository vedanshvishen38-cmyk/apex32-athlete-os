# APEX 32 — Solo Leveling NBA Player System & Elite Athletic Engine

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![PWA Ready](https://img.shields.io/badge/PWA-Progressive%20Web%20App-blueviolet)](https://web.dev/progressive-web-apps/)
[![Zero-Build Vanilla ES6+](https://img.shields.io/badge/Vanilla-ES6%2B%20Zero%20Build-success)](https://developer.mozilla.org/)

**APEX 32** is an offline-first, zero-build Progressive Web App (PWA) that gamifies athletic transformation, vertical jump mastery, academic exam planning, and nutrition using a **Solo Leveling RPG engine**. 

Designed for basketball guards and serious athletes who demand elite athletic development without server dependencies or app store friction.

---

## 🚀 Core Features

1. **Solo Leveling RPG Player System**
   - Gamified attribute leveling (`STR`, `AGI`, `VIT`, `INT`, `PER`) driven by workouts, daily habits, diet compliance, and study hours.
   - Dynamic hunter rank progression (E-Rank to Shadow Monarch) with streak tracking and penalty zones.

2. **5-Method Isometric S&C Engine**
   - 32-week periodized progression featuring rotating isometric training protocols (Yielding Isometrics, Overcoming Isometrics, Accel-Decel Blends, Functional Isometrics).
   - Patellar Tendon Gate: Real-time pain sliders (>3/10) that automatically swap high-impact jumps for tendon-safe rehab protocols (Spanish Squats, Wall Sits).

3. **MediaPipe Camera Jump, Velocity-RPE & Court Tracker**
   - Browser-based computer vision for vertical jump measurement, bar velocity RPE estimation, and court shooting zone tracking (Paint, Mid-Range, Corner 3, Wing 3, Top 3, FT).

4. **Hybrid Open Food Facts + USDA Diet Logger**
   - 100+ local Indian athlete food items + live hybrid API search combining Open Food Facts and USDA databases.
   - Smart macro tracking (Calories, Protein, Carbs, Fats, Fiber) with budget Indian athlete meal packs and hydration meters.

5. **Adaptive Exam Study Planner & Focus Timers**
   - Interactive study quest wizard for competitive exams (JEE, NEET, SAT, Boards, College).
   - Auto-rescheduler for missed tasks, 90-minute hard cap timers for gym sessions, and 20-20-20 eye/posture guards.

---

## 🛠️ Tech Stack

- **Frontend:** Pure Vanilla JavaScript (ES6+), Modern CSS3 (Grid, Flexbox, Custom Properties, Glassmorphism).
- **Storage:** LocalStorage (`apex32_public_v1_` namespace) with zero personal data hardcoded.
- **PWA:** Service Worker (`sw.js`) and Web Manifest for complete offline functionality and installability.
- **Build System:** **Zero Build Step** — no npm, webpack, or vite required. Open `index.html` directly or serve via any static web server.

---

## ⚡ 60-Second Deployment Guide

### Option 1: GitHub Pages (Recommended)
1. Fork or push this repository to GitHub.
2. Go to your repository **Settings > Pages**.
3. Set the source branch to `main` (root `/`).
4. Access your live app instantly at `https://<your-username>.github.io/<repository-name>/`.

### Option 2: Netlify Drop
1. Drag and drop the `c:\apex32-github-release` folder onto [Netlify Drop](https://drop.netlify.com/).
2. Get an instant live HTTPS URL.

### Option 3: Local Server
```bash
# Using Python
python -m http.server 8080

# Using Node (http-server)
npx http-server
```
Open `http://localhost:8080` in your browser.

---

## 📊 Offline vs. Online Capabilities

| Capability | Offline (Airgapped) | Online / Connected |
| :--- | :---: | :---: |
| **RPG Leveling & Habits** | ✅ Full LocalStorage | ✅ Synced / Backup |
| **Workout & Iso Engine** | ✅ Full Datasets | ✅ Routine Sync |
| **MediaPipe Pose AI** | ✅ Cached ML Models | ✅ Initial Model Fetch |
| **Food & Macro Logger** | ✅ 100+ Local Pack | ✅ Live Open Food Facts / USDA |
| **Exam Study Planner** | ✅ Local Rescheduler | ✅ Cloud Backup |

---

## 🕹️ First Launch & Quick Demo

- **First Launch:** On a fresh clone or deployment, the app initializes in a clean **"New Athlete"** state and triggers the setup wizard.
- **Pro Demo Preview:** Want to test all features immediately with pre-filled elite stats? Open **Settings** (gear icon in the top right) and tap **"⚡ Load Pro Guard Demo Blueprint (6'3\" / 85kg)"**.

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for more information.
