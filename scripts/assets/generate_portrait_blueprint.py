"""Generate registered CAD linework from the portrait, without synthesizing facial features."""
from PIL import Image, ImageDraw, ImageFont
import numpy as np
import cv2
from prepare_assets import OUT

pic = Image.open(OUT / 'portrait-surface.webp').convert('RGBA')
w, h = pic.size
a = np.array(pic.getchannel('A')) / 255.
gray = cv2.cvtColor(np.asarray(pic), cv2.COLOR_RGBA2GRAY)
smooth = cv2.bilateralFilter(gray, 9, 35, 7)
smooth = cv2.GaussianBlur((smooth * a + 16*(1-a)).astype('uint8'), (5, 5), .95)
gx, gy = (cv2.Sobel(smooth, cv2.CV_32F, dx, 1-dx) for dx in (1, 0))
slope = np.hypot(gx, gy)
edges = cv2.Canny(smooth, 18, 48, L2gradient=True)
ink = np.maximum(edges/255, np.clip(slope/125, 0, .67))*a
ink += cv2.morphologyEx((a*255).astype('uint8'), cv2.MORPH_GRADIENT, np.ones((3, 3), 'uint8'))/255
ink = cv2.GaussianBlur(ink, (3, 3), .49)
y, x = np.mgrid[:h,:w]
ink += .09*((x%44==0)|(y%44==0)) + .075*((x%220==0)|(y%220==0))
# Contours plus sparse engraving reveal changes in tone on otherwise flat areas.
ink += .14*a*smooth/255 + .18*a*((x+y)%6<1)*smooth/255
paper, cyan = np.array([7,19,29]), np.array([86,212,255])
img = Image.fromarray((paper+np.clip(ink,0,1)[...,None]*(cyan-paper)).astype('uint8'))
d = ImageDraw.Draw(img)
for i in range(0,w,132):
    for j in range(0,h,132):
        if a[j,i] > .5: continue
        d.line((i-5,j,i+5,j), fill='#388aa7')
        d.line((i,j-5,i,j+5), fill='#388aa7')
for i in range(0,h,22):
    d.line((w-14,i,w,i),fill='#56D4FF')
    if i%110 == 0: d.text((w-52,i+6),f'{i:04}',fill='#56D4FF')
d.text((24,32),'NLS / 01    XY', fill='#56D4FF')
img.save(OUT/'portrait-blueprint.webp',quality=96,method=6)
