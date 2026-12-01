from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse, JSONResponse
from sqlalchemy.ext.asyncio import AsyncSession
import os

from database.db import get_session, Bot
from models.schemas import WidgetConfig

router = APIRouter(prefix="/widget", tags=["widget"])


@router.get("/chatbot.js")
async def serve_widget():
    widget_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "widget", "chatbot-widget.js")
    if not os.path.exists(widget_path):
        raise HTTPException(status_code=404, detail="Widget bulunamadı")
    return FileResponse(widget_path, media_type="application/javascript")


@router.get("/config/{bot_id}")
async def get_widget_config(bot_id: str, db: AsyncSession = Depends(get_session)):
    bot = await db.get(Bot, bot_id)
    if not bot:
        raise HTTPException(status_code=404, detail="Bot bulunamadı")

    return WidgetConfig(
        bot_id=bot.id,
        bot_name=bot.name,
        primary_color=bot.primary_color,
        welcome_message=bot.welcome_message,
        language=bot.language,
    )
