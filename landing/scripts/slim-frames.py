"""Upright frames for phones: from each 2560 x 1440 frame of the opening film, a 864 x 1440 slice cut around the
frame's focus (the part kept in view on a narrow screen). Phones then draw the slice at full height instead of a
1600 x 900 frame enlarged almost twice.

The focus of every frame came from the site itself (focusList in src/cinema.ts, branch v25; removed in V26), dumped to JSON first:
  npx esbuild dump.ts --bundle --platform=node --outfile=dump.cjs && node dump.cjs > journey.json
  python3 scripts/slim-frames.py journey.json ../aerial/hd
Writes <frames>/s/frame-NNNN.webp. Run again whenever the chapters' focus or the frames change.
"""
import json, os, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image

W, H = 864, 1440


def cut(args):
    src, dst, focus = args
    im = Image.open(src)
    if im.size != (2560, 1440):
        im = im.resize((2560, 1440), Image.LANCZOS)
    left = round(focus * 2560 - W / 2)
    left = max(0, min(2560 - W, left))
    im.crop((left, 0, left + W, H)).save(dst, 'WEBP', quality=84, method=5)
    return os.path.getsize(dst)


def main():
    data = json.load(open(sys.argv[1]))
    frames = sys.argv[2]
    out = os.path.join(frames, 's')
    os.makedirs(out, exist_ok=True)
    jobs = []
    for i, f in enumerate(data['focus']):
        name = f'frame-{i + 1:04d}.webp'
        jobs.append((os.path.join(frames, name), os.path.join(out, name), f))
    with ProcessPoolExecutor() as ex:
        sizes = list(ex.map(cut, jobs))
    print(len(sizes), 'frames,', round(sum(sizes) / 1e6, 1), 'MB, mean', round(sum(sizes) / len(sizes) / 1e3), 'KB')


if __name__ == '__main__':
    main()
