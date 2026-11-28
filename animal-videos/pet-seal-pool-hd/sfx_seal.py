import numpy as np, soundfile as sf
SR=48000;DUR=50;N=int(SR*DUR)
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
# galumph
for a,b,c in [(0,2.4,8),(4.55,5.05,2)]:
    for k in range(c):slap(a+(k+0.5)*(b-a)/c,0.3)
arf(0.9);arfarf(2.75,0.4)
drop(3.1,2.2,120);metal(3.1+0.5,0.25);boop(3.3)
whoosh(5.15,0.4,0.2);bigsplash(5.58,0.45)
for t in [6.4,7.5,8.4]:splash(t,0.22)
whine(6.6,0.7,0.08,700);grunt(7.8,0.2)
for p in [5.8,14.4,22.0,29.5,37.0]:uhoh(p)
for f in [9.4,18.5,26.0,33.5,41.0]:ding(f)
splash(9.05,0.3);whoosh(9.1,0.4,0.2);slap(9.6,0.35);pop(9.45,0.8)
pop(9.6,1.0)
for a,f in [(9.75,140),(10.0,150),(10.25,150),(10.5,160)]:drop(a,2.2,f)
rush(10.85,11.9,0.16)
t=10.9
while t<11.65:clap(t,0.3);t+=np.pi/9
arfarf(11.0,0.4)
whoosh(11.95,0.45,0.25);bigsplash(12.42,0.6)
swish(12.5,15.5,0.09)
grunt(16.0,0.22,0.4,130);grunt(17.3,0.18,0.3,120)
for t in [15.3,16.6,17.9]:bubble(t,0.08)
drop(18.7,2.2,130);metal(19.18,0.18);click(19.1,0.4);hum(19.1,50,0.012)
t=19.15
while t<50:bubble(t+rng.random()*0.1,0.025);t+=0.18
swell(19.4,1.4,0.06);splash(20.4,0.2);splash(21.0,0.15);arf(21.4,0.4)
pant(22.4,27.4,0.07);grunt(23.5,0.15,0.5,140)
drop(26.2,2.2,170);metal(26.68,0.2);click(26.9,0.4);hum(26.9,50,0.01)
for i in range(5):t0=27.0+i*0.14;whoosh(t0,0.3,0.08);plop(t0+0.316,0.28);clink(t0+0.4,0.08)
splash(28.2,0.18);arfarf(29.0,0.38)
for a in [30.3,31.5]:
    for k in range(3):squeak2(a+0.2+k*0.2,0.1)
splash(31.15,0.3);splash(32.35,0.3);grunt(32.6,0.2,0.5,110);boop(32.45)
for a,f in [(33.6,95),(33.85,100),(34.1,105)]:drop(a,2.2,f)
whoosh(34.95,0.4,0.2);splash(34.88,0.35);slap(35.4,0.5)
grunt(36.2,0.15,0.7,120);snore(36.4,37.1,0.1)
pop(37.15,1.1);knock(37.25,0.25,420)
for t in [37.6,37.8,38.0,38.2]:sniff(t)
bwomp(38.45,0.22);grunt(39.5,0.18,0.5,110)
pop(41.0,1.2);drop(41.15,2.2,200)
for ft in [41.9,42.65,43.4]:whoosh(ft,0.5,0.15);gulp(ft+0.5,0.35)
bell(43.7,1568,0.12,0.3);bell(43.78,2093,0.12,0.3)
swell(44.0,1.6,0.09)
t=44.3
while t<46.6:clap(t,0.3);t+=np.pi/9
arfarf(44.5,0.45);arfarf(45.6,0.4);arf(48.2,0.4)
scale=[523.3,659.3,784,1046.5,1318.5]
for i in range(5):bell(44.05+i*0.07,scale[i],0.07,0.5)
# ---- music: bouncy marimba ----
def mar(t,f,g=0.1):
    n=int(0.7*SR);ts=np.arange(n)/SR;x=(np.sin(2*np.pi*f*ts)+0.25*np.sin(2*np.pi*f*4*ts)*np.exp(-ts*25))*env(n,0.001,0.16);add(mus,t,x,g)
def bassn(t,f,g=0.12):
    n=int(0.35*SR);ts=np.arange(n)/SR;x=(np.sin(2*np.pi*f*ts)+0.3*np.sin(4*np.pi*f*ts))*env(n,0.004,0.12);add(mus,t,x,g)
bpm=112;beat=60/bpm
mel=[523.3,0,659.3,784, 880,784,659.3,0, 587.3,0,698.5,880, 784,0,659.3,587.3, 523.3,0,659.3,784, 1046.5,880,784,659.3, 698.5,659.3,587.3,0, 523.3,0,0,0]
bass=[130.8,196,174.6,196]
t=0.0;k=0
while t<DUR-1.0:
    f=mel[k%len(mel)]
    if f:mar(t,f,0.1)
    if k%2==0:bassn(t,bass[(k//8)%4]*(1 if (k//2)%2==0 else 1.5),0.11)
    if k%4==2:add(mus,t,hp(rng.standard_normal(int(0.03*SR)),5000)*env(int(0.03*SR),0.001,0.008),0.05)
    t+=beat/2;k+=1
mus=lp(mus,7000)
fade=np.ones(N);fo=int(1.5*SR);fade[-fo:]=np.linspace(1,0,fo);mus*=fade
np.save('sfxseal.npy',sfx);np.save('musseal.npy',mus);print('ok',np.abs(sfx).max(),np.abs(mus).max())
