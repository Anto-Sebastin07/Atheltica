from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List
import json
import os

UPLOAD_DIR = "media"
os.makedirs(UPLOAD_DIR, exist_ok=True)


class Settings(BaseSettings):
    MONGODB_URL: str = "mongodb+srv://username:password@cluster.mongodb.net/athletica_db"
    MONGODB_DB_NAME: str = "athletica_db"
    SECRET_KEY: str = "super_secret_athletica_key_change_in_production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    BACKEND_CORS_ORIGINS: str = '["http://localhost:8000"]'
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @property
    def cors_origins(self) -> List[str]:
        return json.loads(self.BACKEND_CORS_ORIGINS)


settings = Settings()
