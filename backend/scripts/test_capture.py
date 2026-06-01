#!/usr/bin/env python3
"""Quick test for screenshot capture functionality."""
import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
os.environ.setdefault("CAPTURE_DIR", "./captures")
os.makedirs("./captures", exist_ok=True)

from app.services.capture_service import take_screenshot

print("Testing fullscreen capture...")
filename, thumb = take_screenshot("fullscreen")
print(f"  Captured: {filename}")
print(f"  Thumbnail: {thumb}")
print("Capture test passed!")
