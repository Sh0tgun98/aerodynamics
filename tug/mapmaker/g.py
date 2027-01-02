# Read LINZ's open elevation and aerial photo tiles straight from their public store
import os,rasterio,numpy as np,math
from rasterio.windows import from_bounds
from rasterio.enums import Resampling
from pyproj import Transformer
from concurrent.futures import ThreadPoolExecutor
os.environ.update(AWS_NO_SIGN_REQUEST='YES',AWS_REGION='ap-southeast-2',GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tiff',GDAL_HTTP_MAX_RETRY='3',GDAL_CACHEMAX='512')
TR=Transformer.from_crs(4326,2193,always_xy=True);INV=Transformer.from_crs(2193,4326,always_xy=True)
ROWS=[a+b for a in 'ABC' for b in 'ABCDEFGHJKLMNPQRSTUVWXYZ'];R0=ROWS.index('AS')
def sheets(x0,y0,x1,y1,div):
    W,H=24000/div,36000/div;o=[]
    for i in range(math.floor((x0-1492000)/W),math.floor((x1-1492000)/W)+1):
        for j in range(math.floor((6234000-y1)/H),math.floor((6234000-y0)/H)+1):
            o.append((ROWS[R0+j//div]+str(21+i//div),j%div+1,i%div+1))
    return o
def url(p,s,r,c,div,sc): return f'https://{p[0]}.s3-ap-southeast-2.amazonaws.com/{p[1]}/2193/'+(f'{s}.tiff' if div==1 else f'{s}_{sc}_{r:02d}{c:02d}.tiff')
def read(p,b,res,div,sc,bands=1,rs=Resampling.average):
    x0,y0,x1,y1=b;w,h=round((x1-x0)/res),round((y1-y0)/res);out=np.full((bands,h,w),np.nan,np.float32);miss=[]
    def one(t):
        try: d=rasterio.open('/vsicurl/'+url(p,*t,div,sc))
        except Exception as e: return t
        B=d.bounds;a=(max(x0,B.left),max(y0,B.bottom),min(x1,B.right),min(y1,B.top))
        if a[2]-a[0]<res/2 or a[3]-a[1]<res/2:return
        c0,c1=round((a[0]-x0)/res),round((a[2]-x0)/res);r0,r1=round((y1-a[3])/res),round((y1-a[1])/res)
        if c1<=c0 or r1<=r0:return
        m=d.read(list(range(1,bands+1)),window=from_bounds(*a,d.transform),out_shape=(bands,r1-r0,c1-c0),resampling=rs,masked=True,boundless=False)
        q=m.astype(np.float32).filled(np.nan);z=out[:,r0:r1,c0:c1];np.copyto(z,q,where=~np.isnan(q))
    with ThreadPoolExecutor(12) as ex: miss=[t for t in ex.map(one,sheets(x0,y0,x1,y1,div)) if t]
    return out,miss
