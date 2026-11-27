import json, numpy as np, soundfile as sf, sys
from kokoro_onnx import Kokoro
k=Kokoro("kokoro-v1.0.onnx","voices-v1.0.bin")
V=sys.argv[1]
L=[(0.25,2.6,"Mama is about to have puppies!"),
(2.7,5.6,"Most people just put down a blanket..."),
(5.8,9.0,"And... surprise! Four puppies!"),
(9.1,12.5,"But that's not safe! Newborns crawl away, and get cold."),
(12.6,15.5,"So we add walls. Now it's a real whelping box!"),
(15.6,19.5,"Problem! It's still not warm enough for newborns."),
(19.6,22.5,"So we hang a heat lamp over one corner only."),
(22.6,27.5,"Uh oh! Mama lies down... and almost squishes him!"),
(27.6,30.8,"Pig rails! Now he slides underneath, safe."),
(30.9,35.8,"And loose blankets are dangerous... he's stuck under it!"),
(35.9,38.7,"Fix: a fitted pad, tight to the walls."),
(38.8,42.5,"And a deep bowl? Puppies can drown!"),
(42.6,45.5,"Put the water up high, for mama only."),
(45.8,51.5,"And now... the safest puppy nursery. Sweet dreams, little ones.")]
SR=24000;out=np.zeros(int(51.5*SR));meta=[]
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
sf.write(f"vopup_{V}.wav",out,SR)
