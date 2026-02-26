from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List


class Settings(BaseSettings):
    azure_openai_api_key: str = "apikey"
    azure_openai_api_base: str = "https://admin-mbkfse6c-eastus2.cognitiveservices.azure.com/"
    azure_openai_deployment_name: str = "gpt-5-chat"
    azure_openai_api_version: str = "2024-02-01"
    allowed_origins: List[str] = ["http://localhost:5173", "http://127.0.0.1:5173"]
    backend_host: str = "0.0.0.0"
    backend_port: int = 8000
    environment: str = "development"
    app_name: str = "GrabOn ROAS Intelligence API"
    app_version: str = "1.0.0"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")


settings = Settings()
