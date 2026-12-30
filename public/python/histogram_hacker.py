"""Adjust brightness, contrast and histogram CDF."""
import numpy as np
from common import clip, gray
def process(image, settings):
    brightness,contrast,equalize=settings
    out=image.astype(np.float32)
    if equalize:
        g=clip(gray(out))
        histogram=np.bincount(g.ravel(),minlength=256)
        cdf=histogram.cumsum()
        lowest=cdf[histogram>0][0]
        # Constant images have no dynamic range to expand.
        if cdf[-1]>lowest:
            lut=255*(cdf-lowest)/(cdf[-1]-lowest)
            out=out+(lut[g]-g)[...,None]
    return clip((out-128)*contrast/100+128+brightness)
