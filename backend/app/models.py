from sqlmodel import SQLModel, Field
from datetime import datetime
from typing import Optional


class Procedure(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    title: str = Field(max_length=255)
    description: str = Field(default="")
    template: str = Field(default="blank")
    tags: str = Field(default="[]")
    version: int = Field(default=1)
    status: str = Field(default="draft")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class Step(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    procedure_id: int = Field(foreign_key="procedure.id")
    order: int = Field(default=0)
    title: str = Field(max_length=255, default="")
    content: str = Field(default="")
    capture_id: Optional[int] = Field(default=None, foreign_key="capture.id")
    created_at: datetime = Field(default_factory=datetime.utcnow)


class Capture(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    procedure_id: Optional[int] = Field(default=None, foreign_key="procedure.id")
    step_id: Optional[int] = Field(default=None, foreign_key="step.id")
    filename: str
    thumbnail: str = Field(default="")
    annotations: str = Field(default="[]")
    captured_at: datetime = Field(default_factory=datetime.utcnow)


# --- Pydantic schemas for API I/O ---

class ProcedureCreate(SQLModel):
    title: str
    description: str = ""
    template: str = "blank"
    tags: str = "[]"


class ProcedureUpdate(SQLModel):
    title: Optional[str] = None
    description: Optional[str] = None
    template: Optional[str] = None
    tags: Optional[str] = None
    version: Optional[int] = None
    status: Optional[str] = None


class StepCreate(SQLModel):
    title: str = ""
    content: str = ""
    capture_id: Optional[int] = None
    order: int = 0


class StepUpdate(SQLModel):
    title: Optional[str] = None
    content: Optional[str] = None
    capture_id: Optional[int] = None
    order: Optional[int] = None


class ReorderRequest(SQLModel):
    order: list[int]


class ScreenshotRequest(SQLModel):
    mode: str = "fullscreen"
    region: Optional[dict] = None
    procedure_id: Optional[int] = None
