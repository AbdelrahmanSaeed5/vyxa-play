"""Bridge for the web UI. Actual image processing is implemented in Python."""
import numpy as np
import secret_signal, color_lab, histogram_hacker, morphology_rescue, filter_rescue, edge_hunter, image_resurrection
GAMES={12:secret_signal,1:color_lab,3:histogram_hacker,7:morphology_rescue,5:filter_rescue,6:edge_hunter,8:image_resurrection}
def decode(data):
    return np.frombuffer(data,dtype=np.uint8).reshape(256,256,4)[...,:3].copy()
def encode(rgb):
    alpha=np.full((*rgb.shape[:2],1),255,np.uint8)
    return np.concatenate([rgb,alpha],axis=2).tobytes()
def prepare(game,data,level=0):
    image=decode(data)
    fn=getattr(GAMES[game],'prepare',None)
    return encode(fn(image,level) if fn else image)
def process(game,data,settings):
    return encode(GAMES[game].process(decode(data),list(settings)))
def metrics(a,b):
    return filter_rescue.metrics(decode(a),decode(b))
def histogram(data):
    from common import gray
    values=np.floor(gray(decode(data))/4).astype(int)
    return np.bincount(values.ravel(),minlength=64).tolist()

def secret_prepare(data,level,case):
    return encode(secret_signal.prepare(decode(data),level,case))
def secret_plane(data,bit):
    return encode(secret_signal.plane(decode(data),bit))
def secret_reconstruct(data,mask):
    return encode(secret_signal.reconstruct(decode(data),mask))
def secret_quality(data,mask):
    return secret_signal.quality(decode(data),mask)
def secret_inspect(data,x,y):
    return secret_signal.inspect_pixel(decode(data),x,y)
def secret_validate(level,case,bit,answer,mask):
    return secret_signal.validate(level,case,bit,answer,mask)
def secret_hint(level,case,number):
    return secret_signal.hint(level,case,number)
