import { useEffect, useRef, useState, useCallback } from "react";
import { playAudio } from "@/lib/audioUtils";

export type ConnectionStatus = "disconnected" | "connecting" | "connected";

export interface Message {
  role: "user" | "assistant";
  text: string;
}

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8000/ws";

export function useWebSocket() {
  const ws = useRef<WebSocket | null>(null);
  const [status, setStatus] = useState<ConnectionStatus>("disconnected");
  const [statusMessage, setStatusMessage] = useState("Click mic to start");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);

  const connect = useCallback(() => {
    setStatus("connecting");
    ws.current = new WebSocket(WS_URL);

    ws.current.onopen = () => {
      setStatus("connected");
      setStatusMessage("Listening...");
    };

    ws.current.onclose = () => {
      setStatus("disconnected");
      setStatusMessage("Disconnected. Click mic to reconnect.");
    };

    ws.current.onerror = () => {
      setStatus("disconnected");
      setStatusMessage("Connection error. Is the backend running?");
    };

    ws.current.onmessage = async (event) => {
      // Handle binary audio response
      if (event.data instanceof Blob) {
        setIsPlaying(true);
        const arrayBuffer = await event.data.arrayBuffer();
        await playAudio(arrayBuffer);
        setIsPlaying(false);
        return;
      }

      // Handle JSON messages
      const data = JSON.parse(event.data);

      if (data.type === "status") {
        setStatusMessage(data.message);
      }

      if (data.type === "transcript") {
        setMessages((prev) => [...prev, { role: "user", text: data.text }]);
      }

      if (data.type === "ai_text") {
        setMessages((prev) => [...prev, { role: "assistant", text: data.text }]);
      }

      if (data.type === "error") {
        setStatusMessage(`Error: ${data.message}`);
      }
    };
  }, []);

  const disconnect = useCallback(() => {
    ws.current?.close();
  }, []);

  const sendAudio = useCallback((audioBlob: Blob) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      audioBlob.arrayBuffer().then((buffer) => {
        ws.current?.send(buffer);
      });
    }
  }, []);

  useEffect(() => {
    return () => {
      ws.current?.close();
    };
  }, []);

  return {
    status,
    statusMessage,
    messages,
    isPlaying,
    connect,
    disconnect,
    sendAudio,
  };
}