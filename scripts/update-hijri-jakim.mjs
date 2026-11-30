// Kemas kini jadual Hijrah rasmi JAKIM daripada API e-solat (tahun semasa), gabung dengan jadual sedia ada.
// Guna: node scripts/update-hijri-jakim.mjs
import { writeFileSync } from 'node:fs'
import { JAKIM_STARTS } from '../src/config/hijri-jakim.js'

const MON = { Jan: 1, Feb: 2, Mac: 3, Apr: 4, Mei: 5, Jun: 6, Jul: 7, Ogos: 8, Sep: 9, Okt: 10, Nov: 11, Dis: 12 }
const res = await fetch('https://www.e-solat.gov.my/index.php?r=esolatApi/TakwimSolat&period=year&zone=SGR01')
const data = await res.json()
if (data.status !== 'OK!') throw new Error('API JAKIM: ' + data.status)
const day = 86400000
const map = new Map(JAKIM_STARTS.map(([y, m, g]) => [`${y}-${m}`, [y, m, g]]))
let last = ''
for (const r of data.prayerTime) {
  const [d, mn, y] = r.date.split('-')
  const g = Date.UTC(+y, MON[mn] - 1, +d)
  const [hy, hm, hd] = r.hijri.split('-').map(Number)
  map.set(`${hy}-${hm}`, [hy, hm, new Date(g - (hd - 1) * day).toISOString().slice(0, 10)])
  last = new Date(g).toISOString().slice(0, 10)
}
const rows = [...map.values()].sort((a, b) => (a[2] < b[2] ? -1 : 1))
const out = `/* Jadual rasmi JAKIM (e-solat.gov.my): tarikh Masihi bagi 1 setiap bulan Hijrah.
   Dikemas kini oleh scripts/update-hijri-jakim.mjs pada ${new Date().toISOString().slice(0, 10)}. Meliputi sehingga ${last}.
   [tahun Hijrah, bulan Hijrah, 'TTTT-BB-HH' bagi hari pertama] */
export const JAKIM_STARTS = [
${rows.map(([y, m, g]) => `  [${y}, ${m}, '${g}']`).join(',\n')}
]
export const JAKIM_COVERED_UNTIL = '${last}'
`
writeFileSync(new URL('../src/config/hijri-jakim.js', import.meta.url), out)
console.log(`Jadual dikemas kini: ${rows.length} bulan, hingga ${last}`)
