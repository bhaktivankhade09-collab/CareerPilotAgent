from pydantic import BaseModel, Field

class CareerAssistantRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    conversation_id: str = Field(default="default", min_length=1, max_length=80, pattern=r"^[a-zA-Z0-9_-]+$")
