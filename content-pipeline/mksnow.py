import numpy as np, subprocess
from PIL import Image, ImageDraw, ImageFilter
W,H,F=540,960,300
rng=np.random.default_rng(3)
N=140
x=rng.uniform(0,W,N); y0=rng.uniform(0,H,N); r=rng.uniform(1.2,4.2,N); loops=rng.integers(1,4,N)
sway=rng.uniform(4,18,N); ph=rng.uniform(0,6.28,N); alpha=rng.uniform(120,240,N)
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',f'{W}x{H}','-r','30','-i','-','-c:v','qtrle','snow.mov'],stdin=subprocess.PIPE)
for f in range(F):
    im=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(im)
    k=f/F
    for i in range(N):
        yy=(y0[i]+loops[i]*H*k)%H; xx=x[i]+sway[i]*np.sin(2*np.pi*k*loops[i]+ph[i])
        d.ellipse([xx-r[i],yy-r[i],xx+r[i],yy+r[i]],fill=(255,255,255,int(alpha[i])))
    im=im.filter(ImageFilter.GaussianBlur(0.8))
    p.stdin.write(im.tobytes())
p.stdin.close(); p.wait(); print('snow ok')
