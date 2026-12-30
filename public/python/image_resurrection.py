"""Restore detail with Laplacian sharpening, unsharp masking and high boost."""
import numpy as np
from common import clip,gaussian,convolve
def prepare(image,level=0):
    return clip(gaussian(image.astype(np.float32),7))
def process(image,settings):
    mode,gain,contrast=settings
    a=image.astype(np.float32)
    if mode=='Laplacian':
        detail=convolve(a,np.array([[0,-1,0],[-1,4,-1],[0,-1,0]]))
        out=a+gain/100*detail
    else:
        blur=gaussian(a,5)
        if mode=='High boost':
            # A*I - blur, with A = 1 + k
            out=(1+gain/100)*a-blur
        else: out=a+gain/100*(a-blur)
    return clip((out-128)*contrast/100+128)
