"""Empaqueta mallas en un binario comprimido (gzip): u32 longitud, JSON, datos. Cada canal va seguido y en diferencias,
que comprime mucho mejor: posición i16, normal i8, UV u16, color u8 (raíz cuadrada del lineal), pesos u8, índices u32 por bytes."""
import numpy as np,json,struct
import gzip
def paquete(mallas,extra=None):
    dat=bytearray();h=dict(mallas={},extra=extra or {})
    def pon(a,b): # a: enteros (n, canales); b: bytes por valor
        o=len(dat);a=np.asarray(a).astype(np.int64);a=a.reshape(len(a),-1).T;d=np.diff(a,axis=1,prepend=0)%(1<<(8*b))
        for k in range(b): dat.extend(((d>>(8*k))&255).astype(np.uint8).tobytes())
        return o
    for n,m in mallas.items():
        t=np.asarray(m['t']).astype(int).ravel();us,pri=np.unique(t,return_index=True);ord_=us[np.argsort(pri)];mp=np.zeros(t.max()+1,int);mp[ord_]=np.arange(len(ord_));t=mp[t]
        A={k:np.asarray(m[k],float)[ord_] for k in('p','n','c','u','w','ca') if k in m};P=A['p'];nv=len(P)
        lo,hi=P.min(0),P.max(0);c=((lo+hi)/2).round(5);s=round(float(max(np.abs(P-c).max(),1e-6))*1.00001,7);nn=A['n']/np.maximum(np.linalg.norm(A['n'],axis=1,keepdims=True),1e-9)
        e=dict(c=c.tolist(),s=s,nv=nv,p=pon(np.round((P-c)/s*8191),2),n=pon(np.round(nn*127),1));C=np.clip(A['c'],0,1)**.5;e['col']=pon(np.round(np.concatenate([C,A['ca'].reshape(nv,1)],1)*255) if 'ca' in A else np.round(C*255),1);e['cc']=4 if 'ca' in A else 3
        if 'u' in A: U=A['u'];u0=U.min(0).round(5);k=round(max(float((U-u0).max()),1e-6)*1.00001,6);e.update(u0=u0.tolist(),us=k,u=pon(np.round((U-u0)/k*16383).clip(0,65535),2))
        if 'w' in A:
            ix=np.argsort(-A['w'],1,kind='stable')[:,:4];w=np.take_along_axis(A['w'],ix,1);w/=w.sum(1,keepdims=True);w8=np.floor(w*255).astype(int);w8[:,0]+=255-w8.sum(1);ix=np.where(w8>0,ix,0);e['si']=pon(ix,1);e['sw']=pon(w8,1)
        e['ni']=int(t.size);e['i']=pon(t.reshape(-1,3),3);h['mallas'][n]=e
    j=json.dumps(h,separators=(',',':'),ensure_ascii=True).encode();return gzip.compress(struct.pack('<I',len(j))+j+bytes(dat),9,mtime=0)
