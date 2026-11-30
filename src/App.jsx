import { useState } from 'react'
import { CartProvider } from './state/CartContext'
import useReveal from './hooks/useReveal'
import { PRODUCTS, SHIPPING } from './config/store'
import Header from './components/Header'
import Hero from './components/Hero'
import Story from './components/Story'
import Product from './components/Product'
import Why from './components/Why'
import Iran from './components/Iran'
import Enjoy from './components/Enjoy'
import HowToOrder from './components/HowToOrder'
import Testimonials from './components/Testimonials'
import Faq from './components/Faq'
import FinalCTA from './components/FinalCTA'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'
import FloatingWhatsApp from './components/FloatingWhatsApp'
import InfoModal from './components/InfoModal'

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

export default function App() {
  const [info, setInfo] = useState(null)
  useReveal()
  return (
    <CartProvider>
      <a className="skip" href="#produk">Terus ke produk</a>
      <Header />
      <main>
        <Hero />
        <Story />
        <Product />
        <Why />
        <Iran />
        <Enjoy />
        <HowToOrder />
        <Testimonials />
        <Faq />
        <FinalCTA />
      </main>
      <Footer onInfo={setInfo} />
      <CartDrawer />
      <FloatingWhatsApp />
      <InfoModal id={info} onClose={() => setInfo(null)} />
      <Schema />
    </CartProvider>
  )
}
