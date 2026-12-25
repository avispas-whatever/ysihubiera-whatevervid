import numpy as np, json, gzip, re, os
A=os.path.expanduser('~/w/a/'); D=A+'mpfb/src/mpfb/data/'
def load_obj():
    V=[];F=[];G=[];g=''
    for l in open(D+'3dobjs/base.obj'):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('g '): g=l.split()[1]
        elif l.startswith('f '): F.append([int(p.split('/')[0])-1 for p in l.split()[1:]]);G.append(g)
    return np.array(V),F,np.array(G)
def target(V,name,w):
    for l in gzip.open(D+'targets/macrodetails/'+name+'.target.gz','rt'):
        p=l.split()
        if len(p)==4 and p[0][0]!='#': V[int(p[0])]+=w*np.array([float(x) for x in p[1:]])
class Human:
    def __init__(s,muscle=.55,height=1.80,race='caucasian'):
        V,F,G=load_obj()
        target(V,f'{race}-male-young',1); target(V,'universal-male-young-maxmuscle-averageweight',muscle)
        body=V[:13380]; h=np.ptp(body[:,1]); V*=height/h; V[:,1]-=V[:13380,1].min()
        s.V=V; s.F=F; s.G=G
        rig=json.load(open(D+'rigs/standard/rig.cmu_mb.json'))['bones'] if 'bones' in json.load(open(D+'rigs/standard/rig.cmu_mb.json')) else json.load(open(D+'rigs/standard/rig.cmu_mb.json'))
        vg=json.load(open(D+'mesh_metadata/basemesh_vertex_groups.json'))
        def pos(e):
            if e.get('strategy')=='CUBE':
                a,b=vg[e['cube_name']][0]; return V[a:b+1].mean(0)
            if e.get('strategy')=='MEAN': return V[e['vertex_indices']].mean(0)
            if e.get('strategy')=='VERTEX': return V[e['vertex_index']].copy()
            raise Exception(e)
        s.head={k:pos(b['head']) for k,b in rig.items()}; s.tail={k:pos(b['tail']) for k,b in rig.items()}
        s.parent={k:b['parent'] for k,b in rig.items()}
        s.bones=[];
        def add(k):
            s.bones.append(k)
            for c in rig:
                if rig[c]['parent']==k: add(c)
        add('Hips')
        W=np.zeros((len(V),len(s.bones)))
        ww=json.load(open(D+'rigs/standard/weights.cmu_mb.json'))['weights']
        for k,l in ww.items():
            if k in s.bones and l:
                a=np.array(l); W[a[:,0].astype(int),s.bones.index(k)]=a[:,1]
        t=W.sum(1,keepdims=True); s.unw=int((t[:,0]==0).sum()); W/=np.maximum(t,1e-9); s.W=W
        s.eye=(V[14598:14670].mean(0)+V[14670:14742].mean(0))/2
def euler(ax,a):
    a=np.radians(a);c,s=np.cos(a),np.sin(a);o,z=np.ones_like(a),np.zeros_like(a)
    M={'X':[o,z,z,z,c,-s,z,s,c],'Y':[c,z,s,z,o,z,-s,z,c],'Z':[c,-s,z,s,c,z,z,z,o]}[ax]
    return np.stack(M,-1).reshape(a.shape+(3,3))
def bvh(f):
    """returns names,parents,offsets, local R [T,J,3,3], rootpos"""
    n=[];p=[];off=[];ch=[];st=[];L=open(f).read().split('\n');i=0
    while not L[i].startswith('MOTION'):
        w=L[i].split()
        if w and w[0] in('ROOT','JOINT'): n.append(w[1]);p.append(st[-1] if st else -1);st.append(len(n)-1)
        elif w and w[0]=='End': st.append(-9)
        elif w and w[0]=='OFFSET' and st[-1]!=-9: off.append([float(x) for x in w[1:]])
        elif w and w[0]=='CHANNELS': ch.append(w[2:])
        elif w and w[0]=='}': st.pop()
        i+=1
    M=np.array([[float(x) for x in l.split()] for l in L[i+3:] if l.strip()]);R=[];k=0
    for c in ch:
        r=np.tile(np.eye(3),(len(M),1,1))
        for a in c:
            if 'pos' in a: 
                if a[0]=='X': rp=M[:,k:k+3]
            else: r=r@euler(a[0],M[:,k])
            k+=1
        R.append(r)
    n=[x.replace('LeftHandIndex1','LeftHandFinger1').replace('RightHandIndex1','RightHandFinger1') for x in n]
    return n,p,np.array(off),np.stack(R,1),rp
