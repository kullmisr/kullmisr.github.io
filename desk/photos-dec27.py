# -*- coding: utf-8 -*-
import io,os,re,urllib.request
from PIL import Image
UA={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}
D='/tmp/am4'
items=[
 ('n-qena-martyr-dec27','https://www.mubasher.info/news/21594997/','https://www.mubasher.info/api/v1/resources/static-resources/news/21594997.png?w=1280'),
 ('n-train-talha-dec27','https://www.youm7.com/story/2026/12/27/x/7669871','https://img.youm7.com/xlarge/202612270121122112_22650.jpg'),
 ('n-jana-mnf-dec27','https://www.cairo24.com/2554437','https://cdn.cairo24.com/UploadCache/libfiles/199/7/800x450o/176.webp'),
 ('n-tala-car-dec27','https://nabdmasr.news/12377/','https://nabdmasr.news/photos/20261227-020748-533318-car_gharama_1200.jpg'),
 ('n-bahnay-mnf-dec26','https://www.youm7.com/story/2026/12/26/x/7669425','https://img.youm7.com/xlarge/202612260310311031_284.jpg'),
 ('n-gold-dec27','https://www.youm7.com/story/2026/12/27/x/7669330','https://img.youm7.com/xlarge/20261008060746746_420.jpg'),
 ('n-league-dec27','https://www.youm7.com/story/2026/12/27/x/7668945','https://img.youm7.com/xlarge/202506051114381438.jpg'),
 ('n-bahrain-pm-dec26','https://sis.gov.eg/ar/x/','https://sis.gov.eg/media/877162/x.jpg'),
 ('n-weather-dec27','https://www.youm7.com/story/2026/12/27/x/7669000','https://img.youm7.com/xlarge/202002110956275627.jpg'),
 ('n-salamtak-dec27','https://www.mobtada.com/health/1682428/x',''),
]
def get(url):
    r=urllib.request.Request(url,headers=UA)
    return urllib.request.urlopen(r,timeout=30).read()
def og(html):
    m=re.search(r'property=["\']og:image["\'][^>]*content=["\']([^"\']+)',html) or re.search(r'content=["\']([^"\']+)["\'][^>]*property=["\']og:image',html)
    return m.group(1) if m else None
os.makedirs(D+'/w',exist_ok=True)
for slug,art,fb in items:
    src=None
    try:
        html=get(art).decode('utf-8','ignore')
        src=og(html)
    except Exception as e:
        print(slug,'artfail',e)
    data=None
    for cand in [s for s in [src,fb] if s]:
        try:
            data=get(cand); break
        except Exception as e:
            print(slug,'imgfail',cand[:60],e)
    if not data:
        print(slug,'NO IMAGE'); continue
    im=Image.open(io.BytesIO(data)).convert('RGB')
    w,h=im.size; tw,th=16,9
    if w/h > tw/th:
        nw=int(h*tw/th); im=im.crop(((w-nw)//2,0,(w-nw)//2+nw,h))
    else:
        nh=int(w*th/tw); im=im.crop((0,(h-nh)//2,w,(h-nh)//2+nh))
    im=im.resize((1200,675),Image.LANCZOS)
    im.save(f'{D}/{slug}.jpg','JPEG',quality=86,optimize=True)
    for W in (320,480,640,960):
        im.resize((W,int(W*675/1200)),Image.LANCZOS).save(f'{D}/w/{slug}-{W}.webp','WEBP',quality=80,method=6)
    im.resize((48,27),Image.LANCZOS).save(f'{D}/w/{slug}-lq.webp','WEBP',quality=60,method=6)
    print(slug,'ok',im.size)
