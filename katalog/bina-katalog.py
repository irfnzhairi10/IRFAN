import sys
U=int(sys.argv[1]); D=sys.argv[2]   # U=1 (FHD) atau 2 (4K); D=hd|4k
pk=[
 dict(img=('{}/1g-b.jpg','{}/1g-a.jpg'),tier='Signature',w='1 gram',colour='Perak',en='Simple, refined & beautifully everyday.',reg=49,promo=44,inc=['Iranian Premium Saffron (1g)','Kotak biasa signature QAVE Silver','Pengepit Saffron Putih','Thank You Card']),
 dict(img=('{}/3g-b.jpg','{}/3g-a.jpg'),tier='Premium',w='3 gram',colour='Maroon & emas',en='Elegant, thoughtful & gift-ready.',reg=128,promo=115,inc=['Iranian Premium Saffron (3g)','Kotak biasa premium QAVE Hitam','Pengepit Saffron Putih','QAVE Pouch Bag','Thank You Card']),
 dict(img=('{}/5g-a.jpg','{}/5g-b.jpg'),tier='Luxury',w='5 gram',colour='Hitam & emas',en='The ultimate luxury gift experience.',reg=228,promo=205,inc=['Iranian Premium Saffron (5g)','Premium Box','Pengepit stainless steel premium hitam','QAVE Pouch Bag','Thank You Card','QAVE Mini Lanyard Premium']),
]
css=f"""
@page {{ size: {1920*U}px {1080*U}px; margin:0 }}
:root{{--u:{U}px;--ivory:#f7f3eb;--burg:#641e32;--gold:#b99a59;--esp:#302820;--muted:#6d6256}}
*{{box-sizing:border-box;margin:0;padding:0}}
html,body{{width:{1920*U}px;background:var(--ivory)}}
body{{font-family:'Inter',sans-serif;color:var(--esp);-webkit-print-color-adjust:exact;print-color-adjust:exact}}
.pg{{position:relative;width:calc(1920*var(--u));height:calc(1080*var(--u));overflow:hidden;page-break-after:always;break-after:page;background:var(--ivory)}}
.pg::before{{content:'';position:absolute;inset:0;background:url({D}/mandala.jpg) center/cover;opacity:.16}}
.in{{position:absolute;inset:0;padding:calc(64*var(--u)) calc(72*var(--u))}}
.serif{{font-family:'Cormorant Garamond',serif}} .price{{font-family:'Bodoni Moda',serif;font-variant-numeric:lining-nums}}
.eyebrow{{font-size:calc(15*var(--u));letter-spacing:.34em;text-transform:uppercase;color:var(--gold);font-weight:500}}
.rule{{width:calc(70*var(--u));height:calc(2*var(--u));background:var(--gold);margin:calc(22*var(--u)) 0}}
.foot{{position:absolute;left:calc(72*var(--u));right:calc(72*var(--u));bottom:calc(34*var(--u));display:flex;justify-content:space-between;font-size:calc(13*var(--u));letter-spacing:.2em;text-transform:uppercase;color:var(--muted)}}
/* kulit */
.cover{{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;height:100%}}
.cover img{{width:calc(190*var(--u));height:calc(190*var(--u));object-fit:contain}}
.cover h1{{font-family:'Cormorant Garamond',serif;font-weight:500;font-size:calc(92*var(--u));letter-spacing:.3em;text-indent:.3em;color:var(--burg);margin-top:calc(26*var(--u))}}
.cover h2{{font-family:'Cormorant Garamond',serif;font-style:italic;font-weight:400;font-size:calc(40*var(--u));margin-top:calc(8*var(--u))}}
.cover .eyebrow{{margin-top:calc(46*var(--u))}}
/* gambar */
.card{{border-radius:calc(22*var(--u));overflow:hidden;box-shadow:0 calc(18*var(--u)) calc(50*var(--u)) calc(-24*var(--u)) rgba(48,40,32,.45)}}
.card img{{display:block;width:100%;height:100%;object-fit:cover}}
/* halaman pakej */
.pk{{display:grid;grid-template-columns:calc(430*var(--u)) calc(640*var(--u)) calc(640*var(--u));gap:calc(24*var(--u));align-items:center;height:100%}}
.pk .txt{{padding-right:calc(30*var(--u))}}
.pk .card{{height:calc(640*var(--u))}}
.pk h3{{font-family:'Cormorant Garamond',serif;font-weight:500;font-size:calc(70*var(--u));line-height:1;color:var(--burg)}}
.pk .wt{{font-family:'Cormorant Garamond',serif;font-style:italic;font-size:calc(34*var(--u));margin-top:calc(8*var(--u))}}
.pk .en{{font-family:'Cormorant Garamond',serif;font-style:italic;font-size:calc(24*var(--u));color:var(--muted)}}
.lbl{{font-size:calc(12.5*var(--u));letter-spacing:.28em;text-transform:uppercase;color:var(--gold);font-weight:600;margin-bottom:calc(8*var(--u))}}
.colour{{margin-top:calc(26*var(--u))}} .colour b{{font-family:'Cormorant Garamond',serif;font-weight:500;font-size:calc(30*var(--u))}}
.inc{{margin-top:calc(24*var(--u))}} .inc li{{list-style:none;font-size:calc(15.5*var(--u));line-height:1.65;color:var(--esp)}} .inc li::before{{content:'';display:inline-block;width:calc(6*var(--u));height:calc(6*var(--u));background:var(--gold);transform:rotate(45deg);margin-right:calc(12*var(--u));vertical-align:middle}}
.pbox{{margin-top:calc(30*var(--u));padding-top:calc(22*var(--u));border-top:calc(1.5*var(--u)) solid rgba(185,154,89,.55)}}
.pbox .now{{white-space:nowrap;font-size:calc(66*var(--u));line-height:1;color:var(--burg);font-weight:600}}
.pbox s{{display:block;font-size:calc(26*var(--u));color:var(--muted);font-weight:400;margin-top:calc(8*var(--u));white-space:nowrap}}
.pbox small{{display:block;margin-top:calc(10*var(--u));font-size:calc(13.5*var(--u));color:var(--muted)}}
/* koleksi */
.col{{display:grid;grid-template-columns:calc(900*var(--u)) 1fr;gap:calc(60*var(--u));align-items:center;height:100%}}
.col .card{{height:calc(955*var(--u));width:calc(860*var(--u));justify-self:center}}
.col h3{{font-family:'Cormorant Garamond',serif;font-weight:500;font-size:calc(66*var(--u));line-height:1.05;color:var(--burg)}}
.row{{display:grid;grid-template-columns:1fr auto;gap:calc(20*var(--u));align-items:end;padding:calc(24*var(--u)) 0;border-bottom:calc(1.5*var(--u)) solid rgba(185,154,89,.45)}}
.row b{{font-family:'Cormorant Garamond',serif;font-weight:500;font-size:calc(40*var(--u));display:block;line-height:1.1}}
.row span{{font-size:calc(15*var(--u));color:var(--muted)}}
.row .price{{font-size:calc(46*var(--u));color:var(--burg);font-weight:600;text-align:right}} .row .price s{{display:block;font-size:calc(20*var(--u));color:var(--muted);font-weight:400}}
.note{{margin-top:calc(26*var(--u));font-size:calc(14*var(--u));color:var(--muted);line-height:1.6}}
.two{{display:grid;grid-template-columns:1fr 1fr;gap:calc(48*var(--u));height:100%;align-items:center;padding:0 calc(40*var(--u))}}
.two .card{{height:calc(880*var(--u))}} .two .card img{{object-position:center}}
.cap{{text-align:center;font-family:'Cormorant Garamond',serif;font-style:italic;font-size:calc(30*var(--u));margin-top:calc(18*var(--u))}}
.end{{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;height:100%}}
.end img{{width:calc(130*var(--u))}} .end h2{{font-family:'Cormorant Garamond',serif;font-weight:500;font-size:calc(64*var(--u));color:var(--burg);margin-top:calc(20*var(--u))}}
.end p{{font-size:calc(22*var(--u));line-height:1.9;margin-top:calc(10*var(--u))}}
"""
def f(n): return f'RM {n:.2f}'
H=['<!doctype html><html lang="ms"><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:wght@500;600&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet"><style>'+css+'</style></head><body>']
H.append(f'<section class="pg"><div class="in cover"><img src="{D}/logo.png"><h1>QAVE</h1><h2>Official</h2><p class="eyebrow">Katalog Produk &nbsp;·&nbsp; Premium Iranian Super Negin Saffron</p></div></section>')
rows=''.join(f'<div class="row"><div><b>{p["tier"]} · {p["w"]}</b><span>Warna: {p["colour"]}</span></div><div class="price">{f(p["promo"])}<s>{f(p["reg"])}</s></div></div>' for p in reversed(pk))
H.append(f'''<section class="pg"><div class="in"><div class="col"><div class="card"><img src="{D}/stack.jpg" style="object-position:center 40%"></div><div><p class="eyebrow">Koleksi</p><div class="rule"></div><h3>Tiga pakej,<br>satu keistimewaan.</h3><div style="margin-top:36px">{rows}</div><p class="note">Harga promosi sehingga 3 Mac 2027. Penghantaran percuma untuk pembelian RM 150 ke atas.<br>Harga dan stok boleh berubah tanpa notis.</p></div></div></div></section>''')
H.append(f'<section class="pg"><div class="in"><div class="two"><div><div class="card"><img src="{D}/straight.jpg"></div><p class="cap">Luxury 5g · Premium 3g · Signature 1g</p></div><div><div class="card"><img src="{D}/stack.jpg"></div><p class="cap">Koleksi QAVE Super Negin</p></div></div></div></section>')
for p in pk:
    a,b=[x.format(D) for x in p['img']]
    inc=''.join(f'<li>{x}</li>' for x in p['inc'])
    H.append(f'''<section class="pg"><div class="in"><div class="pk"><div class="txt"><p class="eyebrow">QAVE</p><h3>{p["tier"]}</h3><p class="wt">{p["w"]}</p><p class="en">{p["en"]}</p>
<div class="colour"><p class="lbl">Warna</p><b>{p["colour"]}</b></div>
<div class="inc"><p class="lbl">Kandungan pakej</p><ul>{inc}</ul></div>
<div class="pbox"><p class="lbl">Harga</p><div class="price now">{f(p["promo"])}<s>{f(p["reg"])}</s></div><small>Harga promosi sehingga 3 Mac 2027</small></div></div>
<div class="card"><img src="{a}"></div><div class="card"><img src="{b}"></div></div></div><div class="foot"><span>QAVE Official</span><span>@qave.official</span></div></section>''')
H.append(f'<section class="pg"><div class="in end"><img src="{D}/logo.png"><h2>Terima kasih</h2><p>WhatsApp +60 11-2310 3231<br>qaveofficial26@gmail.com<br>TikTok &amp; Instagram: @qave.official</p><p class="eyebrow" style="margin-top:30px">Premium Iranian Super Negin Saffron</p></div></section>')
H.append('</body></html>')
open(f'/tmp/claude-0/cat/cat-{D}.html','w').write(''.join(H))
