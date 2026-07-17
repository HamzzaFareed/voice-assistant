<div align="center">

# 🎙️ Hamza's AI Voice Assistant

### A real-time, full-stack AI voice assistant with a cyberpunk UI
### Speak → AI Thinks → AI Speaks Back. Instantly.

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js_14-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=threedotjs&logoColor=white)

</div>

---

## ⚡ What Is This?

A **production-grade, real-time AI voice assistant** built entirely from scratch. You speak into your mic — it transcribes your voice, thinks with a 70B parameter AI model, and speaks back to you with a neural voice. All in under 2 seconds.

No wrappers. No templates. Built file by file.

---

## 🎬 Demo

> 📹 **[Watch the demo video](#)** ← replace with your Loom link

![Demo Screenshot](#) ← replace with a screenshot

---

## 🏗️ Architecture
┌─────────────────────────────────────────────────────────┐
│                     FRONTEND (Next.js 14)                │
│                                                          │
│   🎤 Mic Input → MediaRecorder → Audio Blob             │
│   🌐 WebSocket Client → sends audio, receives responses  │
│   🎨 Three.js Orb + Particle System + Cyberpunk HUD     │
└──────────────────────────┬──────────────────────────────┘
│ WebSocket (ws://localhost:8000/ws)
│ Binary audio bytes ↕ JSON events
┌──────────────────────────▼──────────────────────────────┐
│                     BACKEND (FastAPI)                    │
│                                                          │
│   📥 Receive audio bytes                                 │
│   🎙️  Groq Whisper → transcribe to text                 │
│   🧠 Groq LLaMA 3.3 70B → generate response             │
│   🔊 Edge TTS → convert reply to audio                  │
│   📤 Stream audio bytes back to frontend                │
└─────────────────────────────────────────────────────────┘

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | Next.js 14 (App Router) | UI framework |
| **3D Graphics** | Three.js | Rotating orb & animations |
| **Styling** | Tailwind CSS | Cyberpunk UI design |
| **Backend** | FastAPI + Uvicorn | REST API & WebSocket server |
| **Real-time** | WebSockets | Bidirectional audio streaming |
| **STT** | Groq Whisper Large v3 Turbo | Speech → Text |
| **AI Brain** | Groq LLaMA 3.3 70B Versatile | Text → Response |
| **TTS** | Microsoft Edge TTS | Text → Speech |
| **Language** | Python 3.14 + TypeScript | Backend + Frontend |

---

## ✨ Features

- 🎙️ **Voice Activity Detection** — automatically detects when you stop talking and sends
- 🌍 **3D Animated Orb** — reacts to your voice volume in real time using Three.js
- ✨ **Particle System** — cyberpunk particle background that reacts to microphone input
- ⚡ **Ultra-low latency** — powered by Groq's LPU inference engine (fastest in the world)
- 💬 **Conversation Memory** — AI remembers full context of your conversation
- 🔊 **Neural Voice** — Microsoft Edge TTS with natural-sounding voices
- 🎨 **Cyberpunk HUD UI** — glowing neon rings, corner accents, real-time status
- 🔔 **Sound Effects** — audio feedback on connect/disconnect
- 📱 **Real-time Transcript** — see everything said displayed as chat bubbles

---

## 🚀 Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+
- Groq API key (free at [console.groq.com](https://console.groq.com))

### 1. Clone the repo

```bash
git clone https://github.com/HamzzaFareed/voice-assistant.git
cd voice-assistant
```

### 2. Backend setup

```bash
cd backend
pip install -r requirements.txt
```

Create a `.env` file:
```env
GROQ_API_KEY=your_groq_api_key_here
```

Start the backend:
```bash
uvicorn main:app --reload --port 8000
```

### 3. Frontend setup

```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
```

### 4. Open the app

Go to [http://localhost:3000](http://localhost:3000)

- ✅ Wait for **CONNECTED** status
- 🎤 Click the mic button
- 🗣️ Speak your message
- ⏹️ Stop talking — it auto-sends after 1.5s of silence
- 🔊 Hear the AI respond

---

## 📁 Project Structure
voice-assistant/
│
├── backend/
│   ├── main.py            # FastAPI app + WebSocket endpoint
│   ├── stt.py             # Groq Whisper transcription
│   ├── groq_llm.py        # LLaMA 3.3 70B responses
│   ├── tts.py             # Edge TTS voice synthesis
│   ├── conversation.py    # Conversation history manager
│   ├── requirements.txt
│   └── .env               # GROQ_API_KEY (never commit this)
│
├── frontend/
│   ├── app/
│   │   ├── page.tsx        # Main UI page
│   │   └── layout.tsx      # App layout + metadata
│   ├── components/
│   │   ├── OrbScene.tsx    # Three.js 3D orb
│   │   ├── ParticleBackground.tsx  # Canvas particle system
│   │   ├── Transcript.tsx  # Chat transcript UI
│   │   └── AudioPlayer.tsx # Speaking animation
│   ├── hooks/
│   │   ├── useWebSocket.ts      # WebSocket connection & state
│   │   └── useVoiceActivity.ts  # Voice activity detection
│   └── lib/
│       └── audioUtils.ts   # Audio recording utilities
│
└── README.md

---

## 🔮 Roadmap

- [ ] Deploy frontend to Vercel
- [ ] Deploy backend to Railway
- [ ] Add tool calling (weather, web search)
- [ ] Add voice selection dropdown
- [ ] Add conversation export as PDF
- [ ] Add multiple AI personas
- [ ] Mobile app with React Native

---

## 🧠 How It Works

1. **You click the mic** → browser requests microphone access
2. **You speak** → `MediaRecorder` captures audio as `.webm` chunks
3. **You stop talking** → Voice Activity Detection detects 1.5s of silence
4. **Audio sent** → raw bytes sent over WebSocket to FastAPI backend
5. **Transcription** → Groq Whisper converts audio to text in ~200ms
6. **AI thinking** → LLaMA 3.3 70B generates a response in ~300ms
7. **Voice synthesis** → Edge TTS converts reply to MP3 audio
8. **Audio streamed back** → frontend receives bytes, plays immediately
9. **UI updates** → transcript shows both messages, orb reacts

**Total latency: ~1-2 seconds end to end** ⚡

---

## 👨‍💻 Author

**Hamza** — Built this end to end from scratch in one session.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/hamza-fareed-2276b2334)
[![GitHub](https://img.shields.io/badge/GitHub-100000?style=for-the-badge&logo=github&logoColor=white)](https://github.com/HamzzaFareed)

---

## ⭐ Star this repo if you found it useful!

Now do these final steps:
1. Replace YOUR_USERNAME and YOUR_PROFILE with your actual GitHub username and LinkedIn URL in the README.
2. Push to GitHub:
powershellcd C:\Users\LENOVO\Desktop\voice-assistant
git init
git add .
git commit -m "🎙️ Real-time AI Voice Assistant - Groq + LLaMA 3.3 + Three.js + FastAPI"
git branch -M main
git remote add origin https://github.com/HamzzaFareed/voice-assistant.git
git push -u origin main
