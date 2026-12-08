import { IMAGES } from '../config/store'

/* Halaman tidak disenaraikan (#live): pautan muat turun katalog harga TikTok Live. Tiada pautan dari laman utama. */
export default function LivePrice() {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '32px 20px', textAlign: 'center', background: 'var(--ivory)' }}>
      <div style={{ maxWidth: 380 }}>
        <img src={IMAGES.logo} alt="QAVE" width="84" height="84" style={{ margin: '0 auto 14px' }} />
        <p className="eyebrow">TikTok Live</p>
        <h1 style={{ fontFamily: 'var(--serif, "Cormorant Garamond", serif)', fontSize: 30, margin: '6px 0 10px' }}>Katalog Harga</h1>
        <p style={{ margin: '0 0 22px' }}>Harga khas untuk TikTok Live QAVE OFFICIAL.</p>
        <a className="btn btn--burgundy btn--block" href="qave-tiktok-live-price.pdf" download="QAVE TIKTOK LIVE PRICE.pdf" target="_blank" rel="noopener">MUAT TURUN KATALOG (PDF)</a>
        <p style={{ margin: '16px 0 0' }}><a className="link" href="#">Ke laman utama</a></p>
      </div>
    </main>
  )
}
