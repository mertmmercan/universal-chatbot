import json
import os
import shutil
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete

from auth import require_admin
from config import settings
from database.db import get_session, Bot, DataSource, ChatHistory
from models.schemas import BotCreate, BotUpdate, BotResponse, DBConnectionCreate
from services.sector_templates import get_template, SECTOR_TEMPLATES
from services.rag_service import RAGService
from services.db_connector import DBConnector
from services.ollama_service import OllamaService
from services.model_config import get_all_tiers, get_recommended_model

router = APIRouter(prefix="/api/admin", tags=["admin"], dependencies=[Depends(require_admin)])

_rag_service = None

def get_rag():
    global _rag_service
    if _rag_service is None:
        _rag_service = RAGService()
    return _rag_service


@router.post("/bots", response_model=BotResponse)
async def create_bot(bot_data: BotCreate, db: AsyncSession = Depends(get_session)):
    template = get_template(bot_data.sector)
    system_prompt = bot_data.system_prompt or template["system_prompt"]

    bot = Bot(
        name=bot_data.name,
        sector=bot_data.sector,
        welcome_message=bot_data.welcome_message or template["welcome_message"],
        system_prompt=system_prompt,
        primary_color=bot_data.primary_color,
        language=bot_data.language,
    )
    db.add(bot)
    await db.commit()
    await db.refresh(bot)
    return bot


@router.get("/bots", response_model=list[BotResponse])
async def list_bots(db: AsyncSession = Depends(get_session)):
    result = await db.execute(select(Bot))
    return result.scalars().all()


@router.get("/bots/{bot_id}", response_model=BotResponse)
async def get_bot(bot_id: str, db: AsyncSession = Depends(get_session)):
    bot = await db.get(Bot, bot_id)
    if not bot:
        raise HTTPException(status_code=404, detail="Bot bulunamadı")
    return bot


@router.put("/bots/{bot_id}", response_model=BotResponse)
async def update_bot(bot_id: str, bot_data: BotUpdate, db: AsyncSession = Depends(get_session)):
    bot = await db.get(Bot, bot_id)
    if not bot:
        raise HTTPException(status_code=404, detail="Bot bulunamadı")

    update_data = bot_data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(bot, key, value)

    await db.commit()
    await db.refresh(bot)
    return bot


@router.delete("/bots/{bot_id}")
async def delete_bot(bot_id: str, db: AsyncSession = Depends(get_session)):
    bot = await db.get(Bot, bot_id)
    if not bot:
        raise HTTPException(status_code=404, detail="Bot bulunamadı")

    get_rag().delete_collection(bot_id)
    await db.execute(delete(DataSource).where(DataSource.bot_id == bot_id))
    await db.execute(delete(ChatHistory).where(ChatHistory.bot_id == bot_id))
    await db.delete(bot)
    await db.commit()
    shutil.rmtree(os.path.join(settings.UPLOAD_DIR, bot_id), ignore_errors=True)
    return {"status": "deleted"}


@router.get("/sectors")
async def list_sectors():
    return {
        key: {"name": val["name"], "welcome_message": val["welcome_message"]}
        for key, val in SECTOR_TEMPLATES.items()
    }


@router.post("/bots/{bot_id}/db-connect")
async def connect_database(bot_id: str, conn_data: DBConnectionCreate, db: AsyncSession = Depends(get_session)):
    bot = await db.get(Bot, bot_id)
    if not bot:
        raise HTTPException(status_code=404, detail="Bot bulunamadı")

    connector = DBConnector(
        db_type=conn_data.db_type,
        host=conn_data.host,
        port=conn_data.port,
        database=conn_data.database,
        username=conn_data.username,
        password=conn_data.password,
    )

    if not connector.test_connection():
        raise HTTPException(status_code=400, detail="Veritabanı bağlantısı başarısız")

    try:
        tables = conn_data.tables or connector.get_tables()
        chunks = connector.extract_all_tables(tables)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    source_name = f"{conn_data.db_type.value}://{conn_data.host}/{conn_data.database}"
    count = get_rag().add_documents(bot_id, chunks, source_name)

    source = DataSource(
        bot_id=bot_id,
        source_type="database",
        name=source_name,
        config=json.dumps({"db_type": conn_data.db_type, "tables": tables}),
        chunks_count=count,
    )
    db.add(source)
    await db.commit()

    return {"status": "connected", "tables": tables, "chunks_indexed": count}


@router.get("/bots/{bot_id}/sources")
async def list_sources(bot_id: str, db: AsyncSession = Depends(get_session)):
    result = await db.execute(select(DataSource).where(DataSource.bot_id == bot_id))
    sources = result.scalars().all()
    stats = get_rag().get_stats(bot_id)
    return {"sources": sources, "total_chunks": stats["total_documents"]}


@router.delete("/bots/{bot_id}/sources/{source_id}")
async def delete_source(bot_id: str, source_id: str, db: AsyncSession = Depends(get_session)):
    source = await db.get(DataSource, source_id)
    if not source or source.bot_id != bot_id:
        raise HTTPException(status_code=404, detail="Kaynak bulunamadı")

    get_rag().delete_source(bot_id, source.name)
    if source.source_type == "file":
        try:
            path = json.loads(source.config or "{}").get("path")
        except ValueError:
            path = None
        if path and os.path.isfile(path):
            os.remove(path)
    await db.delete(source)
    await db.commit()
    return {"status": "deleted"}


@router.get("/ollama/models")
async def list_ollama_models():
    ollama = OllamaService()
    if not await ollama.health_check():
        raise HTTPException(status_code=503, detail="Ollama servisi çalışmıyor")
    return await ollama.list_models()


@router.get("/ollama/health")
async def ollama_health():
    ollama = OllamaService()
    healthy = await ollama.health_check()
    return {"status": "online" if healthy else "offline"}


@router.get("/models/tiers")
async def get_model_tiers():
    return get_all_tiers()


@router.get("/models/recommend")
async def recommend_model(vram_gb: int = 0):
    return get_recommended_model(vram_gb)


LANG_NAMES = {"tr": "Turkish", "en": "English", "de": "German", "fr": "French"}


@router.post("/translate")
async def translate_text(data: dict):
    texts = data.get("texts", {})
    target_lang = data.get("target_language", "en")
    if not texts:
        return {}

    ollama = OllamaService()
    if not await ollama.health_check():
        raise HTTPException(status_code=503, detail="Ollama servisi çalışmıyor")

    lang_name = LANG_NAMES.get(target_lang, target_lang)
    results = {}

    for key, text in texts.items():
        if not text or not text.strip():
            results[key] = text
            continue
        prompt = (
            f"Translate the following text to {lang_name}. "
            f"Return ONLY the translated text, nothing else. "
            f"Keep the same tone, formatting, and line breaks.\n\n{text}"
        )
        try:
            translated = await ollama.generate(prompt, system_prompt=f"You are a professional translator. Translate accurately to {lang_name}. Output only the translation.")
            results[key] = translated.strip()
        except Exception:
            results[key] = text

    return results


@router.get("/bots/{bot_id}/widget-code")
async def get_widget_code(bot_id: str, db: AsyncSession = Depends(get_session)):
    bot = await db.get(Bot, bot_id)
    if not bot:
        raise HTTPException(status_code=404, detail="Bot bulunamadı")

    return {
        "embed_code": f'<script src="{{YOUR_SERVER_URL}}/widget/chatbot.js" data-bot-id="{bot_id}"></script>',
        "bot_id": bot_id,
    }
