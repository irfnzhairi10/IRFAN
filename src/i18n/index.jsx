import { useEffect, useState, useSyncExternalStore } from 'react'
import { EN, DAYS, MONTHS, HIJRI } from './en'
import { IMAGES } from '../config/store'

/* Bahasa pelanggan: 'ms' (asal) atau 'en'. Teks laman ditulis dalam Bahasa Melayu dan
   diterjemah pada DOM (teks + alt/aria-label/placeholder/title) apabila English dipilih.
   Admin, mesej WhatsApp dan PDF resit kekal dalam Bahasa Melayu. */
const KEY = 'qave-lang-v1'
const listeners = new Set()
let lang = 'ms'
let chosen = false
try { const s = localStorage.getItem(KEY); if (s === 'en' || s === 'ms') { lang = s; chosen = true } } catch { /* abaikan */ }

const norm = (s) => s.replace(/\s+/g, ' ').trim()
const DICT = new Map(Object.entries(EN).map(([k, v]) => [norm(k), v]))
const RM_RE = /RM\s?\d[\d,]*(?:\.\d+)?/g
const REF_RE = /QV\d{6}-[A-Z0-9]{4}/g
const D = Object.keys(DAYS).join('|'), M = Object.keys(MONTHS).join('|'), H = Object.keys(HIJRI).join('|')
const P = 'pagi|tengah hari|petang|malam'
const PATTERNS = [
  [new RegExp(`^(${D}), (\\d+) (${M}) (\\d{4})$`), (m) => `${DAYS[m[1]]}, ${m[2]} ${MONTHS[m[3]]} ${m[4]}`],
  [new RegExp(`^(\\d+) (${M}) (\\d{4})$`), (m) => `${m[1]} ${MONTHS[m[2]]} ${m[3]}`],
  [new RegExp(`^(\\d+) (${H}) (\\d+) H$`), (m) => `${m[1]} ${HIJRI[m[2]]} ${m[3]} AH`],
  [new RegExp(`^(\\d\\d:\\d\\d:\\d\\d) (${P}), ((?:${D}), \\d+ (?:${M}) \\d{4}), (.+)$`), (m, t) => `${m[1]} ${t(m[2])}, ${t(m[3])}, ${t(m[4])}`],
  [/^(\d+) × (.+)$/, (m, t) => `${m[1]} × ${t(m[2])}`],
  [/^Troli, (\d+) item$/, (m) => `Cart, ${m[1]} ${m[1] === '1' ? 'item' : 'items'}`],
  [/^Gambar (\d+)$/, (m) => `Photo ${m[1]}`],
  [/^(.+) \(gambar (\d+)\)$/, (m, t) => `${t(m[1])} (photo ${m[2]})`],
  [/^Kuantiti (.+?)(, taip bilangan)?$/, (m, t) => `Quantity of ${t(m[1])}${m[2] ? ', type a number' : ''}`],
  [/^Tambah (RM ?[\d.,]+) lagi untuk penghantaran percuma\.$/, (m) => `Add ${m[1]} more for free shipping.`],
  [/^Ulasan terlalu pendek \((\d+)\/30 aksara\)\. Ceritakan sedikit pengalaman anda\.$/, (m) => `The review is too short (${m[1]}/30 characters). Please tell us a little about your experience.`],
  [/^Poskod (\d+) biasanya di (.+), tetapi anda pilih (.+)\. Sila semak supaya barang tidak tersilap hantar\.$/, (m) => `Postcode ${m[1]} is usually in ${m[2]}, but you selected ${m[3]}. Please check so the item is not sent to the wrong place.`],
]

function tr(s, depth = 0) {
  const core = norm(s)
  if (!core || depth > 3) return s
  const t = (x) => tr(x, depth + 1)
  let out = DICT.get(core)
  if (out === undefined) {
    const rms = [], refs = []
    const tok = core.replace(REF_RE, (x) => { refs.push(x); return '{REF}' }).replace(RM_RE, (x) => { rms.push(x); return '{RM}' })
    if (tok !== core && DICT.has(tok)) out = DICT.get(tok).replace(/\{REF\}/g, () => refs.shift() || '').replace(/\{RM\}/g, () => rms.shift() || '')
  }
  if (out === undefined) {
    for (const [re, fn] of PATTERNS) {
      const m = core.match(re)
      if (m) { out = fn(m, t); break }
    }
  }
  if (out === undefined) return s
  const lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0]
  return (/^[.,;:!?]/.test(out) ? '' : lead) + out + trail
}

/* ---------- terjemahan DOM ---------- */
const ATTRS = ['alt', 'aria-label', 'placeholder', 'title']
const textRec = new WeakMap()
const attrRec = new WeakMap()
const skipEl = (el) => !el || !!el.closest('[data-notranslate],script,style,noscript')
const skipText = (el) => skipEl(el) || el.tagName === 'TEXTAREA'

function doText(node) {
  if (skipText(node.parentElement)) return
  const v = node.nodeValue
  const rec = textRec.get(node)
  if (lang === 'en') {
    if (rec && v === rec.out) return
    const out = tr(v)
    if (out !== v) { textRec.set(node, { orig: v, out }); node.nodeValue = out } else if (rec) textRec.delete(node)
  } else if (rec && v === rec.out) { node.nodeValue = rec.orig; textRec.delete(node) }
}
function doEl(el) {
  if (skipEl(el)) return
  let recs = attrRec.get(el)
  for (const a of ATTRS) {
    if (!el.hasAttribute(a)) continue
    const v = el.getAttribute(a)
    const rec = recs && recs[a]
    if (lang === 'en') {
      if (rec && v === rec.out) continue
      const out = tr(v)
      if (out !== v) { if (!recs) { recs = {}; attrRec.set(el, recs) } recs[a] = { orig: v, out }; el.setAttribute(a, out) } else if (rec) delete recs[a]
    } else if (rec && v === rec.out) { el.setAttribute(a, rec.orig); delete recs[a] }
  }
}
function walk(root) {
  if (!root) return
  if (root.nodeType === 3) { doText(root); return }
  if (root.nodeType !== 1) return
  doEl(root)
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT)
  let n
  while ((n = tw.nextNode())) { if (n.nodeType === 3) doText(n); else doEl(n) }
}

const META_DESC = { ms: null, en: 'QAVE Official: Premium Iranian Super Negin Saffron for customers in Malaysia. Selected red saffron threads in an elegant glass jar. Order easily via WhatsApp.' }
let msDesc = null
function applyHead() {
  document.documentElement.lang = lang === 'en' ? 'en' : 'ms'
  const meta = document.querySelector('meta[name="description"]')
  if (meta) { if (msDesc === null) msDesc = meta.getAttribute('content'); meta.setAttribute('content', lang === 'en' ? META_DESC.en : msDesc) }
}

let observer = null
let users = 0
function start() {
  applyHead()
  walk(document.body)
  if (observer) return
  observer = new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === 'characterData') doText(m.target)
      else if (m.type === 'attributes') doEl(m.target)
      else m.addedNodes.forEach(walk)
    }
  })
  observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS })
}
function stop() {
  if (observer) { observer.disconnect(); observer = null }
  const prev = lang; lang = 'ms'; walk(document.body); lang = prev
  document.documentElement.lang = 'ms'
  const meta = document.querySelector('meta[name="description"]')
  if (meta && msDesc !== null) meta.setAttribute('content', msDesc)
}

export function setLang(l) {
  lang = l === 'en' ? 'en' : 'ms'
  chosen = true
  try { localStorage.setItem(KEY, lang) } catch { /* abaikan */ }
  if (users > 0) start()
  listeners.forEach((f) => f())
}
export const getLang = () => lang
export const hasChosen = () => chosen
export function useLang() {
  return useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f) }, () => lang, () => 'ms')
}
/* Aktifkan penterjemah pada halaman kedai / resit (bukan admin). */
export function useTranslator() {
  useEffect(() => {
    users++
    start()
    return () => { users--; if (users === 0) stop() }
  }, [])
}
export const tx = (s) => (lang === 'en' ? tr(s) : s)

/* ---------- skrin pembuka: memuat + pilih bahasa ---------- */
export function LangSwitch({ className = '' }) {
  const l = useLang()
  return (
    <span className={`langsw ${className}`} data-notranslate role="group" aria-label="Language / Bahasa">
      <button type="button" className={l === 'ms' ? 'on' : ''} aria-pressed={l === 'ms'} onClick={() => setLang('ms')}>BM</button>
      <button type="button" className={l === 'en' ? 'on' : ''} aria-pressed={l === 'en'} onClick={() => setLang('en')}>EN</button>
    </span>
  )
}

export function Splash({ onDone }) {
  const [phase, setPhase] = useState('loading') // loading → choose → out
  useEffect(() => {
    document.body.classList.add('lock')
    const min = chosen ? 900 : 1500
    const t0 = Date.now()
    let done = false
    const finish = () => {
      if (done) return
      done = true
      setTimeout(() => setPhase(chosen ? 'out' : 'choose'), Math.max(0, min - (Date.now() - t0)))
    }
    if (document.readyState === 'complete') finish()
    else window.addEventListener('load', finish, { once: true })
    const cap = setTimeout(finish, 3500)
    return () => { clearTimeout(cap); window.removeEventListener('load', finish) }
  }, [])
  useEffect(() => {
    if (phase !== 'out') return
    document.body.classList.remove('lock')
    const t = setTimeout(onDone, 650)
    return () => clearTimeout(t)
  }, [phase, onDone])
  const pick = (l) => { setLang(l); setPhase('out') }
  return (
    <div className={`splash is-${phase}`} data-notranslate role="dialog" aria-modal="true" aria-label="QAVE Official">
      <div className="splash__in">
        <img className="splash__logo" src={IMAGES.logo} alt="QAVE Official" width="96" height="96" />
        <p className="splash__brand">QAVE OFFICIAL</p>
        <p className="splash__sub">Premium Iranian Super Negin Saffron</p>
        <div className="splash__bar" aria-hidden="true"><i /></div>
        <div className="splash__choose">
          <p className="splash__q">Pilih bahasa <span>·</span> Choose language</p>
          <div className="splash__btns">
            <button type="button" className="btn btn--burgundy" onClick={() => pick('ms')}>Bahasa Melayu</button>
            <button type="button" className="btn btn--ghost" onClick={() => pick('en')}>English</button>
          </div>
        </div>
      </div>
    </div>
  )
}
