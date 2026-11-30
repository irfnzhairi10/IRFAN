import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import { IMAGES } from './config/store'

if (IMAGES.mandala) document.documentElement.style.setProperty('--mandala', `url(${IMAGES.mandala})`)

createRoot(document.getElementById('root')).render(<App />)
