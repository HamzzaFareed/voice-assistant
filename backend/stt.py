import os
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

async def transcribe_audio(audio_bytes: bytes, filename: str = "audio.webm") -> str:
    """
    Takes raw audio bytes, sends to Groq Whisper, returns transcribed text.
    """
    transcription = client.audio.transcriptions.create(
        file=(filename, audio_bytes),
        model="whisper-large-v3-turbo",
        response_format="text",
        language="en"
    )
    
    return transcription.strip()