from pydantic_settings import BaseSettings
from typing import List
import json
import os


class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./procedure_forge.db"
    SECRET_KEY: str = "jwt-secret-change-in-production"
    CORS_ORIGINS: str = '["http://localhost:5173"]'
    UPLOAD_DIR: str = "./uploads"
    CAPTURE_DIR: str = "./captures"

    @property
    def cors_origins_list(self) -> List[str]:
        return json.loads(self.CORS_ORIGINS)

    class Config:
        env_file = ".env"


settings = Settings()

os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs(settings.CAPTURE_DIR, exist_ok=True)
