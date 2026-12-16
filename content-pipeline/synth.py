import numpy as np, wave, sys
SR=44100
out=sys.argv[1]
rng=np.random.default_rng(7)
def save(name,x):
    x=np.asarray(x,dtype=np.float64)
    if x.ndim==1: x=np.stack([x,x],1)
    m=np.max(np.abs(x))+1e-9; x=x/m*0.89
    w=wave.open(f'{out}/{name}.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x*32767).astype(np.int16).tobytes()); w.close()
def t(d): return np.arange(int(d*SR))/SR
def env(n,a,r):
    e=np.ones(n); A=int(a*SR); R=int(r*SR)
    if A: e[:A]=np.linspace(0,1,A)
    if R: e[-R:]*=np.linspace(1,0,R)
    return e
def lp(x,alpha):  # one pole lowpass
    y=np.zeros_like(x); s=0
    for i in range(len(x)): s+=alpha*(x[i]-s); y[i]=s
    return y
def lpf(x,cut):  # fft lowpass
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); X[f>cut]*=0; return np.fft.irfft(X,len(x))
def hpf(x,cut):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); X[f<cut]*=0; return np.fft.irfft(X,len(x))
def bpf(x,lo,hi):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); X[(f<lo)|(f>hi)]*=0; return np.fft.irfft(X,len(x))
def kick(d=0.45):
    tt=t(d); f=45+120*np.exp(-tt*30); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-tt*7)+0.3*np.exp(-tt*200)*rng.standard_normal(len(tt))*0.3
def snare(d=0.25):
    tt=t(d); n=bpf(rng.standard_normal(len(tt)),1500,9000)*np.exp(-tt*18)
    return n*1.2+0.5*np.sin(2*np.pi*190*tt)*np.exp(-tt*25)
def clap(d=0.3):
    tt=t(d); n=bpf(rng.standard_normal(len(tt)),800,6000); e=np.zeros(len(tt))
    for o in [0,0.01,0.02]: e+=np.where(tt>=o,np.exp(-(tt-o)*60),0)
    e+=np.where(tt>=0.03,np.exp(-(tt-0.03)*14),0)*0.7
    return n*e
def hat(d=0.06,open_=False):
    tt=t(0.3 if open_ else d); return hpf(rng.standard_normal(len(tt)),7000)*np.exp(-tt*(12 if open_ else 70))
def note(freq,d,kind='saw',a=0.005,r=0.1,dec=None):
    tt=t(d)
    if kind=='sine': x=np.sin(2*np.pi*freq*tt)
    elif kind=='tri': x=2*np.abs(2*((freq*tt)%1)-1)-1
    elif kind=='ep':  # electric piano-ish
        x=np.sin(2*np.pi*freq*tt+1.5*np.sin(2*np.pi*freq*2*tt)*np.exp(-tt*4))*np.exp(-tt*2.5)
    elif kind=='pluck':
        x=(2*((freq*tt)%1)-1); x=lpf(x,freq*4)*np.exp(-tt*6)
    else:
        x=sum(np.sin(2*np.pi*freq*k*tt)/k for k in range(1,12))*0.6
    e=env(len(tt),a,min(r,d*0.5))
    if dec: e*=np.exp(-tt*dec)
    return x*e
def place(buf,x,at):
    i=int(at*SR); j=min(len(buf),i+len(x)); buf[i:j]+=x[:j-i]
def mtof(m): return 440*2**((m-69)/12)
def reverb(x,mix=0.25):
    ir_t=t(1.6); ir=rng.standard_normal(len(ir_t))*np.exp(-ir_t*3.5); ir=lpf(ir,6000)
    y=np.convolve(x,ir)[:len(x)]; y/= (np.max(np.abs(y))+1e-9); y*=np.max(np.abs(x))
    return x*(1-mix)+y*mix

# --- TRACK 1: lofi chill 84bpm, 8 bars x2
def lofi():
    bpm=84; b=60/bpm; bars=16; L=bars*4*b; buf=np.zeros(int((L+2)*SR))
    chords=[[62,65,69,72],[57,60,64,67],[59,62,65,69],[55,59,62,65]] # Dm9ish Am7 Bdim/G7
    for bar in range(bars):
        c=chords[bar%4]; st=bar*4*b
        for k,m in enumerate(c): place(buf,note(mtof(m),4*b,'ep',0.01,0.3)*0.18,st+k*0.012)
        place(buf,note(mtof(c[0]-24),2*b,'sine',0.01,0.2)*0.5,st); place(buf,note(mtof(c[0]-24),1.5*b,'sine',0.01,0.2)*0.45,st+2.5*b)
        for beat in range(4):
            bt=st+beat*b
            if beat in (0,): place(buf,kick()*0.8,bt)
            if beat==2: place(buf,kick()*0.6,bt+0.5*b)
            if beat in (1,3): place(buf,snare()*0.35,bt)
            for s in range(2): place(buf,hat()*0.12*(1 if s==0 else 0.6),bt+s*b*0.5+ (0.03 if s else 0))
    buf=lpf(buf,5000); buf+=lpf(rng.standard_normal(len(buf)),3000)*0.012  # vinyl hiss
    return reverb(buf,0.18)[:int(L*SR)]
# --- TRACK 2: hype trap 140bpm
def hype():
    bpm=140; b=60/bpm; bars=16; L=bars*4*b; buf=np.zeros(int((L+2)*SR))
    roots=[45,45,48,43]
    for bar in range(bars):
        st=bar*4*b; r=roots[(bar//2)%4]
        # 808
        x=note(mtof(r-12),2.5*b,'sine',0.005,0.2); x=np.tanh(x*3)*0.6; place(buf,x,st); place(buf,np.tanh(note(mtof(r-12),1*b,'sine',0.005,0.1)*3)*0.5,st+2.75*b)
        place(buf,kick()*0.7,st); place(buf,kick()*0.5,st+2.75*b)
        place(buf,clap()*0.55,st+2*b)
        if bar%4==3: 
            for k in range(8): place(buf,hat()*0.15,st+3*b+k*b/8)
        for k in range(8): place(buf,hat()*0.16*(1 if k%2==0 else 0.7),st+k*b/2)
        # lead pluck arp
        if bar>=4:
            arp=[r+24,r+27,r+31,r+34,r+31,r+27,r+24,r+22]
            for k,m in enumerate(arp): place(buf,note(mtof(m),b/2,'pluck',0.002,0.05)*0.15,st+k*b/2)
    return reverb(buf,0.12)[:int(L*SR)]
# --- TRACK 3: cinematic ambient pad + pulse 100bpm
def cine():
    bpm=100; b=60/bpm; bars=12; L=bars*4*b; buf=np.zeros(int((L+3)*SR))
    chords=[[50,57,62,65],[46,53,58,62],[48,55,60,64],[45,52,57,61]]
    for bar in range(0,bars,2):
        c=chords[(bar//2)%4]; st=bar*4*b
        for m in c:
            x=note(mtof(m),8*b+1,'saw',1.2,1.5); x=lpf(x,1800)*0.08; place(buf,x,st)
        place(buf,note(mtof(c[0]-12),8*b,'sine',0.5,1)*0.3,st)
    for k in range(int(bars*4)):
        if k>=8: place(buf,kick(0.6)*0.45,k*b)
        place(buf,note(mtof(74),0.25,'tri',0.002,0.1,dec=12)*0.05,k*b+b/2)
    return reverb(buf,0.35)[:int(L*SR)]
# --- TRACK 4: upbeat house/pop 122bpm (promo)
def house():
    bpm=122; b=60/bpm; bars=16; L=bars*4*b; buf=np.zeros(int((L+2)*SR))
    chords=[[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,65]]
    for bar in range(bars):
        st=bar*4*b; c=chords[bar%4]
        for beat in range(4):
            place(buf,kick()*0.75,st+beat*b)
            place(buf,hat(0.08)*0.18,st+beat*b+b/2)
            if beat in (1,3): place(buf,clap()*0.4,st+beat*b)
        for k in [0,0.75,1.5,2.5,3.25]:
            for m in c: place(buf,lpf(note(mtof(m),0.35*b*2,'saw',0.005,0.08),2500)*0.06,st+k*b)
        for k in range(8): place(buf,note(mtof(c[0]-24+(12 if k%2 else 0)),b/2*0.9,'sine',0.005,0.05)*0.35,st+k*b/2)
    return reverb(buf,0.1)[:int(L*SR)]

# --- SFX
def whoosh(d=0.6):
    tt=t(d); n=rng.standard_normal(len(tt)); e=np.sin(np.pi*tt/d)**2
    out=np.zeros(len(tt)); segs=20
    for s in range(segs):
        a=int(s*len(tt)/segs); bb=int((s+1)*len(tt)/segs)
        c=300+5000*(s/segs)
        out[a:bb]=bpf(n,c*0.5,c*1.5)[a:bb]
    return out*e
def riser(d=2.0):
    tt=t(d); f=200+1800*(tt/d)**2; x=np.sin(2*np.pi*np.cumsum(f)/SR)*0.3+hpf(rng.standard_normal(len(tt)),2000)*(tt/d)*0.6
    return x*(tt/d)**1.5
def boom(d=1.5):
    tt=t(d); f=35+90*np.exp(-tt*12); x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*3)
    return np.tanh(x*2)+lpf(rng.standard_normal(len(tt)),800)*np.exp(-tt*8)*0.5
def pop():
    tt=t(0.12); f=900*np.exp(-tt*25)+300; return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*40)
def ding():
    tt=t(1.2); return sum(np.sin(2*np.pi*1318*k*tt)*np.exp(-tt*(3+k*2))/k for k in (1,2.76,5.4))
def shutter():
    tt=t(0.18); n=bpf(rng.standard_normal(len(tt)),1000,8000)
    e=np.where(tt<0.02,np.exp(-tt*200),0)+np.where(tt>0.08,np.exp(-(tt-0.08)*150),0)
    return n*e
def tick():
    tt=t(0.05); return bpf(rng.standard_normal(len(tt)),2000,6000)*np.exp(-tt*150)
def scratch():
    tt=t(0.5); f=300+250*np.sin(2*np.pi*4*tt); x=sum(np.sin(2*np.pi*np.cumsum(f*k)/SR)/k for k in range(1,6))
    return x*env(len(tt),0.01,0.1)+bpf(rng.standard_normal(len(tt)),500,3000)*0.3
def ding_up():
    x=np.zeros(int(0.8*SR)); 
    for k,m in enumerate([76,79,84]): place(x,note(mtof(m),0.5,'sine',0.002,0.2,dec=5),k*0.08)
    return x
def heartbeat():
    x=np.zeros(int(1.0*SR)); place(x,kick(0.3),0); place(x,kick(0.3)*0.7,0.22); return lpf(x,300)
def crowd():  # ooh / applause-ish noise
    tt=t(2.5); n=bpf(rng.standard_normal(len(tt)),300,4000)
    claps=np.zeros(len(tt))
    for k in range(400): place(claps,bpf(rng.standard_normal(int(0.015*SR)),1000,5000)*rng.uniform(0.3,1),rng.uniform(0,2.3))
    return (n*0.2+claps)*env(len(tt),0.3,1.0)

for name,fn in [('lofi',lofi),('hype',hype),('cine',cine),('house',house)]:
    save(name,fn()); print(name)
for name,fn in [('whoosh',whoosh),('riser',riser),('boom',boom),('pop',pop),('ding',ding),('shutter',shutter),('tick',tick),('scratch',scratch),('dingup',ding_up),('heart',heartbeat),('applause',crowd)]:
    save(name,fn())
print('done')
