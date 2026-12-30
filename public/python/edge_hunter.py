"""Implement first/second derivatives plus the five Canny stages."""
import numpy as np
from common import gray, rgb, convolve, gaussian
def process(image,settings):
    mode,t=settings
    a=gray(image.astype(np.float32))
    if mode=='Laplacian':
        m=np.abs(convolve(a,np.array([[0,1,0],[1,-4,1],[0,1,0]])))
    else:
        if mode=='Canny': a=gaussian(a,5)
        if mode=='Roberts':
            p=np.pad(a,((0,1),(0,1)),mode='edge')
            x=p[:-1,:-1]-p[1:,1:]; y=p[1:,:-1]-p[:-1,1:]
        else:
            k=1 if mode=='Prewitt' else 2
            kernel=np.array([[-1,0,1],[-k,0,k],[-1,0,1]])
            x=convolve(a,kernel); y=convolve(a,kernel.T)
        m=np.hypot(x,y)
        if mode=='Canny':
            angle=(np.degrees(np.arctan2(y,x))+180)%180
            direction=np.rint(angle/45).astype(int)%4
            thin=np.zeros_like(m)
            for i,(dy,dx) in enumerate([(0,1),(1,1),(1,0),(1,-1)]):
                keep=(direction==i)&(m>=np.roll(m,(dy,dx),(0,1)))&(m>np.roll(m,(-dy,-dx),(0,1)))
                thin[keep]=m[keep]
            thin[[0,-1],:]=0;thin[:,[0,-1]]=0
            strong=thin>=t; weak=thin>=t*.4
            # Hysteresis: propagate only from strong connected edges.
            stack=list(zip(*np.nonzero(strong)));h,w=strong.shape
            while stack:
                r,c=stack.pop()
                for dy in (-1,0,1):
                    for dx in (-1,0,1):
                        yy,xx=r+dy,c+dx
                        if 0<=yy<h and 0<=xx<w and weak[yy,xx] and not strong[yy,xx]:
                            strong[yy,xx]=True;stack.append((yy,xx))
            return rgb(strong.astype(np.uint8)*255)
    return rgb((m>=t).astype(np.uint8)*255)
