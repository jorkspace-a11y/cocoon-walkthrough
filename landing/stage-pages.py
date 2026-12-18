"""Package the tracked site, optionally using a fresh Vite build for the home page."""
import argparse
from pathlib import Path
import re
import shutil
import subprocess

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("output", type=Path)
parser.add_argument("movie", nargs="?", type=Path, help="Pre-compressed Kokoon MP4")
parser.add_argument("--dist", action="store_true", help="Use landing/dist instead of tracked home page assets")
args = parser.parse_args()
out = args.output.resolve()
out.mkdir(parents=True, exist_ok=False)
limit = 25 * 1024 * 1024
home = root / 'landing/dist' if args.dist else root
bundles = set(re.findall(r'opening/[A-Za-z0-9_-]+[.](?:js|css)', (home/'index.html').read_text('utf-8')))
files = subprocess.check_output(['git', 'ls-files', '-z'], cwd=root).decode().split(chr(0))
if len(bundles) != 2 or 'model/index.html' not in files:
    raise SystemExit('Missing home page bundles or model/index.html.')
# Chunks the bundles load on demand (the motion library) sit next to them in opening/.
todo = [b for b in bundles if b.endswith('.js')]
while todo:
    for chunk in re.findall(r'["\']\./([A-Za-z0-9_-]+[.]js)["\']', (home/todo.pop()).read_text('utf-8')):
        name = 'opening/' + chunk
        if name not in bundles and (home/name).exists():
            bundles.add(name)
            todo.append(name)
# Source maps sit next to their bundles (Lighthouse and browser tools read them).
bundles |= {b + '.map' for b in list(bundles) if (home/(b + '.map')).exists()}
if not args.dist and not bundles.issubset(files):
    raise SystemExit('Stage both current opening bundles in Git first.')
for name in set(files) | bundles:
    if not name or name.startswith('landing/') or name.startswith('opening/') and name not in bundles:
        continue
    src = (home if name == 'index.html' or name in bundles else root) / name
    if '/' not in name and (src.suffix not in {'.html', '.css', '.js', '.svg', '.webp', '.txt', '.xml'} or name == 'preview.html'):
        continue
    if '/' in name and name.split('/')[0] not in {'aerial','assets','films','model','opening','photos','views'}:
        continue
    dest = out / name
    dest.parent.mkdir(parents=True, exist_ok=True)
    if name == 'assets/project/kokoon.mp4' and src.stat().st_size > limit:
        if args.movie:
            shutil.copyfile(args.movie, dest)
        else:
            from imageio_ffmpeg import get_ffmpeg_exe
            subprocess.run([get_ffmpeg_exe(), '-nostdin', '-loglevel', 'error', '-i', src, '-an',
                            '-c:v', 'libx264', '-threads', '4', '-crf', '17', '-maxrate', '7100k',
                            '-bufsize', '11000k', '-preset', 'medium', '-movflags', '+faststart', dest], check=True)
    else:
        shutil.copyfile(src, dest)
    if dest.stat().st_size > limit:
        raise SystemExit('Too large for Pages: ' + name)
(out/'_headers').write_text('/opening/*\n  Cache-Control: public, max-age=31536000, immutable\n', encoding='ascii')
shutil.copyfile(root/'landing/lead-worker.mjs', out/'_worker.js')
(out/'_routes.json').write_text(
    '{"version":1,"include":["/api/investment-details"],"exclude":[]}\n', encoding='ascii'
)
print(out)
