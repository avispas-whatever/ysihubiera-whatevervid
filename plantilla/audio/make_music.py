"""Sintonía original de la cuenta: 130 BPM, phonk suave en Fa menor, motivo "ding-dong". Uso: make_music.py timeline.json salida.wav"""
import json, sys, numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
T=json.load(open(sys.argv[1])); SR=48000; DUR=T["duration"]; N=int(DUR*SR); B=60/130; BAR=4*B
rng=np.random.default_rng(7)
def tt(d): return np.arange(int(d*SR))/SR
def hz(m): return 440*2**((m-69)/12)
def filt(x,f,kind="low",o=2): return sosfilt(butter(o,f,kind,fs=SR,output="sos"),x,axis=0)
def add(bus,x,at,g=1.0,pan=0.0):
    i=int(at*SR)
    if i>=N: return
    x=x[:N-i]
    if x.ndim==1: x=np.stack([x*np.sqrt((1-pan)/2),x*np.sqrt((1+pan)/2)],1)*1.414
    bus[i:i+len(x)]+=x*g
def env(t,a,d): return np.minimum(t/a,1)*np.exp(-t/d)
def kick():
    t=tt(.4); f=46+120*np.exp(-t/.028)
    return np.tanh(2.2*np.sin(2*np.pi*np.cumsum(f)/SR))*env(t,.001,.14)
def clap():
    t=tt(.3); n=filt(rng.standard_normal(len(t)),[900,6500],"band")
    e=sum(np.where(t>=o,np.exp(-(t-o)/.012),0) for o in (0,.011,.022))+0.7*np.where(t>.025,np.exp(-(t-.025)/.09),0)
    return n*e*.6
def hat(d=.03): t=tt(d*4); return filt(rng.standard_normal(len(t)),8000,"high",4)*np.exp(-t/d)
def bass(m,d):
    t=tt(d); f=hz(m)*(1+.5*np.exp(-t/.012)); p=2*np.pi*np.cumsum(f)/SR
    x=np.tanh(1.8*(np.sin(p)+.25*np.sin(2*p)))
    return filt(x,700)*np.minimum(t/.004,1)*np.minimum((d-t)/.03,1)
def pad(notes,d,cut):
    t=tt(d); out=np.zeros((len(t),2))
    for m in notes:
        for k,det in enumerate((-.14,-.07,0,.07,.14)):
            f=hz(m+det); ph=(f*t+rng.random())%1; saw=2*ph-1
            out[:,k%2]+=saw
    out=filt(out,cut)/len(notes)/3
    return out*(np.minimum(t/.02,1)*np.minimum((d-t)/.08,1))[:,None]
def bell(m,d=1.0):
    # campana suave de megafonía: tono redondo, ataque blando y sin brillo metálico
    t=tt(d); f=hz(m)
    x=np.sin(2*np.pi*f*t+.35*np.sin(2*np.pi*2*f*t)*np.exp(-t/.12))
    return filt(x*np.minimum(t/.012,1)*np.exp(-t/.26)*np.minimum((d-t)/.05,1),1800)
def cowbell(m,d=.28):
    t=tt(d); f=hz(m)
    x=np.sign(np.sin(2*np.pi*f*t))+np.sign(np.sin(2*np.pi*f*1.48*t))
    return filt(x,[600,4500],"band")*env(t,.001,.09)*.6
def b808(m,d,slide=0):
    t=tt(d); f=hz(m+slide*np.clip((t-d*.6)/(d*.4),0,1))
    return np.tanh(3*np.sin(2*np.pi*np.cumsum(f)/SR))*env(t,.003,d)*np.minimum((d-t)/.02,1)
def pluck(m,d=.3):
    t=tt(d); f=hz(m)
    x=sum(np.sin(2*np.pi*f*k*t)/k*np.exp(-t*k*9) for k in range(1,9))
    return x*np.minimum(t/.002,1)*np.minimum((d-t)/.02,1)
drums=np.zeros((N,2)); music=np.zeros((N,2)); hooks=np.zeros((N,2)); duck=np.ones(N)
chords=[([53,56,60,63],29),([49,53,56,60],25),([56,60,63,67],32),([51,55,58,62],27)] # Fm7 Dbmaj7 Abmaj7 Eb
arrive=T["arrive"]
for bar in range(int(np.ceil(DUR/BAR-1e-6))):
    t0=bar*BAR; notes,root=chords[bar%4]; at=lambda b:t0+b*B
    pre=arrive-BAR-1e-3<=t0<arrive-1e-3
    for k,m in enumerate((77,77,80,77,84,80,75,73 if bar%2 else 75)): add(hooks,cowbell(m),at(k/2),.3,.2 if k%2 else -.2)
    add(music,pad(notes,BAR,900),t0,.3)
    if not pre:
        for b,l,sl in ((0,1.4,0),(1.5,.9,0),(2.5,1.4,-5 if bar%2 else 7)): add(music,b808(root+12,l*B,sl),at(b),.45)
        for b in (0,1.5,2.5):
            add(drums,kick(),at(b),.75)
            i=int(at(b)*SR); seg=duck[i:i+int(.2*SR)]; seg[:]=np.minimum(seg,np.linspace(.5,1,int(.2*SR))[:len(seg)])
        for b in (1,3): add(drums,clap(),at(b),.5)
        for k in range(16): add(drums,hat(.012 if k%2 else .025),at(k/4),.09)
    else:  # subida de tensión
        for k in range(16): add(drums,clap(),at(k/4),.08+.02*k)
        t=tt(BAR); add(music,filt(rng.standard_normal(len(t)),500,"high")*(t/BAR)**2,t0,.2)
music*=duck[:,None]
# llegada: impacto + acorde, sin campanas
t=tt(1.4); add(drums,np.tanh(2*np.sin(2*np.pi*np.cumsum(38+70*np.exp(-t/.08))/SR))*env(t,.001,.45),arrive,.8)
add(drums,filt(rng.standard_normal(len(t)),4000,"high")*env(t,.002,.35),arrive,.16)
add(music,pad([65,68,72,77],1.2,4500),arrive,.4)
for d,g in ((.3,.22),(.6,.09)):  # eco en la melodía
    k=int(d*SR); hooks[k:]+=hooks[:-k,::-1].copy()*g
# ding-dong al llegar a una estación (más grave si es crisis). Suena SOLO aquí: nunca en la salida, en el primer año ni
# fuera de las estaciones. Como mucho MAX_DINGS por vídeo: si hay más estaciones, suena una de cada `step`.
# Va después del eco para que cada toque se oiga una sola vez.
MAX_DINGS=6
stops=[s for s in T["stations"][1:] if s["t"]<arrive-.2]
step=max(1,int(np.ceil(len(stops)/MAX_DINGS)))
for s in stops[step-1::step]:
    a,b=(72,68) if s["crisis"] else (77,73)
    add(hooks,bell(a),s["t"],.2,-.15); add(hooks,bell(b),s["t"]+.18,.18,.15)
# crisis: la base se oscurece
times=np.arange(N)/SR; idx=np.clip((times/T["secPerMonth"]).astype(int),0,len(T["months"])-1)
cr=np.array([m["crisis"] for m in T["months"]],float)[idx]*(times<arrive)
cr=filt(cr,4)[:,None]
base=music+drums
mix=base*(1-cr)+filt(base,900)*cr*.95+hooks
mix=np.tanh(filt(mix,30,"high")*.9)
f=int(.008*SR); mix[:f]*=np.linspace(0,1,f)[:,None]; mix[-f:]*=np.linspace(1,0,f)[:,None]
wavfile.write(sys.argv[2],SR,(mix/np.abs(mix).max()*.89*32767).astype(np.int16))
