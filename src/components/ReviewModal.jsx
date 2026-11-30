import { useEffect, useState } from 'react'
import { buildReviewMessage, whatsappLink } from '../lib/utils'

const EMPTY = { name: '', location: '', rating: 0, orderRef: '', text: '', consent: false }
const HEALTH = /\b(ubat|sembuh|menyembuh|rawat|merawat|penyakit|darah tinggi|tekanan darah|kencing manis|diabetes|kolesterol|kanser|jantung|sakit)\b/i

function check(f) {
  const e = {}
  const w = {}
  const name = f.name.trim()
  if (!name) e.name = 'Nama belum diisi.'
  else if (name.length < 2 || !/[A-Za-z]{2}/.test(name)) e.name = 'Nama tidak betul. Anda boleh guna nama pendek atau nama panggilan.'
  if (!f.rating) e.rating = 'Sila beri penilaian bintang.'
  const t = f.text.trim()
  if (!t) e.text = 'Ulasan belum ditulis.'
  else if (t.length < 30) e.text = `Ulasan terlalu pendek (${t.length}/30 aksara). Ceritakan sedikit pengalaman anda.`
  else if (t.length > 600) e.text = 'Ulasan terlalu panjang (maksimum 600 aksara).'
  else if (new Set(t.toLowerCase().replace(/\s/g, '')).size < 6) e.text = 'Ulasan tidak kelihatan seperti ayat yang betul. Sila tulis semula.'
  if (!f.consent) e.consent = 'Sila tandakan kebenaran untuk memaparkan ulasan.'
  if (f.orderRef.trim() && !/^QV\d{6}-[A-Z0-9]{4}$/i.test(f.orderRef.trim())) w.orderRef = 'Format no. pesanan biasanya seperti QV261130-AB12. Biarkan kosong jika tidak pasti.'
  if (HEALTH.test(t)) w.text = 'Elakkan menyebut tentang penyakit atau rawatan. Ulasan sebegini mungkin tidak dapat dipaparkan di laman.'
  return { e, w }
}

export default function ReviewModal({ onClose }) {
  const [f, setF] = useState(EMPTY)
  const [touched, setTouched] = useState({})
  const [attempted, setAttempted] = useState(false)
  const [sent, setSent] = useState(null)

  useEffect(() => {
    document.body.classList.add('lock')
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => { document.body.classList.remove('lock'); window.removeEventListener('keydown', k) }
  }, [onClose])

  const { e, w } = check(f)
  const show = (k) => attempted || touched[k]
  const set = (k) => (ev) => setF((x) => ({ ...x, [k]: ev.target.value }))
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }))
  const errs = Object.keys(e)

  const submit = (ev) => {
    ev.preventDefault()
    setAttempted(true)
    if (errs.length) {
      requestAnimationFrame(() => document.querySelector('.rv-form .field.err input, .rv-form .field.err textarea, .rv-form .rv-stars.err button')?.focus())
      return
    }
    const url = whatsappLink(buildReviewMessage(f))
    setSent(url)
    window.open(url, '_blank', 'noopener')
  }

  return (
    <div className="modal" onClick={onClose}>
      <div className="modal__box modal__box--rv" role="dialog" aria-modal="true" aria-label="Tulis ulasan" onClick={(ev) => ev.stopPropagation()}>
        <button className="x" onClick={onClose} aria-label="Tutup">×</button>
        {sent ? (
          <div className="rv-done">
            <h2>Terima kasih!</h2>
            <p>WhatsApp telah dibuka dengan ulasan anda. Sila tekan <b>Hantar</b> dalam WhatsApp. Pasukan kami akan menyemak ulasan sebelum ia dipaparkan.</p>
            <a className="btn btn--burgundy" href={sent} target="_blank" rel="noopener noreferrer">BUKA WHATSAPP SEMULA</a>
            <button className="link" onClick={onClose}>Tutup</button>
          </div>
        ) : (
          <form className="rv-form" onSubmit={submit} noValidate>
            <h2>Tulis Ulasan Anda</h2>
            <p className="rv-lead">Kongsi pengalaman sebenar anda dengan jujur. Ulasan disemak oleh pasukan kami sebelum dipaparkan.</p>

            <div className={`field ${show('name') && e.name ? 'err' : ''}`}>
              <label htmlFor="rv-name">Nama</label>
              <input id="rv-name" value={f.name} onChange={set('name')} onBlur={blur('name')} autoComplete="name" placeholder="Nama atau nama panggilan" />
              {show('name') && e.name && <small role="alert">{e.name}</small>}
            </div>
            <div className="field">
              <label htmlFor="rv-loc">Bandar / negeri (pilihan)</label>
              <input id="rv-loc" value={f.location} onChange={set('location')} maxLength={40} placeholder="Cth: Shah Alam" />
            </div>

            <div className={`field ${show('rating') && e.rating ? 'err' : ''}`}>
              <span className="rv-lbl" id="rv-rl">Penilaian</span>
              <div className={`rv-stars ${show('rating') && e.rating ? 'err' : ''}`} role="radiogroup" aria-labelledby="rv-rl">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button type="button" key={n} role="radio" aria-checked={f.rating === n} aria-label={`${n} bintang`} className={n <= f.rating ? 'on' : ''}
                    onClick={() => { setF((x) => ({ ...x, rating: n })); setTouched((t) => ({ ...t, rating: true })) }}>★</button>
                ))}
              </div>
              {show('rating') && e.rating && <small role="alert">{e.rating}</small>}
            </div>

            <div className={`field ${show('text') && e.text ? 'err' : !e.text && w.text ? 'warn' : ''}`}>
              <label htmlFor="rv-text">Ulasan anda</label>
              <textarea id="rv-text" rows="5" value={f.text} onChange={set('text')} onBlur={blur('text')} placeholder="Ceritakan pengalaman anda dengan saffron QAVE, contohnya aroma, warna, kemasan dan cara anda menikmatinya." />
              <div className="rv-count">{f.text.trim().length}/600</div>
              {show('text') && e.text ? <small role="alert">{e.text}</small> : w.text ? <small className="warnmsg" role="status">{w.text}</small> : null}
            </div>

            <div className={`field ${w.orderRef ? 'warn' : ''}`}>
              <label htmlFor="rv-ref">No. pesanan (pilihan)</label>
              <input id="rv-ref" value={f.orderRef} onChange={set('orderRef')} placeholder="QV261130-AB12" />
              {w.orderRef && <small className="warnmsg" role="status">{w.orderRef}</small>}
            </div>

            <div className={`rv-consent ${show('consent') && e.consent ? 'err' : ''}`}>
              <label>
                <input type="checkbox" checked={f.consent} onChange={(ev) => { setF((x) => ({ ...x, consent: ev.target.checked })); setTouched((t) => ({ ...t, consent: true })) }} />
                <span>Saya benarkan ulasan ini dipaparkan di laman QAVE dengan nama yang saya tulis.</span>
              </label>
              {show('consent') && e.consent && <small role="alert">{e.consent}</small>}
            </div>

            {attempted && errs.length > 0 && (
              <div className="problems problems--bad" role="alert"><b>Sila lengkapkan:</b><ul>{errs.map((k) => <li key={k}>{e[k]}</li>)}</ul></div>
            )}
            <button type="submit" className="btn btn--burgundy btn--block">HANTAR ULASAN VIA WHATSAPP</button>
          </form>
        )}
      </div>
    </div>
  )
}
