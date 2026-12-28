import numpy as np,math,io,sys,urllib.request,concurrent.futures as cf
from PIL import Image
def tile(z,x,y):
    import os
    f=f't_{z}_{x}_{y}.png'
    if not os.path.exists(f): open(f,'wb').write(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',timeout=40).read())
    a=np.asarray(Image.open(f).convert('RGB')).astype(float); return a[...,0]*256+a[...,1]+a[...,2]/256-32768
def mosaico(z,latN,latS,lonO,lonE):
    n=2**z; X=lambda lo:(lo+180)/360*n; Y=lambda la:(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n
    x0,x1,y0,y1=int(X(lonO)),int(X(lonE)),int(Y(latN)),int(Y(latS)); L=[(x,y) for y in range(y0,y1+1) for x in range(x0,x1+1)]
    with cf.ThreadPoolExecutor(12) as e: T=list(e.map(lambda q:tile(z,*q),L))
    w=x1-x0+1; A=np.block([[T[j*w+i] for i in range(w)] for j in range(y1-y0+1)])
    return A,lambda lat,lon:((Y(lat)-y0)*256-.5,(X(lon)-x0)*256-.5) if np.isscalar(lat) else None,(z,x0,y0)
def muestrea(A,meta,lat,lon,orden=1):
    from scipy.ndimage import map_coordinates
    z,x0,y0=meta;n=2**z;px=((lon+180)/360*n-x0)*256-.5;py=((1-np.arcsinh(np.tan(np.radians(lat)))/np.pi)/2*n-y0)*256-.5
    return map_coordinates(A,[py,px],order=orden,mode='nearest')
