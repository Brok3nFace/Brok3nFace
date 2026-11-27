import json, numpy as np, soundfile as sf, sys
from kokoro_onnx import Kokoro
k=Kokoro("kokoro-v1.0.onnx","voices-v1.0.bin")
V=sys.argv[1]
L=[(0.25,3.2,"Let's build the perfect corner for a cat!"),
(3.3,5.4,"Step one: a sturdy base."),
(5.45,8.6,"Problem! Cats love heights... but he can't reach!"),
(8.65,11.0,"So we add tall posts, and two platforms."),
(11.05,13.5,"Now he can climb all the way up!"),
(13.55,16.9,"Uh oh... now he's scratching the wall!"),
(16.95,18.8,"Wrap the posts in sisal!"),
(18.85,20.7,"Happy claws. Wall saved."),
(21.0,24.3,"A loud noise... and nowhere to hide!"),
(24.35,26.7,"So we add a cozy hideout."),
(26.75,28.5,"Safe and sound."),
(28.55,31.3,"All that climbing... and the bowl is empty!"),
(31.35,34.7,"Fix: a water fountain, and a food station."),
(35.0,40.0,"And now... the perfect cat corner. Goodnight, buddy.")]
SR=24000;out=np.zeros(int(40*SR));meta=[]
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
sf.write(f"vo_{V}.wav",out,SR)
