import numpy as np, os
from scipy.spatial.transform import Rotation as Ro, Slerp
from human import *
def rotv(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);r,_=Ro.align_vectors([b],[a]);
    v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
def ax(v,a): return Ro.from_rotvec(np.asarray(v,float)*a).as_matrix()
def blend(A,B,w):
    "slerp per joint, A,B [J,3,3]"
    if w<=0:return A
    if w>=1:return B
    d=Ro.from_matrix(np.swapaxes(A,1,2)@B).as_rotvec(); return A@Ro.from_rotvec(d*w).as_matrix()
class Rig:
    def __init__(s):
        s.n,s.p,s.off,*_=bvh(A+'bvh/09_01.bvh'); s.J={k:i for i,k in enumerate(s.n)}
        s.run=s.cycle('09_01',2.6); s.jog=s.cycle('16_35',2.4)
        _,_,_,R,rp=bvh(A+'bvh/10_05.bvh'); s.idle=R[20].copy(); s.idleh=rp[20,1]*.0564
        # remove heading from idle
        g=s.idle[0]; f=g@[0,0,1]; s.idle[0]=ax([0,1,0],-np.arctan2(f[0],f[2]))@g
    def fk(s,R):
        G=np.zeros_like(R)
        for j,p in enumerate(s.p): G[j]=R[j] if p<0 else G[p]@R[j]
        return G
    def cycle(s,f,_):
        n,p,o,R,rp=bvh(A+f'bvh/{f}.bvh'); R=R[2:];rp=rp[2:]*.0564
        q=Ro.from_matrix(R.reshape(-1,3,3)).as_matrix().reshape(R.shape)
        best=None
        for i in range(0,len(R)-60,2):
            for j in range(i+66,min(len(R)-1,i+110)):
                d=((q[i]-q[j])**2).sum()+((q[i+1]-q[i]-q[j]+q[j-1])**2).sum()*20
                if best is None or d<best[0]: best=(d,i,j)
        d,i,j=best; N=j-i; C=q[i:j].copy(); H=rp[i:j,1].copy()
        for k in range(N):   # spread the seam mismatch over the loop
            w=k/N; C[k]=blend(C[k],C[k]@np.swapaxes(np.swapaxes(q[i],1,2)@q[j],1,2),w); H[k]-=w*(rp[j,1]-rp[i,1])
        # phase 0 = left thigh most forward
        th=np.array([s.fk(c)[s.J['LeftUpLeg']]@[0,-1,0] for c in C])[:,2]; k=int(th.argmax()); C=np.roll(C,-k,0);H=np.roll(H,-k)
        print(f,'loop',i,j,round(d,2),'stride',round(rp[j,2]-rp[i,2],2)); return C,H,rp[j,2]-rp[i,2]
    def sample(s,c,ph):
        C,H,_=c; x=(ph%1)*len(C); a=int(x)%len(C); b=(a+1)%len(C); w=x-int(x); return blend(C[a],C[b],w),H[a]*(1-w)+H[b]*w
    def pose(s,ph,v,crouch=0):
        wj=np.clip((v-.3)/1.6,0,1); wr=np.clip((v-2.5)/2,0,1); am=1+.38*np.clip((v-4)/4,0,1)
        P,h=s.sample(s.jog,ph); P2,h2=s.sample(s.run,ph); P=blend(P,P2,wr);h=h*(1-wr)+h2*wr
        if am>1:
            for k in('LeftUpLeg','RightUpLeg','LeftArm','RightArm'):
                j=s.J[k];P[j]=Ro.from_rotvec(Ro.from_matrix(P[j]).as_rotvec()*(am if 'Leg' in k else 1.15)).as_matrix()
            P[0]=ax([1,0,0],.10*(am-1)/.38)@P[0]
        P=blend(s.idle,P,wj).copy(); h=s.idleh*(1-wj)+h*wj
        if crouch:
            for a in('Left','Right'):
                sg=1 if a=='Left' else -1
                P[s.J[a+'UpLeg']]=ax([1,0,0],-.55*crouch)@ax([0,0,1],.22*sg*crouch)@P[s.J[a+'UpLeg']]
                P[s.J[a+'Leg']]=P[s.J[a+'Leg']]@ax([1,0,0],.8*crouch); P[s.J[a+'Arm']]=ax([0,0,1],.35*sg*crouch)@P[s.J[a+'Arm']]
            P[s.J['LowerBack']]=ax([1,0,0],.3*crouch)@P[s.J['LowerBack']]
        return P,h
    def stride(s,v):
        wr=np.clip((v-2.5)/2,0,1);am=1+.38*np.clip((v-4)/4,0,1); b=s.jog[2]*(1-wr)+s.run[2]*wr; return max(.9,b*min(1,.45+v/4.5))*am
class Body:
    "skins a Human with a Rig pose -> vertices in character frame (x left, y up, z fwd), feet on ground"
    def __init__(s,h,rig):
        s.h=h;s.r=rig;s.Al=[];n=h.bones;s.idx=[rig.J.get(b) for b in n]
        for b in n:
            j=rig.J[b]; ch=[i for i,p in enumerate(rig.p) if p==j]
            db=h.tail[b]-h.head[b]
            kids=[c for c in ch if np.linalg.norm(rig.off[c])>.05 and b not in('Hips','Spine1','LeftHand','RightHand','Neck1')]
            if kids and rig.n[kids[0]] in h.head and not b.endswith('Foot'):
                db=h.head[rig.n[kids[0]]]-h.head[b]; s.Al.append(rotv(db,rig.off[kids[0]]) if np.linalg.norm(db)>.02 and ('Arm' in b or b.endswith('Leg')) and True else np.eye(3))
            else: s.Al.append(None)
        for i,b in enumerate(n):
            if s.Al[i] is None:
                p=h.parent[b]; s.Al[i]=s.Al[n.index(p)] if p and ('Hand' in b or 'Thumb' in b or 'Finger' in b) else np.eye(3)
        s.Wn=[np.nonzero(h.W[:,i])[0] for i in range(len(n))]
    def skin(s,R,extra=None):
        h=s.h;G=s.r.fk(R);P={};V=np.zeros_like(h.V);s.M={}
        for i,b in enumerate(h.bones):
            M=G[s.idx[i]]@s.Al[i]; p=h.parent[b]
            P[b]=np.zeros(3) if not p else P[p]+s.M[p]@(h.head[b]-h.head[p]); s.M[b]=M
            w=s.Wn[i]; V[w]+=h.W[w,i:i+1]*((h.V[w]-h.head[b])@M.T+P[b])
        s.P=P; s.eyep=P['Head']+s.M['Head']@(h.eye-h.head['Head']); return V
