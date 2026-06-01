from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlmodel import Session, select
from ..database import get_session
from ..models import Procedure, Step, Capture
from ..services.pdf_service import generate_pdf
from ..services.docx_service import generate_docx
import io

router = APIRouter(prefix="/api/export", tags=["export"])

TEMPLATES_INFO = [
    {"id": "blank", "name": "Em branco", "description": "Procedimento vazio para começar do zero", "steps": 0},
    {"id": "installation", "name": "Instalação", "description": "Introdução → Pré-requisitos → Instalação → Verificação", "steps": 4},
    {"id": "troubleshooting", "name": "Troubleshooting", "description": "Problema → Diagnóstico → Solução → Validação", "steps": 4},
    {"id": "tutorial", "name": "Tutorial", "description": "Objetivo → Pré-requisitos → Steps → Conclusão", "steps": 4},
    {"id": "bug_report", "name": "Bug Report", "description": "Descrição → Reprodução → Resultado esperado/real → Screenshots", "steps": 5},
]


@router.get("/templates")
def list_templates():
    return {"templates": TEMPLATES_INFO}


@router.post("/pdf/{procedure_id}")
def export_pdf(procedure_id: int, session: Session = Depends(get_session)):
    procedure, steps, captures = _load_procedure_data(procedure_id, session)
    pdf_bytes = generate_pdf(procedure, steps, captures)
    filename = f"{procedure.title.replace(' ', '_')}.pdf"
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.post("/docx/{procedure_id}")
def export_docx(procedure_id: int, session: Session = Depends(get_session)):
    procedure, steps, captures = _load_procedure_data(procedure_id, session)
    docx_bytes = generate_docx(procedure, steps, captures)
    filename = f"{procedure.title.replace(' ', '_')}.docx"
    return StreamingResponse(
        io.BytesIO(docx_bytes),
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


def _load_procedure_data(procedure_id: int, session: Session):
    procedure = session.get(Procedure, procedure_id)
    if not procedure:
        raise HTTPException(status_code=404, detail="Procedure not found")
    steps = session.exec(
        select(Step).where(Step.procedure_id == procedure_id).order_by(Step.order)
    ).all()
    captures = session.exec(
        select(Capture).where(Capture.procedure_id == procedure_id)
    ).all()
    return procedure, list(steps), list(captures)
