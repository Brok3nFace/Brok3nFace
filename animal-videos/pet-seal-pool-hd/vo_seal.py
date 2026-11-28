import json, numpy as np, soundfile as sf, sys
from kokoro_onnx import Kokoro
k=Kokoro("kokoro-v1.0.onnx","voices-v1.0.bin")
V=sys.argv[1]
L=[(0.25,3.0,"So... you got a pet seal?"),
(3.1,5.8,"Most people would just use the bathtub..."),
(5.9,9.4,"But that's way too small! Seals need to swim!"),
(9.5,14.4,"So we build a big salt-water pool. Much better!"),
(14.5,18.5,"Problem! Seals poop a lot... and the water gets dirty!"),
(18.6,22.0,"Fix: a strong filter pump keeps it clean."),
(22.1,26.0,"And it's way too warm! Seals love cold water."),
(26.1,29.5,"So we add a chiller... and some ice!"),
(29.6,33.5,"But there's nowhere to rest. Seals need dry land."),
(33.6,37.0,"Fix: haul-out rocks, for naps in the sun."),
(37.1,41.0,"Dog food? Nope! Seals eat about four kilos of fish a day."),
(41.1,44.0,"So, a bucket of whole fish!"),
(44.1,46.8,"The perfect seal room!"),
(46.9,50.0,"But real seals belong in the ocean!")]
SR=24000;out=np.zeros(int(50*SR));meta=[]
for t0,t1,txt in L:
    sp=1.0
    while True:
        a,sr=k.create(txt,voice=V,speed=sp,lang="en-us")
        # trim silence
        idx=np.where(np.abs(a)>0.01)[0];a=a[max(0,idx[0]-200):idx[-1]+800]
        if len(a)/sr<=t1-t0-0.1 or sp>=1.45: break
        sp+=0.05
    s=int(t0*SR);out[s:s+len(a)]+=a[:len(out)-s];meta.append((t0,round(len(a)/sr,2),round(sp,2),txt))
    print(t0,t1-t0,round(len(a)/sr,2),sp,txt)
sf.write(f"voseal_{V}.wav",out,SR)
