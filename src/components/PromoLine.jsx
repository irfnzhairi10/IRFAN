/* Ayat promosi bergaya: bahagian pertama serif besar, bahagian kedua condong emas berkilau.
   Ayat dipecah pada koma pertama, contoh "Dapatkan sekarang, stok terhad!" */
export default function PromoLine({ text, tone = 'dark' }) {
  if (!text) return null
  const i = text.indexOf(',')
  const a = i > 0 ? text.slice(0, i + 1) : text
  const b = i > 0 ? text.slice(i + 1).trim() : ''
  return (
    <p className={`pl pl--${tone}`}>
      <span className="pl__orn" aria-hidden="true"><i /><b /><i /></span>
      <span className="pl__txt">
        <span className="pl__a">{a}</span>
        {b && <em className="pl__b">{b}</em>}
      </span>
      <span className="pl__orn" aria-hidden="true"><i /><b /><i /></span>
    </p>
  )
}
