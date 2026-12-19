"""Contact sheet of a video at given frames: sheet.py <video> <out.jpg> <cols> <w> <frames...|@edl.json|every:N>"""
import sys, json, subprocess, os, tempfile, shutil
from PIL import Image
v, out, cols, w = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
fr = sys.argv[5:]
if fr and fr[0].startswith('@'):
    edl = json.load(open(fr[0][1:]))
    fr = [round((s['start'] + s['end']) / 2 * edl['fps']) for s in edl['shots']]
elif fr and fr[0].startswith('every:'):
    step = float(fr[0][6:]); n = int(subprocess.run(['ffprobe','-v','error','-count_packets','-select_streams','v:0','-show_entries','stream=nb_read_packets','-of','csv=p=0',v],capture_output=True,text=True).stdout.strip())
    fr = [int(round(i*step)) for i in range(int(n/step)+1) if round(i*step) < n]
else:
    fr = [int(x) for x in fr]
h = int(round(w * 16 / 9))
tmp = tempfile.mkdtemp(dir='.')
sel = '+'.join(f'eq(n\\,{f})' for f in fr)
subprocess.run(['taskpolicy','-c','background','ffmpeg','-v','error','-y','-i',v,'-vf',f"select={sel},scale={w}:{h}",'-fps_mode','passthrough','-q:v','3',f'{tmp}/%04d.jpg'],check=True)
files = sorted(os.listdir(tmp))
rows = (len(files) + cols - 1) // cols
sheet = Image.new('RGB', (cols*(w+4), rows*(h+4)), 'black')
for i,f in enumerate(files):
    sheet.paste(Image.open(f'{tmp}/{f}'), ((i%cols)*(w+4), (i//cols)*(h+4)))
sheet.save(out, quality=85)
shutil.rmtree(tmp)
print(out, len(files), 'of', len(fr))
