"""Explore RGB gains, CMY, YIQ, HSV and grayscale conversions."""
import numpy as np
from common import clip, gray, rgb
def process(image, settings):
    red,green,blue,hue,sat,value,space = settings
    a=np.clip(image*np.array([red,green,blue])/100,0,255)/255
    R,G,B=a.transpose(2,0,1); M=a.max(2); m=a.min(2); d=M-m
    safe=np.where(d==0,1,d)
    H=np.where(M==R,(G-B)/safe,np.where(M==G,2+(B-R)/safe,4+(R-G)/safe))
    H=(H+hue/60)%6
    S=np.clip(np.divide(d,M,out=np.zeros_like(d),where=M!=0)*sat/100,0,1)
    V=np.clip(M*value/100,0,1)
    channels=[]
    for shift in [5,3,1]:
        k=(H+shift)%6
        channels.append(V*(1-S*np.maximum(0,np.minimum(np.minimum(k,4-k),1))))
    out=np.stack(channels,axis=-1)*255
    if space=='CMY': out=255-out
    elif space=='YIQ luminance' or space=='Weighted grayscale': out=rgb(gray(out))
    elif space=='Average grayscale': out=rgb(out.mean(2))
    elif space=='Lightness grayscale': out=rgb((out.max(2)+out.min(2))/2)
    return clip(out)
