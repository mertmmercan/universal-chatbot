import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from auth import require_admin
from database.db import get_session, Bot, ChatHistory
from models.schemas import ChatMessage, ChatResponse
from services.ollama_service import OllamaService
from services.rag_service import RAGService

router = APIRouter(prefix="/api/chat", tags=["chat"])

_rag_service = None

def get_rag():
    global _rag_service
    if _rag_service is None:
        _rag_service = RAGService()
    return _rag_service


@router.post("/", response_model=ChatResponse)
async def chat(message: ChatMessage, db: AsyncSession = Depends(get_session)):
    bot = await db.get(Bot, message.bot_id)
    if not bot:
        raise HTTPException(status_code=404, detail="Bot bulunamadı")

    session_id = message.session_id or str(uuid.uuid4())

    # RAG: retrieve relevant context
    relevant_docs = get_rag().query(message.bot_id, message.message, n_results=5)
    context = ""
    sources = []
    if relevant_docs:
        context_parts = []
        for doc in relevant_docs:
            if doc["relevance"] > 0.3:
                context_parts.append(doc["content"])
                if doc["source"] not in sources:
                    sources.append(doc["source"])
        context = "\n---\n".join(context_parts)

    # Get recent chat history for context
    history_result = await db.execute(
        select(ChatHistory)
        .where(ChatHistory.session_id == session_id, ChatHistory.bot_id == message.bot_id)
        .order_by(ChatHistory.created_at.desc())
        .limit(10)
    )
    history = list(reversed(history_result.scalars().all()))

    history_text = ""
    if history:
        history_parts = []
        for h in history:
            role = "Kullanıcı" if h.role == "user" else "Asistan"
            history_parts.append(f"{role}: {h.content}")
        history_text = "\n".join(history_parts)

    full_context = ""
    if context:
        full_context += f"İlgili bilgiler:\n{context}\n\n"
    if history_text:
        full_context += f"Önceki konuşma:\n{history_text}\n\n"

    # Generate response
    ollama = OllamaService(model=bot.ollama_model)
    response_text = await ollama.generate(
        prompt=message.message,
        system_prompt=bot.system_prompt,
        context=full_context,
    )

    # Save to history
    user_msg = ChatHistory(bot_id=message.bot_id, session_id=session_id, role="user", content=message.message)
    assistant_msg = ChatHistory(bot_id=message.bot_id, session_id=session_id, role="assistant", content=response_text)
    db.add(user_msg)
    db.add(assistant_msg)
    await db.commit()

    return ChatResponse(response=response_text, session_id=session_id, sources=sources)


@router.get("/history/{session_id}", dependencies=[Depends(require_admin)])
async def get_history(session_id: str, db: AsyncSession = Depends(get_session)):
    result = await db.execute(
        select(ChatHistory)
        .where(ChatHistory.session_id == session_id)
        .order_by(ChatHistory.created_at)
    )
    messages = result.scalars().all()
    return [{"role": m.role, "content": m.content, "created_at": m.created_at} for m in messages]
