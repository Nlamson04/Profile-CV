"""Prepare local files without touching originals. Run with BlenderMCP tools/Run312.ps1."""
from pathlib import Path
from PIL import Image, ImageOps
import numpy as np
import cv2
import sys

ROOT = Path(__file__).resolve().parents[2]
ORIGINALS = ROOT / "local" / "originals"
OUT = ROOT / "public" / "assets"
PROJECTS = {
    "TheCollecetiom.jpg": "ai-books-01",
    "kingdom.jpg": "dark-fantasy-01",
    "dai tin hieu cuoi cung.jpg": "aether-01",
    "pho.jpg": "pho-01",
}

def load(source):
    with Image.open(source) as im:
        print(source.name, im.format, im.size, 'EXIF', im.getexif().get(274, '-'))
        return ImageOps.exif_transpose(im).convert("RGB")

def project(source, slug):
    pic = load(source)
    if pic.width > 1600:
        pic = pic.resize((1600, round(1600 * pic.height / pic.width)), Image.Resampling.LANCZOS)
    pic.save(OUT / "projects" / (slug + ".webp"), quality=87, method=6)

def portrait():
    pic = load(ORIGINALS / "portrait" / "nguyenlamson.webp")
    pic.thumbnail((1920, 1920), Image.Resampling.LANCZOS)
    # Remove only near-white connected background. Preserve white print on the shirt.
    rgb = np.array(pic)
    floor = rgb.min(axis=2).astype(np.float32)
    _, labels = cv2.connectedComponents((floor > 210).astype('uint8'))
    exterior = (labels == labels[0, 0]).astype('uint8')
    near = cv2.dilate(exterior, np.ones((3, 3), 'uint8'), iterations=2)
    alpha = np.where(near, np.clip((250 - floor) / 92, 0, 1), 1)
    alpha = cv2.GaussianBlur(alpha, (3, 3), .52)
    straight = (rgb.astype(float) - (1-alpha[..., None])*255) / np.maximum(alpha[..., None], .01)
    cut = Image.fromarray(np.clip(straight, 0, 255).astype('uint8'))
    cut.putalpha(Image.fromarray((alpha*255).astype('uint8')))
    intermediate = ROOT / "local" / "intermediate"
    intermediate.mkdir(parents=True, exist_ok=True)
    cut.save(intermediate / 'portrait-cutout.png', optimize=True)
    cut.save(OUT / 'portrait-surface.webp', quality=88, method=6)

if __name__ == "__main__":
    (OUT / 'projects').mkdir(parents=True, exist_ok=True)
    portrait()
    for source, slug in PROJECTS.items():
        project(ORIGINALS / 'projects' / source, slug)
    if len(sys.argv) > 1:
        project(Path(sys.argv[1]), "spider-man-01")
