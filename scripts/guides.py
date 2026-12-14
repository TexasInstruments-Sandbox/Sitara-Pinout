"""Regenerate printable header maps with Sitara-Graphics-Skill and dwebp."""
import base64
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
SKILL = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT.parent / "Sitara-Graphics-Skill"
TOOL = SKILL / "skills/sitara-board-explorer/scripts/render_explorer.py"


def export(asset, photo, folder):
    key = asset.removesuffix("-rear").removesuffix("-front")
    board = json.loads((ROOT / f"src/data/{key}.json").read_text())
    webp = ROOT / f"public/boards/{asset}.webp"
    if hashlib.sha256(webp.read_bytes()).hexdigest() != photo["sha256"]:
        raise ValueError(f"Recalibrate {asset} after changing its image")
    png = folder / f"{asset}.png"
    subprocess.run(["dwebp", str(webp), "-quiet", "-o", str(png)], check=True)
    w, h = photo["width"], photo["height"]
    parts = []
    for header in board["headers"]:
        ref = header["id"]
        if ref not in photo["markers"]:
            continue
        # These four connectors overlap in the angled photograph.
        cluster = key == "sk-am68" and ref in {"J1","J2","J5","J6"}
        if cluster and ref != "J1":
            continue
        x0, y0, x1, y1 = photo["markers"][ref]
        parts.append(dict(
            id=ref.lower(), designator="J1/J2/J5/J6" if cluster else ref,
            name="CAN FD group" if cluster else header["name"],
            category="Expansion", description=header.get("note") or header["name"],
            spec="Four 3-pin headers behind the fan" if cluster else f'{len(header["pins"])} pins',
            x=round(w*(x0+x1)/2), y=round(h*(y0+y1)/2),
            detailWidth=min(w, max(160, round(1.5*max(w*(x1-x0), h*(y1-y0)))))
        ))
    side = "Connector-side PCB artwork" if asset=="beaglebadge-rear" else "Header locations"
    manifest = dict(name=board["name"], revision=f'{board["soc"]} · {side}',
                    image=dict(file=png.name, width=w, height=h,
                               sha256=hashlib.sha256(png.read_bytes()).hexdigest(),
                               alt=f'{board["name"]} · {side}'), components=parts)
    source = folder / f"{asset}.json"
    source.write_text(json.dumps(manifest))
    command = [sys.executable, str(TOOL), str(source)]
    subprocess.run(command + ["--check"], check=True)
    svg = source.with_suffix(".svg")
    subprocess.run(command + ["--output", str(svg)], check=True)
    # Embed the compressed original at the same dimensions as the verified PNG.
    uri = "data:image/webp;base64," + base64.b64encode(webp.read_bytes()).decode()
    content = re.sub(r"data:image/png;base64,[^\x22]+", uri, svg.read_text())
    (ROOT / "public/guides" / svg.name).write_text(content)


if __name__ == "__main__":
    with TemporaryDirectory() as work:
        for asset, photo in json.loads((ROOT / "src/photos.json").read_text()).items():
            export(asset, photo, Path(work))
