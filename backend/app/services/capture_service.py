import mss
import mss.tools
from PIL import Image
import uuid
import os
from ..config import settings


def take_screenshot(mode: str = "fullscreen", region: dict = None) -> tuple[str, str]:
    filename = f"{uuid.uuid4()}.png"
    thumb_filename = f"thumb_{filename}"
    filepath = os.path.join(settings.CAPTURE_DIR, filename)
    thumb_path = os.path.join(settings.CAPTURE_DIR, thumb_filename)

    with mss.mss() as sct:
        if mode == "region" and region:
            monitor = {
                "top": region.get("y", 0),
                "left": region.get("x", 0),
                "width": region.get("w", 800),
                "height": region.get("h", 600),
            }
        else:
            monitor = sct.monitors[1] if len(sct.monitors) > 1 else sct.monitors[0]

        screenshot = sct.grab(monitor)
        mss.tools.to_png(screenshot.rgb, screenshot.size, output=filepath)

    img = Image.open(filepath)
    img.thumbnail((320, 240))
    img.save(thumb_path, "PNG")

    return filename, thumb_filename


def save_uploaded_file(upload_file) -> tuple[str, str]:
    ext = os.path.splitext(upload_file.filename)[1] or ".png"
    filename = f"{uuid.uuid4()}{ext}"
    thumb_filename = f"thumb_{uuid.uuid4()}.png"
    filepath = os.path.join(settings.CAPTURE_DIR, filename)
    thumb_path = os.path.join(settings.CAPTURE_DIR, thumb_filename)

    content = upload_file.file.read()
    with open(filepath, "wb") as f:
        f.write(content)

    img = Image.open(filepath).convert("RGB")
    img.thumbnail((320, 240))
    img.save(thumb_path, "PNG")

    return filename, thumb_filename
