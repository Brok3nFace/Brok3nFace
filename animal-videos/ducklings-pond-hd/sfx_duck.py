import numpy as np, soundfile as sf
SR=48000;DUR=41.5;N=int(SR*DUR)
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
from scipy.signal import lfilter
def lp(x,c):
    a=np.exp(-2*np.pi*c/SR);return lfilter([1-a],[1,-a],x)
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

SHIFT=False
def slap(t,g=0.35):
    n=int(0.09*SR);x=lp(rng.standard_normal(n),1800)*env(n,0.001,0.025);b=tone(np.linspace(180,90,n),0)*env(n,0.002,0.04)
    add(sfx,t,x*0.8+b*0.6,g)
def arf(t,g=0.45,f0=330):bark(t,f0,g,0.2)
def arfarf(t,g=0.45):arf(t,g);arf(t+0.26,g*0.85,345)
def clap(t,g=0.3):n=int(0.04*SR);add(sfx,t,hp(lp(rng.standard_normal(n),4000),500)*env(n,0.0008,0.01),g)
def plop(t,g=0.3):
    n=int(0.12*SR);ts=np.arange(n)/SR;f=np.linspace(300,1100,n);x=np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,0.002,0.04);add(sfx,t,x,g);splash(t+0.01,g*0.5)
def bigsplash(t,g=0.6):
    n=int(0.9*SR);x=hp(lp(rng.standard_normal(n),6000),300)*env(n,0.003,0.22);add(sfx,t,x,g);add(sfx,t,tone(np.linspace(120,50,int(0.25*SR)),0)*env(int(0.25*SR),0.002,0.08),g*0.6)
    for k in range(12):bubble(t+0.1+k*0.05,0.09)
def rush(t0,t1,g=0.15):
    n=int((t1-t0)*SR);ts=np.arange(n)/SR;x=hp(lp(rng.standard_normal(n),3500),250)*np.minimum(1,ts/0.15)*np.minimum(1,(t1-t0-ts)/0.3);add(sfx,t0,x,g)
    t=t0
    while t<t1:bubble(t,0.06);t+=0.07
def swish(t0,t1,g=0.08):
    n=int((t1-t0)*SR);ts=np.arange(n)/SR;x=hp(lp(rng.standard_normal(n),1500),200)*(0.6+0.4*np.sin(2*np.pi*1.8*ts))*np.minimum(1,ts/0.3)*np.minimum(1,(t1-t0-ts)/0.3);add(sfx,t0,x,g)
def grunt(t,g=0.25,d=0.35,f0=150):
    n=int(d*SR);ts=np.arange(n)/SR;f=f0*(1+0.15*np.sin(np.pi*ts/d));ph=2*np.pi*np.cumsum(f)/SR;x=sum(np.sin(k*ph)/k for k in range(1,9));x=lp(x,1200)*np.sin(np.pi*ts/d)**0.8;add(sfx,t,x,g)
def bwomp(t,g=0.3):
    for i,f in enumerate([220,165]):n=int(0.28*SR);ts=np.arange(n)/SR;x=np.sign(np.sin(2*np.pi*f*ts))*env(n,0.005,0.2);add(sfx,t+i*0.25,lp(x,1500),g)
def squeak2(t,g=0.12):
    n=int(0.18*SR);ts=np.arange(n)/SR;f=2400+600*np.sin(2*np.pi*7*ts);add(sfx,t,np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*ts/0.18),g)
def sniff(t,g=0.12):n=int(0.08*SR);add(sfx,t,hp(lp(rng.standard_normal(n),5000),1500)*np.sin(np.linspace(0,np.pi,n)),g)
def gulp(t,g=0.3):n=int(0.1*SR);add(sfx,t,tone(np.linspace(500,160,n),0)*env(n,0.003,0.04),g)
def clink(t,g=0.15):bell(t,2600,g,0.08);bell(t+0.01,3900,g*0.6,0.06)

def peep(t,g=0.12,f0=3400,d=0.13):
    n=int(d*SR);ts=np.arange(n)/SR;f=f0*(1.08-0.3*ts/d)+200*np.sin(np.pi*ts/d);ph=2*np.pi*np.cumsum(f)/SR
    x=(np.sin(ph)+0.25*np.sin(2*ph))*np.sin(np.pi*ts/d)**1.2;add(sfx,t,x,g)
def peeps(t,n=2,g=0.1,f0=3400):
    for k in range(n):peep(t+k*0.16,g,f0*(1+0.04*k))
def flutter(t,d=0.3,g=0.08):
    n=int(d*SR);ts=np.arange(n)/SR;x=hp(lp(rng.standard_normal(n),3000),600)*(0.5+0.5*np.sin(2*np.pi*22*ts))**2*np.sin(np.pi*ts/d);add(sfx,t,x,g)
def tap(t,g=0.12):n=int(0.015*SR);add(sfx,t,hp(rng.standard_normal(n),1500)*env(n,0.0005,0.003),g)
def crickets(t0,t1,g=0.025):
    n=int((t1-t0)*SR);ts=np.arange(n)/SR;car=np.sin(2*np.pi*4300*ts);am=(np.sin(2*np.pi*30*ts)>0.2)*(np.sin(2*np.pi*1.6*ts)>-0.1)
    add(sfx,t0,car*am*np.minimum(1,ts/1.0),g)
def hoot(t,g=0.08):
    for k,(f,d) in enumerate([(380,0.25),(360,0.5)]):n=int(d*SR);ts=np.arange(n)/SR;add(sfx,t+k*0.35,np.sin(2*np.pi*f*ts)*np.sin(np.pi*ts/d)**2,g)
def creak(t,d=0.4,g=0.08):
    n=int(d*SR);ts=np.arange(n)/SR;f=300+150*np.sin(2*np.pi*3*ts);x=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*(0.5+0.5*np.sin(2*np.pi*40*ts));add(sfx,t,lp(x,2000)*np.sin(np.pi*ts/d),g)
def rustle(t,d=0.6,g=0.12):n=int(d*SR);ts=np.arange(n)/SR;x=hp(lp(rng.standard_normal(n),4000),800)*(0.5+0.5*np.sin(2*np.pi*9*ts))*np.sin(np.pi*ts/d);add(sfx,t,x,g)
def stone(t,g=0.25):knock(t,g,900);knock(t+0.05,g*0.3,1100)
for i in range(4):pats(0.0+i*0.05,2.4,9,0.05)
peeps(0.8,2);peeps(1.6,3,0.09,3700);peeps(2.3,2,0.1,3200);peeps(3.0,2)
drop(3.0,2.2,200);metal(3.0+0.5,0.3)
for i in range(4):flutter(4.4+i*0.22,0.3,0.06);splash(4.85+i*0.22,0.18)
for p in [5.6,14.4,22.0,29.6]:uhoh(p)
for f in [9.6,18.6,26.2,33.6]:ding(f)
for t in [6.3,6.9,7.4,8.0,8.6,9.1]:peep(t,0.11,3800,0.22);splash(t+0.05,0.06)
for i in range(4):flutter(10.05+i*0.18,0.35,0.06);pop(10.5+i*0.18,1.8)
pop(10.35,0.8)
for k in range(4):thud(10.55+k*0.06,0.25)
whoosh(10.5,0.4,0.2)
for k in range(17):stone(10.75+k*0.055+0.316,0.18)
rush(11.75,12.6,0.12)
for i in range(4):splash(13.2+i*0.12,0.18);peep(13.25+i*0.12,0.08,3900)
swish(13.6,15.4,0.05);peeps(13.8,3,0.09);peeps(14.6,2,0.08,3600)
for a in [15.7,17.1]:flutter(a,0.55,0.1);peep(a+0.1,0.13,4000,0.2);splash(a+0.65,0.25)
peeps(15.9,2,0.08,3000);peeps(17.3,2,0.08,3200)
drop(18.8,0.9,320);knock(18.8+0.316,0.3,520)
for i in range(4):
    t=19.4+i*0.38;pats(t+0.55,t+0.9,10,0.06);peep(t+0.9,0.08,3600)
for i in range(4):flutter(21.0+i*0.38,0.5,0.08);splash(21.1+i*0.38,0.08)
whoosh(22.2,0.45,0.2);thud(22.65,0.15)
for i in range(4):pats(22.6+i*0.08,23.35+i*0.08,9,0.05)
t=23.5
while t<26.1:tap(t,0.08+0.04*rng.random());t+=0.09+0.06*rng.random()
peep(24.65,0.14,2800,0.25);boop(24.7)
pop(26.2,1.1);pop(26.35,1.4)
t=26.6
while t<29.5:tap(t,0.1+0.04*rng.random());t+=0.07+0.05*rng.random()
peeps(27.2,3,0.08,3900);bell(27.6,2093,0.08,0.3)
crickets(29.8,41.5,0.02);hoot(30.0,0.07)
rustle(30.4,0.7,0.12);growl(31.2,0.6,0.06)
for t in [30.7,31.3,31.9,32.5]:peep(t,0.1,4200,0.1)
drop(33.7,2.2,170)
for i in range(4):pats(34.3+i*0.32,36.05+i*0.32,9,0.05);peep(35.9+i*0.32,0.06,3500)
creak(36.75,0.3,0.06);knock(37.05,0.35,260);click(37.1,0.3)
swell(37.0,1.8,0.08)
for i in range(0,10,2):bell(37.1+i*0.06,[523.3,659.3,784,1046.5,1318.5][i//2],0.06,0.5)
for t in [38.0,39.2]:peep(t,0.04,3000,0.16)
snore(38.5,41.0,0.06)
def pluck(t,f,g=0.1):
    n=int(0.5*SR);ts=np.arange(n)/SR;x=(np.sin(2*np.pi*f*ts)+0.4*np.sin(4*np.pi*f*ts)*np.exp(-ts*18)+0.15*np.sin(6*np.pi*f*ts)*np.exp(-ts*30))*env(n,0.001,0.12);add(mus,t,x,g)
def mbox(t,f,g=0.1):
    n=int(1.4*SR);ts=np.arange(n)/SR;x=(np.sin(2*np.pi*f*ts)+0.3*np.sin(2*np.pi*f*3.01*ts)*np.exp(-ts*8))*env(n,0.002,0.45);add(mus,t,x,g)
bpm=120;beat=60/bpm
mel=[784,659.3,784,880, 784,659.3,523.3,0, 587.3,659.3,698.5,659.3, 587.3,0,523.3,0]
bass=[130.8,196,174.6,196]
t=0.0;k=0
while t<29.4:
    f=mel[k%len(mel)]
    if f:pluck(t,f,0.09)
    if k%2==0:pluck(t,bass[(k//8)%4]*(1 if (k//2)%2==0 else 1.5),0.1)
    t+=beat/2;k+=1
nm=[659.3,784,880,784,659.3,587.3,523.3,587.3]
t=29.8;k=0
while t<DUR-1.2:
    mbox(t,nm[k%len(nm)],0.08);t+=0.75;k+=1
mus=lp(mus,7000)
fade=np.ones(N);fo=int(1.5*SR);fade[-fo:]=np.linspace(1,0,fo);mus*=fade
np.save('sfxduck.npy',sfx);np.save('musduck.npy',mus);print('ok',np.abs(sfx).max(),np.abs(mus).max())
