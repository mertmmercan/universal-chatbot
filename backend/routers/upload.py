import json
import os
import uuid
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession

from auth import require_admin
from database.db import get_session, Bot, DataSource
from models.schemas import FileUploadResponse
from services.file_processor import FileProcessor
from services.rag_service import RAGService
from config import settings

router = APIRouter(prefix="/api/upload", tags=["upload"], dependencies=[Depends(require_admin)])
file_processor = FileProcessor()

_rag_service = None

def get_rag():
    global _rag_service
    if _rag_service is None:
        _rag_service = RAGService()
    return _rag_service

ALLOWED_EXTENSIONS = {".pdf", ".csv", ".txt", ".docx", ".json"}


@router.post("/", response_model=FileUploadResponse)
async def upload_file(
    file: UploadFile = File(...),
    bot_id: str = Form(...),
    db: AsyncSession = Depends(get_session),
):
    bot = await db.get(Bot, bot_id)
    if not bot:
        raise HTTPException(status_code=404, detail="Bot bulunamadı")

    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Desteklenmeyen dosya formatı. İzin verilenler: {', '.join(ALLOWED_EXTENSIONS)}",
        )

    bot_upload_dir = os.path.join(settings.UPLOAD_DIR, bot_id)
    os.makedirs(bot_upload_dir, exist_ok=True)

    safe_filename = f"{uuid.uuid4().hex}{ext}"
    file_path = os.path.join(bot_upload_dir, safe_filename)

    content = await file.read()
    if len(content) > settings.MAX_UPLOAD_SIZE:
        raise HTTPException(status_code=400, detail="Dosya boyutu çok büyük (max 50MB)")

    with open(file_path, "wb") as f:
        f.write(content)

    try:
        chunks = file_processor.process_file(file_path)
        count = get_rag().add_documents(bot_id, chunks, file.filename)

        source = DataSource(
            bot_id=bot_id,
            source_type="file",
            name=file.filename,
            config=json.dumps({"path": file_path, "original_name": file.filename}, ensure_ascii=False),
            chunks_count=count,
        )
        db.add(source)
        await db.commit()

        return FileUploadResponse(filename=file.filename, status="success", chunks_created=count)
    except Exception as e:
        os.remove(file_path)
        raise HTTPException(status_code=500, detail=f"Dosya işlenirken hata oluştu: {str(e)}")
