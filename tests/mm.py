import sys,math
from PIL import Image
f=sys.argv[2:]; w=820; ims=[Image.open(n) for n in f]; h=int(w*ims[0].height/ims[0].width); m=Image.new('RGB',(2*w,h*math.ceil(len(f)/2)))
for i,im in enumerate(ims): m.paste(im.resize((w,h)),((i%2)*w,(i//2)*h))
m.save(sys.argv[1],quality=88)
