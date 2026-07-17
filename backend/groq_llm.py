import os
from groq import Groq
from dotenv import load_dotenv
from conversation import ConversationManager

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

async def get_ai_response(text: str, conversation: ConversationManager) -> str:
    """
    Takes user text + conversation history, sends to LLaMA, returns AI reply.
    """
    conversation.add_user_message(text)

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": conversation.get_system_prompt()},
            *conversation.get_messages()
        ],
        max_tokens=200,
        temperature=0.7
    )

    reply = response.choices[0].message.content.strip()
    conversation.add_assistant_message(reply)

    return reply