import numpy as np, soundfile as sf
SR=48000;DUR=40;N=SR*DUR
rng=np.random.default_rng(3)
sfx=np.zeros(N);mus=np.zeros(N)
def add(buf,t,x,g=1.0):
    s=int(t*SR);e=min(N,s+len(x));buf[s:e]+=x[:e-s]*g
def env(n,a=0.003,d=None):
    t=np.arange(n)/SR;e=np.minimum(1,t/a) if a>0 else np.ones(n)
    return e*(np.exp(-t/d) if d else 1)
def lp(x,c):  # one-pole lowpass, c in Hz
    a=np.exp(-2*np.pi*c/SR);y=np.zeros_like(x);p=0
    for i in range(len(x)):p=(1-a)*x[i]+a*p;y[i]=p
    return y
def hp(x,c):return x-lp(x,c)
def tone(f,dur,phase=0):t=np.arange(int(dur*SR))/SR;return np.sin(2*np.pi*f*t+phase) if np.isscalar(f) else np.sin(2*np.pi*np.cumsum(f)/SR)
def pop(t,p=1.0):
    n=int(0.09*SR);f=np.linspace(420,1150,n)*p;x=tone(f,0)*env(n,0.002,0.03)
    add(sfx,t,x,0.55);add(sfx,t,hp(rng.standard_normal(int(0.01*SR)),2000)*env(int(0.01*SR),0.0005,0.003),0.25)
def whoosh(t,d=0.35,g=0.35):
    n=int(d*SR);x=rng.standard_normal(n);w=np.sin(np.linspace(0,np.pi,n))**2
    y=hp(lp(x,2500),500)*w;add(sfx,t,y,g)
def thud(t,g=0.6):
    n=int(0.18*SR);f=np.linspace(140,60,n);x=tone(f,0)*env(n,0.002,0.05)
    add(sfx,t,x+lp(rng.standard_normal(n),600)*env(n,0.001,0.02)*0.6,g)
def scratch(t0,t1,g=0.3,rate=9,bright=3000):
    t=t0
    while t<t1:
        n=int(0.07*SR);x=hp(rng.standard_normal(n),bright)*np.sin(np.linspace(0,np.pi,n))
        add(sfx,t,x,g*(0.7+0.3*rng.random()));t+=1/rate*(0.85+0.3*rng.random())
def bang(t):
    n=int(0.9*SR);x=lp(rng.standard_normal(n),3000)*env(n,0.001,0.12)
    b=tone(np.linspace(90,38,n),0)*env(n,0.002,0.25)
    add(sfx,t,x*0.9+b*1.0,0.9)
def metal(t,g=0.35):
    n=int(0.5*SR);x=sum(np.sin(2*np.pi*f*np.arange(n)/SR)*a for f,a in [(1180,1),(1870,.7),(2650,.5),(3410,.35)])*env(n,0.001,0.08)
    add(sfx,t,x/2.5,g)
def bell(t,f,g=0.2,d=0.6):
    n=int(d*2.5*SR);ts=np.arange(n)/SR
    x=(np.sin(2*np.pi*f*ts)+0.4*np.sin(2*np.pi*f*2.76*ts)*np.exp(-ts*6)+0.2*np.sin(2*np.pi*f*5.4*ts)*np.exp(-ts*10))*env(n,0.002,d)
    add(sfx,t,x,g)
def bubble(t,g=0.12):
    n=int(0.06*SR);x=tone(np.linspace(350,900,n)*(0.8+0.4*rng.random()),0)*np.sin(np.linspace(0,np.pi,n));add(sfx,t,x,g)
def uhoh(t):
    for i,(f,d) in enumerate([(392,0.16),(311,0.3)]):
        n=int(d*SR);ts=np.arange(n)/SR;x=(np.sin(2*np.pi*f*ts)+0.3*np.sin(2*np.pi*2*f*ts)+0.15*np.sin(2*np.pi*3*f*ts))*env(n,0.01,d*0.8)
        add(sfx,t+i*0.17,x,0.22)
def ding(t):
    for i,f in enumerate([1046.5,1318.5,1568]):bell(t+i*0.07,f,0.16,0.35)
def boop(t):n=int(0.12*SR);add(sfx,t,tone(np.linspace(600,900,n),0)*env(n,0.003,0.05),0.3)
def pats(t0,t1,rate=7,g=0.18):
    t=t0
    while t<t1:n=int(0.03*SR);add(sfx,t,lp(rng.standard_normal(n),900)*env(n,0.001,0.008),g);t+=1/rate
def purr(t0,t1,g=0.25):
    n=int((t1-t0)*SR);ts=np.arange(n)/SR;x=lp(rng.standard_normal(n),220)*(0.55+0.45*np.sin(2*np.pi*24*ts))**2
    breath=0.5+0.5*np.sin(2*np.pi*0.45*ts);fade=np.minimum(1,ts/0.8)*np.minimum(1,(t1-t0-ts)/0.5)
    add(sfx,t0,x*breath*fade*3,g)
def swell(t,d=1.5,g=0.12):
    n=int(d*SR);ts=np.arange(n)/SR;x=sum(np.sin(2*np.pi*f*ts) for f in [261.6,329.6,392,523.3])*np.sin(np.linspace(0,np.pi,n))/4;add(sfx,t,x,g)

# ---- events ----
def knock(t,g=0.6,f=170):
    n=int(0.16*SR);ts=np.arange(n)/SR;x=(np.sin(2*np.pi*f*ts)+0.5*np.sin(2*np.pi*f*2.3*ts)*np.exp(-ts*40))*env(n,0.001,0.035)
    add(sfx,t,x+hp(lp(rng.standard_normal(n),3500),300)*env(n,0.0005,0.012)*0.8,g)
whoosh(3.473,0.321,0.12)
knock(3.794,0.600,150)
knock(4.091,0.180,170)
knock(4.180,0.090,190)
whoosh(8.873,0.321,0.12)
knock(9.194,0.600,150)
knock(9.491,0.180,170)
knock(9.580,0.090,190)
whoosh(9.323,0.321,0.12)
knock(9.644,0.600,150)
knock(9.941,0.180,170)
knock(10.030,0.090,190)
whoosh(9.773,0.321,0.12)
knock(10.094,0.600,150)
knock(10.391,0.180,170)
knock(10.480,0.090,190)
whoosh(10.223,0.321,0.12)
knock(10.544,0.600,150)
knock(10.841,0.180,170)
knock(10.930,0.090,190)
whoosh(31.411,0.206,0.12)
knock(31.616,0.600,210)
knock(31.806,0.180,230)
knock(31.863,0.090,250)
whoosh(31.861,0.206,0.12)
knock(32.066,0.600,210)
knock(32.256,0.180,230)
knock(32.313,0.090,250)
whoosh(32.261,0.206,0.12)
knock(32.466,0.600,210)
knock(32.656,0.180,230)
knock(32.713,0.090,250)
pop(24.4,1.0)

for p in [5.4,13.5,20.75,28.5]:uhoh(p)
for f in [8.6,16.9,24.3,31.3]:ding(f)
jumps=[(11.15,11.55),(11.6,12.25),(12.35,12.95),(13.5,14.05),(14.1,14.6),(18.45,18.8),(21.05,21.4),(26.3,26.75),(28.5,28.9),(35.3,35.7),(35.75,36.4),(36.5,37.1)]
for a,b in jumps:T=b-a;c=min(0.15,T*0.3);l=min(0.1,T*0.2);whoosh(a+c,T-c-l,0.25);thud(b-l,0.45)
whoosh(6.45,0.35,0.3);scratch(6.62,6.85,0.25,14,2500);thud(7.05,0.7)
boop(7.5);boop(30.7)
scratch(15.05,16.6,0.32,10,3500)   # wall: harsh
scratch(18.9,20.4,0.22,11,1800)    # sisal: softer
t=17.0
while t<17.95:whoosh(t,0.07,0.15);t+=0.06
bang(20.6);pats(21.4,22.0,14,0.2)
metal(30.3,0.25)
metal(30.831,0.450)
metal(31.05,0.185)
metal(31.121,0.058)
metal(31.123,0.003)

t=31.95
while t<34.7:bubble(t);t+=0.13+0.12*rng.random()
t=32.5
while t<34.6:n=int(0.025*SR);add(sfx,t,hp(rng.standard_normal(n),1500)*env(n,0.001,0.006),0.12);t+=0.15
bell(27.2,1568,0.15,0.4);bell(27.28,2093,0.12,0.4)
swell(34.8,1.6,0.1)
scale=[523.3,587.3,659.3,784,880,1046.5,1174.7,1318.5,1568]
for i in range(0,18,2):bell(35.0+i*0.05,scale[i//2],0.09,0.5)
purr(37.8,40.0,0.35)
pats(0.3,2.4,6.5,0.1);pats(5.4,6.0,6.5,0.1);pats(10.7,11.15,7,0.1);pats(14.6,15.0,7,0.1);pats(16.9,17.15,7,0.1);pats(18.0,18.45,7,0.1);pats(25.3,26.3,6.5,0.1);pats(28.9,29.7,6.5,0.1);pats(34.7,35.3,6.5,0.1)

# ---- music: plucked arpeggios (Karplus-Strong) ----
def pluck(f,d=1.2):
    n=int(d*SR);L=int(SR/f);buf=rng.uniform(-1,1,L);out=np.zeros(n)
    for i in range(n):out[i]=buf[i%L];buf[i%L]=0.5*(buf[i%L]+buf[(i+1)%L])*0.996
    return out*env(n,0.002,0.5)
cache={}
def P(f):
    if f not in cache:cache[f]=pluck(f)
    return cache[f]
bpm=104;beat=60/bpm
prog=[[261.6,329.6,392.0],[196.0,246.9,293.7],[220.0,261.6,329.6],[174.6,220.0,261.6]]
bass=[130.8,98.0,110.0,87.3]
t=0.0;bar=0
while t<DUR-1:
    ch=prog[bar%4];night=t>34.8
    pat=[0,1,2,1,0,2,1,2]
    for k,ix in enumerate(pat):
        tt=t+k*beat/2
        if tt>=DUR-0.5:break
        f=ch[ix]*(2 if k%2 else 1)*(2 if night else 1)
        add(mus,tt,P(round(f,1)),0.22 if not night else 0.12)
    add(mus,t,P(bass[bar%4]),0.35*(0.4 if t>34.8 else 1))
    add(mus,t+2*beat,P(bass[bar%4]),0.25*(0.4 if t>34.8 else 1))
    t+=4*beat;bar+=1
mus=lp(mus,5000)
fade=np.ones(N);fo=int(1.2*SR);fade[-fo:]=np.linspace(1,0,fo);mus*=fade
np.save('sfx.npy',sfx);np.save('mus.npy',mus);print('ok',np.abs(sfx).max(),np.abs(mus).max())
