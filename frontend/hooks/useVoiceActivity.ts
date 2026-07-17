import { useRef, useCallback } from "react";

interface UseVoiceActivityOptions {
  onSpeechEnd: (blob: Blob) => void;
  silenceDelay?: number;
}

export function useVoiceActivity({ onSpeechEnd, silenceDelay = 1500 }: UseVoiceActivityOptions) {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const isRecordingRef = useRef(false);

  const stopEverything = useCallback(() => {
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    isRecordingRef.current = false;
  }, []);

  const startListening = useCallback(async (
    onVolumeChange: (volume: number) => void
  ) => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    streamRef.current = stream;

    const audioCtx = new AudioContext();
    const source = audioCtx.createMediaStreamSource(stream);
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);
    analyserRef.current = analyser;

    const mediaRecorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
    mediaRecorderRef.current = mediaRecorder;
    audioChunksRef.current = [];

    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) audioChunksRef.current.push(e.data);
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
      if (blob.size > 0) onSpeechEnd(blob);
      audioChunksRef.current = [];
    };

    mediaRecorder.start(100);
    isRecordingRef.current = true;

    const dataArray = new Uint8Array(analyser.frequencyBinCount);

    const checkVolume = () => {
      analyser.getByteFrequencyData(dataArray);
      const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
      const volume = Math.min(avg / 50, 1);
      onVolumeChange(volume);

      if (avg > 15) {
        if (silenceTimerRef.current) {
          clearTimeout(silenceTimerRef.current);
          silenceTimerRef.current = null;
        }
      } else {
        if (!silenceTimerRef.current && isRecordingRef.current) {
          silenceTimerRef.current = setTimeout(() => {
            stopEverything();
          }, silenceDelay);
        }
      }

      if (isRecordingRef.current) {
        animFrameRef.current = requestAnimationFrame(checkVolume);
      }
    };

    animFrameRef.current = requestAnimationFrame(checkVolume);
  }, [onSpeechEnd, silenceDelay, stopEverything]);

  return { startListening, stopEverything };
}