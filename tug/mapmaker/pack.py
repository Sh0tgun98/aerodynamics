# Pack one field into nzcg.js or lakestn.js: python3 pack.py <taupo|lake>, after every part of mk.py
import sys;k=sys.argv[1];sys.argv=['x',k,'none']
from mk import *
import struct
H=[np.array(h,float) for h in np.load(k+'_H.npy',allow_pickle=True)];el=None
L=[(a,b,c,int(d),int(e),s) for a,b,c,d,e,s in LV]
i0,j0=round(-L[0][0]/2.5),round(-L[0][1]/2.5);el=float(H[0][j0,i0]);H=[h-el for h in H]
h0=ni.gaussian_filter(H[0],.7);H[0]=h0
# lakes are level
for (m,lvl),q in zip(np.load(k+'_W.npy',allow_pickle=True),(3,4)):
    c=m[::4,::4]
    for v in lvl:
        if v is not None: w=c&(abs(H[q]+el-v)<1.5);H[q][w]=v-el
# the edge of each grid sits exactly on the coarser grid around it, so there are no cracks
def tri(q,x,z):
    x0,z0,g,nx,nz,_=L[q];u,v=(x-x0)/g,(z-z0)/g;i,j=min(int(u),nx-2),min(int(v),nz-2);u-=i;v-=j;h=H[q]
    return h[j,i]+u*(h[j,i+1]-h[j,i])+v*(h[j+1,i]-h[j,i]) if u+v<=1 else h[j+1,i+1]+(1-u)*(h[j+1,i]-h[j+1,i+1])+(1-v)*(h[j,i+1]-h[j+1,i+1])
for q in range(3,-1,-1):
    x0,z0,g,nx,nz,_=L[q]
    for j in range(nz):
        for i in ((range(nx)) if j in(0,nz-1) else (0,nx-1)): H[q][j,i]=tri(q+1,x0+i*g,z0+j*g)
b64=lambda b:base64.b64encode(b).decode()
lv=[]
for q,(x0,z0,g,nx,nz,s) in enumerate(L):
    v=np.round(H[q]/s);assert abs(v).max()<32767,(q,abs(v).max());lv.append(dict(x0=x0,z0=z0,gs=g,nx=nx,nz=nz,s=s,h=b64(v.astype('<i2').tobytes())))
# water: one bit per cell, a little wider than the lake; the shore itself comes from the ground height
W=[];pk=[]
for (m,lvl),(x0,z0,g,nx,nz,s) in zip(np.load(k+'_W.npy',allow_pickle=True),L[3:]):
    m=ni.binary_opening(m,iterations=1);d=ni.binary_dilation(m,iterations=3);c=np.zeros((nz,nx),bool)
    # a cell is a corner sample: near the lake
    c=d[::4,::4][:nz,:nx];W.append(dict(x0=x0,z0=z0,gs=g,nx=nx,nz=nz,b=b64(np.packbits(c.ravel().astype(np.uint8),bitorder='little').tobytes())));pk.append([None if v is None else round(v-el,2) for v in lvl]);print('water cells',c.sum(),pk[-1])
lks=sorted({p[i] for p in pk for i in range(len(p)) if p[i] is not None})
# objects
h=np.load(k+'_h.npy');p=np.load(k+'_p.npy').astype(float);r,gn,b=p;ox,oz=-1200,z1
veg=(gn-(r+b)/2)>6;lap=abs(h-ni.median_filter(h,5));rough=ni.uniform_filter(lap,5)
bm=(h>2.0)&(rough<.55)&(h<14);bm=ni.binary_opening(bm,np.ones((3,3)),iterations=1);lb,n=ni.label(bm);bld=[];used=np.zeros(h.shape,bool)
for i,sl in enumerate(ni.find_objects(lb),1):
    m=lb[sl]==i;A=m.sum()
    if A<24 or A>9000:continue
    yy,xx=np.nonzero(m);X=xx+sl[1].start;Z=yy+sl[0].start;best=None
    for an in range(0,90,2):
        c,s=math.cos(an*D if 0 else math.radians(an)),math.sin(math.radians(an));u=X*c+Z*s;v=-X*s+Z*c;a=(np.ptp(u)+1)*(np.ptp(v)+1)
        if best is None or a<best[0]:best=(a,an,(u.max()+u.min())/2,(v.max()+v.min())/2,(np.ptp(u)+1)/2,(np.ptp(v)+1)/2)
    a,an,cu,cv,hu,hv=best;hh=h[Z,X];bright=np.median((r+gn+b)[Z,X])/3;gr=np.median((gn-(r+b)/2)[Z,X])
    if A/a<.68 or gr>7 or min(hu,hv)<2.2 or bright<(85 if k=='taupo' else 118) or np.median(rough[Z,X])>.42 or max(hu,hv)/min(hu,hv)>9:continue
    t=math.radians(an);cx=cu*math.cos(t)-cv*math.sin(t);cz=cu*math.sin(t)+cv*math.cos(t)
    if hv>hu:hu,hv,an=hv,hu,an-90
    ev,rg=np.percentile(hh,25),np.percentile(hh,93);col=[int(np.clip(np.median(q[Z,X])*1.08,0,255)) for q in (r,gn,b)]
    bld.append([round(float(cx)+ox+.5,1),round(float(cz)+oz+.5,1),round(float(hu),1),round(float(hv),1),int(an),round(float(ev),1),round(float(max(rg,ev+.3)),1),col[0]<<16|col[1]<<8|col[2]]);used[Z,X]=1

if k=='taupo':
    # the gliding club's own sheds, measured off the 10 cm photo: E, N, width, length, arched roof, wall colour aside
    bld=[b for b in bld if not(40<b[0]<150 and -70<b[1]<50)];a=math.radians(67)
    for E,N,w,l,ar,col in [(1872641,5715592,10,23,1,0xc9d2d4),(1872654,5715583,10,19,1,0xb9d0d2),(1872658,5715597,14,11,0,0xa8735a),(1872665,5715579,11,20,0,0xe9ebe8),(1872682,5715588,11,21,1,0xa9c6c8),(1872707,5715588,14,15,0,0xe4e8e6),(1872734,5715545,10,20,1,0xb4cdd0),(1872738,5715533,16,8,0,0xe4e8e6),(1872747,5715538,9,19,1,0xb4cdd0),(1872759,5715529,11,24,1,0xb4cdd0)]:
        e,n=E-M[k]['E'],N-M[k]['N'];x=e*math.cos(a)-n*math.sin(a);z=-e*math.sin(a)-n*math.cos(a);q=h[int(z-oz)-3:int(z-oz)+4,int(x-ox)-3:int(x-ox)+4];H1=float(np.clip(np.median(q),3.2,6.5));print('shed',round(x),round(z),round(H1,1))
        L2,W2=max(w,l)/2,min(w,l)/2;an=56 if l>=w else -34;bld.append([round(x,1),round(z,1),L2,W2,an,round(H1*(.35 if ar else .72),1),round(H1*1.05,1),col]+([1] if ar else []));used[int(z-oz)-12:int(z-oz)+13,int(x-ox)-12:int(x-ox)+13]|=h[int(z-oz)-12:int(z-oz)+13,int(x-ox)-12:int(x-ox)+13]<6.5
used=ni.binary_dilation(used,iterations=3)
sheds=[]
for x,z,hu,hv,an,ev,rg,c,*_ in bld:
    if math.hypot(x,z)<700 or abs(x)<350 and L[0][1]<z<200:
        t=math.radians(an);hx=abs(hu*math.cos(t))+abs(hv*math.sin(t));hz=abs(hu*math.sin(t))+abs(hv*math.cos(t));q=(hu*hv/(hx*hz))**.5;sheds.append([round(x),round(z),round(hx*q,1),round(hz*q,1),rg])
g=ni.gaussian_filter(np.where(used,0,h),.8);T=[];mx=(ni.maximum_filter(g,5)==g)&(g>2.2)&~used;zz,xx=np.nonzero(mx);o=np.argsort(-g[zz,xx]);taken=np.zeros(h.shape,bool);lum=ni.uniform_filter(p.mean(0),5);mid=(L[0][1]+L[0][3])/2
for q in o:
    if abs(xx[q]+ox)<48 and L[0][1]<zz[q]+oz<90:continue
    z,x=zz[q],xx[q]
    if taken[z,x]:continue
    hh=float(h[max(0,z-1):z+2,max(0,x-1):x+2].max());wx,wz=x+ox,z+oz;d=max(abs(wx),abs(wz-mid)-900,0);rr=np.clip(hh*.2+.9,1.4,5.5);sp=rr*(1.35 if d<450 else 2.1 if d<750 else 2.9);ri=int(math.ceil(sp))
    Zs,Xs=np.ogrid[-ri:ri+1,-ri:ri+1];a0,a1,b0,b1=max(0,z-ri),min(2400,z+ri+1),max(0,x-ri),min(2400,x+ri+1);taken[a0:a1,b0:b1]|=((Zs*Zs+Xs*Xs)<=sp*sp)[a0-z+ri:a1-z+ri,b0-x+ri:b1-x+ri]
    con=hh>8 and lum[z,x]<(78 if k=='taupo' else 0);rr*=1. if d<450 else 1.35 if d<750 else 1.7
    T.append((wx+.5,wz+.5,hh,0 if con else 1,float(min(rr,9))))
print(k,'el',el,'trees',len(T),'conifers',sum(t[3]==0 for t in T),'bld',len(bld),'sheds',len(sheds))
T=T[:12000];T.sort(key=lambda t:(t[0]//100,t[1]))
tb=b''.join(struct.pack('<hhBB',round(x*8),round(z*8),min(255,round(hh*5)),min(127,round(rr/.08))<<1|t) for x,z,hh,t,rr in T)
# the runway corridor and what stands in it
print('tall things by the strip:',[(round(t[0]),round(t[1]),round(t[2],1)) for t in T if abs(t[0])<62 and L[0][1]<t[1]<130][:40]);print('bld near',[b[:7] for b in bld if abs(b[0])<160 and L[0][1]<b[1]<200])
prof=[(round(-L[0][1]-j*2.5),round(float(H[0][j,i0]),2)) for j in range(0,L[0][4],40)];print(prof)
img={}
far=np.load(k+'_far.npy').astype(float);out=np.load(k+'_out.npy').astype(float);S=1024;a=384;ov=out[:,a:a+256,a:a+256];f=np.stack([np.asarray(Image.fromarray(c.astype(np.uint8)).resize((256,256),Image.BOX),float) for c in far])
for c in range(3):
    sd=min(1.0,f[c].std()/ov[c].std());out[c]=(out[c]-ov[c].mean())*sd+f[c].mean()
e=dict(near=(2048,62),mid=(2048,50),far=(1536,50),out=(1024,50))
for n,(s,q) in e.items():
    A=(out if n=='out' else np.load(f'{k}_{n}.npy')).clip(0,255).astype(np.uint8).transpose(1,2,0);B=io.BytesIO();Image.fromarray(A).save(B,'webp',quality=q,method=6);img[n]=B.getvalue();print(n,len(B.getvalue())//1000,'KB',end=' ')
d=dict(el=round(el,1),lks=lks,wat=W,trees=b64(tb),bld=bld,sheds=sheds,mtns=[],lv=lv)
id={'taupo':'nzcg','lake':'lakestn'}[k]
js="(function(w){const d="+json.dumps(d,separators=(',',':'))+";\nconst i={"+','.join(f"{n}:'data:image/webp;base64,{b64(v)}'" for n,v in img.items())+"};\n(w.MAPS=w.MAPS||{})."+id+"=d;d.img=i;})(typeof window==='undefined'?globalThis:window);\n"
open(id+'.js','w').write(js);print('\n',id,len(js)//1000,'KB')
