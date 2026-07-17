class ConversationManager:
    def __init__(self):
        self.history = []
        self.system_prompt = """You are a helpful, friendly, and concise voice assistant. 
Keep your responses short and conversational — you are speaking out loud, not writing.
Avoid bullet points, markdown, or long paragraphs. Just talk naturally."""

    def add_user_message(self, text: str):
        self.history.append({
            "role": "user",
            "content": text
        })

    def add_assistant_message(self, text: str):
        self.history.append({
            "role": "assistant",
            "content": text
        })

    def get_messages(self):
        return self.history

    def get_system_prompt(self):
        return self.system_prompt

    def reset(self):
        self.history = []