"""Get the newest Rocky from GitHub. Keeps your own brain/personality.txt."""
import io, urllib.request, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KEEP = {"brain/personality.txt", "Update Rocky.bat"}  # never overwrite these once they exist

print("\n  Getting the newest Rocky...")
with urllib.request.urlopen("https://codeload.github.com/ayusharneja/rocky-buddy/zip/refs/heads/main", timeout=60) as r:
    pack = zipfile.ZipFile(io.BytesIO(r.read()))
for item in pack.infolist():
    name = item.filename.split("/", 1)[1]
    target = (ROOT / name).resolve()
    if not name or item.is_dir() or ROOT not in target.parents or (name in KEEP and target.exists()):
        continue
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(pack.read(item))
print("  Done! Close the Start Rocky window if it is open, then start him again.\n")
