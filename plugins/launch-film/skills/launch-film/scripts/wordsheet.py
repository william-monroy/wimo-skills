"""Composite overlay snapshots over bed frames: wordsheet.py <bed.mp4> <stills-dir> <out.jpg> <w> <cols> times..."""
import sys, os, subprocess, io, re
from PIL import Image
bed, d, out, w, cols = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5])
times = [float(x) for a in sys.argv[6:] for x in a.replace(",", " ").split()]
h = int(round(w*16/9))
files = {}
for f in os.listdir(d):
    m = re.match(r'frame-\d+-at-([\d.]+)s\.png', f)
    if m: files[float(m.group(1))] = os.path.join(d, f)
frames = [round(t*30) for t in times]
sel = '+'.join(f'eq(n\\,{f})' for f in frames)
tmp = 'ws_tmp'; os.makedirs(tmp, exist_ok=True)
for f in os.listdir(tmp): os.remove(os.path.join(tmp,f))
subprocess.run(['ffmpeg','-v','error','-y','-i',bed,'-vf',f'select={sel}','-fps_mode','passthrough','-pix_fmt','rgb24',f'{tmp}/%04d.png'],check=True)
bf = sorted(os.listdir(tmp))
rows = (len(times)+cols-1)//cols
sheet = Image.new('RGB',(cols*(w+4),rows*(h+4)),'black')
order = sorted(range(len(times)), key=lambda i: frames[i])
for k,i in enumerate(order):
    base = Image.open(os.path.join(tmp,bf[k])).convert('RGBA')
    key = min(files, key=lambda x: abs(x-times[i]))
    ov = Image.open(files[key]).convert('RGBA')
    base.alpha_composite(ov)
    sheet.paste(base.convert('RGB').resize((w,h),Image.LANCZOS),((i%cols)*(w+4),(i//cols)*(h+4)))
sheet.save(out,quality=88); print(out, len(bf))
