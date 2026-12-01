from pydantic import BaseModel, Field
from datetime import datetime
from enum import Enum


class SectorType(str, Enum):
    ECOMMERCE = "ecommerce"
    HEALTHCARE = "healthcare"
    EDUCATION = "education"
    RESTAURANT = "restaurant"
    REALESTATE = "realestate"
    FINANCE = "finance"
    TRAVEL = "travel"
    SUPPORT = "support"
    LEGAL = "legal"
    CUSTOM = "custom"


class DBType(str, Enum):
    MYSQL = "mysql"
    POSTGRESQL = "postgresql"
    SQLITE = "sqlite"


class ChatMessage(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    bot_id: str = Field(max_length=36)
    session_id: str | None = Field(default=None, max_length=36)


class ChatResponse(BaseModel):
    response: str
    session_id: str
    sources: list[str] = []


class BotCreate(BaseModel):
    name: str
    sector: SectorType = SectorType.CUSTOM
    welcome_message: str = "Merhaba! Size nasıl yardımcı olabilirim?"
    system_prompt: str | None = None
    primary_color: str = "#6366f1"
    language: str = "tr"


class BotUpdate(BaseModel):
    name: str | None = None
    sector: SectorType | None = None
    welcome_message: str | None = None
    system_prompt: str | None = None
    primary_color: str | None = None
    language: str | None = None
    ollama_model: str | None = None


class BotResponse(BaseModel):
    id: str
    name: str
    sector: SectorType
    welcome_message: str
    system_prompt: str
    primary_color: str
    language: str
    ollama_model: str
    created_at: datetime

    class Config:
        from_attributes = True


class DBConnectionCreate(BaseModel):
    bot_id: str
    db_type: DBType
    host: str
    port: int
    database: str
    username: str
    password: str
    description: str = ""
    tables: list[str] = []


class FileUploadResponse(BaseModel):
    filename: str
    status: str
    chunks_created: int


class WidgetConfig(BaseModel):
    bot_id: str
    bot_name: str
    primary_color: str
    welcome_message: str
    position: str = "bottom-right"
    language: str = "tr"
