import sys
sys.path.insert(0,'public/python')
from PIL import Image, ImageOps
import numpy as np
import runtime
import secret_signal as secret
from morphology_rescue import process as morphology
from filter_rescue import metrics
from color_lab import process as color
from edge_hunter import process as edge
from histogram_hacker import process as hist
from pathlib import Path
import json
import subprocess
goals={int(k):v for k,v in json.loads(subprocess.check_output(['node','--input-type=module','-e','import {targets} from "./lessons.ts"; console.log(JSON.stringify(Object.fromEntries(targets.map((v,i)=>[i,v]).filter(Boolean))))'.replace('targets.map((v,i)=>[i,v]).filter(Boolean)','Object.entries(targets)')])).items()}
a=np.array(ImageOps.fit(Image.open('public/hero.webp').convert('RGBA'),(256,256)))
for game,levels in goals.items():
    for l,p in enumerate(levels):
        source=runtime.prepare(game,a.tobytes(),l)
        result=runtime.process(game,source,p)
        assert len(result)==256*256*4 and result==runtime.process(game,source,p)
        assert result!=source,(game,l)
        assert sum(runtime.histogram(result))==256*256
    print('PASS',game,'3 missions')
# Mathematical checks on known input
const=np.full((256,256,3),100,np.uint8)
assert np.all(color(const,[100,100,100,0,100,100,'CMY'])==155)
assert np.all(hist(const,[40,100,False])==140)
assert np.all(edge(const,['Canny',50])==0)
point=np.zeros((256,256,3),np.uint8);point[128,128]=255
assert np.count_nonzero(morphology(point,['Dilation','Cross',3,100])[...,0])==5
assert metrics(const,const)[0]==0
print('Known-input checks PASS')


# Verify the actual clue patterns, non-target bit preservation and answer validation.
from common import clip,gray
image=a[:,:,:3]
original_gray=clip(gray(image))
for level in (0,1):
    for case in (0,1,2):
        bit,code=secret.clue(level,case)
        evidence=secret.prepare(image,level,case)
        g=evidence[:,:,0]
        assert np.array_equal(g & (255 ^ (1<<bit)),original_gray & (255 ^ (1<<bit)))
        extracted=secret.plane(evidence,bit)[:,:,0]
        assert np.array_equal(extracted,secret.glyph_mask(code,g.shape)*255)
        assert secret.validate(level,case,bit,code,0)[0]
        assert not secret.validate(level,case,(bit+1)%8,code,0)[0]
        assert not secret.validate(level,case,bit,"WRONG",0)[0]
assert secret.validate(2,0,7,"",240)[0]
for mask in (15,224,255,0,249):
    assert not secret.validate(2,0,7,"",mask)[0]
clean=secret.prepare(image,2)
assert secret.quality(clean,240)[0:2]==[4,16]
assert secret.quality(clean,240)[3]<secret.quality(clean,15)[3]
assert np.array_equal(secret.reconstruct(clean,255),clean)
assert secret.inspect_pixel(const,0,0)==[100,"01100100"]
print("Secret Signal: all 6 clue cases, bit masks, validation, reconstruction and metrics PASS")
