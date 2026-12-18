import { useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { NAV, SHOW_PERSONAL } from './nav.js'
import { Icon, Lightbox } from './ui.jsx'
import Start from './pages/Start.jsx'
import Equipment from './pages/Equipment.jsx'
import System from './pages/System.jsx'
import Workouts from './pages/Workouts.jsx'
import Diet from './pages/Diet.jsx'
import Motivation from './pages/Motivation.jsx'
import Plan from './pages/Plan.jsx'

function useTheme() {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('theme')
    if (saved) return saved
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('theme', theme)
  }, [theme])
  return [theme, () => setTheme(theme === 'dark' ? 'light' : 'dark')]
}

// ---------- Install as an app ----------
// Chrome on Android can install the site with one tap, but only when it offers to
// (the site must be on https). iPhones never offer: there you add it from the Share menu.
// So on every phone we show an Install button. One tap installs when the browser allows it;
// otherwise the button opens short steps for that phone.
let savedOffer = null
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  savedOffer = e // can arrive before the page is drawn, so keep it here
  window.dispatchEvent(new Event('install-offer'))
})

const isInstalled = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
const phoneKind = () => {
  const ua = navigator.userAgent
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'iphone'
  if (/Android/.test(ua)) return 'android'
  return ''
}

function useInstall() {
  const [offer, setOffer] = useState(savedOffer)
  const [installed, setInstalled] = useState(isInstalled)
  const [help, setHelp] = useState(false)
  useEffect(() => {
    const ready = () => setOffer(savedOffer)
    const done = () => { savedOffer = null; setOffer(null); setInstalled(true); setHelp(false) }
    window.addEventListener('install-offer', ready)
    window.addEventListener('appinstalled', done)
    return () => { window.removeEventListener('install-offer', ready); window.removeEventListener('appinstalled', done) }
  }, [])
  const kind = phoneKind()
  const show = !installed && (offer || kind)
  const start = async () => {
    if (!offer) return setHelp(true)
    offer.prompt()
    await offer.userChoice
    savedOffer = null
    setOffer(null)
  }
  return { show, start, help, closeHelp: () => setHelp(false), kind }
}

// Steps for phones where the browser cannot install with one tap.
function InstallHelp({ kind, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  const steps = kind === 'iphone'
    ? ['Open this site in Safari.', 'Tap the Share button (a square with an arrow pointing up).', 'Scroll down and tap "Add to Home Screen".', 'Tap "Add". The Gym Guide icon is now on your home screen.']
    : ['Open this site in Chrome.', 'Tap the three dots ⋮ at the top right.', 'Tap "Add to Home screen" or "Install app".', 'Tap "Install". The Gym Guide icon is now on your home screen.']
  return (
    <div className="sheet-back" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label="How to install" onClick={(e) => e.stopPropagation()}>
        <button className="sheet-close" onClick={onClose} aria-label="Close">✕</button>
        <span className="brand-mark"><Icon name="down" size={18} /></span>
        <h2>Install Gym Guide</h2>
        <p>Put the guide on your home screen. It opens like an app and works in the gym with no internet.</p>
        <ol>{steps.map((t) => <li key={t}>{t}</li>)}</ol>
        {!window.isSecureContext && <p className="sheet-warn">This address is not secure (it starts with http, not https), so the phone will not offer to install it. Open the real, published site and it will work.</p>}
        <button className="btn" onClick={onClose}>Got it</button>
      </div>
    </div>
  )
}

// How far down the page you are (0 to 1), and whether you have scrolled a long way.
function useScroll() {
  const [state, setState] = useState({ part: 0, far: false })
  useEffect(() => {
    let frame
    const read = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setState({ part: max > 0 ? window.scrollY / max : 0, far: window.scrollY > 700 })
    }
    const onScroll = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(read) }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return state
}

// Cards below the screen slide up softly as you scroll to them.
function useReveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }),
      { rootMargin: '0px 0px -6% 0px' }
    )
    const seen = new WeakSet()
    const tag = () =>
      document.querySelectorAll('.content .card, .content .band, .content .tool-group > h2, .content .stat, .content .page-card').forEach((el) => {
        if (seen.has(el)) return
        seen.add(el)
        if (el.getBoundingClientRect().top > window.innerHeight * 0.92) { el.classList.add('rv'); io.observe(el) }
      })
    tag()
    const mo = new MutationObserver(tag)
    mo.observe(document.querySelector('.main'), { childList: true, subtree: true })
    return () => { io.disconnect(); mo.disconnect() }
  }, [])
}

function PrevNext() {
  const { pathname } = useLocation()
  const i = NAV.findIndex((p) => p.path === pathname)
  if (i < 0) return null
  const prev = NAV[i - 1], next = NAV[i + 1]
  return (
    <nav className="prev-next">
      {prev ? <Link to={prev.path} className="pn"><small>Back</small><span>← {prev.title}</span></Link> : <span />}
      {next ? <Link to={next.path} className="pn next"><small>Next</small><span>{next.title} →</span></Link> : <span />}
    </nav>
  )
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [theme, toggleTheme] = useTheme()
  const location = useLocation()
  const { part, far } = useScroll()
  useReveal()
  const install = useInstall()
  useEffect(() => setMenuOpen(false), [location.pathname])
  const groups = [...new Set(NAV.map((p) => p.group))]

  return (
    <div className="app">
      <div className="read-bar" style={{ transform: `scaleX(${part})` }} />
      <header className="topbar">
        <button className="icon-btn menu-btn" aria-label="Open menu" onClick={() => setMenuOpen(!menuOpen)}><Icon name="menu" /></button>
        <Link to="/" className="brand">
          <span className="brand-mark"><Icon name="tools" size={18} /></span>
          <span className="brand-name">Gym Guide</span>
          <span className="brand-tag">Beginner → Monster</span>
        </Link>
        {install.show && <button className="install-btn" onClick={install.start}><Icon name="down" size={16} /> Install<span> app</span></button>}
        <button className="icon-btn" aria-label="Switch light or dark mode" onClick={toggleTheme}>
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
        </button>
      </header>

      <nav className={'sidebar' + (menuOpen ? ' open' : '')}>
        {groups.map((g) => (
          <div key={g} className="nav-group">
            <div className="nav-group-title">{g}</div>
            {NAV.filter((p) => p.group === g).map((p) => (
              <NavLink key={p.path} to={p.path} end className="nav-link">
                <span className="nav-icon"><Icon name={p.icon} size={18} /></span>
                {p.title}
              </NavLink>
            ))}
          </div>
        ))}
        <p className="side-note">Show up. Add a little. Repeat.</p>
      </nav>
      {menuOpen && <div className="backdrop" onClick={() => setMenuOpen(false)} />}

      <main className="main">
        <div className="content" key={location.pathname}>
          <Routes>
            <Route path="/" element={<Start />} />
            <Route path="/equipment" element={<Equipment />} />
            <Route path="/system" element={<System />} />
            <Route path="/workouts" element={<Workouts />} />
            <Route path="/diet" element={<Diet />} />
            <Route path="/motivation" element={<Motivation />} />
            {SHOW_PERSONAL && <Route path="/my-plan" element={<Plan />} />}
            <Route path="*" element={<Start />} />
          </Routes>
          <PrevNext />
          <footer className="foot">Gym Guide · General training advice, not medical advice.</footer>
        </div>
      </main>

      {/* phones get the pages as a bar at the bottom, under the thumb */}
      <nav className="bottom-nav" aria-label="Pages">
        {NAV.map((p) => (
          <NavLink key={p.path} to={p.path} end>
            <Icon name={p.icon} size={21} />
            <span>{p.short}</span>
          </NavLink>
        ))}
      </nav>

      <button className={'to-top' + (far ? ' show' : '')} aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
        <Icon name="up" />
      </button>
      <Lightbox />
      {install.help && <InstallHelp kind={install.kind} onClose={install.closeHelp} />}
    </div>
  )
}
