import { useEffect, useState } from 'react'
import { CartProvider } from './state/CartContext'
import useReveal from './hooks/useReveal'
import { PRODUCTS, SHIPPING } from './config/store'
import Header from './components/Header'
import Hero from './components/Hero'
import Story from './components/Story'
import Product from './components/Product'
import Addons from './components/Addons'
import Book from './components/Book'
import Wholesale from './components/Wholesale'
import Why from './components/Why'
import Iran from './components/Iran'
import Enjoy from './components/Enjoy'
import Practice from './components/Practice'
import HowToOrder from './components/HowToOrder'
import Testimonials from './components/Testimonials'
import Faq from './components/Faq'
import FinalCTA from './components/FinalCTA'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'
import FloatingWhatsApp from './components/FloatingWhatsApp'
import InfoModal from './components/InfoModal'
import Admin from './components/Admin'
import Receipt from './components/Receipt'
import { useRuntime } from './lib/admin'
import { Splash, useTranslator } from './i18n'
import LivePrice from './components/LivePrice'
import { applyTheme, savedTheme, lightOnly } from './lib/theme'

function Schema() {
  const p = PRODUCTS[0]
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: p.description,
    brand: { '@type': 'Brand', name: 'QAVE Official' },
    offers: p.variants.map((v) => ({
      '@type': 'Offer', name: v.label, price: v.price, priceCurrency: 'MYR', availability: 'https://schema.org/InStock',
      shippingDetails: { '@type': 'OfferShippingDetails', shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'MY' }, shippingRate: { '@type': 'MonetaryAmount', value: SHIPPING.zones.west.fee, currency: 'MYR' } },
    })),
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
}

function Store({ isAdmin }) {
  const [info, setInfo] = useState(null)
  const [splash, setSplash] = useState(true)
  useReveal()
  useTranslator()
  return (
    <CartProvider>
      {splash && <Splash onDone={() => setSplash(false)} />}
      <a className="skip" href="#produk">Terus ke produk</a>
      <Header isAdmin={isAdmin} />
      <main>
        <Hero />
        <Story />
        <Product />
        <Addons />
        <Wholesale />
        <Why />
        <Iran />
        <Enjoy />
        <Practice />
        <HowToOrder />
        <Testimonials />
        <Faq />
        <FinalCTA />
      </main>
      <Footer onInfo={setInfo} isAdmin={isAdmin} />
      <CartDrawer />
      <FloatingWhatsApp />
      <InfoModal id={info} onClose={() => setInfo(null)} />
      <Book />
      <Schema />
    </CartProvider>
  )
}

function ReceiptPage({ code }) {
  useTranslator()
  return <Receipt code={code} />
}

export default function App() {
  const rt = useRuntime()
  const [hash, setHash] = useState(() => (typeof location !== 'undefined' ? location.hash : ''))
  useEffect(() => {
    const on = () => { setHash(location.hash); applyTheme(lightOnly(location.hash) ? 'light' : savedTheme()) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  if (hash === '#admin') return <Admin rt={rt} />
  if (hash === '#live') return <LivePrice />
  if (hash.startsWith('#resit')) return <ReceiptPage code={hash.slice(6)} />
  return <Store isAdmin={rt.isAdmin} />
}
