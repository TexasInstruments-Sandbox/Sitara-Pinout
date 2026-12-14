"""Build the two interactive DIP actuator states with Sitara Graphics Skill."""
import importlib.util
from pathlib import Path
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SKILL = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT.parent / "Sitara-Graphics-Skill"
path = SKILL / "skills/evm-graphics/scripts/render_boot_switches.py"
spec = importlib.util.spec_from_file_location("switches", path)
graphics = importlib.util.module_from_spec(spec)
spec.loader.exec_module(graphics)

# The app supplies the housing, number, ON direction and native switch control.
# Extract one physical slider, oriented with its ON position at the top.
for state in ("ON", "OFF"):
    document = ET.Element("svg", xmlns=graphics.SVG_NS, viewBox="-16 -60 32 120")
    graphics.draw_definitions(document)
    bank = dict(id="DIP", x=0, y=0, height=202, rotation=0, on_edge="top",
                positions=["1"], markings=[dict(text="ON", x=0, y=-77)])
    graphics.draw_bank(document, bank, {"1": state})
    group = document.find("g")
    track = group.find("g")
    assert track.get("data-state") == state
    document.remove(group)
    track.remove(track.find("text"))
    document.append(track)
    ET.indent(document)
    ET.ElementTree(document).write(ROOT / f"public/dip-{state.lower()}.svg", encoding="utf-8")
