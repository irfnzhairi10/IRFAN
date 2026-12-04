import numpy as np, random, math
from PIL import Image, ImageDraw, ImageFilter
U='/root/.claude/uploads/5802f52d-c23f-55d0-bd37-607165338800/'
tex=[np.array(Image.open(U+f).convert('RGB')) for f in ['8d7d69c9-image.jpg','5ce6cfe4-image.jpg']]
S=2160  # canvas width (px) ; 1 unit = 2px
def thread(L,seed):
    r=random.Random(seed); SS=3
    W=int(L*0.16)+6
    bend=r.uniform(-0.35,0.35)*L; bend2=r.uniform(-0.2,0.2)*L
    P=[(0,0),(L*0.33,bend),(L*0.66,bend2),(L,r.uniform(-.15,.15)*L)]
    n=80; pts=[]
    for i in range(n+1):
        t=i/n; a=(1-t)**3; b=3*t*(1-t)**2; c=3*t*t*(1-t); d=t**3
        pts.append((a*P[0][0]+b*P[1][0]+c*P[2][0]+d*P[3][0],a*P[0][1]+b*P[1][1]+c*P[2][1]+d*P[3][1]))
    pts=np.array(pts)
    tan=np.gradient(pts,axis=0); tan/= np.linalg.norm(tan,axis=1)[:,None]
    nor=np.stack([-tan[:,1],tan[:,0]],1)
    w0=L*0.03
    t=np.linspace(0,1,n+1)
    tt=np.clip((t-0.78)/0.22,0,1)
    wid=w0*(0.6+0.5*t)+(L*0.022)*np.sin(tt*math.pi*0.5)**1.5*(1-0.0*tt)
    wid[-1]=wid[-2]*0.55; wid[-2]*=0.92
    L1=pts+nor*wid[:,None]; R1=pts-nor*wid[:,None]
    poly=[tuple(p) for p in L1]+[tuple(p) for p in R1[::-1]]
    pad=W; mn=pts.min(0)-pad; mx=pts.max(0)+pad
    w=int((mx[0]-mn[0])*SS); h=int((mx[1]-mn[1])*SS)
    m=Image.new('L',(w,h),0); ImageDraw.Draw(m).polygon([((x-mn[0])*SS,(y-mn[1])*SS) for x,y in poly],fill=255)
    k0=int(0.8*n); poly2=[tuple(p) for p in L1[k0:]]+[tuple(p) for p in R1[k0:][::-1]]
    m2=Image.new('L',(w,h),0); ImageDraw.Draw(m2).polygon([((x-mn[0])*SS,(y-mn[1])*SS) for x,y in poly2],fill=255); m2=m2.filter(ImageFilter.GaussianBlur(SS*3))
    # texture
    T=tex[r.randrange(2)]; th,tw=T.shape[:2]
    cw,ch=min(tw,w//2+40),min(th,h//2+40)
    x0=r.randrange(0,tw-cw);y0=r.randrange(0,th-ch)
    crop=Image.fromarray(T[y0:y0+ch,x0:x0+cw]).resize((w,h),Image.BICUBIC)
    c=np.array(crop).astype(float)
    # unify to saffron red: blend texture with base gradient
    base=np.zeros((h,w,3)); xs=np.linspace(0,1,w)[None,:,None]
    base[:]=np.array([138,22,18])
    col=0.55*base+0.45*c
    # tip orange
    tg=np.array(m2).astype(float)[...,None]/255
    col=col*(1-0.32*tg)+np.array([205,70,25])*0.32*tg
    img=Image.fromarray(np.clip(col,0,255).astype('uint8')).convert('RGBA')
    # shading across the thread: highlight
    sh=m.filter(ImageFilter.GaussianBlur(SS*1.2))
    a=np.array(sh).astype(float)/255
    inner=np.array(m.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(SS*1.5))).astype(float)/255
    edge=(a-inner).clip(0,1)[...,None]
    arr=np.array(img).astype(float)
    arr[...,:3]=arr[...,:3]*(1-0.35*edge)+np.array([190,60,30])*0.0
    arr[...,:3]*=(0.85+0.25*inner[...,None])
    arr[...,3]=np.array(m.filter(ImageFilter.GaussianBlur(0.7)))
    out=Image.fromarray(np.clip(arr,0,255).astype('uint8'),'RGBA')
    return out.resize((w//SS,h//SS),Image.LANCZOS)
def sprinkle(items,seed=0):
    cv=Image.new('RGBA',(S,S*1920//1080),(0,0,0,0)); sh=Image.new('RGBA',cv.size,(0,0,0,0))
    r=random.Random(seed)
    for k,(x,y,ang,L) in enumerate(items):
        th=thread(L*2,seed*100+k).rotate(ang,expand=True,resample=Image.BICUBIC)
        X=int(x*2-th.width/2);Y=int(y*2-th.height/2)
        a=th.split()[3].filter(ImageFilter.GaussianBlur(4)).point(lambda v:int(v*0.35))
        blk=Image.new('RGBA',th.size,(60,30,20,0)); blk.putalpha(a)
        sh.alpha_composite(blk,(X+5,Y+9)) if X>=0 and Y>=0 else sh.paste(blk,(X+5,Y+9),blk)
        cv.paste(th,(X,Y),th)
    sh.alpha_composite(cv) if False else None
    out=Image.alpha_composite(sh,cv); return out
if __name__=='__main__':
    t=sprinkle([(300,300,20,150),(600,420,-35,170),(450,700,70,130)],1)
    bg=Image.new('RGBA',t.size,(231,225,213,255)); bg.alpha_composite(t)
    bg.crop((0,0,1400,1700)).save('/tmp/claude-0/sp/test.png')
