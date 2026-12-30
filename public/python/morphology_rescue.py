"""Binary thresholding, erosion, dilation, opening and closing."""
import numpy as np
from common import gray,rgb
def process(image, settings):
    op,shape,size,threshold=settings
    binary=gray(image)>=threshold
    r=size//2
    y,x=np.ogrid[-r:r+1,-r:r+1]
    mask=np.ones((size,size),bool) if shape=='Square' else ((x==0)|(y==0) if shape=='Cross' else x*x+y*y<=r*r)
    def basic(a,dilate):
        padded=np.pad(a,r,mode='constant',constant_values=False)
        windows=np.lib.stride_tricks.sliding_window_view(padded,(size,size))
        neighbors=windows[...,mask]
        return neighbors.any(-1) if dilate else neighbors.all(-1)
    if op=='Erosion': result=basic(binary,False)
    elif op=='Dilation': result=basic(binary,True)
    elif op=='Opening': result=basic(basic(binary,False),True)
    else: result=basic(basic(binary,True),False)
    return rgb(result.astype(np.uint8)*255)
