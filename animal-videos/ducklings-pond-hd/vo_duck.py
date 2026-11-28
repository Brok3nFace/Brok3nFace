import json, numpy as np, soundfile as sf, sys
from kokoro_onnx import Kokoro
k=Kokoro("kokoro-v1.0.onnx","voices-v1.0.bin")
V=sys.argv[1]
L=[(0.25,2.8,"Look! Baby ducklings!"),
(2.9,5.6,"Most people just fill a deep bucket..."),
(5.7,9.6,"But babies aren't waterproof yet! They get soaked, cold, and can even drown."),
(9.7,14.4,"So we dig a shallow pond, for short, warm swims."),
(14.5,18.6,"Problem! The edges are too steep. They can't get out!"),
(18.7,22.0,"Fix: a little ramp, so they can climb out."),
(22.1,26.2,"And bread? No! It's junk food, and it can cause angel wing."),
(26.3,29.6,"Feed them duck starter, with peas and greens."),
(29.7,33.6,"At night, foxes and cats come looking for ducklings!"),
(33.7,37.0,"So we build a safe duck house, and lock it at night."),
(37.1,41.5,"The perfect duckling pond! Good night, little ducks.")]
SR=24000;out=np.zeros(int(41.5*SR));meta=[]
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
sf.write(f"voduck_{V}.wav",out,SR)
