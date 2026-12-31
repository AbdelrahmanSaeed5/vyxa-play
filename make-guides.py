"""Generate instructional clips from the actual Python game algorithms."""
import sys, json, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageOps
import numpy as np
sys.path.insert(0,'public/python')
import runtime
games=json.loads(subprocess.check_output(['node','--input-type=module','-e','import {targets} from "./lessons.ts"; console.log(JSON.stringify(Object.fromEntries(Object.entries(targets))))']))
a=np.array(ImageOps.fit(Image.open('public/hero.webp').convert('RGBA'),(256,256)))
names={12:'SECRET SIGNAL',1:'COLOR LAB',3:'HISTOGRAM HACKER',7:'MORPHOLOGY RESCUE',5:'FILTER RESCUE',6:'EDGE HUNTER',8:'FREQUENCY MASTER'}
titles={12:['Scan bit 5 for a symbol','Reveal a code in the LSB','Retain the four MSB planes'],1:['Isolate the red channel','RGB to CMY','Weighted grayscale'],3:['Brightness offset','Contrast expansion','CDF equalization'],7:['Dilation','Opening','Closing'],5:['Salt-and-pepper / Median','Gaussian noise / Gaussian','Median 7 x 7'],6:['Prewitt gradient','Laplacian derivative','Canny detector'],8:['Fourier spectrum, radius 24','Ideal low-pass, radius 14','Ideal high-pass, radius 24']}
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def im(data): return Image.frombytes('RGBA',(256,256),data).convert('RGB')
def label(draw,xy,t,size=16,fill='#b1cbdc',f=font):draw.text(xy,t,font=ImageFont.truetype(f,size),fill=fill)
for gid,levels in games.items():
    gid=int(gid)
    if len(sys.argv)>1 and gid!=int(sys.argv[1]): continue
    out=f'public/lesson{gid}.mp4'
    ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','640x360','-r','12','-i','-','-c:v','libx264','-preset','veryfast','-crf','24','-pix_fmt','yuv420p','-movflags','+faststart',out],stdin=subprocess.PIPE)
    for n,params in enumerate(levels):
        src=runtime.prepare(gid,a.tobytes(),n); result=runtime.process(gid,src,params)
        left=im(src).resize((240,240)); right=im(result).resize((240,240))
        for frame in range(48):
            c=Image.new('RGB',(640,360),'#091322'); d=ImageDraw.Draw(c)
            label(d,(32,14),names[gid]+'  /  '+str(n+1)+' OF 3',13,'#71e2e8',bold)
            label(d,(32,36),titles[gid][n],20,'#eaf2f9',bold)
            label(d,(40,71),'SOURCE',12);label(d,(360,71),'PYTHON RESULT',12)
            d.rounded_rectangle((38,92,282,336),5,outline='#354e69',width=2);d.rounded_rectangle((358,92,602,336),5,outline='#467b97',width=2)
            c.paste(left,(40,94)); c.paste(left,(360,94))
            split=int(min(1,frame/18)*240)
            if split:c.paste(right.crop((0,0,split,240)),(360,94))
            if 0<split<240:d.line((360+split,94,360+split,334),fill='#6be5ec',width=2)
            d.rectangle((40,348,40+int(560*(n*48+frame+1)/144),351),fill='#5edbe0')
            ff.stdin.write(c.tobytes())
    ff.stdin.close();assert ff.wait()==0
    print('VIDEO',gid,flush=True)
    if gid==12:
        src=runtime.prepare(gid,a.tobytes(),0); result=runtime.process(gid,src,levels[0])
        card=Image.new('RGB',(624,312),'#091322')
        card.paste(im(src).resize((312,312)),(0,0))
        card.paste(im(result).resize((312,312)),(312,0))
        draw=ImageDraw.Draw(card);draw.line((312,0,312,312),fill='#6be5ec',width=3)
        card.save('public/12.webp',quality=88)
