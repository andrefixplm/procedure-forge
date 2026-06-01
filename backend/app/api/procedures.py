from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from datetime import datetime
from ..database import get_session
from ..models import (
    Procedure, ProcedureCreate, ProcedureUpdate,
    Step, StepCreate, StepUpdate, ReorderRequest,
)
import json

router = APIRouter(prefix="/api/procedures", tags=["procedures"])

TEMPLATES = {
    "blank": [],
    "installation": [
        {"title": "Introdução", "content": "Descreva o objetivo desta instalação."},
        {"title": "Pré-requisitos", "content": "Liste os requisitos necessários:\n- Item 1\n- Item 2"},
        {"title": "Instalação", "content": "Passos de instalação:\n\n1. Passo 1\n2. Passo 2"},
        {"title": "Verificação", "content": "Como verificar se a instalação foi bem-sucedida."},
    ],
    "troubleshooting": [
        {"title": "Descrição do Problema", "content": "Descreva o problema encontrado."},
        {"title": "Diagnóstico", "content": "Passos de diagnóstico:\n\n1. Verificar...\n2. Checar..."},
        {"title": "Solução", "content": "Solução aplicada:\n\n```bash\n# comandos\n```"},
        {"title": "Validação", "content": "Como confirmar que o problema foi resolvido."},
    ],
    "tutorial": [
        {"title": "Objetivo", "content": "O que você vai aprender neste tutorial."},
        {"title": "Pré-requisitos", "content": "O que você precisa saber/ter antes de começar."},
        {"title": "Passo a Passo", "content": "1. Primeiro passo\n2. Segundo passo\n3. Terceiro passo"},
        {"title": "Conclusão", "content": "Resumo do que foi feito e próximos passos."},
    ],
    "bug_report": [
        {"title": "Descrição do Bug", "content": "Descreva o comportamento incorreto observado."},
        {"title": "Passos para Reproduzir", "content": "1. Acesse...\n2. Clique em...\n3. Observe que..."},
        {"title": "Resultado Esperado", "content": "O que deveria acontecer."},
        {"title": "Resultado Atual", "content": "O que acontece de fato."},
        {"title": "Screenshots e Evidências", "content": "Adicione capturas de tela relevantes."},
    ],
}


@router.get("")
def list_procedures(
    status: str = None,
    search: str = None,
    limit: int = 50,
    offset: int = 0,
    session: Session = Depends(get_session),
):
    query = select(Procedure)
    if status:
        query = query.where(Procedure.status == status)
    if search:
        query = query.where(
            Procedure.title.contains(search) | Procedure.description.contains(search)
        )
    all_items = session.exec(query).all()
    total = len(all_items)
    items = session.exec(query.offset(offset).limit(limit)).all()
    return {"items": items, "total": total}


@router.post("")
def create_procedure(data: ProcedureCreate, session: Session = Depends(get_session)):
    procedure = Procedure(
        title=data.title,
        description=data.description,
        template=data.template,
        tags=data.tags,
    )
    session.add(procedure)
    session.commit()
    session.refresh(procedure)

    template_steps = TEMPLATES.get(data.template, [])
    for i, step_data in enumerate(template_steps):
        step = Step(
            procedure_id=procedure.id,
            order=i,
            title=step_data["title"],
            content=step_data["content"],
        )
        session.add(step)
    session.commit()

    return _procedure_with_steps(procedure.id, session)


@router.get("/{procedure_id}")
def get_procedure(procedure_id: int, session: Session = Depends(get_session)):
    procedure = session.get(Procedure, procedure_id)
    if not procedure:
        raise HTTPException(status_code=404, detail="Procedure not found")
    return _procedure_with_steps(procedure_id, session)


@router.put("/{procedure_id}")
def update_procedure(
    procedure_id: int,
    data: ProcedureUpdate,
    session: Session = Depends(get_session),
):
    procedure = session.get(Procedure, procedure_id)
    if not procedure:
        raise HTTPException(status_code=404, detail="Procedure not found")
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(procedure, key, value)
    procedure.updated_at = datetime.utcnow()
    session.add(procedure)
    session.commit()
    session.refresh(procedure)
    return _procedure_with_steps(procedure_id, session)


@router.delete("/{procedure_id}")
def delete_procedure(procedure_id: int, session: Session = Depends(get_session)):
    procedure = session.get(Procedure, procedure_id)
    if not procedure:
        raise HTTPException(status_code=404, detail="Procedure not found")
    steps = session.exec(select(Step).where(Step.procedure_id == procedure_id)).all()
    for step in steps:
        session.delete(step)
    session.delete(procedure)
    session.commit()
    return {"success": True}


@router.post("/{procedure_id}/steps")
def add_step(
    procedure_id: int,
    data: StepCreate,
    session: Session = Depends(get_session),
):
    procedure = session.get(Procedure, procedure_id)
    if not procedure:
        raise HTTPException(status_code=404, detail="Procedure not found")
    existing = session.exec(
        select(Step).where(Step.procedure_id == procedure_id)
    ).all()
    order = data.order if data.order else len(existing)
    step = Step(
        procedure_id=procedure_id,
        order=order,
        title=data.title,
        content=data.content,
        capture_id=data.capture_id,
    )
    session.add(step)
    session.commit()
    session.refresh(step)
    return step


@router.put("/{procedure_id}/steps/{step_id}")
def update_step(
    procedure_id: int,
    step_id: int,
    data: StepUpdate,
    session: Session = Depends(get_session),
):
    step = session.get(Step, step_id)
    if not step or step.procedure_id != procedure_id:
        raise HTTPException(status_code=404, detail="Step not found")
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(step, key, value)
    session.add(step)
    session.commit()
    session.refresh(step)
    return step


@router.delete("/{procedure_id}/steps/{step_id}")
def delete_step(
    procedure_id: int,
    step_id: int,
    session: Session = Depends(get_session),
):
    step = session.get(Step, step_id)
    if not step or step.procedure_id != procedure_id:
        raise HTTPException(status_code=404, detail="Step not found")
    session.delete(step)
    session.commit()
    return {"success": True}


@router.post("/{procedure_id}/steps/reorder")
def reorder_steps(
    procedure_id: int,
    data: ReorderRequest,
    session: Session = Depends(get_session),
):
    for idx, step_id in enumerate(data.order):
        step = session.get(Step, step_id)
        if step and step.procedure_id == procedure_id:
            step.order = idx
            session.add(step)
    session.commit()
    return {"success": True}


def _procedure_with_steps(procedure_id: int, session: Session):
    procedure = session.get(Procedure, procedure_id)
    steps = session.exec(
        select(Step).where(Step.procedure_id == procedure_id).order_by(Step.order)
    ).all()
    result = procedure.model_dump()
    result["steps"] = [s.model_dump() for s in steps]
    return result
