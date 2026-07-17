import edge_tts
import io

VOICE = "en-US-AriaNeural"

async def text_to_speech(text: str) -> bytes:
    """
    Takes text, converts to speech using Edge TTS, returns audio bytes.
    """
    communicate = edge_tts.Communicate(text, VOICE)
    
    audio_buffer = io.BytesIO()
    
    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            audio_buffer.write(chunk["data"])
    
    audio_buffer.seek(0)
    return audio_buffer.read()
    