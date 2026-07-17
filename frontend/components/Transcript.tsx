"use client";

import { useEffect, useRef } from "react";
import { Message } from "@/hooks/useWebSocket";

interface TranscriptProps {
  messages: Message[];
}

export default function Transcript({ messages }: TranscriptProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-2">
        <div className="text-xs font-mono text-cyan-500/30 tracking-widest animate-pulse">
          AWAITING INPUT...
        </div>
        <div className="flex gap-1">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="w-1 h-1 rounded-full bg-cyan-500/20 animate-bounce"
              style={{ animationDelay: `${i * 0.2}s` }}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 p-4 overflow-y-auto h-full
      [&::-webkit-scrollbar]:w-1
      [&::-webkit-scrollbar-track]:bg-transparent
      [&::-webkit-scrollbar-thumb]:bg-cyan-500/20
      [&::-webkit-scrollbar-thumb]:rounded-full">
      {messages.map((msg, i) => (
        <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
          <div className="flex flex-col gap-1 max-w-[80%]">
            <span className={`text-[10px] font-mono tracking-widest px-1 ${
              msg.role === "user" ? "text-right text-indigo-400/60" : "text-cyan-400/60"
            }`}>
              {msg.role === "user" ? "YOU" : "ARIA"}
            </span>
            <div
              className={`px-4 py-2.5 rounded-xl text-sm leading-relaxed ${
                msg.role === "user"
                  ? "text-white rounded-br-none"
                  : "text-cyan-50 rounded-bl-none"
              }`}
              style={msg.role === "user" ? {
                background: "linear-gradient(135deg, rgba(99,102,241,0.3), rgba(99,102,241,0.15))",
                border: "1px solid rgba(99,102,241,0.3)",
                boxShadow: "0 0 20px rgba(99,102,241,0.1)",
              } : {
                background: "linear-gradient(135deg, rgba(34,211,238,0.1), rgba(34,211,238,0.05))",
                border: "1px solid rgba(34,211,238,0.2)",
                boxShadow: "0 0 20px rgba(34,211,238,0.05)",
              }}
            >
              {msg.text}
            </div>
          </div>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}