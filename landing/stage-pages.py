"""Stage only the public Cocoon files. Run after rebuilding and staging the new bundles in Git."""
from pathlib import Path
import re
import shutil
import subprocess
import sys

root = Path(__file__).resolve().parents[1]
out = Path(sys.argv[1]).resolve()
out.mkdir(parents=True, exist_ok=False)
limit = 25 * 1024 * 1024
bundles = set(re.findall(r'opening/[A-Za-z0-9_-]+[.](?:js|css)', (root/'index.html').read_text('utf-8')))
files = subprocess.check_output(['git', 'ls-files', '-z'], cwd=root).decode().split(chr(0))
if len(bundles) != 2 or not bundles.issubset(files) or 'model/index.html' not in files:
    raise SystemExit('Stage model/index.html and both current opening bundles in Git first.')
for name in files:
    if not name or name.startswith('landing/') or name.startswith('opening/') and name not in bundles:
        continue
    src = root / name
    if '/' not in name and src.suffix not in {'.html', '.css', '.js', '.svg', '.webp'}:
        continue
    if '/' in name and name.split('/')[0] not in {'aerial','assets','films','model','opening','photos','views'}:
        continue
    dest = out / name
    dest.parent.mkdir(parents=True, exist_ok=True)
    if name == 'assets/project/kokoon.mp4' and src.stat().st_size > limit:
        if len(sys.argv) > 2:
            shutil.copyfile(sys.argv[2], dest)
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
print(out)
