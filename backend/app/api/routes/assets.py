from uuid import UUID
from pathlib import Path
from fastapi import APIRouter, Depends, File, Form, UploadFile, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.db.session import get_db
from app.db.models import Field, UploadedAsset
from app.core.config import settings
from app.services.storage import save_upload
from app.schemas.asset import AssetRead

router = APIRouter(prefix="/api/v1/assets", tags=["assets"])


@router.post("", response_model=AssetRead, status_code=201)
async def upload_asset(
    file: UploadFile = File(...),
    field_id: UUID | None = Form(default=None),
    image_type: str = Form(default="unknown"),
    source: str | None = Form(default=None),
    licence: str | None = Form(default=None),
    db: Session = Depends(get_db),
):
    if field_id and not db.get(Field, field_id):
        raise HTTPException(status_code=404, detail="Field not found")
    path, size = await save_upload(file, settings.image_extensions, "assets")
    item = UploadedAsset(
        field_id=field_id, file_name=(file.filename or "upload").replace("\\", "/").split("/")[-1],
        storage_path=path, file_type=file.content_type or "application/octet-stream",
        image_type=image_type, file_size_bytes=size, source=source, licence=licence,
        processing_status="stored",
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.get("/{asset_id}", response_model=AssetRead)
def get_asset(asset_id: UUID, db: Session = Depends(get_db)):
    item = db.get(UploadedAsset, asset_id)
    if not item:
        raise HTTPException(status_code=404, detail="Asset not found")
    return item


@router.get("", response_model=list[AssetRead])
def list_assets(
    offset: int = 0, limit: int = 50, db: Session = Depends(get_db)
):
    if offset < 0 or not 1 <= limit <= 100:
        raise HTTPException(status_code=422, detail="offset must be non-negative and limit must be between 1 and 100")
    statement = select(UploadedAsset).order_by(UploadedAsset.upload_date.desc()).offset(offset).limit(limit)
    return list(db.scalars(statement).all())


@router.get("/{asset_id}/file", response_class=FileResponse)
def download_asset_file(asset_id: UUID, db: Session = Depends(get_db)):
    item = db.get(UploadedAsset, asset_id)
    if not item:
        raise HTTPException(status_code=404, detail="Asset not found")

    storage_root = settings.local_storage_dir.resolve()
    file_path = (storage_root / item.storage_path).resolve()
    if not file_path.is_relative_to(storage_root):
        raise HTTPException(status_code=400, detail="Invalid stored file path")
    if not file_path.is_file():
        raise HTTPException(status_code=404, detail="Stored asset file not found")

    return FileResponse(
        path=file_path,
        media_type=item.file_type or "application/octet-stream",
        filename=item.file_name,
    )
