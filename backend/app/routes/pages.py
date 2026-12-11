"""
KRCE Bus Tracking System — HTML page routes.
GET / serves index.html; GET /admin serves the 3D Admin Portal (classic at /admin-legacy).
"""

from pathlib import Path
from fastapi import APIRouter
from fastapi.responses import HTMLResponse

from app.config import TEMPLATES_DIR

router = APIRouter()

_templates_path = Path(TEMPLATES_DIR)
_admin3d_index = Path(__file__).resolve().parent.parent.parent / "static" / "admin3d" / "index.html"


@router.get("/", response_class=HTMLResponse)
async def root():
    html_file = _templates_path / "index.html"
    return HTMLResponse(content=html_file.read_text(encoding="utf-8"))


@router.get("/admin", response_class=HTMLResponse)
async def admin_page():
    if _admin3d_index.exists():
        return HTMLResponse(content=_admin3d_index.read_text(encoding="utf-8"))
    html_file = _templates_path / "admin.html"
    return HTMLResponse(content=html_file.read_text(encoding="utf-8"))


@router.get("/admin-legacy", response_class=HTMLResponse)
async def admin_legacy_page():
    html_file = _templates_path / "admin.html"
    return HTMLResponse(content=html_file.read_text(encoding="utf-8"))
