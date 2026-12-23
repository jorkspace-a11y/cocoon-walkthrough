"""V26 hero films and posters from the client's top-down film (720 x 1280, 24 fps, one take).

  python3 scripts/hero-film.py /path/to/hero.mp4 ../films/loop

Writes, all H.264 with the index at the front (faststart), no sound:
  film-720.mp4   the whole upright picture, for upright screens
  band-720.mp4   a 720 x 540 band of it, for screens wider than tall. The band follows the framing chosen for V25
                 (chapter focus values below: 0 top of the picture, 1 bottom), moved by a fraction of a pixel per
                 frame so the pan stays smooth
  film-480.mp4, band-480.mp4   lighter copies for Data Saver and very slow connections
  poster-720.webp/.avif, band-poster-720.webp/.avif   the first frame of each film, exactly
The last second dissolves into the first frame and holds it for 4 frames, so the loop lands where it starts.
Frame 0 and that held frame are coded at a fixed high quality (x264 zones), so the loop shows no change of detail.
No upscaling: every file is at most the source's own 720 px width.
"""
import os, subprocess, sys
import numpy as np
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
W, H, B, FPS = 720, 1280, 540, 24
# V25 chapters: (frame of the V25 list, which held every second frame, from 0; focus). Source frame = 2 x that.
CH = [(0, .47), (72, .38), (108, .5), (132, .6), (180, .55), (252, .55), (324, .42), (408, .45)]
sm = lambda t: t * t * (3 - 2 * t)

def focus(s, n):
    j = s / 2
    v = CH[-1][1]
    if j <= CH[0][0]:
        v = CH[0][1]
    else:
        for k in range(1, len(CH)):
            if j <= CH[k][0]:
                a, b = CH[k - 1], CH[k]
                v = a[1] + (b[1] - a[1]) * sm((j - a[0]) / (b[0] - a[0]))
                break
    e = n - 48  # the last 2 s ease back to the first frame's focus
    if s > e:
        v = v + (CH[0][1] - v) * sm(min(1, (s - e) / (n - 1 - e)))
    return v

dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', SRC]))
n = int(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', SRC]))
hold = 4
off = round(dur - 1 - hold / FPS, 4)
loop = (f"[0:v]split[a][b];[b]trim=end_frame=1,loop=loop={FPS + hold - 1}:size=1:start=0,setpts=N/{FPS}/TB[s];"
        f"[a]setpts=PTS-STARTPTS[m];[m][s]xfade=transition=fade:duration=1:offset={off},format=yuv420p")
tail = n - hold

def x264(crf, q, profile='high', level='4.0'):
    return ['-an', '-c:v', 'libx264', '-profile:v', profile, '-level', level, '-preset', 'slow', '-crf', str(crf),
            '-g', '48', '-keyint_min', '24', '-force_key_frames', f'expr:eq(n,0)+eq(n,{tail})',
            '-x264-params', f'zones=0,0,q={q}/{tail},{n - 1},q={q - 6}', '-movflags', '+faststart']

os.makedirs(OUT, exist_ok=True)
o = lambda f: os.path.join(OUT, f)
# The whole picture
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', SRC, '-filter_complex', loop + '[v]', '-map', '[v]', *x264(23, 18), o('film-720.mp4')], check=True)
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', SRC, '-filter_complex', loop + ',scale=480:854:flags=lanczos[v]', '-map', '[v]',
                *x264(28, 22, 'main', '3.1'), o('film-480.mp4')], check=True)

# The band: decoded to raw frames, cut along the focus, encoded again
dec = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-i', SRC, '-filter_complex', loop + '[v]', '-map', '[v]', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-s', f'{W}x{B}', '-r', str(FPS), '-i', '-',
                        '-filter_complex', '[0:v]split[a][b];[b]scale=480:360:flags=lanczos[c]',
                        '-map', '[a]', *x264(22, 18), o('band-720.mp4'), '-map', '[c]', *x264(27, 22), o('band-480.mp4')], stdin=subprocess.PIPE)

def cut(p, y, rows):
    y0 = int(np.floor(y))
    a = int(round((y - y0) * 256))
    top = p[y0:y0 + rows].astype(np.uint16)
    bot = p[y0 + 1:y0 + 1 + rows].astype(np.uint16)
    return ((top * (256 - a) + bot * a + 128) >> 8).astype(np.uint8)

size = W * H * 3 // 2
s = 0
while True:
    buf = dec.stdout.read(size)
    if len(buf) < size:
        break
    f = np.frombuffer(buf, np.uint8)
    Y = f[:W * H].reshape(H, W)
    U = f[W * H:W * H * 5 // 4].reshape(H // 2, W // 2)
    V = f[W * H * 5 // 4:].reshape(H // 2, W // 2)
    y = min(max(focus(s, n) * H - B / 2, 0), H - B - 1)
    enc.stdin.write(b''.join(x.tobytes() for x in (cut(Y, y, B), cut(U, y / 2, B // 2), cut(V, y / 2, B // 2))))
    s += 1
enc.stdin.close()
enc.wait()
dec.wait()

# Posters: each film's own first frame
for film, name in (('film-720.mp4', 'poster-720'), ('band-720.mp4', 'band-poster-720')):
    png = o(name + '.png')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', o(film), '-frames:v', '1', png], check=True)
    im = Image.open(png).convert('RGB')
    im.save(o(name + '.webp'), quality=82, method=6)
    im.save(o(name + '.avif'), quality=62, speed=4)
    os.remove(png)
print('frames', s)
