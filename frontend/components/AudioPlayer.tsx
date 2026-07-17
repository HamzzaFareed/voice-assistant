"use client";

interface AudioPlayerProps {
  isPlaying: boolean;
}

export default function AudioPlayer({ isPlaying }: AudioPlayerProps) {
  if (!isPlaying) return null;

  return (
    <div className="flex items-center gap-3">
      <div className="flex gap-[3px] items-end h-6">
        {[4, 7, 5, 9, 6, 8, 4, 7, 5].map((h, i) => (
          <div
            key={i}
            className="w-[3px] rounded-full animate-bounce"
            style={{
              height: `${h * 2}px`,
              animationDelay: `${i * 0.08}s`,
              animationDuration: "0.6s",
              background: `linear-gradient(to top, rgba(99,102,241,0.8), rgba(34,211,238,0.8))`,
              boxShadow: "0 0 6px rgba(34,211,238,0.5)",
            }}
          />
        ))}
      </div>
      <span className="text-xs font-mono text-cyan-400/80 tracking-widest animate-pulse">
        SPEAKING...
      </span>
    </div>
  );
}