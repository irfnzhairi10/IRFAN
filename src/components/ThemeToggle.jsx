import { setTheme, useTheme } from '../lib/theme'

export default function ThemeToggle({ className = 'themebtn' }) {
  const t = useTheme()
  const dark = t === 'dark'
  return (
    <button type="button" className={className} onClick={() => setTheme(dark ? 'light' : 'dark')} aria-label={dark ? 'Tukar ke mod cerah' : 'Tukar ke mod gelap'} aria-pressed={dark} data-notranslate>
      {dark ? (
        <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M5.3 18.7L7 17M17 7l1.7-1.7" /></svg>
      ) : (
        <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" /></svg>
      )}
    </button>
  )
}
