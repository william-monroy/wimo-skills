"""Director's review sheets: review.py <final.mp4> <lang> <outdir> <still-spec...> where still-spec is name=seconds."""
import sys, os, subprocess, shutil, tempfile
from PIL import Image
v, lang, outdir = sys.argv[1], sys.argv[2], sys.argv[3]
specs = [a.split('=') for a in sys.argv[4:]]
os.makedirs(outdir, exist_ok=True)
tmp = tempfile.mkdtemp(dir='.')
subprocess.run(['taskpolicy','-c','background','ffmpeg','-v','error','-i',v,'-vf','fps=3,scale=270:480:flags=lanczos','-q:v','3',f'{tmp}/%04d.jpg'],check=True)
files = sorted(os.listdir(tmp)); per = 30
for s in range(0, len(files), per):
    sheet = Image.new('RGB', (6*270, 5*480), 'black')
    for i, f in enumerate(files[s:s+per]):
        sheet.paste(Image.open(f'{tmp}/{f}'), ((i%6)*270, (i//6)*480))
    sheet.save(f'{outdir}/{lang}-{s//per+1:02d}.jpg', quality=88)
shutil.rmtree(tmp)
for name, t in specs:
    subprocess.run(['ffmpeg','-v','error','-y','-ss',t,'-i',v,'-frames:v','1','-q:v','2',f'{outdir}/{lang}-still-{name}.jpg'],check=True)
print(len(files), 'frames,', (len(files)+per-1)//per, 'sheets,', len(specs), 'stills')
