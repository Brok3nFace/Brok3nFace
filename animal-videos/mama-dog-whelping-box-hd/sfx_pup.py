import numpy as np, soundfile as sf
born=[7.7,8.05,8.4,8.75]
SR=48000;DUR=51.5;N=int(SR*DUR)
rng=np.random.default_rng(3)
sfx=np.zeros(N);mus=np.zeros(N)
SHIFT=True
def add(buf,t,x,g=1.0):
    if SHIFT and buf is sfx and t>=9.0:t+=6.5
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

def drop(t0,h0,f=150):
    tf=(2*h0/18)**0.5;land=t0+tf;whoosh(t0+0.06,tf,0.12);knock(land,0.6,f);knock(land+0.6*tf,0.18,f+20);knock(land+0.78*tf,0.09,f+40)
def bark(t,f0=430,g=0.5,d=0.16):
    n=int(d*SR);ts=np.arange(n)/SR;f=f0*(1+0.35*np.exp(-ts/0.03))*np.linspace(1,0.78,n);ph=2*np.pi*np.cumsum(f)/SR
    x=np.zeros(n)
    for k in range(1,14):
        fk=f*k;w=np.exp(-((fk-900)/500)**2)+0.6*np.exp(-((fk-2100)/700)**2)+0.25
        x+=np.sin(k*ph)*w/k**0.3
    x+=hp(rng.standard_normal(n),1500)*0.25
    add(sfx,t,x*env(n,0.006,d*0.55)/6,g)
def woof(t,g=0.5,f0=430):bark(t,f0,g);bark(t+0.22,f0*1.05,g*0.8)
def whine(t0,d,g=0.12,f0=900):
    n=int(d*SR);ts=np.arange(n)/SR;f=f0*(1+0.25*np.sin(np.pi*ts/d))+12*np.sin(2*np.pi*6*ts);x=np.sin(2*np.pi*np.cumsum(f)/SR)+0.3*np.sin(4*np.pi*np.cumsum(f)/SR)
    add(sfx,t0,x*np.sin(np.pi*ts/d)**1.5,g)
def squeak(t,g=0.18):
    n=int(0.14*SR);ts=np.arange(n)/SR;f=1800+900*np.sin(np.pi*ts/0.14);add(sfx,t,np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*0.3*np.sin(np.pi*ts/0.14),g)
def thunder(t,d=3.0,g=1.0):
    n=int(d*SR);ts=np.arange(n)/SR;x=lp(rng.standard_normal(n),400)*np.exp(-ts/0.9)*(1+0.6*np.sin(2*np.pi*3*ts))
    c=hp(rng.standard_normal(int(0.25*SR)),800)*env(int(0.25*SR),0.001,0.06)
    add(sfx,t,np.tanh(x*2.2)*0.75,g);add(sfx,t,c,g*0.2)
def crunch(t0,t1,rate=7,g=0.22):
    t=t0
    while t<t1:n=int(0.05*SR);add(sfx,t,hp(lp(rng.standard_normal(n),5000),900)*env(n,0.001,0.012),g*(0.6+0.4*rng.random()));t+=1/rate*(0.8+0.4*rng.random())
def growl(t0,d,g=0.15):
    n=int(d*SR);ts=np.arange(n)/SR;f=140+20*np.sin(2*np.pi*3*ts);x=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*(0.5+0.5*np.sin(2*np.pi*28*ts));x=lp(x,1200)
    add(sfx,t0,x*np.minimum(1,ts/0.1)*np.minimum(1,(d-ts)/0.1),g)
def pant(t0,t1,g=0.08):
    t=t0
    while t<t1:n=int(0.09*SR);add(sfx,t,hp(lp(rng.standard_normal(n),3000),700)*np.sin(np.linspace(0,np.pi,n)),g);t+=0.15
def snore(t0,t1,g=0.12):
    n=int((t1-t0)*SR);ts=np.arange(n)/SR;br=np.maximum(0,np.sin(2*np.pi*0.5*ts))**2;x=lp(rng.standard_normal(n),300)*br*3
    add(sfx,t0,x*np.minimum(1,ts/0.8),g)

def mew(t,g=0.12,f0=1500,d=0.22,muff=False):
    n=int(d*SR);ts=np.arange(n)/SR;f=f0*(1+0.3*np.sin(np.pi*ts/d))*(1-0.15*ts/d);ph=2*np.pi*np.cumsum(f)/SR
    x=(np.sin(ph)+0.35*np.sin(2*ph)+0.12*np.sin(3*ph))*np.sin(np.pi*ts/d)**1.3
    if muff:x=lp(x,700)*2.2
    add(sfx,t,x,g)
def splash(t,g=0.3):
    n=int(0.4*SR);x=hp(lp(rng.standard_normal(n),5000),600)*env(n,0.002,0.09);add(sfx,t,x,g)
    for k in range(6):bubble(t+0.05+k*0.05,0.1)
def click(t,g=0.25):n=int(0.01*SR);add(sfx,t,hp(rng.standard_normal(n),3000)*env(n,0.0003,0.002),g)
def hum(t0,t1,g=0.02):n=int((t1-t0)*SR);ts=np.arange(n)/SR;x=(np.sin(2*np.pi*120*ts)+0.4*np.sin(2*np.pi*240*ts))*np.minimum(1,ts/0.3);add(sfx,t0,x,g)
drop(13.2,2.2,190)
whoosh(4.3,0.6,0.25);thud(4.85,0.25)
metal(13.2+0.49,0.2);drop(13.6,0.9,240);metal(13.6+0.32,0.25)
click(14.15,0.4);hum(14.2,45,0.015);swell(14.25,1.0,0.07)
for a in [21.0,21.3,21.6]:drop(a,0.9,260);metal(a+0.32,0.18)
drop(32.2,0.9,250);metal(32.52,0.22)
whoosh(29.3,0.35,0.3);whoosh(29.45,0.4,0.25);pop(29.5,0.8)
pop(36.0,1.2);pop(36.4,1.0);knock(36.5,0.3,380)
for t in born:pop(t,1.4);mew(t+0.2,0.12,1700);bell(t+0.15,2093,0.06,0.3)
for t,f in [(9.4,1400),(10.2,1550),(11.1,1450),(11.9,1600),(12.6,1500)]:mew(t,0.09,f,0.28)
mew(15.9,0.07,1700,0.18)
mew(18.25,0.28,1900,0.3);mew(18.6,0.2,1800,0.25);whine(18.5,0.5,0.1,800)
for t in [25.4,26.4,27.4,28.3]:mew(t,0.16,1500,0.3,True)
mew(30.3,0.1,1800,0.18)
mew(35.0,0.16,1700,0.25);splash(35.3,0.25);whine(35.1,0.5,0.08,850)
pats(0.3,2.6,5,0.1);pats(5.6,6.35,5,0.1);pats(16.2,16.9,5,0.1)
for a,b in [(6.35,6.85)]:T=b-a;c=min(0.15,T*0.3);l=min(0.1,T*0.2);whoosh(a+c,T-c-l,0.22);thud(b-l,0.4)
t=37.3
while t<38.5:n=int(0.04*SR);add(sfx,t,hp(lp(rng.standard_normal(n),4000),1500)*env(n,0.002,0.01),0.12);t+=0.18
for p in [9.0,16.1,24.3,32.2]:uhoh(p)
for f in [13.0,21.0,29.3,36.0]:ding(f)
swell(39.2,1.6,0.1)
scale=[523.3,587.3,659.3,784,880,1046.5,1174.7,1318.5,1568]
for i in range(0,14,2):bell(39.6+i*0.06,scale[i//2],0.08,0.5)
for t in [41.0,41.9,42.6]:mew(t,0.06,1650,0.2)
t=41.7
while t<45:n=int(0.02*SR);add(sfx,t,lp(rng.standard_normal(n),1500)*env(n,0.001,0.005),0.06);t+=0.22
snore(43.0,45.0,0.16)

SHIFT=False
for a,f in [(12.6,150),(12.85,160),(13.1,160),(13.35,170)]:drop(a,2.2,f)
uhoh(9.0);ding(12.5)
for t,f in [(9.6,1500),(10.3,1650),(10.9,1400),(11.5,1600),(12.0,1550),(12.4,1450)]:mew(t,0.1,f,0.26)
for i in range(4):h0=13.75+i*0.22;whoosh(h0,0.5,0.15);pop(h0+0.6,1.5);mew(h0+0.65,0.08,1750,0.18)
SHIFT=True
SHIFT=False
# ---- music: music-box lullaby ----
def mbox(t,f,g=0.12):
    n=int(1.6*SR);ts=np.arange(n)/SR;x=(np.sin(2*np.pi*f*ts)+0.3*np.sin(2*np.pi*f*3.01*ts)*np.exp(-ts*8))*env(n,0.002,0.45);add(mus,t,x,g)
def padc(t,fs,d,g=0.05):
    n=int(d*SR);ts=np.arange(n)/SR;x=sum(np.sin(2*np.pi*f*ts)+0.5*np.sin(2*np.pi*f*1.003*ts) for f in fs)/len(fs)*np.sin(np.pi*ts/d)**0.7;add(mus,t,x,g)
bpm=84;beat=60/bpm
mel=[659.3,784,880,784,659.3,587.3,523.3,587.3, 659.3,784,659.3,587.3,523.3,587.3,659.3,0, 698.5,880,1046.5,880,698.5,659.3,587.3,659.3, 784,659.3,587.3,523.3,587.3,523.3,0,0]
chords=[[261.6,329.6,392],[196,246.9,293.7],[220,261.6,329.6],[174.6,220,261.6]]
t=0.0;k=0
while t<DUR-1.5:
    f=mel[k%len(mel)];night=t>39.2
    if f:mbox(t,f*(1 if not night else 0.5),0.11 if not night else 0.08)
    if k%8==0:padc(t,[c/2 for c in chords[(k//8)%4]],beat*4.2,0.06)
    t+=beat/2;k+=1
mus=lp(mus,6000)
fade=np.ones(N);fo=int(1.5*SR);fade[-fo:]=np.linspace(1,0,fo);mus*=fade
np.save('sfxpup.npy',sfx);np.save('muspup.npy',mus);print('ok',np.abs(sfx).max(),np.abs(mus).max())
