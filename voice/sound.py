#!/usr/bin/env python3
"""voice + sound effects + music -> <project>/out/mix.wav. Every sound is made here from numbers, so nothing needs a licence.
Put your own song in <project>/music.mp3 (one you are allowed to use) and it replaces the little tune."""
import json,os,subprocess,sys,wave
import numpy as np
R=48000; rng=np.random.default_rng(7)
T=lambda d:np.arange(int(d*R))/R
def lp(x,f):
    X=np.fft.rfft(x); q=np.fft.rfftfreq(len(x),1/R); return np.fft.irfft(X/(1+(q/f)**4),len(x))
hp=lambda x,f:x-lp(x,f)
fade=lambda x,a=.002,b=.02:x*np.minimum(1,np.minimum(np.arange(len(x))/(a*R),(len(x)-np.arange(len(x)))/(b*R)))
def coin():
    t=T(.5); a=np.where(t<.07,988,1319); return .5*np.sin(2*np.pi*np.cumsum(a)/R)*np.exp(-t*7)+.16*np.sin(4*np.pi*np.cumsum(a)/R)*np.exp(-t*12)
def pop():
    t=T(.12); f=300+900*np.exp(-t*40); return .8*np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-t*38)
def whoosh():
    t=T(.45); x=rng.standard_normal(len(t)); m=np.sin(np.pi*t/.45)**2; return .9*(lp(x,900)*(1-t/.45)+lp(hp(x,500),2600)*(t/.45))*m
def thud():
    t=T(.4); f=48+110*np.exp(-t*28); return 1.0*np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-t*11)+.25*lp(rng.standard_normal(len(t)),900)*np.exp(-t*45)
def boom():
    t=T(1.1); f=38+70*np.exp(-t*14); return 1.0*np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-t*4)+.2*lp(rng.standard_normal(len(t)),500)*np.exp(-t*9)
def splat():
    t=T(.35); x=lp(rng.standard_normal(len(t)),1500); return .9*x*np.exp(-t*16)*(1+.8*np.sin(2*np.pi*31*t))+.4*pop_at(t)
def pop_at(t): f=180+260*np.exp(-t*30); return np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-t*22)
def boing():
    t=T(.6); f=190+90*np.sin(2*np.pi*9*t)*np.exp(-t*4)+160*t; return .6*np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-t*5)
def sad():
    t=T(.75); f=np.where(t<.3,294,220)*(1+.012*np.sin(2*np.pi*6*t)); p=2*np.pi*np.cumsum(f)/R; return .32*(np.sin(p)+.5*np.sin(2*p)+.3*np.sin(3*p))*np.exp(-t*2.6)
def sparkle():
    o=np.zeros(int(1.4*R))
    for i,n in enumerate([1568,1976,2349,3136,3951]):
        t=T(.8); a=int(i*.07*R); o[a:a+len(t)]+=.2*np.sin(2*np.pi*n*t)*np.exp(-t*6)
    return o
def cheer():
    t=T(1.5); o=np.zeros(len(t))
    for i in range(16):
        f=rng.uniform(330,900); p=2*np.pi*np.cumsum(f*(1+.12*np.sin(np.pi*t/1.5)+.02*np.sin(2*np.pi*rng.uniform(4,7)*t+i)))/R; o+=(np.sin(p)+.5*np.sin(2*p)+.35*np.sin(3*p))*np.exp(-((t-rng.uniform(.3,.7))/.45)**2)
    return .06*o+.12*lp(hp(rng.standard_normal(len(t)),700),3000)*np.sin(np.pi*t/1.5)
SFX=dict(coin=(coin,.20),pop=(pop,.30),whoosh=(whoosh,.42),thud=(thud,.55),boom=(boom,.45),splat=(splat,.5),boing=(boing,.4),sad=(sad,.28),sparkle=(sparkle,.22),cheer=(cheer,.5))
def tune(D,quiet):
    """a small plucked tune in C, 118 beats a minute; `quiet` = (start,end) where only soft long notes are left"""
    o=np.zeros(int(D*R)+3*R); B=60/118; hz=lambda n:261.63*2**(n/12)
    def pl(t0,n,v,d=.5,soft=0):
        t=T(d*2.2); x=v*(np.sin(2*np.pi*hz(n)*t)+(.0 if soft else .35)*np.sin(8*np.pi*hz(n)*t)*np.exp(-t*18))*np.exp(-t*(2.2 if soft else 7/d*.5))*np.minimum(1,t/(.05 if soft else .003)); a=int(t0*R)
        if a<len(o): o[a:a+len(x)]+=x[:len(o)-a]
    ch=[[0,4,7,12],[-3,0,4,9],[-7,-3,0,5],[-5,-1,2,7]]; mel=[12,None,7,9,None,7,4,None]; k=0; t=0
    noise=hp(rng.standard_normal(int(.05*R)),6000)*np.exp(-T(.05)*90)
    while t<D:
        c=ch[(k//8)%4]; q=quiet and quiet[0]<=t<quiet[1]
        if q:
            if k%8==0: [pl(t,n,.12,1.6,1) for n in c[:3]]
        else:
            if k%4==0: pl(t,c[0]-12,.42,.5)
            pl(t,c[[0,2,1,3][k%4]],.13,.3); m=mel[(k+(k//32)*3)%8]
            if m is not None and (k//16)%2: pl(t,m+(c[0] if c[0]>-5 else 0),.12,.35)
            if k%2: a=int(t*R); o[a:a+len(noise)]+=noise*.05
        t+=B/2; k+=1
    return o[:int(D*R)]
def save(f,x):
    o=wave.open(f,'wb'); o.setparams((1,2,R,0,'NONE','')); o.writeframes((x*32767).astype('<i2').tobytes())
def main():
    P=sys.argv[1]; O=P+'/out'; w=wave.open(O+'/voice.wav'); v=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype('f4')/32768; D=len(v)/R; c=json.load(open(O+'/cues.json')); S=json.load(open(P+'/script.json'))
    fx=np.zeros(len(v)+3*R); made={n:fade(f()) for n,(f,_) in SFX.items()}
    for n,t,g in json.load(open(O+'/sfx.json')):
        if n not in made: print('no sound called',n); continue
        x=made[n]*SFX[n][1]*g; a=max(0,int(t*R)); fx[a:a+len(x)]+=x[:len(fx)-a]
    fx=fx[:len(v)]; own=P+'/music.mp3'; q=S.get('quiet')
    if q: a=[l['s'] for l in c['lines'] if l['scene']==q[0]]; b=[l['s'] for l in c['lines'] if l['scene']==q[1]]; q=(a[0],b[0]) if a and b else None
    if os.path.exists(own): m=np.frombuffer(subprocess.run([os.environ.get('FFMPEG','ffmpeg'),'-v','error','-stream_loop','-1','-i',own,'-t',str(D),'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4').copy(); m=np.pad(m,(0,max(0,len(v)-len(m))))[:len(v)]
    else: m=np.pad(tune(D,q),(0,R))[:len(v)]
    rms=lambda x:np.sqrt((x[np.abs(x)>.01]**2).mean()); m*=rms(v)*10**(-15/20)/max(1e-6,np.sqrt((m**2).mean()))
    # the music steps back while somebody talks
    e=np.convolve(np.abs(v[::480])>.02,np.ones(25)/25,'same'); m*=np.interp(np.arange(len(v)),np.arange(len(e))*480,1.7-.7*np.minimum(1,e*1.5))
    if '--parts' in sys.argv: save(O+'/voice_fx.wav',np.clip(v+fx,-1,1))
    m[-2*R:]*=np.linspace(1,0,2*R)
    if '--parts' in sys.argv: save(O+'/tune.wav',np.clip(m,-1,1))
    x=v+fx+m; x=np.tanh(x*.9/max(.9,np.abs(x).max())*1.05)/1.05
    save(O+'/mix.wav',x)
if __name__=='__main__': main()
