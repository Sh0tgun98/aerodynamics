from g import *;from PIL import Image,ImageDraw
from scipy.ndimage import map_coordinates,gaussian_filter
M={'taupo':dict(E=1872630,N=5715690,ax=67.0),'lake':dict(E=1579560,N=5376390,ax=308.4)}
DEM=('nz-elevation','new-zealand/new-zealand/dem_1m');DSM=('nz-elevation','new-zealand/new-zealand/dsm_1m')
def grab(k,x0,z0,w,h,st,src,div,sc,bands=1,pre=None):
    """sample on the sim grid: points x0+i*st, z0+j*st (w by h points)"""
    m=M[k];a=math.radians(m['ax']);X,Z=np.meshgrid(x0+np.arange(w)*st,z0+np.arange(h)*st)
    E=m['E']+X*math.cos(a)-Z*math.sin(a);N=m['N']-X*math.sin(a)-Z*math.cos(a)
    r=pre or st;b=[math.floor((E.min()-4*r)/r)*r,math.floor((N.min()-4*r)/r)*r,math.ceil((E.max()+4*r)/r)*r,math.ceil((N.max()+4*r)/r)*r]
    srcs=src if isinstance(src,list) else [(src,div,sc)];out=None
    for s,d,c in srcs:
        A,ms=read(s,b,r,d,c,bands)
        out=A if out is None else np.where(np.isnan(out),A,out)
        if not np.isnan(out).any():break
    u=(E-b[0])/r-.5;v=(b[3]-N)/r-.5
    return np.stack([map_coordinates(np.nan_to_num(q,nan=-9999 if bands==1 else 0),[v,u],order=1,mode='nearest') for q in out])
IM={'taupo':[(('nz-imagery','waikato/taupo_2025_0.1m/rgb'),10,5000),(('nz-imagery','waikato/waikato_2026_0.2m/rgb'),10,5000),(('nz-imagery','waikato/waikato_2021-2023_0.3m/rgb'),10,5000)],'lake':[(('nz-imagery','tasman/tasman_2020_0.3m/rgb'),10,5000)]}
def show(k,x0,z0,w,h,st,n,gr=100):
    a=grab(k,x0,z0,w,h,st,IM[k],0,0,3);im=Image.fromarray(np.clip(a,0,255).astype(np.uint8).transpose(1,2,0));d=ImageDraw.Draw(im)
    for q in range(math.ceil(x0/gr),int((x0+w*st)//gr)+1):d.line([((q*gr-x0)/st,0),((q*gr-x0)/st,h)],fill=(255,0,0) if q==0 else (255,255,0));d.text(((q*gr-x0)/st+2,2),str(q*gr),fill=(255,255,0))
    for q in range(math.ceil(z0/gr),int((z0+h*st)//gr)+1):d.line([(0,(q*gr-z0)/st),(w,(q*gr-z0)/st)],fill=(255,255,0));d.text((2,(q*gr-z0)/st+2),str(q*gr),fill=(255,255,0))
    im.save(n+'.png')
