from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from fastapi.responses import FileResponse
from sqlmodel import Session, select
from ..database import get_session
from ..models import Capture, ScreenshotRequest
from ..services.capture_service import take_screenshot, save_uploaded_file
from ..config import settings
import os

router = APIRouter(prefix="/api/captures", tags=["captures"])


@router.post("/screenshot")
def screenshot(req: ScreenshotRequest, session: Session = Depends(get_session)):
    filename, thumbnail = take_screenshot(req.mode, req.region)
    capture = Capture(
        filename=filename,
        thumbnail=thumbnail,
        procedure_id=req.procedure_id,
    )
    session.add(capture)
    session.commit()
    session.refresh(capture)
    return capture


@router.post("/upload")
def upload(
    file: UploadFile = File(...),
    procedure_id: int = None,
    session: Session = Depends(get_session),
):
    filename, thumbnail = save_uploaded_file(file)
    capture = Capture(
        filename=filename,
        thumbnail=thumbnail,
        procedure_id=procedure_id,
    )
    session.add(capture)
    session.commit()
    session.refresh(capture)
    return capture


@router.get("")
def list_captures(
    procedure_id: int = None,
    limit: int = 50,
    offset: int = 0,
    session: Session = Depends(get_session),
):
    query = select(Capture)
    if procedure_id is not None:
        query = query.where(Capture.procedure_id == procedure_id)
    total = len(session.exec(query).all())
    items = session.exec(query.offset(offset).limit(limit)).all()
    return {"items": items, "total": total}


@router.get("/{capture_id}")
def get_capture(capture_id: int, session: Session = Depends(get_session)):
    capture = session.get(Capture, capture_id)
    if not capture:
        raise HTTPException(status_code=404, detail="Capture not found")
    return capture


@router.get("/{capture_id}/image")
def get_image(capture_id: int, session: Session = Depends(get_session)):
    capture = session.get(Capture, capture_id)
    if not capture:
        raise HTTPException(status_code=404, detail="Capture not found")
    path = os.path.join(settings.CAPTURE_DIR, capture.filename)
    if not os.path.exists(path):
        raise HTTPException(status_code=404, detail="Image file not found")
    return FileResponse(path)


@router.get("/{capture_id}/thumbnail")
def get_thumbnail(capture_id: int, session: Session = Depends(get_session)):
    capture = session.get(Capture, capture_id)
    if not capture:
        raise HTTPException(status_code=404, detail="Capture not found")
    path = os.path.join(settings.CAPTURE_DIR, capture.thumbnail)
    if not os.path.exists(path):
        raise HTTPException(status_code=404, detail="Thumbnail not found")
    return FileResponse(path)
