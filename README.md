# ForgeFit AI — Neural Personal Fitness Platform

> **Engineered for High-Performance Athletes.**  
> Inspired by Apple, Nike, Ather Energy, Linear, and Ultraviolette.

---

## 📁 Repository Structure

```
ForgeFit AI/
│
├── design/                 # Design system tokens, color palettes & aesthetic specs
│   ├── aesthetic-guidelines.md
│   └── design-system.json
│
├── frontend/               # React 19 + Vite + Framer Motion Web Application
│   ├── public/             # 3D assets & static media
│   ├── src/
│   │   ├── components/     # High-contrast glassmorphism UI components
│   │   ├── App.jsx         # Main application view
│   │   └── index.css       # Design tokens & glassmorphic styles
│   ├── index.html
│   └── package.json
│
├── backend/                # Express Node.js API Service
│   ├── server.js           # REST API routes (telemetry, AI generator, biometrics)
│   └── package.json
│
├── docs/                   # Documentation & Specs
│   ├── api-spec.md         # REST API endpoint documentation
│   └── architecture.md     # System architecture specification
│
└── README.md               # Repository documentation
```

---

## ⚡ Quick Start

### 1. Run Frontend Application
```bash
cd frontend
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 2. Run Backend API Server
```bash
cd backend
npm start
```
Server runs on [http://localhost:4000/api/v1/health](http://localhost:4000/api/v1/health).

---

## 🎨 Key Features & Aesthetic Principles

- **Ultra-Minimal Dark Mode**: `#050508` void black, glowing electric hyper-cyan (`#00F0FF`), bio-luminescent lime (`#00FF66`), and cyber violet (`#8A2BE2`).
- **Interactive Biometrics Telemetry HUD**: Live HTML5 Canvas ECG waveform generator reacting to real-time RPE & sleep controls.
- **60 FPS Kinematic Form Tracking**: Camera-based motion tracking powered by local WebGPU inference.
- **Linear-Style Tabbed Explorer**: Test the AI Workout Generator with prompt execution, Voice Coach audio cues, and DNA Biomarker sync.
- **14-Day Free Access Modal**: Multi-step interactive activation flow with real-time access key generation.
