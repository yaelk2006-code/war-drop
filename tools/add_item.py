#!/usr/bin/env python3
"""Add a closet item: add_item.py <slug> "<name>" <kind> <color> front.png back.png close.png   (run from the repo root)"""
import sys
from PIL import Image
import numpy as np
slug,name,kind,color,*F=sys.argv[1:];C='docs/app/closet/'
for t,f in zip(('front','back','close'),F):
    im=Image.open(f).convert('RGB')
    if im.width>1000: im=im.resize((1000,round(im.height*1000/im.width)),Image.LANCZOS)
    im.save(f'{C}{slug}_{t}.webp','WEBP',quality=84,method=6)
    if t=='front': # closet picture: cropped close to the garment, background kept
        a=np.asarray(im).astype(int);m=np.abs(a-240).max(2)>10;y=np.where(m.sum(1)>4)[0];x=np.where(m.sum(0)>4)[0];g=int(.07*max(y[-1]-y[0],x[-1]-x[0]))
        c=im.crop((max(0,x[0]-g),max(0,y[0]-g),min(im.width,x[-1]+g),min(im.height,y[-1]+g)));c.thumbnail((640,640),Image.LANCZOS);c.save(f'{C}{slug}.webp','WEBP',quality=86)
p='docs/app/library.js';s=open(p,encoding='utf8').read();v=','.join(f"['{l}','closet/{slug}_{t}.webp']" for l,t in zip(('חזית','גב','תקריב'),('front','back','close')))
if 'lib_'+slug in s: sys.exit('already there')
s=s.replace('window.WD_LIB=[\n',f"window.WD_LIB=[\n  {{id:'lib_{slug}',img:'closet/{slug}.webp',name:'{name}',kind:'{kind}',color:'{color}',tags:[],pat:false,\n   views:[{v}]}},\n",1);open(p,'w',encoding='utf8').write(s)
