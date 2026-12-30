"""Compare actual neighborhood filters using deterministic noise."""
import numpy as np
from common import clip,windows,gaussian
def prepare(image,level=0):
    rng=np.random.default_rng(732+level)
    if level==1:
        return clip(image+rng.normal(0,22,image.shape))
    out=image.copy()
    random=rng.random(image.shape[:2])
    out[random<.06]=0; out[random>.94]=255
    return out
def process(image,settings):
    mode,size=settings
    a=image.astype(np.float32)
    if mode=='Gaussian': result=gaussian(a,size)
    else:
        w=windows(a,size)
        if mode=='Median': result=np.median(w,axis=(-1,-2))
        elif mode=='Max': result=w.max(axis=(-1,-2))
        elif mode=='Min': result=w.min(axis=(-1,-2))
        else: result=w.mean(axis=(-1,-2))
    return clip(result)
def metrics(original,result):
    a=original.astype(float);b=result.astype(float)
    mse=float(np.mean((a-b)**2))
    psnr=float(10*np.log10(255**2/mse)) if mse else 99.0
    # Global SSIM formula; clearly labeled, not windowed SSIM.
    a=a.ravel();b=b.ravel();ma=a.mean();mb=b.mean()
    c1=(.01*255)**2;c2=(.03*255)**2
    ssim=((2*ma*mb+c1)*(2*np.mean((a-ma)*(b-mb))+c2))/((ma**2+mb**2+c1)*(a.var()+b.var()+c2))
    return [mse,psnr,float(ssim)]
