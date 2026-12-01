import numpy as np, scipy.signal as ss, scipy.io.wavfile as wf
sr=44100; T=240; t=np.arange(T*sr)/sr; rng=np.random.default_rng(7)
f=lambda n:440*2**((n-69)/12)
def env(a,d,n): e=np.ones(n); A=int(a*sr); D=int(d*sr); e[:A]=np.linspace(0,1,A)**2; e[-D:]*=np.linspace(1,0,D)**2; return e
out=np.zeros_like(t)
# bourdon (ré grave + la)
for n,g in [(38,.5),(45,.3)]:
  for dt in (-.15,.15): out+=g*np.sin(2*np.pi*f(n)*t+dt*t)*0.25
# nappes : accords lents, 15 s chacun, en ré dorien
ch=[[62,65,69,72],[60,64,67,74],[62,65,69,76],[58,62,65,69],[57,60,64,69],[62,65,69,72]]
L=15
for i,c in enumerate((ch*4)[:T//L]):
  s=int(i*L*sr); n=int((L+5)*sr); n=min(n,len(t)-s); tt=np.arange(n)/sr; e=env(5,6,n)
  for m in c:
    for dt in (-.2,0,.2): out[s:s+n]+=0.045*e*np.sin(2*np.pi*(f(m-12)+dt)*tt)
# cloches douces, pentatonique, rares
pent=[74,76,79,81,84,86]
for k in range(32):
  s=int((4+k*7.3+rng.uniform(-1,1))*sr); n=int(5*sr)
  if s+n>len(t): break
  tt=np.arange(n)/sr; m=pent[rng.integers(len(pent))]
  out[s:s+n]+=0.05*np.exp(-tt*1.1)*(np.sin(2*np.pi*f(m)*tt)+.3*np.sin(2*np.pi*f(m)*2.01*tt))
# vent : bruit filtré, modulé lentement
nz=rng.standard_normal(len(t)); b,a=ss.butter(2,[300/(sr/2),900/(sr/2)],'band'); nz=ss.lfilter(b,a,nz)
out+=0.02*nz*(0.5+0.5*np.sin(2*np.pi*t/23))
# réverbération : réponse impulsionnelle synthétique
ir=rng.standard_normal(int(3.5*sr))*np.exp(-np.arange(int(3.5*sr))/sr*1.8); ir/=np.abs(ir).sum()**.5*8
wet=ss.fftconvolve(out,ir)[:len(t)]; mix=0.6*out+0.4*wet
b,a=ss.butter(2,4500/(sr/2)); mix=ss.lfilter(b,a,mix)
mix*=env(4,6,len(mix)); mix/=np.abs(mix).max(); mix*=10**(-12/20)
st=np.stack([mix,np.roll(mix,int(.012*sr))],1)
wf.write('nappe_long.wav',sr,(st*32767).astype(np.int16))
