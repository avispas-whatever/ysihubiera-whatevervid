"""Jugada: Messi, final de Copa 2015 (min. 20). X hacia la porteria del Athletic (gol en 52.5), Y a la izquierda (banda derecha = -34)."""
import numpy as np
from scipy.interpolate import PchipInterpolator as PI
from scipy.ndimage import gaussian_filter1d as gf
FPS=30; T=12.4; N=int(T*FPS); t=np.arange(N)/FPS; SHOT=10.35
def path(k,s=4):
    k=np.array(k,float); f=PI(k[:,0],k[:,1:],axis=0); tt=np.clip(t,k[0,0],k[-1,0]); return gf(f(tt),s,axis=0,mode='nearest')
def ang(a): return gf(np.unwrap(a),4,mode='nearest')
class P:
    def __init__(s,name,kit,keys,face=None,crouch=None,lunge=(),seed=0,h=1.82,race='caucasian',s_=4):
        s.name=name;s.kit=kit;s.xy=path(keys,s_);v=np.gradient(s.xy,1/FPS,axis=0);s.v=np.linalg.norm(v,axis=1)
        th=np.zeros(N);last=None
        vd=np.arctan2(v[:,1],v[:,0]); d=np.arctan2(0-s.xy[:,1],0-s.xy[:,0])
        s.vd=vd;s.face=face;s.crk=crouch;s.lunge=lunge;s.seed=seed;s.h=h;s.race=race
    def finish(s,ball):
        look=np.arctan2(ball[:,1]-s.xy[:,1],ball[:,0]-s.xy[:,0]); w=np.clip((s.v-1.2)/1.5,0,1)
        if s.face is not None:
            f=np.array(s.face,float); w=w*np.interp(t,f[:,0],f[:,1])
        dv=np.angle(np.exp(1j*(s.vd-look))); s.yaw=ang(look+w*dv)
        s.cr=np.zeros(N) if s.crk is None else gf(np.interp(t,*np.array(s.crk,float).T),3)
# --- Messi: 0 parado en la banda; 1.2 arranca; 2.7-3.9 s a 31 km/h; 5.4-6.7 tres toques lentos; entra en el area; disparo 10.35
M=P('messi','B',[(0,3.2,-31.2),(.6,3.5,-31.3),(1.2,4.6,-31.7),(1.8,7.2,-32.3),(2.5,12.2,-32.6),(3.3,18.9,-32.5),(4.1,25.2,-31.9),(4.8,29.6,-30.6),(5.4,32.0,-29.4),(6.0,33.4,-28.1),(6.6,35.0,-26.0),(7.2,37.4,-22.9),(7.9,40.0,-18.9),(8.6,42.0,-15.2),(9.1,42.9,-13.0),(9.6,43.6,-10.9),(10.1,44.6,-9.2),(10.5,45.3,-8.4),(11.2,46.2,-7.8),(12.4,47.0,-7.6)])
v=np.gradient(M.xy,1/FPS,axis=0); hd=np.unwrap(np.arctan2(v[:,1],v[:,0])); hd=gf(np.where(M.v<.8,np.arctan2(-.2,1),hd),4,mode='nearest'); M.yaw=hd; M.cr=np.zeros(N)+.15
# --- toques: (t, lateral izq., adelante)
TO=[(0,.10,.55),(.55,-.05,.5),(1.15,-.15,.55),(1.75,-.1,.7),(2.45,.1,.8),(3.2,.1,.8),(3.95,.1,.75),(4.65,.15,.65),(5.3,.15,.5),(5.75,-.15,.5),(6.2,.2,.5),(6.65,.2,.6),(7.25,.15,.7),(7.9,.1,.7),(8.55,.15,.55),(8.95,-.12,.5),(9.35,.25,.5),(9.85,.2,.55),(SHOT,.12,.45)]
def at(a,tt): return np.array([np.interp(tt,t,a[:,i]) for i in range(a.shape[1])])
tp=[]
for a,l,f in TO:
    p=at(M.xy,a);y=np.interp(a,t,M.yaw); tp.append(p+f*np.array([np.cos(y),np.sin(y)])+l*np.array([-np.sin(y),np.cos(y)]))
tp=np.array(tp); tt=np.array([a for a,*_ in TO]); ball=np.zeros((N,3)); GOALP=np.array([52.5,-3.12])
for i,x in enumerate(t):
    if x<SHOT:
        k=max(0,np.searchsorted(tt,x,'right')-1); u=(x-tt[k])/(tt[k+1]-tt[k]); s=1-(1-u)**1.45
        ball[i,:2]=tp[k]+(tp[k+1]-tp[k])*s; ball[i,2]=.11+(.05*np.sin(np.pi*min(1,u*2.2)) if u<.45 else 0)
    else:
        L=np.linalg.norm(GOALP-tp[-1]); d=21.4*(x-SHOT); dr=(GOALP-tp[-1])/L
        if d<L+1.5: ball[i,:2]=tp[-1]+dr*d; ball[i,2]=.11+.55*np.sin(np.clip(d/(L+3),0,1)*2.2)
        else:
            u=x-SHOT-(L+1.5)/21.4; ball[i,:2]=tp[-1]+dr*(L+1.5-.5*min(1,u*2)); ball[i,2]=max(.11,.5-4.9*u*u)
TIN=SHOT+np.linalg.norm(GOALP-tp[-1])/21.4
R='R';B='B'
pl=[
 P('Balenziaga',R,[(0,6.3,-30.3),(.8,6.4,-30.4),(1.4,7.0,-31.0),(1.9,8.0,-31.4),(2.6,11.0,-31.2),(3.3,16.0,-31.1),(4.1,22.3,-30.6),(4.8,27.0,-29.8),(5.5,30.3,-29.6),(6.2,31.8,-28.9),(7.2,34.0,-26.0),(9,38.5,-19),(12,41,-15)],face=[(0,0),(1.5,.2),(2.3,1),(9,1)],crouch=[(0,1),(1.6,.9),(2.4,.1),(12,0)],lunge=[(1.75,'Left')],seed=1),
 P('Benat',R,[(0,15,-22),(2,17,-22.5),(3.4,24,-25.5),(4.6,31.5,-28.2),(5.3,34.3,-28.7),(5.8,34.6,-28.6),(6.4,34.4,-28.0),(7.2,35.0,-26.2),(8.5,38.0,-21.5),(12,42,-15)],face=[(0,1),(3.6,1),(4.6,.1),(6.5,.1),(7.4,1)],crouch=[(0,0),(4.4,.2),(5.2,1),(6.2,.9),(7,.1),(12,0)],lunge=[(5.8,'Right')],seed=2,h=1.80),
 P('Rico',R,[(0,19,-14),(2.5,23,-17),(4.2,31,-22),(5.4,35.0,-25.2),(6.1,36.3,-25.6),(6.7,36.7,-25.2),(7.3,37.8,-23.6),(8.1,40.2,-19.8),(8.9,42.0,-16.0),(9.7,42.6,-13.0),(12,44,-10)],face=[(0,1),(4,1),(5.2,.1),(6.8,.2),(7.4,1)],crouch=[(0,0),(4.6,.2),(5.5,1),(6.6,.8),(7.2,.1),(12,0)],lunge=[(6.6,'Left')],seed=3,h=1.83),
 P('Laporte',R,[(0,28,-8),(3,34,-9),(5,40,-10.5),(6.8,43.6,-12.2),(7.8,44.8,-12.8),(8.6,45.2,-12.2),(9.1,45.5,-11.8),(9.6,45.7,-11.3),(10.2,45.8,-10.6),(10.8,45.9,-10.9),(12,46.1,-11.6)],face=[(0,1),(5.5,.5),(6.8,.1),(12,.1)],crouch=[(0,0),(6.4,.2),(7.6,.9),(9.4,1),(10.2,.6),(12,.1)],lunge=[(9.3,'Left'),(10.33,'Left')],seed=4,h=1.89),
 P('Etxeita',R,[(0,30,2),(3,36,0),(6,43,-3),(8,46.4,-3.6),(9.6,47.6,-3.5),(10.4,47.9,-3.3),(12,48.6,-2.0)],face=[(0,1),(6,.3),(12,.1)],crouch=[(0,0),(7,.6),(10,.7),(12,0)],seed=5,h=1.87),
 P('Bustinza',R,[(0,27,14),(4,36,10),(7,43,5),(9.5,46.5,2.5),(12,48,1)],face=[(0,1),(8,.4),(12,.2)],seed=6),
 P('SanJose',R,[(0,17,-4),(4,29,-8),(7,37,-12),(9,40.5,-11),(10.4,42.5,-8.5),(12,44,-7)],face=[(0,1),(12,1)],seed=7,h=1.86),
 P('Suarez',B,[(0,28,-2),(4,37,-4),(7,43.5,-6.5),(8.6,46.2,-2.5),(10,47.3,-.5),(12,48.5,0)],face=[(0,1),(8,.6),(12,.2)],seed=8),
 P('Neymar',B,[(0,20,20),(4,32,15),(7.5,42,8),(10,46.5,4.5),(12,48,3)],seed=9,h=1.75),
 P('Rakitic',B,[(0,8,-20),(3,17,-20),(6,27,-20),(9,36,-15),(12,39,-12)],seed=10,h=1.84),
 P('Alves',B,[(0,-4,-27),(3,6,-28),(6,20,-31),(9,31,-27),(12,36,-23)],seed=11,h=1.73,race='african'),
 P('Aduriz',R,[(0,-8,-5),(12,5,-8)],seed=12), P('Pique',B,[(0,-12,-6),(12,6,-6)],seed=13,h=1.92),
 P('portero','K',[(0,46,-1.0),(5,48.5,-1.8),(7.5,50.0,-2.9),(9.2,50.7,-3.0),(10.2,50.6,-2.75),(12,50.6,-2.75)],face=[(0,.3),(5,0),(12,0)],crouch=[(0,0),(7,.4),(9,.9),(12,.9)],seed=14,h=1.87)]
for p in pl:p.finish(ball)
k=[p for p in pl if p.name=='portero'][0]; i0=int(SHOT*FPS); k.yaw[i0:]=k.yaw[i0]  # no gira al pasar el balon
if __name__=='__main__':
    import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
    f,a=plt.subplots(1,2,figsize=(17,9)); a[0].plot(*M.xy.T,'b');a[0].plot(ball[:,0],ball[:,1],'k.',ms=2)
    for p in pl: a[0].plot(*p.xy.T,'r' if p.kit=='R' else 'c');a[0].text(*p.xy[-1],p.name)
    for x in(2,4,6,7,8,9,10): a[0].text(*M.xy[x*30],str(x)); [a[0].text(*p.xy[x*30],str(x),color='r') for p in pl[:4]]
    a[0].plot([0,52.5,52.5],[-34,-34,10],'g');a[0].plot([52.5,36,36],[-20.15,-20.15,10],'g');a[0].plot([52.5]*2,[-3.66,3.66],'k',lw=5);a[0].set_aspect('equal');a[0].set_xlim(0,54);a[0].set_ylim(-35,8)
    a[1].plot(t,M.v*3.6);[a[1].plot(t,np.linalg.norm(p.xy-M.xy,axis=1),label=p.name) for p in pl[:5]];a[1].legend();a[1].set_ylim(0,36);a[1].grid()
    for p in pl[:5]: d=np.linalg.norm(p.xy-M.xy,axis=1);db=np.linalg.norm(p.xy-ball[:,:2],axis=1);print(p.name,'min dist',d.min().round(2),'t',t[d.argmin()].round(2),'ball',db.min().round(2),t[db.argmin()].round(2))
    print('max km/h',M.v.max()*3.6,'recorrido m',np.linalg.norm(np.diff(M.xy,axis=0),axis=1).sum(),'gol',TIN,'pitch exit',M.xy[:,1].min())
    plt.savefig('/tmp/p.png',dpi=65)
