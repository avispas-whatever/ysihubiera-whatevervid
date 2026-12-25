import sys,os,math,time; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np
from anim import *; import play as PL
from play import M as ME, pl, ball, N, FPS, t, SHOT
arg=sys.argv[1:]; OUT=arg[0]; FR=eval(arg[1]); W=int(arg[2]); SPP=int(arg[3])
rng=np.random.default_rng(7); bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
# ---------- helpers
def mat(name,col=(.8,.8,.8),rough=.6,emit=None,es=1,spec=.3):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Specular IOR Level'].default_value=spec
    if emit: b.inputs['Emission Color'].default_value=(*emit,1); b.inputs['Emission Strength'].default_value=es
    return m,m.node_tree,b
def mesh(name,V,F,mats=(),mi=None,smooth=False,col=None,coll=None):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(map(float,v)) for v in V],[],[tuple(map(int,f)) for f in F]); me.update()
    for m in mats: me.materials.append(m)
    if mi is not None: me.polygons.foreach_set('material_index',np.asarray(mi,np.int32))
    if smooth: me.polygons.foreach_set('use_smooth',np.ones(len(F),bool))
    if col is not None: a=me.attributes.new('col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.c_[col,np.ones(len(V))].astype(np.float32).ravel())
    o=bpy.data.objects.new(name,me); (coll or S.collection).objects.link(o); return o
def N_(nt,ty,**k):
    n=nt.nodes.new(ty)
    for a,v in k.items(): setattr(n,a,v)
    return n
def attr(nt,name): return N_(nt,'ShaderNodeAttribute',attribute_name=name)
def bump(nt,b,scale,st,vec=None,detail=3,dist=.01):
    n=N_(nt,'ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=detail
    if vec: nt.links.new(vec,n.inputs['Vector'])
    u=N_(nt,'ShaderNodeBump');u.inputs['Strength'].default_value=st;u.inputs['Distance'].default_value=dist
    nt.links.new(n.outputs[0],u.inputs['Height']);nt.links.new(u.outputs[0],b.inputs['Normal']);return n
def quad(x0,y0,x1,y1,z=0): return [(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)]
# ---------- cesped
g,nt,b=mat('turf',rough=.75,spec=.15); co=N_(nt,'ShaderNodeNewGeometry'); sx=N_(nt,'ShaderNodeSeparateXYZ'); nt.links.new(co.outputs['Position'],sx.inputs[0])
def mth(op,a,bb=None):
    n=N_(nt,'ShaderNodeMath',operation=op)
    for i,x in enumerate((a,bb)):
        if x is None: continue
        if isinstance(x,(int,float)): n.inputs[i].default_value=x
        else: nt.links.new(x,n.inputs[i])
    return n.outputs[0]
st=mth('GREATER_THAN',mth('SINE',mth('MULTIPLY',sx.outputs[0],math.pi/5.25)),0)
mx=N_(nt,'ShaderNodeMix',data_type='RGBA'); mx.inputs[6].default_value=(.034,.085,.018,1); mx.inputs[7].default_value=(.058,.128,.030,1); nt.links.new(st,mx.inputs[0])
n1=N_(nt,'ShaderNodeTexNoise');n1.inputs['Scale'].default_value=90;n1.inputs['Detail'].default_value=6;nt.links.new(co.outputs['Position'],n1.inputs['Vector'])
n2=N_(nt,'ShaderNodeTexNoise');n2.inputs['Scale'].default_value=.6;n2.inputs['Detail'].default_value=5;nt.links.new(co.outputs['Position'],n2.inputs['Vector'])
v=mth('ADD',mth('MULTIPLY',n1.outputs[0],1.1),mth('MULTIPLY',n2.outputs[0],.7)); hs=N_(nt,'ShaderNodeHueSaturation'); nt.links.new(mx.outputs[2],hs.inputs['Color']); nt.links.new(v,hs.inputs['Value']); nt.links.new(hs.outputs[0],b.inputs['Base Color'])
bump(nt,b,160,.9,co.outputs['Position'],4,.02)
mesh('ground',quad(-75,-55,75,55),[(0,1,2,3)],[g])
# lineas
lm,nt2,b2=mat('line',(.72,.75,.70),.8); bump(nt2,b2,200,.6)
V=[];F=[]
def seg(p,q,w=.12):
    p=np.array(p,float);q=np.array(q,float);d=(q-p)/np.linalg.norm(q-p);n=np.array([-d[1],d[0]])*w/2;k=len(V)
    for a in(p-n,q-n,q+n,p+n): V.append((*a,.006))
    F.append((k,k+1,k+2,k+3))
def arc(c,r,a0,a1,n=48):
    a=np.linspace(a0,a1,n);[seg((c[0]+r*np.cos(u),c[1]+r*np.sin(u)),(c[0]+r*np.cos(w),c[1]+r*np.sin(w))) for u,w in zip(a[:-1],a[1:])]
for s in(-1,1):
    seg((-52.5,34*s),(52.5,34*s));seg((52.5*s,-34),(52.5*s,34))
    for d,w in((16.5,20.16),(5.5,9.16)): seg((52.5*s-d*s,-w),(52.5*s-d*s,w));[seg((52.5*s-d*s,q*w),(52.5*s,q*w)) for q in(-1,1)]
    x=52.5*s-11*s;arc((x,0),9.15,(math.pi if s>0 else 0)-.927,(math.pi if s>0 else 0)+.927);seg((x-.11,0),(x+.11,0),.22)
    for q in(-1,1): a0={(1,1):math.pi,(1,-1):math.pi/2,(-1,1):-math.pi/2,(-1,-1):0}[(s,q)];arc((52.5*s,34*q),1,a0,a0+math.pi/2,10)
seg((0,-34),(0,34));arc((0,0),9.15,0,2*math.pi,80); mesh('lines',V,F,[lm])
# briznas alrededor de la camara (baldosas instanciadas)
gm,nt,b=mat('blade',(.05,.16,.02),.55); a=attr(nt,'col');nt.links.new(a.outputs[0],b.inputs['Base Color'])
tiles=[]
for q in range(3):
    n=5200;p=rng.random((n,2))-.5;h=rng.uniform(.016,.038,n);a=rng.random(n)*6.28;w=.0016;l=rng.normal(0,.009,(n,2));dx=np.c_[np.cos(a),np.sin(a)]*w
    V=np.zeros((n,3,3));V[:,0,:2]=p-dx;V[:,1,:2]=p+dx;V[:,2,:2]=p+l;V[:,2,2]=h; c=np.array([.066,.145,.030])*rng.uniform(.55,1.5,(n,1))*np.array([1,1,1]);c[:,0]*=rng.uniform(.8,1.5,n);C=np.repeat(c,3,0).reshape(n,3,3);C[:,:2]*=.45
    o=mesh('t%d'%q,V.reshape(-1,3),np.arange(3*n).reshape(-1,3),[gm],col=C.reshape(-1,3));S.collection.objects.unlink(o);tiles.append(o.data)
GR=[];
for i in range(170): o=bpy.data.objects.new('gr',tiles[i%3]);S.collection.objects.link(o);GR.append(o)
def grass(cx,cy,yaw):
    X,Y=np.meshgrid(np.arange(-9,10),np.arange(-9,10));P=np.c_[X.ravel(),Y.ravel()]+np.floor([cx,cy])+.5;d=P-[cx,cy];r=np.linalg.norm(d,axis=1);f=d@[np.cos(yaw),np.sin(yaw)];k=(f>-1.2)&(r<9)&(np.abs(d@[-np.sin(yaw),np.cos(yaw)])<1.6+f.clip(0)*.75)
    P=P[k][np.argsort(r[k])][:len(GR)]
    for i,o in enumerate(GR):
        if i<len(P): o.location=(*P[i],0);o.rotation_euler[2]=(int(P[i][0]*7+P[i][1]*13)%4)*math.pi/2;o.hide_render=False
        else:o.hide_render=True
# ---------- gradas
con,_,_=mat('concrete',(.045,.045,.05),.9); seat,_,_=mat('seat',(.03,.05,.16),.6)
hw,hh=60,42
def ring(off,rad):  # rectangulo redondeado
    P=[];cx,cy=hw-14,hh-14;r=14+off
    for (sx_,sy_,a0) in((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
        for a in np.linspace(a0,a0+90,10): P.append((sx_*cx+r*np.cos(np.radians(a)),sy_*cy+r*np.sin(np.radians(a))))
    return np.array(P)
prof=[(0,0),(0,1.1)];rows=[]
def tier(o0,z0,n,run,rise):
    for i in range(n): prof.append((o0+i*run,z0+i*rise));prof.append((o0+(i+1)*run,z0+i*rise));rows.append((o0+(i+.55)*run,z0+i*rise))
tier(.3,1.1,24,.85,.36); o=.3+24*.85; z=1.1+24*.36; prof+= [(o,z+3.2),(o-3,z+3.2)]; tier(o-3,z+3.4,20,.85,.52); o=o-3+17; z=z+3.4+20*.52; prof+=[(o,z+3.2),(o-4,z+3.2)]; tier(o-4,z+3.4,26,.85,.62); o=o-4+26*.85;z=z+3.4+26*.62; prof+=[(o,z+3),(o+1,z+3)]
R=[ring(p[0],0) for p in prof];m=len(R[0]);V=np.concatenate([np.c_[r,np.full(m,p[1])] for r,p in zip(R,prof)]);F=[(i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j) for i in range(len(prof)-1) for j in range(m)]
mesh('stand',V,F,[con]); ZT=z;OT=o
# publico: figuras de pocos poligonos, instanciadas
def person(var):
    V=[];F=[];mi=[]
    def ell(c,r,mt,nu=7,nv=5):
        k=len(V)
        for i in range(nv+1):
            for j in range(nu): a=math.pi*i/nv;bb=2*math.pi*j/nu;V.append((c[0]+r[0]*math.sin(a)*math.cos(bb),c[1]+r[1]*math.sin(a)*math.sin(bb),c[2]+r[2]*math.cos(a)))
        for i in range(nv):
            for j in range(nu):F.append((k+i*nu+j,k+(i+1)*nu+j,k+(i+1)*nu+(j+1)%nu,k+i*nu+(j+1)%nu));mi.append(mt)
    up=var in(1,3); st=.35 if var<4 else 0
    ell((0,0,.62+st),(.13,.22,.33),0);ell((.02,0,1.07+st),(.10,.09,.125),1);ell((-.02,0,1.11+st),(.105,.095,.11),2)
    ell((.12 if st==0 else 0,.0,.25+st*.6),(.22 if st==0 else .12,.17,.18+st),3)
    for s in(-1,1): ell((.04,s*(.27 if not up else .25),(.62 if not up else 1.12)+st),(.06,.055,.26),0 if s<0 or not up else 1)
    return V,F,mi
sk,_,_=mat('cskin',(.17,.095,.06),.8);hr,_,_=mat('chair',(.025,.017,.012),.8);pn,_,_=mat('cpant',(.03,.035,.06),.8)
CC={'B':[(.02,.045,.22),(.25,.015,.05),(.02,.045,.22),(.25,.015,.05),(.45,.36,.05),(.04,.04,.05)],'R':[(.45,.02,.025),(.6,.58,.56),(.45,.02,.025),(.5,.05,.05),(.05,.05,.06)]}
crowd={}
for side,cs in CC.items():
    for i,c in enumerate(cs+[(.5,.5,.5),(.1,.12,.14)]):
        for var in range(5):
            m0,_,_=mat(f'c{side}{i}',tuple(q*.33+.004 for q in c),.9); V,F,mi=person(var); o=mesh('p',V,F,[m0,sk,hr,pn],mi,True);S.collection.objects.unlink(o);crowd.setdefault(side,[]).append(o)
pts={'B':[],'R':[]}
for (off,z) in rows:
    r=ring(off,0);d=np.r_[r,r[:1]];L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(d,axis=0),axis=1))];s=np.arange(0,L[-1],.56);s=s+rng.normal(0,.05,len(s));p=np.c_[np.interp(s,L,d[:,0]),np.interp(s,L,d[:,1])]
    k=(rng.random(len(s))<.95)&((s%14)>1.1);p=p[k];q=np.where(p[:,0]>8,'R','B')
    for sd in'BR': e=p[q==sd]; pts[sd].append(np.c_[e,np.full(len(e),z)])
def scatter(name,P,objs):
    col=bpy.data.collections.new(name+'c');[col.objects.link(o) for o in objs]
    me=bpy.data.meshes.new(name);me.vertices.add(len(P));me.vertices.foreach_set('co',P.astype(np.float32).ravel());rot=np.zeros((len(P),3),np.float32);rot[:,2]=np.arctan2(-P[:,1],-P[:,0]*.75)+rng.normal(0,.25,len(P))
    a=me.attributes.new('rot','FLOAT_VECTOR','POINT');a.data.foreach_set('vector',rot.ravel())
    o=bpy.data.objects.new(name,me);S.collection.objects.link(o);md=o.modifiers.new('g','NODES');ng=bpy.data.node_groups.new(name,'GeometryNodeTree');md.node_group=ng
    ng.interface.new_socket('G',in_out='INPUT',socket_type='NodeSocketGeometry');ng.interface.new_socket('G',in_out='OUTPUT',socket_type='NodeSocketGeometry')
    i=ng.nodes.new('NodeGroupInput');u=ng.nodes.new('NodeGroupOutput');ip=ng.nodes.new('GeometryNodeInstanceOnPoints');ci=ng.nodes.new('GeometryNodeCollectionInfo');ci.inputs[0].default_value=col;ci.inputs[1].default_value=True;ci.inputs[2].default_value=True
    na=ng.nodes.new('GeometryNodeInputNamedAttribute');na.data_type='FLOAT_VECTOR';na.inputs[0].default_value='rot';rv=ng.nodes.new('FunctionNodeRandomValue');rv.data_type='FLOAT';rv.inputs[2].default_value=.88;rv.inputs[3].default_value=1.1
    er=ng.nodes.new('FunctionNodeEulerToRotation');ng.links.new([x for x in na.outputs if x.enabled][0],er.inputs[0])
    l=ng.links.new;l(i.outputs[0],ip.inputs['Points']);l(ci.outputs[0],ip.inputs['Instance']);ip.inputs['Pick Instance'].default_value=True;l(er.outputs[0],ip.inputs['Rotation']);l([x for x in rv.outputs if x.enabled][0],ip.inputs['Scale']);l(ip.outputs[0],u.inputs[0])
for sd in'BR':
    P=np.concatenate(pts[sd]); scatter('crowd'+sd,P,crowd[sd])
print('publico',sum(len(np.concatenate(p)) for p in pts.values()))
# vallas led
from PIL import Image,ImageDraw,ImageFont
im=Image.new('RGB',(4096,128),(6,14,60));d=ImageDraw.Draw(im);ff=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',78)
for i in range(4): d.rectangle([i*1024,0,i*1024+511,127],fill=[(8,18,80),(120,8,24)][i%2]);d.text((i*1024+20,18),'¿Y SI HUBIERA?',font=ImageFont.truetype(ff.path,52),fill=(235,240,250));d.text((i*1024+620,14),'FINAL',font=ff,fill=(245,210,60))
im.save('/tmp/led.png');I=bpy.data.images.load('/tmp/led.png')
ledm,nt,b=mat('led',(0,0,0),.4);ti=N_(nt,'ShaderNodeTexImage',image=I);uv=N_(nt,'ShaderNodeUVMap');nt.links.new(uv.outputs[0],ti.inputs[0]);nt.links.new(ti.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=1.6
def led(p,q):
    o=mesh('led',[(*p,.05),(*q,.05),(*q,.95),(*p,.95)],[(0,1,2,3)],[ledm]);u=o.data.uv_layers.new();L=math.dist(p,q)/24
    for i,c in enumerate([(0,0),(L,0),(L,1),(0,1)]): u.data[i].uv=c
led((57,38),(57,-38));led((-57,-38),(-57,38));led((55,-37.5),(-55,-37.5)[:2]) if 0 else led((-55,-37.8),(55,-37.8)) if 0 else led((55,-37.8),(-55,-37.8));led((-55,37.8),(55,37.8))
for o in S.collection.objects:
    if o.name.startswith('led'): pass
# porterias
wm,_,_=mat('post',(.85,.85,.85),.35);nm,nt,b=mat('net',(.8,.8,.8),.8)
def tube(p,q,r,m,n=10):
    p=np.array(p,float);q=np.array(q,float);d=(q-p)/np.linalg.norm(q-p);u=np.cross(d,[0,0,1] if abs(d[2])<.9 else [1,0,0]);u/=np.linalg.norm(u);w=np.cross(d,u);a=np.arange(n)*2*math.pi/n;c=np.outer(np.cos(a),u)+np.outer(np.sin(a),w)
    return np.r_[p+c*r,q+c*r],[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
def tubes(name,L,m):
    V=[];F=[];k=0
    for l in L:
        v_,f=tube(*l);V.append(v_);F+=[tuple(x+k for x in y) for y in f];k+=len(v_)
    mesh(name,np.concatenate(V),F,[m],smooth=True)
for s in(-1,1):
    x=52.56*s;D=2.0*s;tubes('goal',[((x,-3.72,0),(x,-3.72,2.5),.06,0),((x,3.72,0),(x,3.72,2.5),.06,0),((x,-3.78,2.5),(x,3.78,2.5),.06,0)],wm)
    L=[]; g_=.16
    for y in np.arange(-3.72,3.73,g_): L+=[((x,y,2.5),(x+D*.55,y,2.45),.003,0),((x+D*.55,y,2.45),(x+D,y,0),.003,0)]
    for q in np.linspace(0,1,16): L.append(((x+D*.55+D*.45*q,-3.72,2.45*(1-q)),(x+D*.55+D*.45*q,3.72,2.45*(1-q)),.003,0))
    for q in np.linspace(0,1,7): L.append(((x+D*.55*q,-3.72,2.5),(x+D*.55*q,3.72,2.5),.003,0))
    for sy in(-3.72,3.72):
        for zz in np.arange(0,2.45,g_): L.append(((x,sy,zz),(x+D*(1-.45*zz/2.45),sy,zz),.003,0))
        for q in np.arange(0,1.01,.08): L.append(((x+D*q,sy,0),(x+D*q,sy,2.45 if q<.55 else 2.45*(1-(q-.55)/.45)),.003,0))
    tubes('net',[(a,b_,r,0) for a,b_,r,_ in L],nm)
# ---------- luz
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.012,.022,.055,1);w.node_tree.nodes['Background'].inputs[1].default_value=1.0
lamp,_,_=mat('lamp',(0,0,0),.5,(1,.97,.9),28)
ex=hw+OT-2;ey=hh+OT-2
def flood(p,size,e):
    l=bpy.data.lights.new('f','AREA');l.shape='RECTANGLE';l.size=size;l.size_y=3;l.energy=e;l.color=(1,.965,.91);l.spread=math.radians(110);o=bpy.data.objects.new('f',l);S.collection.objects.link(o);o.location=p
    from mathutils import Vector; o.rotation_euler=(Vector((p[0]*.12,p[1]*.05,0))-Vector(p)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False
E=165000
for sy in(-1,1):
    for x in(-34,34): flood((x,sy*(ey-4),ZT+5),26,E)
    for x in(-1,1): flood((x*(ex-6),sy*38,ZT+5),14,E*.55)
V=[];F=[]
def box(c,s):
    k=len(V);[V.append((c[0]+a*s[0],c[1]+b*s[1],c[2]+d*s[2])) for a in(-.5,.5) for b in(-.5,.5) for d in(-.5,.5)];F.extend([tuple(k+i for i in f) for f in((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3))])
for sy in(-1,1):
    for x in np.arange(-56,57,2.6):
        for q in(0,1): box((x,sy*(ey-1),ZT+3.6+q*1.5),(1.3,.2,.8))
for sx_ in(-1,1):
    for y in np.arange(-44,45,2.6):
        for q in(0,1): box((sx_*(ex-1),y,ZT+3.6+q*1.5),(.2,1.3,.8))
o=mesh('lamps',V,F,[lamp]);o.visible_diffuse=False;o.visible_glossy=False
# ---------- jugadores
RIG=Rig()
def kitmats(kit):
    def cloth(name): 
        m,nt,b=mat(name,rough=.75,spec=.2);r=attr(nt,'rest');bump(nt,b,7,1.0,r.outputs[1],5,.03);return m,nt,b,r
    m,nt,b,r=cloth('shirt'+kit)
    if kit=='K': b.inputs['Base Color'].default_value=(.55,.50,.03,1)
    else:
        s=N_(nt,'ShaderNodeSeparateXYZ');nt.links.new(r.outputs[1],s.inputs[0]);q=N_(nt,'ShaderNodeMath',operation='MULTIPLY');q.inputs[1].default_value=math.pi/(.075 if kit=='B' else .055);nt.links.new(s.outputs[0],q.inputs[0]);c=N_(nt,'ShaderNodeMath',operation='COSINE');nt.links.new(q.outputs[0],c.inputs[0]);g2=N_(nt,'ShaderNodeMath',operation='GREATER_THAN');g2.inputs[1].default_value=0;nt.links.new(c.outputs[0],g2.inputs[0])
        x=N_(nt,'ShaderNodeMix',data_type='RGBA');a_,b_=((.012,.035,.21),(.27,.008,.04)) if kit=='B' else ((.70,.69,.67),(.55,.012,.02));x.inputs[6].default_value=(*a_,1);x.inputs[7].default_value=(*b_,1);nt.links.new(g2.outputs[0],x.inputs[0]);nt.links.new(x.outputs[2],b.inputs['Base Color'])
    sh=cloth('shorts'+kit);sh[2].inputs['Base Color'].default_value=(*{'B':(.012,.03,.18),'R':(.012,.012,.014),'K':(.5,.45,.03)}[kit],1)
    so,nt,b,r=cloth('socks'+kit);b.inputs['Base Color'].default_value=(*{'B':(.012,.03,.18),'R':(.02,.02,.022),'K':(.5,.45,.03)}[kit],1)
    return [m,sh[0],so]
KM={k:kitmats(k) for k in'BRK'}
def skinm(c):
    m,nt,b=mat('skin',c,.42,spec=.4);b.inputs['Subsurface Weight'].default_value=.12;b.inputs['Subsurface Radius'].default_value=(.02,.008,.004);r=attr(nt,'rest');bump(nt,b,120,.15,r.outputs[1],3,.004);return m
SK=[skinm(c) for c in((.50,.29,.20),(.42,.23,.15),(.56,.34,.25),(.13,.065,.04))]
HM=[mat('hair',c,.55)[0] for c in((.018,.011,.007),(.05,.028,.014),(.012,.009,.008))]
eye,_,_=mat('eye',(.75,.72,.68),.15);iris,_,_=mat('iris',(.05,.03,.015),.1);BT=[mat('boot',c,.3,spec=.6)[0] for c in((.75,.10,.02),(.6,.75,.02),(.02,.02,.02),(.02,.25,.6),(.8,.8,.8))]
BOD={};DS=1
def body(h,race):
    k=(round(h,2),race)
    if k not in BOD: BOD[k]=Body(Human(.6,h,race),RIG)
    return BOD[k]
class Player:
    def __init__(s,p,i,pov=False):
        s.p=p;s.b=body(p.h,p.race);h=s.b.h;V=h.V;dom=np.array(h.bones)[h.W.argmax(1)]
        def al(b): 
            a=h.head[b];d=h.head[{'Arm':b[:-3]+'ForeArm','UpLeg':b[:-5]+'Leg','Leg':b[:-3]+'Foot'}[[q for q in('UpLeg','Leg','Arm') if b.endswith(q)][0]]]-a;return (V-a)@d/(d@d)
        off=np.zeros((len(V),3));Fs=[];mi=[]
        sc=h.V[:13380,1].max()/1.8; fp=dict()
        ar={x:al(x+'Arm') for x in('Left','Right')};ul={x:al(x+'UpLeg') for x in('Left','Right')};ll={x:al(x+'Leg') for x in('Left','Right')}
        side=np.where(V[:,0]>0,'Left','Right');A_=np.where(V[:,0]>0,ar['Left'],ar['Right']);U_=np.where(V[:,0]>0,ul['Left'],ul['Right']);L_=np.where(V[:,0]>0,ll['Left'],ll['Right'])
        isarm=np.array([('Arm' in d and 'Fore' not in d) for d in dom]);isfore=np.array([any(q in d for q in('ForeArm','Hand','Thumb','Finger')) for d in dom]);isleg=np.array([d.endswith('UpLeg') for d in dom]);islow=np.array([d.endswith('Leg') and not d.endswith('UpLeg') for d in dom]);isfoot=np.array(['Foot' in d or 'Toe' in d for d in dom]);ishead=np.array([d in('Head','Neck1') for d in dom])
        torso=~(isarm|isfore|isleg|islow|isfoot|ishead); hipy=h.head['Hips'][1]
        # normales en reposo para inflar la ropa
        tri=[(f[0],f[1],f[2]) for f in h.F]+[(f[0],f[2],f[3]) for f in h.F if len(f)==4];tri=np.array(tri);nn=np.cross(V[tri[:,1]]-V[tri[:,0]],V[tri[:,2]]-V[tri[:,0]]);nrm=np.zeros_like(V);[np.add.at(nrm,tri[:,k],nn) for k in range(3)];nrm/=np.linalg.norm(nrm,axis=1,keepdims=True)+1e-9
        NV=[];NF=[];SRC=[];OFF=[]
        def part(sel,offs,m,thick=False):
            fs=[f for f in sel];ids=np.unique(np.concatenate([np.array(f) for f in fs]));mp={v:i for i,v in enumerate(ids)};k=len(SRC)
            SRC.extend(ids);OFF.extend(nrm[ids]*offs[ids][:,None]);Fs.extend([[k+mp[v] for v in f] for f in fs]);mi.extend([m]*len(fs))
        FT=[f for f,g_ in zip(h.F,h.G) if g_=='helper-tights'];FB=[f for f,g_ in zip(h.F,h.G) if g_=='body']
        c=lambda f,a:np.mean([a[v] for v in f])
        wob=.006*np.sin(V[:,1]*38+V[:,0]*21)+.005*np.sin(V[:,2]*47+V[:,0]*30)
        shirt=[f for f in FT if (all(torso[v] or isarm[v] or isleg[v] for v in f) and V[f,1].mean()>hipy-.10 and not(isarm[f].any() and c(f,A_)>.72) and not(isfore[f].any()) and V[f,1].mean()<h.head['Neck'][1]+.075)]
        shorts=[f for f in FT if V[f,1].mean()<hipy+.10 and c(f,U_)<.80 and not isarm[f].any() and not isfore[f].any() and not islow[f].any()]
        socks=[f for f in FT if (islow[f].any() or isfoot[f].any()) and c(f,L_)>.16 and c(f,L_)<.97 and V[f,1].mean()>.085]
        boots=[f for f in FT if V[f,1].mean()<=.10]
        if not boots: boots=[f for f in FB if V[f,1].mean()<=.10]
        o1=.020+wob+np.where(isarm,.012+.022*np.clip(A_,0,1),0)+np.where(torso|isleg,.022*np.clip((h.head['Spine1'][1]-V[:,1])/.45,0,1.2),0)
        o2=.012+wob*.8+.045*np.clip(U_,0,1)**1.2;o3=np.full(len(V),.004);o4=np.full(len(V),.009)
        def vis(f):
            y=V[f,1].mean()
            if ishead[f].any() or y>h.head['Neck'][1]+.03: return True
            if isfore[f].any(): return True
            if isarm[f].any(): return c(f,A_)>.55
            if isleg[f].any() or islow[f].any(): return c(f,U_)>.6 and c(f,L_)<.24
            return False
        skin=[f for f in FB if vis(f) and not(pov and (ishead[f].any() or V[f,1].mean()>h.head['Neck'][1]-.02))]
        part(skin,np.zeros(len(V)),0);part(shirt,o1,1);part(shorts,o2,2);part(socks,o3,3);part(boots,o4,4)
        if not pov:
            ey_=h.eye;top=V[:13380,1].max()
            hairf=[f for f in FB if ishead[f].any() and ((V[f,1].mean()>top-.075+.055*np.clip((V[f,2].mean()-ey_[2]+.05)/.05,0,1)) or (V[f,2].mean()<ey_[2]-.085 and V[f,1].mean()>ey_[1]-.055)) and np.abs(V[f,0]).max()<.088]
            part(hairf,.010+.006*np.sin(V[:,0]*160)*np.sin(V[:,1]*140+V[:,2]*90),5)
            part([f for f,g_ in zip(h.F,h.G) if g_ in('helper-l-eye','helper-r-eye')],np.zeros(len(V)),6)
            for f in range(len(Fs)):
                if mi[f]==6:
                    q=np.array([V[SRC[v]] for v in Fs[f]]).mean(0); cx=.5*(V[14598:14670]+V[14670:14742]*0).mean() if 0 else (V[14598:14670].mean(0) if q[0]>0 else V[14670:14742].mean(0))
                    if q[2]-cx[2]>.0105*sc: mi[f]=7
        s.src=np.array(SRC);s.off=np.array(OFF);s.n=len(s.src);km=KM[p.kit]
        s.o=mesh(p.name,V[s.src],Fs,[SK[3] if p.race=='african' else SK[i%3],km[0],km[1],km[2],BT[i%5],HM[i%3],eye,iris],mi,True)
        a=s.o.data.attributes.new('rest','FLOAT_VECTOR','POINT');a.data.foreach_set('vector',(V[s.src]*1.0).astype(np.float32).ravel());s.o.data.attributes.new('velocity','FLOAT_VECTOR','POINT')
        s.dom=[h.bones.index(b) for b in dom[s.src]]
        st=np.array([RIG.stride(v) for v in p.v]);s.ph=np.cumsum(p.v/FPS/st)+(p.seed*.37)%1 if p.v.max()>0 else np.zeros(N)
        s.cache={}
    def verts(s,i):
        i=max(0,min(N-1,i))
        if i in s.cache:return s.cache[i]
        p=s.p;P,hh=RIG.pose(s.ph[i],p.v[i],p.cr[i]);J=RIG.J;lat=[1,0,0]
        for (tl,leg) in p.lunge:
            u=math.exp(-((t[i]-tl)/.17)**2)
            if u>.02:
                sg=1 if leg=='Left' else -1;oth='Right' if leg=='Left' else 'Left'
                P[J[leg+'UpLeg']]=ax(lat,-.75*u)@ax([0,0,1],.35*sg*u)@P[J[leg+'UpLeg']];P[J[leg+'Leg']]=blend(P[J[leg+'Leg']][None],np.eye(3)[None],.8*u)[0];P[J[oth+'Leg']]=P[J[oth+'Leg']]@ax(lat,.35*u);P[J['LowerBack']]=ax(lat,.25*u)@P[J['LowerBack']]
        if p.name=='messi':
            x=t[i]-SHOT  # golpeo con la izquierda
            back=math.exp(-((x+.16)/.10)**2);fw=1/(1+math.exp(-(x+.02)/.025))*math.exp(-max(0,x-.12)/.22);u=max(back,fw)
            if u>.02:
                P[J['LeftUpLeg']]=blend(P[J['LeftUpLeg']][None],ax(lat,.75*back/max(u,1e-6)*(1-fw)-1.0*fw)[None],u)[0];P[J['LeftLeg']]=blend(P[J['LeftLeg']][None],ax(lat,1.5*back*(1-fw)+.12)[None],u)[0]
                P[J['RightUpLeg']]=blend(P[J['RightUpLeg']][None],ax(lat,-.25)[None],u)[0];P[J['RightLeg']]=blend(P[J['RightLeg']][None],ax(lat,.4)[None],u)[0]
        dive=0
        if p.name=='portero':
            u=np.clip((t[i]-(SHOT+.12))/.42,0,1);dive=u*u*(3-2*u);am=np.clip((t[i]-8)/1,0,1)
            for sd,sg in(('Left',1),('Right',-1)): P[J[sd+'Arm']]=blend(P[J[sd+'Arm']][None],(ax([0,0,1],sg*(-.55*(1-dive)+(1.25 if sg>0 else .9)*dive))@ax([0,1,0],-sg*.5))[None],am)[0];P[J[sd+'ForeArm']]=blend(P[J[sd+'ForeArm']][None],ax([0,1,0],-sg*.35*(1-dive))[None],am)[0]
        V=s.b.skin(P);yw=p.yaw[i]
        low=V[:13380,1].min();fl=0 if p.v[i]<2.5 else max(0,(hh-RIG.run[1].min())*.8-.0)*.55
        V[:,1]-=low;ey=s.b.eyep.copy();ey[1]-=low;V[:,1]+=fl*.5;ey[1]+=fl*.5
        Mh=s.b.M['Head']
        O=s.off
        MM=np.array([s.b.M[b] for b in s.b.h.bones])[s.dom];X=V[s.src]+np.einsum('nij,nj->ni',MM,O)
        if dive>0:
            a=(1.25*dive)*DS;Rz=ax([0,0,1],-a);X=X@Rz.T;X[:,1]+=.12*dive+.35*math.sin(math.pi*min(1,dive*.9))*.6;X[:,0]+=.75*dive*DS;X[:,1]-=min(0,X[:,1].min())
        f=np.array([math.cos(yw),math.sin(yw)]);l=np.array([-f[1],f[0]])
        tr=lambda Q:np.c_[Q[:,2:3]*f+Q[:,0:1]*l+p.xy[i],Q[:,1]]
        r=(tr(X),tr(ey[None])[0]);s.cache[i]=r
        for k in[k for k in s.cache if k<i-2]:del s.cache[k]
        return r
    def set(s,i):
        a=s.verts(i-1)[0] if i else s.verts(i)[0];c=s.verts(i+1)[0];V=s.verts(i)[0];me=s.o.data
        me.vertices.foreach_set('co',V.astype(np.float32).ravel());me.attributes['velocity'].data.foreach_set('vector',((c-a)*FPS/2).astype(np.float32).ravel());me.update()
MATE=os.environ.get('VIEW')=='mate'
VP=ME
if MATE:
    VP=PL.P('companero','B',[(0,2,-24),(3,14,-25),(5,24.5,-24),(6.5,30.3,-20.8),(7.2,32.3,-17.6),(8,35.0,-14.2),(9,37.6,-11.0),(10.35,39.4,-9.3),(11.5,40.4,-8.6),(12.4,41,-8.2)],seed=20,h=1.76);VP.finish(ball)
    q=np.arctan2(ME.xy[:,1]-VP.xy[:,1],ME.xy[:,0]-VP.xy[:,0]);q=np.unwrap(q);VP.yaw=q
ME.h=1.72;ME.race='caucasian';ME.seed=0;ME.lunge=();pov=Player(VP,0,True);PS=[Player(p,i+1) for i,p in enumerate(pl+([ME] if MATE else []))if not(MATE and p.name in('SanJose','Rakitic'))]
# ---------- balon
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=.11);bo=bpy.context.object;V=np.array([v.co for v in bo.data.vertices])/.11
ph=(1+5**.5)/2;IC=np.array([(0,a,b*ph) for a in(-1,1) for b in(-1,1)]+[(a,b*ph,0) for a in(-1,1) for b in(-1,1)]+[(b*ph,0,a) for a in(-1,1) for b in(-1,1)])/math.sqrt(1+ph*ph);dt=np.sort(V@IC.T,1)[:,::-1]
c=np.tile([.80,.80,.78],(len(V),1));c[(dt[:,0]>.945)]=(.78,.30,.02);c[(dt[:,0]>.965)]=(.02,.05,.25);c[np.abs(dt[:,0]-dt[:,1])<.02]=(.25,.25,.25)
at_=bo.data.attributes.new('col','FLOAT_COLOR','POINT');at_.data.foreach_set('color',np.c_[c,np.ones(len(V))].astype(np.float32).ravel());bm,nt,b=mat('ball',rough=.3,spec=.5);a=attr(nt,'col');nt.links.new(a.outputs[0],b.inputs['Base Color']);bo.data.materials.append(bm);[setattr(p,'use_smooth',True) for p in bo.data.polygons]
rot=np.eye(3);bo.rotation_mode='QUATERNION';dB=np.diff(ball,axis=0,prepend=ball[:1]);from scipy.spatial.transform import Rotation as Ro
for i in range(N):
    d=dB[i];rot=Ro.from_rotvec(np.array([-d[1],d[0],0])/.11*.8).as_matrix()@rot;q=Ro.from_matrix(rot).as_quat();bo.location=ball[i];bo.rotation_quaternion=(q[3],*q[:3]);bo.keyframe_insert('location',frame=i);bo.keyframe_insert('rotation_quaternion',frame=i)
# ---------- camara = ojos
from scipy.ndimage import gaussian_filter1d as gf
eyes=np.array([pov.verts(i)[1] for i in range(N)]);pov.cache.clear();sm=gf(eyes,5,axis=0,mode='nearest');E_=sm+(eyes-sm)*.55;E_[:,2]=gf(E_[:,2],.8)
f=np.c_[np.cos(VP.yaw),np.sin(VP.yaw)];E_[:,:2]+=f*.06
near=np.array([52.5,-2.6,.9]);fwd=ME.xy+f*7;w=np.interp(t,[0,.4,1.2,2,5,5.6,6.5,7.2,8.6,9.2,9.7,10.2,10.5,12.4],[.35,.3,.45,.25,.3,.55,.5,.25,.3,.45,.2,.45,.05,0]);wg=np.interp(t,[7,8.6,9.4,9.8,10.35,10.6,12.4],[0,.35,.3,.8,.75,1,1])
tg=np.c_[fwd,np.full(N,1.15)];tg=tg*(1-wg[:,None])+near*wg[:,None];
def ya(v):return np.unwrap(np.arctan2(v[:,1],v[:,0]))
d1=tg-E_;d2=ball-E_;y1=ya(d1);y2=ya(d2);y2=y1+np.angle(np.exp(1j*(y2-y1)));p1=np.arctan2(d1[:,2],np.linalg.norm(d1[:,:2],axis=1));p2=np.arctan2(d2[:,2],np.linalg.norm(d2[:,:2],axis=1))
DU=np.zeros(N)
for p,a,b_,g_ in((pl[0],-1,1.75,.8),(pl[1],4.6,5.9,.6),(pl[2],5.9,6.9,.55),(pl[3],8.0,10.0,.5)):
    q=np.arctan2(p.xy[:,1]-E_[:,1],p.xy[:,0]-E_[:,0]);DU+=np.angle(np.exp(1j*(q-y1)))*g_*np.clip((t-a)/.5,0,1)*np.clip((b_-t)/.35,0,1)
DU=np.clip(DU,-.7,.7)
yaw=gf(y1+(y2-y1)*w*.35+DU,5);pit=gf(np.radians(-21)*np.interp(t,[0,9.2,10.3,10.8],[1,1,.8,.3])+p1*.5+(p2-p1)*w*.45,4)
if MATE:
    tm=np.c_[ME.xy,np.full(N,1.0)]*.62+np.c_[ball[:,:2],np.full(N,.5)]*.38;w3=np.interp(t,[6,8.5,10.3,10.7],[.0,.05,.15,.6])[:,None];tm=tm*(1-w3)+np.array([52.5,-1.5,1.0])*w3;d1=tm-E_
    yaw=gf(ya(d1),4)-.03;pit=gf(np.arctan2(d1[:,2],np.linalg.norm(d1[:,:2],axis=1)),6)-math.radians(9)
nz=lambda s,a:gf(rng.normal(0,1,N),s)*a*math.sqrt(s*3.5)
amp=.3+np.clip(VP.v/8,0,1);dz=(eyes-sm)[:,2];pit+=nz(2,.007)*amp-gf(dz,1)*.35;yaw+=nz(3,.010)*amp;rol=gf(np.gradient(yaw)*FPS,5)*-.05+nz(3,.010)*amp+np.sin(2*np.pi*pov.ph)*.018*np.clip(VP.v/6,0,1)
cam=bpy.data.cameras.new('c');cam.sensor_fit='VERTICAL';cam.angle=math.radians(74 if MATE else 84);cam.clip_start=.12;cam.clip_end=400;co=bpy.data.objects.new('c',cam);S.collection.objects.link(co);S.camera=co;co.rotation_mode='QUATERNION'
from mathutils import Matrix,Quaternion;pq=None
for i in range(N):
    F_=np.array([math.cos(pit[i])*math.cos(yaw[i]),math.cos(pit[i])*math.sin(yaw[i]),math.sin(pit[i])]);r=np.cross(F_,[0,0,1]);r/=np.linalg.norm(r);u=np.cross(r,F_);cr,sr=math.cos(rol[i]),math.sin(rol[i]);r,u=r*cr+u*sr,u*cr-r*sr
    q=Matrix(np.stack([r,u,-F_],1).tolist()).to_quaternion()
    if pq and q.dot(pq)<0:q=-q
    pq=q;co.location=E_[i];co.rotation_quaternion=q;co.keyframe_insert('location',frame=i);co.keyframe_insert('rotation_quaternion',frame=i)
# ---------- render
S.render.engine='CYCLES';C=S.cycles;C.device='CPU';C.samples=SPP;C.use_adaptive_sampling=True;C.adaptive_threshold=.05;C.use_denoising=True;C.denoiser='OPENIMAGEDENOISE';C.max_bounces=3;C.diffuse_bounces=2;C.glossy_bounces=1;C.transmission_bounces=1;C.sample_clamp_indirect=3;C.use_light_tree=True;C.caustics_reflective=C.caustics_refractive=False
try:C.denoising_quality='FAST';C.denoising_prefilter='FAST'
except Exception as e:print(e)

for m_ in bpy.data.materials:
    try:m_.cycles.emission_sampling='NONE'
    except Exception as e:print(e)
if os.environ.get('FAST','1')=='1': C.max_bounces=1;C.diffuse_bounces=1;C.glossy_bounces=1;C.use_light_tree=False;S.world.node_tree.nodes['Background'].inputs[1].default_value=2.5
S.render.use_persistent_data=True;S.render.use_motion_blur=True;S.render.motion_blur_shutter=.4;S.render.resolution_x=W;S.render.resolution_y=W*16//9;S.render.fps=30;S.render.threads_mode='FIXED';S.render.threads=int(os.environ.get('TH','4'))
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=float(os.environ.get('EXPO','0'));S.render.image_settings.file_format='JPEG';S.render.image_settings.quality=96
if os.environ.get('NOCR'):
    for q in'BR':bpy.data.objects['crowd'+q].hide_render=True
if os.environ.get('NOSH'):bpy.data.objects['ground'].data.materials[0]=lm
if os.environ.get('NOGR'):tiles.clear();grass=lambda *a:[setattr(o,'hide_render',True) for o in GR]
if os.environ.get('NODN'):C.use_denoising=False
if os.environ.get('NOMB'):S.render.use_motion_blur=False
os.makedirs(OUT,exist_ok=True)
for i in FR:
    fn=f'{OUT}/{i:04d}.jpg'
    if os.path.exists(fn):continue
    t0=time.time();S.frame_set(i);pov.set(i);[p.set(i) for p in PS];grass(*E_[i,:2],yaw[i]);S.render.filepath=fn;print('prep',round(time.time()-t0,2));bpy.ops.render.render(write_still=True);print('F',i,round(time.time()-t0,1),flush=True)
