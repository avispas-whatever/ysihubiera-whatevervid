"""Sonido sintetizado: publico, pasos, toques, respiracion y rugido del gol."""
import numpy as np,sys,wave
from scipy.signal import butter,sosfilt,sosfiltfilt
import play as PL; from anim import Rig
SR=48000;n=int(PL.T*SR);r=np.random.default_rng(3);T=np.arange(n)/SR
bp=lambda x,a,b,o=2:sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
out=np.zeros((n,2));i=lambda a:np.interp(T,PL.t,a)
g=PL.TIN
for c in(0,1):
    w=r.normal(size=n);low=bp(w,180,900)*1.6+bp(w,900,2600)*.7;mod=1+.25*np.interp(T,np.linspace(0,PL.T,40),r.normal(size=40))
    lev=np.interp(T,[0,1.2,2,4,5.5,6.8,7.3,9,10.2,g,g+.25,g+.7,PL.T],[.10,.11,.16,.17,.15,.24,.26,.28,.25,.34,.75,1.0,.95])
    vo=np.zeros(n)
    for k in range(70):   # voces sueltas
        f=r.uniform(170,420);t0=r.uniform(-.3,PL.T) if k<35 else g+r.uniform(.05,1.2);d=r.uniform(.5,1.6);e=np.clip((T-t0)/.12,0,1)*np.clip((t0+d-T)/.4,0,1);ph=2*np.pi*np.cumsum(f*(1+.12*np.sin(np.pi*np.clip((T-t0)/d,0,1))+.01*np.sin(2*np.pi*5.5*T)))/SR
        vo+=e*sum(np.sin(h*ph)*a for h,a in((1,.5),(2,.7),(3,.6),(4,.3),(5,.2)))*r.uniform(.2,1)
    out[:,c]+=(low*mod*1.0+bp(vo,300,2800)*.035)*lev*.55
def hit(t0,x,p=0):
    a=int(t0*SR);x=x[:max(0,n-a)];out[a:a+len(x),0]+=x*(1-max(0,p)*.5);out[a:a+len(x),1]+=x*(1+min(0,p)*.5)
def thud(f,d,a,noise,nb=(300,3000)):
    m=int(d*5*SR);tt=np.arange(m)/SR;return a*(np.sin(2*np.pi*f*tt*np.exp(-tt*6))*np.exp(-tt/d)+noise*bp(r.normal(size=m),*nb)*np.exp(-tt/(d*.45)))
R=Rig();st=np.array([R.stride(v) for v in PL.M.v]);ph=np.cumsum(PL.M.v/PL.FPS/st)*2
for k in range(1,int(ph[-1])+1):
    a=np.interp(k,ph,PL.t);s=np.interp(a,PL.t,PL.M.v);hit(a,thud(62,.035,.05+.022*s,.7,(500,5000)),.3*(-1)**k)
for a,*_ in PL.TO[1:-1]: hit(a,thud(150,.022,.26,.6))
hit(PL.SHOT,thud(105,.05,.95,.8));hit(g+.07,thud(220,.09,.10,2.0,(1500,7000)),.2)
br=bp(r.normal(size=n),700,2600,1);rate=1.9;out+=(br*np.clip(np.sin(2*np.pi*rate*T),0,1)**1.5*np.interp(T,[0,2,5,10.4,12.4],[.05,.10,.16,.2,.2])*.5)[:,None]
v=i(PL.M.v);wi=bp(r.normal(size=n),120,500,1);out+=(wi*(v/8.7)**2*.16)[:,None]
out*=np.clip(T/.15,0,1)[:,None]*np.clip((PL.T-T)/.35,0,1)[:,None];out=np.tanh(out*1.25);out/=abs(out).max()/.89
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((out*32767).astype('<i2').tobytes());print('rms por s',[round(float(np.sqrt((out[k*SR:(k+1)*SR]**2).mean())),2) for k in range(12)])
