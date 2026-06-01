from weasyprint import HTML
from jinja2 import Environment, FileSystemLoader
from markupsafe import Markup
from datetime import datetime
import markdown as md_lib
import os
import base64
from ..config import settings

TEMPLATES_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "templates")


def _markdown_to_html(text: str) -> Markup:
    return Markup(md_lib.markdown(text, extensions=["fenced_code", "tables"]))


def generate_pdf(procedure, steps, captures) -> bytes:
    env = Environment(loader=FileSystemLoader(TEMPLATES_DIR))
    env.filters["markdown_to_html"] = _markdown_to_html
    template = env.get_template("procedure_pdf.html")

    capture_map = {c.id: c for c in captures}
    steps_data = []
    for step in steps:
        capture = capture_map.get(step.capture_id) if step.capture_id else None
        image_b64 = None
        if capture:
            img_path = os.path.join(settings.CAPTURE_DIR, capture.filename)
            if os.path.exists(img_path):
                with open(img_path, "rb") as f:
                    image_b64 = base64.b64encode(f.read()).decode()
        steps_data.append({
            "id": step.id,
            "order": step.order,
            "title": step.title,
            "content": step.content,
            "image_b64": image_b64,
        })

    html_content = template.render(
        procedure=procedure,
        steps=steps_data,
        generated_at=datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC"),
        total_steps=len(steps),
    )

    pdf_bytes = HTML(string=html_content, base_url=TEMPLATES_DIR).write_pdf()
    return pdf_bytes
