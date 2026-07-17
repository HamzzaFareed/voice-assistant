import asyncio
import os
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from stt import transcribe_audio
from groq_llm import get_ai_response
from tts import text_to_speech
from conversation import ConversationManager

load_dotenv()

app = FastAPI()

# Comma-separated list of allowed frontend origins.
# Set this in Railway as: FRONTEND_ORIGINS=https://your-app.vercel.app,http://localhost:3000
allowed_origins = os.getenv(
    "FRONTEND_ORIGINS",
    "http://localhost:3000",
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"status": "Voice Assistant API is running"}


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    conversation = ConversationManager()
    print("Client connected")

    try:
        while True:
            audio_bytes = await websocket.receive_bytes()
            print(f"Received audio: {len(audio_bytes)} bytes")

            await websocket.send_json({"type": "status", "message": "Transcribing..."})

            user_text = await transcribe_audio(audio_bytes)
            print(f"User said: {user_text}")

            if not user_text.strip():
                await websocket.send_json({"type": "error", "message": "Could not hear anything, please try again."})
                continue

            await websocket.send_json({"type": "transcript", "text": user_text})
            await websocket.send_json({"type": "status", "message": "Thinking..."})

            ai_reply = await get_ai_response(user_text, conversation)
            print(f"AI replied: {ai_reply}")

            await websocket.send_json({"type": "ai_text", "text": ai_reply})
            await websocket.send_json({"type": "status", "message": "Speaking..."})

            audio_response = await text_to_speech(ai_reply)

            await websocket.send_bytes(audio_response)

            await websocket.send_json({"type": "status", "message": "Listening..."})

    except WebSocketDisconnect:
        print("Client disconnected")
    except Exception as e:
        print(f"Error: {e}")
        await websocket.send_json({"type": "error", "message": str(e)})