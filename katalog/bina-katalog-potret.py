import sys
U=int(sys.argv[1]); D='c'+sys.argv[2]; TAG=sys.argv[2]
BG='#e7e1d5'
WEB=len(sys.argv)>3 and sys.argv[3]=='web'
F=0.44   # unit per piksel sumber
from PIL import Image
def sz(n): 
    w,h=Image.open(f'/tmp/claude-0/cat/cut/{n}.png').size; return w*F,h*F
pk=[
 dict(closed='jar1g-b',open='jar1g-a',tier='Signature',w='1 gram',colour='Perak',en='Simple, refined & beautifully everyday.',reg=70,promo=63,pc=(0,330),po=(300,760),inc=['Iranian Premium Saffron (1g)','Kotak biasa signature QAVE Silver','Pengepit Saffron Putih','Thank You Card']),
 dict(closed='jar3g-b',open='jar3g-a',tier='Premium',w='3 gram',colour='Maroon & emas',en='Elegant, thoughtful & gift-ready.',reg=183,promo=165,pc=(0,330),po=(330,720),inc=['Iranian Premium Saffron (3g)','Kotak biasa premium QAVE Hitam','Pengepit Saffron Putih','QAVE Pouch Bag','Thank You Card']),
 dict(closed='jar5g-a',open='jar5g-b',tier='Luxury',w='5 gram',colour='Hitam & emas',en='The ultimate luxury gift experience.',reg=326,promo=293,pc=(0,330),po=(300,760),inc=['Iranian Premium Saffron (5g)','Premium Box','Pengepit stainless steel premium hitam','QAVE Pouch Bag','Thank You Card','QAVE Mini Lanyard Premium']),
]
if WEB:
    for p,(r,pr) in zip(pk,[(49,44),(128,115),(228,205)]): p['reg']=r; p['promo']=pr
css=f"""
@page {{ size: {1080*U}px {1920*U}px; margin:0 }}
:root{{--u:{U}px;--burg:#641e32;--gold:#8a6e34;--esp:#302820;--muted:#6a5f52}}
*{{box-sizing:border-box;margin:0;padding:0}}
html,body{{width:{1080*U}px;background:{BG}}}
body{{font-family:'Inter',sans-serif;color:var(--esp);-webkit-print-color-adjust:exact;print-color-adjust:exact}}
.pg{{position:relative;width:calc(1080*var(--u));height:calc(1920*var(--u));overflow:hidden;page-break-after:always;break-after:page;background:{BG}}}
.a{{position:absolute}} .pg img{{display:block}}
.serif{{font-family:'Cormorant Garamond',serif}} .price{{font-family:'Bodoni Moda',serif;font-variant-numeric:lining-nums}}
.eyebrow{{font-size:calc(15*var(--u));letter-spacing:.34em;text-transform:uppercase;color:var(--gold);font-weight:600}}
.lbl{{font-size:calc(13*var(--u));letter-spacing:.28em;text-transform:uppercase;color:var(--gold);font-weight:600;margin-bottom:calc(10*var(--u))}}
.cmp .cr{{display:grid;grid-template-columns:calc(270*var(--u)) repeat(3,1fr);align-items:center;padding:calc(48*var(--u)) 0;border-bottom:calc(1.5*var(--u)) solid rgba(138,110,52,.4)}}.cl{{font-family:'Cormorant Garamond',serif;font-size:calc(32*var(--u));font-weight:500;line-height:1.15;padding-right:calc(14*var(--u))}}.cc{{text-align:center;font-size:calc(23*var(--u));line-height:1.35;padding:0 calc(8*var(--u))}}.cc:not(.dash){{}}.cc.dash{{color:var(--muted);opacity:.6}}.chr{{border-bottom:calc(2*var(--u)) solid var(--gold)!important;padding-top:0!important}}.ch{{text-align:center}}.ch b{{display:block;font-family:'Cormorant Garamond',serif;font-size:calc(40*var(--u));font-weight:500;color:var(--burg)}}.ch span{{display:block;font-size:calc(14*var(--u));letter-spacing:.2em;text-transform:uppercase;color:var(--gold);font-weight:600}}.ch i{{display:block;font-style:normal;font-size:calc(30*var(--u));color:var(--burg);font-weight:600;margin-top:calc(8*var(--u))}}
.foot{{position:absolute;left:calc(90*var(--u));right:calc(90*var(--u));bottom:calc(52*var(--u));display:flex;justify-content:space-between;font-size:calc(13*var(--u));letter-spacing:.2em;text-transform:uppercase;color:var(--muted)}}
.t{{font-family:'Cormorant Garamond',serif;font-weight:500;color:var(--burg)}}
.rule{{width:calc(70*var(--u));height:calc(2*var(--u));background:var(--gold)}}
.li li{{list-style:none;font-size:calc(21*var(--u));line-height:1.75}} .li li::before{{content:'';display:inline-block;width:calc(6*var(--u));height:calc(6*var(--u));background:var(--gold);transform:rotate(45deg);margin-right:calc(13*var(--u));vertical-align:middle}}
.row{{display:grid;grid-template-columns:1fr auto;align-items:end;padding:calc(24*var(--u)) 0;border-bottom:calc(1.5*var(--u)) solid rgba(138,110,52,.45)}}
.row b{{font-family:'Cormorant Garamond',serif;font-weight:500;font-size:calc(44*var(--u));display:block;line-height:1.1}} .row span{{font-size:calc(16*var(--u));color:var(--muted)}}
.row .price{{font-size:calc(50*var(--u));color:var(--burg);font-weight:600;text-align:right;white-space:nowrap}} .row .price s{{display:block;font-size:calc(21*var(--u));color:var(--muted);font-weight:400}}
"""
def f(n): return f'RM {n:.2f}'
def img(n,x,y,w=None,extra=''):
    ww,hh=sz(n); 
    return f'<img class="a" src="{D}/{n}.png" style="left:calc({x}*var(--u));top:calc({y}*var(--u));width:calc({ww if w is None else w}*var(--u));{extra}">'
H=['<!doctype html><html lang="ms"><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:wght@500;600&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet"><style>'+css+'</style></head><body>']
# kulit
tw,th=sz('tilt'); k=1.0
H.append(f'''<section class="pg"><img class="a" src="{D}/logo.png" style="left:calc(440*var(--u));top:calc(120*var(--u));width:calc(200*var(--u))"><h1 class="a t" style="left:0;right:0;top:calc(335*var(--u));text-align:center;font-size:calc(96*var(--u));letter-spacing:.3em;text-indent:.3em">QAVE</h1><p class="a serif" style="left:0;right:0;top:calc(450*var(--u));text-align:center;font-style:italic;font-size:calc(40*var(--u))">Official</p>
<img class="a" src="{D}/tilt.png" style="left:calc({(1080-tw*k)/2}*var(--u));top:calc(580*var(--u));width:calc({tw*k}*var(--u))">
<p class="a eyebrow" style="left:0;right:0;bottom:calc(120*var(--u));text-align:center">Katalog Produk</p><p class="a serif" style="left:0;right:0;bottom:calc(66*var(--u));text-align:center;font-style:italic;font-size:calc(28*var(--u))">Premium Iranian Super Negin Saffron</p></section>''')
# koleksi
rows=''.join(f'<div class="row"><div><b>{p["tier"]} · {p["w"]}</b><span>Warna: {p["colour"]}</span></div><div class="price">{f(p["promo"])}<s>{f(p["reg"])}</s></div></div>' for p in reversed(pk))
sw,sh=sz('straight'); k=0.88
H.append(f'''<section class="pg"><p class="a eyebrow" style="left:calc(90*var(--u));top:calc(100*var(--u))">Koleksi</p><div class="a rule" style="left:calc(90*var(--u));top:calc(145*var(--u))"></div><h3 class="a t" style="left:calc(90*var(--u));top:calc(175*var(--u));font-size:calc(66*var(--u));line-height:1.05;font-weight:500">Tiga pakej,<br>satu keistimewaan.</h3>
<img class="a" src="{D}/straight.png" style="left:calc({(1080-sw*k)/2}*var(--u));top:calc(385*var(--u));width:calc({sw*k}*var(--u))">
<div class="a" style="left:calc(90*var(--u));top:calc(1360*var(--u));width:calc(900*var(--u))">{rows}<p style="margin-top:calc(22*var(--u));font-size:calc(14.5*var(--u));color:var(--muted);line-height:1.6">Harga untuk TikTok Live sahaja. Harga promosi sehingga 3 Mac 2027. Harga dan stok boleh berubah tanpa notis.</p></div></section>''')

# perbandingan kandungan
items=[('Saffron Super Negin',['1 gram','3 gram','5 gram']),
 ('Kotak',['Kotak signature QAVE Silver','Kotak premium QAVE Hitam','Premium Box']),
 ('Pengepit saffron',['Pengepit putih','Pengepit putih','Pengepit stainless steel premium hitam']),
 ('QAVE Pouch Bag',['–','✓','✓']),
 ('Thank You Card',['✓','✓','✓']),
 ('QAVE Mini Lanyard Premium',['–','–','✓'])]
hd=''.join(f'<div class="ch"><b>{p["tier"]}</b><span>{p["w"]}</span><i class="price">{f(p["promo"])}</i></div>' for p in pk)
body=''.join('<div class="cr"><div class="cl">'+n+'</div>'+''.join(f'<div class="cc{" dash" if v=="–" else ""}" style="{"font-size:calc(34*var(--u));color:#641e32" if v=="✓" else ""}">{v}</div>' for v in vs)+'</div>' for n,vs in items)
H.append(f'''<section class="pg"><p class="a eyebrow" style="left:calc(90*var(--u));top:calc(100*var(--u))">Kandungan pakej</p><div class="a rule" style="left:calc(90*var(--u));top:calc(145*var(--u))"></div><h3 class="a t" style="left:calc(90*var(--u));top:calc(175*var(--u));font-size:calc(66*var(--u));line-height:1.05">Apa yang anda<br>dapat dalam setiap pakej.</h3>
<div class="a cmp" style="left:calc(90*var(--u));top:calc(470*var(--u));width:calc(900*var(--u))"><div class="cr chr"><div class="cl"></div>{hd}</div>{body}</div>
<p class="a" style="left:calc(90*var(--u));top:calc(1680*var(--u));width:calc(900*var(--u));font-size:calc(16*var(--u));color:var(--muted);line-height:1.6">Harga untuk TikTok Live sahaja, promosi sehingga 3 Mac 2027. Setiap pakej dikemas dalam balang kaca QAVE bersama kad terima kasih.</p><div class="foot"><span>QAVE Official</span><span>@qave.official</span></div></section>''')
for p in pk:
    inc=''.join(f'<li>{x}</li>' for x in p['inc'])
    H.append(f'''<section class="pg"><p class="a eyebrow" style="left:calc(90*var(--u));top:calc(100*var(--u))">QAVE</p><h3 class="a t" style="left:calc(90*var(--u));top:calc(132*var(--u));font-size:calc(92*var(--u));line-height:1">{p["tier"]}</h3><p class="a serif" style="left:calc(90*var(--u));top:calc(236*var(--u));font-size:calc(38*var(--u));font-style:italic">{p["w"]} <span style="color:var(--muted);font-size:calc(26*var(--u))">· {p["en"]}</span></p>
{img(p["closed"],p["pc"][0],p["pc"][1])}{img(p["open"],p["po"][0],p["po"][1])}
<div class="a" style="left:calc(90*var(--u));top:calc(1290*var(--u));width:calc(470*var(--u))"><p class="lbl">Warna</p><p class="serif" style="font-size:calc(36*var(--u));font-weight:500">{p["colour"]}</p><p class="lbl" style="margin-top:calc(34*var(--u))">Kandungan pakej</p><ul class="li">{inc}</ul></div>
<div class="a" style="left:calc(610*var(--u));top:calc(1290*var(--u));width:calc(390*var(--u))"><p class="lbl">Harga</p><div class="price" style="font-size:calc(66*var(--u));line-height:1;color:var(--burg);font-weight:600;white-space:nowrap">{f(p["promo"])}</div><s class="price" style="display:block;margin-top:calc(10*var(--u));font-size:calc(28*var(--u));color:var(--muted)">{f(p["reg"])}</s><p style="margin-top:calc(14*var(--u));font-size:calc(14.5*var(--u));color:var(--muted);line-height:1.6">Harga untuk TikTok Live sahaja<br>Promosi sehingga 3 Mac 2027</p></div>
<div class="foot"><span>QAVE Official</span><span>@qave.official</span></div></section>''')

# halaman barang dalam pakej
ITEMS={
 '1g':[('item-white-tongs','Pengepit Saffron Putih','Ringan, untuk mengambil helaian saffron'),('item-cards','Thank You Card','Kad ucapan terima kasih (depan & belakang)')],
 '3g':[('item-white-tongs','Pengepit Saffron Putih','Ringan, untuk mengambil helaian saffron'),('item-pouch','QAVE Pouch Bag','Saiz 10 × 12 cm'),('item-cards','Thank You Card','Kad ucapan terima kasih (depan & belakang)')],
 '5g':[('item-black-tongs','Pengepit Stainless Steel','Premium hitam, hujung bengkok'),('item-pouch','QAVE Pouch Bag','Saiz 10 × 12 cm'),('item-cards','Thank You Card','Kad ucapan terima kasih (depan & belakang)'),('item-lanyard','QAVE Mini Lanyard Premium','Hitam bergaris emas, pengapit perak')],
}
BOX={'1g':'Kotak biasa signature QAVE Silver','3g':'Kotak biasa premium QAVE Hitam','5g':'Premium Box'}
JAR={'1g':'jar1g-b','3g':'jar3g-b','5g':'jar5g-a'}
for p_ in pk:
    key=p_['w'].split()[0]+'g'
    its=ITEMS[key]
    cells=''
    for i,(im,nm,sp) in enumerate(its):
        row,col=divmod(i,2)
        n=len(its); last_single=(n%2==1 and i==n-1)
        x=90+col*460 if not last_single else 90+230
        y=(870 if n>2 else 960)+row*365
        cells+=f'<div class="a" style="left:calc({x}*var(--u));top:calc({y}*var(--u));width:calc(440*var(--u));text-align:center"><div style="height:calc(250*var(--u));display:flex;align-items:flex-end;justify-content:center"><img src="{D}/{im}.png" style="max-width:100%;max-height:100%"></div><p class="serif" style="font-size:calc(29*var(--u));font-weight:500;margin-top:calc(14*var(--u));line-height:1.15">{nm}</p><p style="font-size:calc(15*var(--u));color:var(--muted);margin-top:calc(4*var(--u))">{sp}</p></div>'
    jw,jh=sz(JAR[key]); jk=0.74
    H.append(f'''<section class="pg"><p class="a eyebrow" style="left:calc(90*var(--u));top:calc(100*var(--u))">Apa yang anda dapat</p><h3 class="a t" style="left:calc(90*var(--u));top:calc(132*var(--u));font-size:calc(80*var(--u));line-height:1">{p_["tier"]} <span style="font-style:italic;font-size:calc(46*var(--u))">{p_["w"]}</span></h3>
<img class="a" src="{D}/{JAR[key]}.png" style="left:calc({(1080-jw*jk)/2}*var(--u));top:calc(240*var(--u));width:calc({jw*jk}*var(--u))">
<p class="a serif" style="left:0;right:0;top:calc(712*var(--u));text-align:center;font-size:calc(31*var(--u));font-weight:500">Iranian Premium Saffron ({p_["w"].replace(" gram","g")})</p><p class="a" style="left:0;right:0;top:calc(754*var(--u));text-align:center;font-size:calc(15*var(--u));color:var(--muted)">{BOX[key]}</p><div class="a rule" style="left:calc(505*var(--u));top:calc(812*var(--u))"></div>
{cells}
<div class="a" style="left:90px;right:90px;bottom:calc(130*var(--u));left:calc(90*var(--u));right:calc(90*var(--u));text-align:center"><p class="price" style="font-size:calc(58*var(--u));color:var(--burg);font-weight:600">{f(p_["promo"])}</p><p style="margin-top:calc(8*var(--u));font-size:calc(17*var(--u));letter-spacing:.14em;text-transform:uppercase;color:var(--gold);font-weight:600">Harga TikTok Live sahaja</p></div><div class="foot"><span>QAVE Official</span><span>@qave.official</span></div></section>''')
H.append(f'<section class="pg"><img class="a" src="{D}/logo.png" style="left:calc(470*var(--u));top:calc(700*var(--u));width:calc(140*var(--u))"><h2 class="a t" style="left:0;right:0;top:calc(870*var(--u));text-align:center;font-size:calc(70*var(--u))">Terima kasih</h2><p class="a" style="left:0;right:0;top:calc(990*var(--u));text-align:center;font-size:calc(24*var(--u));line-height:1.9">WhatsApp +60 11-2310 3231<br>qaveofficial26@gmail.com<br>TikTok &amp; Instagram: @qave.official</p><p class="a eyebrow" style="left:0;right:0;top:calc(1210*var(--u));text-align:center">Premium Iranian Super Negin Saffron</p></section>')
import re
joined=''.join(H); parts=joined.split('<section class="pg">')
SP={0,1,3,4,5,6,7,8,9}
out=[parts[0]]
for i,p in enumerate(parts[1:]):
    tag=f'<img class="a" src="{D}/spr-{i}.png" style="left:0;top:0;width:calc(1080*var(--u));height:calc(1920*var(--u));pointer-events:none">' if i in SP else ''
    out.append('<section class="pg">'+tag+p)
H=[''.join(out),'</body></html>']
html=''.join(H)
if WEB:
    html=html.replace('Harga untuk TikTok Live sahaja','Harga laman web rasmi QAVE').replace('Harga TikTok Live sahaja','Harga laman web rasmi')
open(f'/tmp/claude-0/cat/pot-{TAG}{"-web" if WEB else ""}.html','w').write(html)
