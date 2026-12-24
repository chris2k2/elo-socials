"""Setzt eine sprechende Person (Video 16:9) unter die verkleinerten Folien (Spec: reel.kommentator = true).
Aufruf: python3 -I _kit/kommentator.py <folien.mp4> <person.mp4> <out.mp4> [gross_bis]
Bis gross_bis Sekunden ist die Person gross im Bild (Einstieg), danach faehrt sie auf das untere Drittel."""
import subprocess, sys
import cv2, numpy as np
fol, per, out = sys.argv[1:4]; big = float(sys.argv[4]) if len(sys.argv) > 4 else 3.2
F, W, H, SMALL, BIG = 30, 1080, 1920, 608, 1316
a, b = cv2.VideoCapture(fol), cv2.VideoCapture(per)
bf = b.get(cv2.CAP_PROP_FPS); n = int(a.get(cv2.CAP_PROP_FRAME_COUNT))
tag = np.zeros((44, 190, 3), np.uint8); tag[:] = (55, 0, 0)
from PIL import Image, ImageDraw, ImageFont
f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 21)
im = Image.new("RGBA", (380, 88), 0); d = ImageDraw.Draw(im); d.rounded_rectangle((0, 0, 379, 87), 44, fill=(0, 0, 55, 190))
im = im.resize((190, 44), Image.LANCZOS); ImageDraw.Draw(im).text((95, 21), "KI-generiert", font=f, fill="white", anchor="mm")
tag = np.array(im); ta = tag[:, :, 3:] / 255.0; tc = tag[:, :, 2::-1]
p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(F), "-i", "-",
     "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "slow", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
cur, k, last = -1, -1, None
for i in range(n):
    ok, fr = a.read()
    if not ok: break
    t = i / F; want = int(t * bf + 1e-6)
    while cur < want:
        g, x = b.read(); cur += 1
        if g: last = x
        else: break
    q = min(1, max(0, (t - big) / 0.5)); q = q * q * (3 - 2 * q); h = int(round(BIG + (SMALL - BIG) * q))
    ph, pw = last.shape[:2]; s = max(h / ph, W / pw)
    cw, ch = min(pw, int(round(W / s))), min(ph, int(round(h / s))); x0 = (pw - cw) // 2; y0 = (ph - ch) // 2
    pan = cv2.resize(last[y0:y0 + ch, x0:x0 + cw], (W, h), interpolation=cv2.INTER_CUBIC)
    pan[:8] = (80, 38, 189)
    z = pan[24:68, W - 218:W - 28]; z[:] = (z * (1 - ta) + tc * ta).astype(np.uint8)
    fr[H - h:] = pan
    p.stdin.write(cv2.cvtColor(fr, cv2.COLOR_BGR2RGB).tobytes())
p.stdin.close(); p.wait(); print("fertig:", out, n / F, "s, Person", bf, "fps")
