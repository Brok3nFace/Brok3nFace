import numpy as np, soundfile as sf, sys
SR=48000;sfx=np.load('sfxseal.npy');mus=np.load('musseal.npy');N=len(sfx)
vo,vsr=sf.read(sys.argv[1]);vo=np.interp(np.arange(N)/SR,np.arange(len(vo))/vsr,vo,right=0)
e=np.abs(vo);k=int(0.25*SR);env=np.convolve(e,np.ones(k)/k,'same');duck=1-0.6*np.clip(env/0.03,0,1)
mix=vo*1.0+sfx*0.55+mus*0.7*duck
# stereo with slight width on music
L=mix+mus*0.05;R=mix-mus*0.05
st=np.stack([L,R],1);st=np.tanh(st/np.abs(st).max()*1.2)*0.9
sf.write(sys.argv[2],st,SR);print('done')
