"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useWebSocket } from "@/hooks/useWebSocket";
import Transcript from "@/components/Transcript";
import AudioPlayer from "@/components/AudioPlayer";
import OrbScene from "@/components/OrbScene";
import ParticleBackground from "@/components/ParticleBackground";
import { useVoiceActivity } from "@/hooks/useVoiceActivity";

export default function Home() {
  const {
    status,
    statusMessage,
    messages,
    isPlaying,
    connect,
    disconnect,
    sendAudio,
  } = useWebSocket();

  const [time, setTime] = useState("");
  const [volume, setVolume] = useState(0);
  const [isRecording, setIsRecording] = useState(false);

  const playBeep = useCallback((freq: number, duration: number) => {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = freq;
    osc.type = "sine";
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  }, []);

  const { startListening, stopEverything } = useVoiceActivity({
    onSpeechEnd: (blob) => {
      setIsRecording(false);
      setVolume(0);
      sendAudio(blob);
    },
    silenceDelay: 1500,
  });

  useEffect(() => {
    connect();
    const interval = setInterval(() => {
      setTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (status === "connected") playBeep(880, 0.3);
    if (status === "disconnected") playBeep(220, 0.5);
  }, [status]);

  const handleMicClick = useCallback(async () => {
    if (isRecording) {
      stopEverything();
      setIsRecording(false);
      setVolume(0);
      return;
    }
    if (status !== "connected") return;
    setIsRecording(true);
    playBeep(440, 0.1);
    await startListening((v) => setVolume(v));
  }, [isRecording, status, startListening, stopEverything, playBeep]);

  return (
    <main className="min-h-screen bg-black text-white overflow-hidden relative flex flex-col items-center justify-center p-6">

      <ParticleBackground volume={volume} isRecording={isRecording} />

      <div className="fixed inset-0 z-0 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(rgba(0,255,255,0.02) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(0,255,255,0.02) 1px, transparent 1px)`,
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative z-10 w-full max-w-2xl flex flex-col gap-4">

        {/* Top bar */}
        <div className="flex justify-between items-center text-xs text-cyan-500/40 font-mono">
          <span>SYS:ONLINE</span>
          <span>{time}</span>
          <span>MSGS:{messages.length}</span>
        </div>

        {/* Header */}
        <div className="text-center">
          <div className="text-xs font-mono text-cyan-400/50 tracking-[0.3em] mb-1">
            ADAPTIVE REAL-TIME INTELLIGENCE ASSISTANT
          </div>
          <h1 className="text-6xl font-bold tracking-[0.2em]"
            style={{
              background: "linear-gradient(135deg, #fff 0%, #a5b4fc 50%, #22d3ee 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              textShadow: "none",
            }}
          >
            ARIA
          </h1>
          <p className="text-cyan-500/30 text-xs font-mono mt-1 tracking-widest">
            BY HAMZA · GROQ · LLAMA 3.3 · EDGE TTS · WHISPER
          </p>
        </div>

        {/* Status */}
        <div className="flex items-center justify-center gap-3">
          <div className={`w-2 h-2 rounded-full ${
            status === "connected" ? "bg-cyan-400 shadow-[0_0_8px_#22d3ee]" :
            status === "connecting" ? "bg-yellow-400 animate-pulse" :
            "bg-red-500"
          }`} />
          <span className={`text-xs font-mono tracking-widest ${
            status === "connected" ? "text-cyan-400" :
            status === "connecting" ? "text-yellow-400" :
            "text-red-400"
          }`}>
            {status === "connected" ? "CONNECTED" :
             status === "connecting" ? "CONNECTING..." : "DISCONNECTED"}
          </span>
          <div className="h-px flex-1 bg-gradient-to-r from-cyan-500/20 to-transparent" />
          <span className="text-xs font-mono text-indigo-400/50">{statusMessage}</span>
          <div className="h-px flex-1 bg-gradient-to-l from-cyan-500/20 to-transparent" />
        </div>

        {/* Main layout */}
        <div className="grid grid-cols-2 gap-4">

          {/* Left - 3D Orb */}
          <div className="relative rounded-2xl overflow-hidden flex items-center justify-center"
            style={{
              height: "280px",
              background: "rgba(255,255,255,0.01)",
              border: "1px solid rgba(99,102,241,0.15)",
              boxShadow: isRecording
                ? "0 0 30px rgba(255,68,68,0.1), inset 0 1px 0 rgba(255,255,255,0.05)"
                : "0 0 30px rgba(99,102,241,0.05), inset 0 1px 0 rgba(255,255,255,0.05)",
            }}
          >
            <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-cyan-400/30" />
            <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-cyan-400/30" />
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-cyan-400/30" />
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-cyan-400/30" />
            <OrbScene
              isConnected={status === "connected"}
              isRecording={isRecording}
              isPlaying={isPlaying}
              volume={volume}
            />
          </div>

          {/* Right - Transcript */}
          <div className="relative rounded-2xl overflow-hidden"
            style={{
              height: "280px",
              background: "rgba(255,255,255,0.01)",
              border: "1px solid rgba(99,102,241,0.15)",
            }}
          >
            <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-cyan-400/30" />
            <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-cyan-400/30" />
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-cyan-400/30" />
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-cyan-400/30" />
            <div className="px-3 pt-2 pb-1 flex justify-between border-b border-white/5">
              <span className="text-[10px] font-mono text-cyan-400/40 tracking-widest">TRANSCRIPT</span>
              {messages.length > 0 && (
                <button
                  onClick={() => window.location.reload()}
                  className="text-[10px] font-mono text-red-400/40 hover:text-red-400 transition-colors"
                >
                  CLEAR
                </button>
              )}
            </div>
            <div className="h-[240px]">
              <Transcript messages={messages} />
            </div>
          </div>
        </div>

        {/* Audio visualizer */}
        <div className="flex justify-center h-8">
          <AudioPlayer isPlaying={isPlaying} />
        </div>

        {/* Mic button */}
        <div className="flex flex-col items-center gap-3">
          <div className="relative flex items-center justify-center">
            <div className={`absolute w-44 h-44 rounded-full border border-cyan-500/10 ${status === "connected" ? "animate-spin" : ""}`}
              style={{ animationDuration: "10s" }} />
            <div className={`absolute w-36 h-36 rounded-full border border-indigo-500/15 ${status === "connected" ? "animate-spin" : ""}`}
              style={{ animationDuration: "6s", animationDirection: "reverse" }} />

            {isRecording && (
              <div className="absolute rounded-full border-2 border-red-400/60 transition-all duration-100"
                style={{
                  width: `${96 + volume * 60}px`,
                  height: `${96 + volume * 60}px`,
                  boxShadow: `0 0 ${20 + volume * 30}px rgba(255,68,68,0.4)`,
                }}
              />
            )}

            <button
              onClick={handleMicClick}
              disabled={status !== "connected" || isPlaying}
              className={`
                relative w-24 h-24 rounded-full flex items-center justify-center
                transition-all duration-200 cursor-pointer
                ${isRecording
                  ? "bg-red-500/80 shadow-[0_0_30px_rgba(255,68,68,0.5)]"
                  : status === "connected"
                  ? "bg-indigo-600/80 shadow-[0_0_20px_rgba(99,102,241,0.4)] hover:shadow-[0_0_30px_rgba(99,102,241,0.6)]"
                  : "bg-gray-800/50"
                }
                ${(status !== "connected" || isPlaying) ? "opacity-50 cursor-not-allowed" : ""}
              `}
              style={{
                border: isRecording
                  ? "1px solid rgba(255,100,100,0.5)"
                  : "1px solid rgba(99,102,241,0.4)",
              }}
            >
              {isRecording && (
                <span className="absolute inset-0 rounded-full bg-red-400/20 animate-ping" />
              )}
              <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-white" viewBox="0 0 24 24" fill="currentColor">
                {isRecording ? (
                  <rect x="6" y="6" width="12" height="12" rx="2" />
                ) : (
                  <path d="M12 1a4 4 0 0 1 4 4v6a4 4 0 0 1-8 0V5a4 4 0 0 1 4-4zm-7 10a7 7 0 0 0 14 0h2a9 9 0 0 1-8 8.94V22h-2v-2.06A9 9 0 0 1 3 11h2z" />
                )}
              </svg>
            </button>
          </div>

          <p className="text-xs font-mono text-cyan-500/30 tracking-widest">
            {status !== "connected"
              ? "AWAITING CONNECTION..."
              : isPlaying
              ? "ARIA IS SPEAKING..."
              : isRecording
              ? "ARIA IS LISTENING — STOP TALKING TO SEND"
              : "CLICK MIC TO SPEAK TO ARIA"}
          </p>
        </div>

        {/* Bottom bar */}
        <div className="flex justify-between items-center text-xs text-cyan-500/20 font-mono">
          <span>ARIA v1.0.0</span>
          {status === "connected" && (
            <button onClick={disconnect} className="text-red-500/30 hover:text-red-400 transition-colors">
              DISCONNECT
            </button>
          )}
          <span>BY HAMZA</span>
        </div>

      </div>
    </main>
  );
}