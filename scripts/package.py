"""Build a deterministic manual-install archive; run from repository root."""

import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
component = root / "custom_components" / "ado_smart_branding"
version = json.loads((component / "manifest.json").read_text())["version"]
out = root / "dist" / f"ado-smart-branding-{version}.zip"
out.parent.mkdir(exist_ok=True)
with ZipFile(out, "w", compression=ZIP_DEFLATED) as archive:
    for path in sorted(component.rglob("*")):
        if not path.is_file() or "__pycache__" in path.parts or path.suffix == ".pyc":
            continue
        info = ZipInfo(str(path.relative_to(root)), date_time=(2026, 1, 1, 0, 0, 0))
        info.compress_type = ZIP_DEFLATED
        info.external_attr = 0o100644 << 16
        archive.writestr(info, path.read_bytes())
    for name in ("LICENSE", "README.md", "README.zh-HK.md", "README.en.md", "CHANGELOG.md"):
        info = ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
        info.compress_type = ZIP_DEFLATED
        archive.writestr(info, (root / name).read_bytes())
print(out)
