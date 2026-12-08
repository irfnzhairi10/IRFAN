import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import patternCrocus from './assets/pattern-crocus.webp'
import { IMAGES } from './config/store'

document.documentElement.style.setProperty('--pat', `url(${patternCrocus})`)
if (IMAGES.mandala) document.documentElement.style.setProperty('--mandala', `url(${IMAGES.mandala})`)

import { applyTheme, savedTheme, lightOnly } from './lib/theme'
applyTheme(lightOnly(location.hash) ? 'light' : savedTheme())

createRoot(document.getElementById('root')).render(<App />)
