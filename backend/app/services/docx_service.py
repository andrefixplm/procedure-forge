from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from datetime import datetime
import os
import io
import re
from ..config import settings


def generate_docx(procedure, steps, captures) -> bytes:
    doc = Document()

    # Document styles
    style = doc.styles["Normal"]
    style.font.name = "Calibri"
    style.font.size = Pt(11)

    # Title
    title = doc.add_heading(procedure.title, 0)
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER

    # Metadata
    meta = doc.add_paragraph()
    meta.add_run(f"Status: {procedure.status}  |  Versão: {procedure.version}  |  ").font.size = Pt(9)
    run = meta.add_run(f"Gerado em: {datetime.utcnow().strftime('%Y-%m-%d %H:%M UTC')}")
    run.font.size = Pt(9)
    meta.alignment = WD_ALIGN_PARAGRAPH.CENTER

    if procedure.description:
        doc.add_paragraph(procedure.description)

    doc.add_paragraph()

    capture_map = {c.id: c for c in captures}

    for i, step in enumerate(steps, 1):
        heading = doc.add_heading(f"Step {i}: {step.title}", level=2)

        if step.content:
            _add_markdown_content(doc, step.content)

        if step.capture_id:
            capture = capture_map.get(step.capture_id)
            if capture:
                img_path = os.path.join(settings.CAPTURE_DIR, capture.filename)
                if os.path.exists(img_path):
                    try:
                        doc.add_picture(img_path, width=Inches(5.5))
                        last_para = doc.paragraphs[-1]
                        last_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
                    except Exception:
                        pass

        doc.add_paragraph()

    buffer = io.BytesIO()
    doc.save(buffer)
    return buffer.getvalue()


def _add_markdown_content(doc, content: str):
    lines = content.split("\n")
    in_code_block = False
    code_lines = []

    for line in lines:
        if line.startswith("```"):
            if in_code_block:
                p = doc.add_paragraph("\n".join(code_lines))
                p.style = "No Spacing"
                for run in p.runs:
                    run.font.name = "Courier New"
                    run.font.size = Pt(9)
                code_lines = []
                in_code_block = False
            else:
                in_code_block = True
            continue

        if in_code_block:
            code_lines.append(line)
            continue

        if line.startswith("### "):
            doc.add_heading(line[4:], level=3)
        elif line.startswith("## "):
            doc.add_heading(line[3:], level=2)
        elif line.startswith("# "):
            doc.add_heading(line[2:], level=1)
        elif line.startswith("- ") or line.startswith("* "):
            p = doc.add_paragraph(line[2:], style="List Bullet")
        elif re.match(r"^\d+\. ", line):
            p = doc.add_paragraph(re.sub(r"^\d+\. ", "", line), style="List Number")
        elif line.strip():
            p = doc.add_paragraph()
            _apply_inline_markdown(p, line)
        else:
            doc.add_paragraph()


def _apply_inline_markdown(paragraph, text: str):
    parts = re.split(r"(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)", text)
    for part in parts:
        if part.startswith("**") and part.endswith("**"):
            run = paragraph.add_run(part[2:-2])
            run.bold = True
        elif part.startswith("`") and part.endswith("`"):
            run = paragraph.add_run(part[1:-1])
            run.font.name = "Courier New"
            run.font.size = Pt(9)
        elif part.startswith("*") and part.endswith("*"):
            run = paragraph.add_run(part[1:-1])
            run.italic = True
        else:
            paragraph.add_run(part)
