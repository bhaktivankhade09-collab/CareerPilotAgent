from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_env: str = "development"
    ollama_base_url: str = "http://127.0.0.1:11434"
    ollama_model: str = "qwen2.5:3b-instruct"
    embedding_model: str = "sentence-transformers/all-MiniLM-L6-v2"
    semantic_threshold: float = 0.55
    spacy_model: str = "en_core_web_sm"
    model_timeout: float = 60
    embedding_timeout: float = 12
    max_context_tokens: int = 4096
    max_input_length: int = 20000
    max_output_tokens: int = 1200
    firebase_project_id: str = ""
    google_application_credentials: str = ""
    allowed_origins: str = "http://localhost:5173"
    rate_limit_per_minute: int = 30
    log_level: str = "INFO"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @property
    def origins(self) -> list[str]:
        return [value.strip() for value in self.allowed_origins.split(",") if value.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
