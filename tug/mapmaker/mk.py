# Fetch one part of one field: python3 mk.py <taupo|lake> <near|mid|far|out|dem|obj>. Parts can run side by side
import sys,base64,json,io
from rot import *
from scipy import ndimage as ni
k=sys.argv[1];part=sys.argv[2]
M['taupo'].update(E=1872630+20*math.cos(math.radians(67)),N=5715690-20*math.sin(math.radians(67)))
NZ=lambda n:('nz-imagery',n+'/rgb')
SAT=(NZ('new-zealand/new-zealand_2024-2025_10m'),1,'')
CFG={'taupo':dict(L0=(-60,-975,60,135),z1=-1650,im=[(NZ('waikato/waikato_2026_0.2m'),10,5000),(NZ('waikato/waikato_2021-2023_0.3m'),10,5000),(NZ('bay-of-plenty/bay-of-plenty_2023-2024_0.2m'),10,5000)],lakes=[(1866000,5708000)]),
 'lake':dict(L0=(-60,-1605,60,120),z1=-1950,im=[(NZ('tasman/tasman_2020_0.3m'),10,5000),(NZ('marlborough/marlborough_2021-2022_0.25m'),10,5000)],lakes=[(1586500,5368500),(1569874,5366915)])}[k]
D1=[(DEM,1,''),(('nz-elevation','new-zealand/new-zealand-contour/dem_8m'),1,'')]
z1=CFG['z1'];LV=[(CFG['L0'][0],CFG['L0'][1],2.5,(CFG['L0'][2]-CFG['L0'][0])/2.5+1,(CFG['L0'][3]-CFG['L0'][1])/2.5+1,.0025),(-1200,z1,15,161,161,.01),(-3960,z1-2760,40,199,199,.05),(-12000,z1-10800,120,201,201,.1),(-48000,z1-46800,600,161,161,.1)]
TB=dict(near=(-1200,z1,2400,2048),mid=(-3960,z1-2760,7920,2048),far=(-12000,z1-10800,24000,1536),out=(-48000,z1-46800,96000,1024))
if part in TB:
    x0,z0,S,n=TB[part];st=S/n;a=grab(k,x0+st/2,z0+st/2,n,n,st,CFG['im']+[SAT] if part!='out' else [SAT],0,0,3,pre=max(st,10) if part=='out' else st)
    np.save(f'{k}_{part}.npy',np.clip(a,0,255).astype(np.uint8));Image.fromarray(np.clip(a,0,255).astype(np.uint8).transpose(1,2,0)).resize((1000,1000)).save(f'{k}_{part}.png');print(k,part,'black',float((a.sum(0)<3).mean()))
if part=='dem':
    H=[]
    for x0,z0,g,nx,nz,s in LV:
        nx,nz=int(nx),int(nz);pre=max(1,g/2);H.append(grab(k,x0,z0,nx,nz,g,D1,0,0,1,pre=pre)[0]);print(g,H[-1].min(),H[-1].max(),(H[-1]<-50).sum())
    np.save(k+'_H.npy',np.array(H,dtype=object),allow_pickle=True)
    # lakes: flood out from a point on the water
    wm=[]
    for (x0,z0,g,nx,nz,s) in LV[3:]:
        nx,nz=int(nx),int(nz);r=g/4;A=grab(k,x0,z0,(nx-1)*4+1,(nz-1)*4+1,r,D1,0,0,1,pre=r)[0];m=np.zeros(A.shape,bool);lv=[]
        for E,N in CFG['lakes']:
            a=math.radians(M[k]['ax']);e,n=E-M[k]['E'],N-M[k]['N'];x=e*math.cos(a)-n*math.sin(a);z=-e*math.sin(a)-n*math.cos(a);i,j=round((x-x0)/r),round((z-z0)/r)
            if 0<=i<A.shape[1] and 0<=j<A.shape[0]:
                q=np.median(A[max(0,j-1):j+2,max(0,i-1):i+2]);lb,_=ni.label(abs(A-q)<.9);w=lb==lb[j,i];m|=w;lv.append(float(q));print('lake',g,q,w.sum()*r*r/1e6,'km2')
            else: lv.append(None)
        wm.append((m,lv))
    np.save(k+'_W.npy',np.array(wm,dtype=object),allow_pickle=True)
if part=='obj':
    x0,z0=-1200,z1;h=grab(k,x0,z0,2400,2400,1,[(DSM,1,'')],0,0,1)[0]-grab(k,x0,z0,2400,2400,1,[(DEM,1,'')],0,0,1)[0];h[abs(h)>80]=0
    np.save(k+'_h.npy',h.astype(np.float32));p=grab(k,x0,z0,2400,2400,1,CFG['im'],0,0,3);np.save(k+'_p.npy',p.astype(np.uint8));print('obj',(h>2).mean(),h.max())
    Image.fromarray(np.clip(h*12,0,255).astype(np.uint8)).resize((1200,1200)).save(k+'_h.png')
