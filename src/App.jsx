import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import rehypeSlug from 'rehype-slug'
import GithubSlugger from 'github-slugger'
import { pages, resolveLink } from './pages.js'
import { photoSrc } from './photos.js'
import Home from './Home.jsx'

// ---------- helpers ----------

// Builds the "On this page" list from the headings in a Markdown file.
function buildToc(markdown) {
  const slugger = new GithubSlugger()
  const toc = []
  let inCode = false
  let seenTitle = false
  for (const line of markdown.split('\n')) {
    if (line.startsWith('```')) inCode = !inCode
    if (inCode) continue
    const m = /^(#{1,3}) (.+)$/.exec(line.trim())
    if (!m) continue
    const text = m[2]
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/[*_`]/g, '')
      .trim()
    const id = slugger.slug(text) // must run for every heading to stay in step with rehype-slug
    if (!seenTitle && m[1].length === 1) {
      seenTitle = true
      continue
    }
    if (m[1].length <= 2) toc.push({ id, text, level: m[1].length })
  }
  return toc
}

// Jumps to a heading. If the heading is inside a closed "tap to open" box, opens it first.
function scrollToId(id, smooth = true) {
  const el = document.getElementById(id)
  if (!el) return
  for (let box = el.closest('details'); box; box = box.parentElement?.closest('details')) box.open = true
  el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })
}

// Monday = Day 1 … Saturday = Day 6, Sunday = rest.
function todaysDayNumber() {
  const d = new Date().getDay() // 0 = Sunday
  return d === 0 ? null : d
}

// ---------- Markdown rendering ----------

function makeComponents() {
  return {
    a({ href, children, node, ...rest }) {
      const internal = resolveLink(href)
      if (internal) return <Link to={internal}>{children}</Link>
      if (href && href.startsWith('#')) {
        return (
          <a
            href={href}
            onClick={(e) => {
              e.preventDefault()
              const id = decodeURIComponent(href.slice(1))
              window.history.replaceState(null, '', '#' + id)
              scrollToId(id)
            }}
          >
            {children}
          </a>
        )
      }
      const isVideo = href && href.includes('youtube.com')
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" className={isVideo ? 'video-link' : undefined} {...rest}>
          {children}
        </a>
      )
    },
    table({ children, node, ...rest }) {
      return (
        <div className="table-wrap">
          <table {...rest}>{children}</table>
        </div>
      )
    },
    // Use the site's own copy of the photo. If that fails, fall back to the internet one.
    img({ node, src, ...rest }) {
      return (
        <img
          loading="lazy"
          src={photoSrc(src)}
          onError={(e) => {
            if (e.currentTarget.src !== src) e.currentTarget.src = src
          }}
          {...rest}
        />
      )
    },
    // Checklists in the Markdown become boxes you can really tick.
    input({ node, disabled, checked, ...rest }) {
      return <input {...rest} defaultChecked={checked} />
    },
  }
}

function Page({ page }) {
  const toc = useMemo(() => buildToc(page.content), [page])
  const components = useMemo(() => makeComponents(), [])
  const location = useLocation()

  useEffect(() => {
    document.title = `${page.title} — Gym Guide`
    if (location.hash) {
      const id = decodeURIComponent(location.hash.slice(1))
      // Photos load late and push the page down, so jump a few times until it settles.
      const timers = [0, 300, 1000, 2000].map((ms) => setTimeout(() => scrollToId(id, false), ms))
      return () => timers.forEach(clearTimeout)
    } else {
      window.scrollTo(0, 0)
    }
  }, [page, location.hash])

  const todayNumber = todaysDayNumber()
  const todayEntry =
    page.path === '/workouts' && todayNumber ? toc.find((t) => t.text.startsWith(`Day ${todayNumber} `)) : null

  return (
    <div className="page">
      <article className="content">
        {page.path === '/' && <Home />}
        {page.path === '/workouts' && (
          <div className="today-bar">
            {todayEntry ? (
              <button className="today-btn" onClick={() => scrollToId(todayEntry.id)}>
                Go to today's workout → {todayEntry.text}
              </button>
            ) : (
              <span className="today-rest">Today is your rest day. Walk 30 minutes and stretch.</span>
            )}
          </div>
        )}
        <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw, rehypeSlug]} components={components}>
          {page.content}
        </ReactMarkdown>
        <PrevNext page={page} />
      </article>

      {toc.length > 1 && (
        <aside className="toc">
          <div className="toc-title">On this page</div>
          {toc.map((t) => (
            <a
              key={t.id}
              href={'#' + t.id}
              className={'toc-link level-' + t.level}
              onClick={(e) => {
                e.preventDefault()
                window.history.replaceState(null, '', '#' + t.id)
                scrollToId(t.id)
              }}
            >
              {t.text}
            </a>
          ))}
        </aside>
      )}
    </div>
  )
}

function PrevNext({ page }) {
  const i = pages.indexOf(page)
  const prev = pages[i - 1]
  const next = pages[i + 1]
  return (
    <nav className="prev-next">
      {prev ? <Link to={prev.path}>← {prev.title}</Link> : <span />}
      {next ? <Link to={next.path}>{next.title} →</Link> : <span />}
    </nav>
  )
}

// ---------- layout ----------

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

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [theme, toggleTheme] = useTheme()
  const location = useLocation()

  useEffect(() => setMenuOpen(false), [location.pathname])

  const groups = [...new Set(pages.map((p) => p.group))]

  return (
    <div className="app">
      <header className="topbar">
        <button className="icon-btn menu-btn" aria-label="Open menu" onClick={() => setMenuOpen(!menuOpen)}>
          ☰
        </button>
        <Link to="/" className="brand">
          Gym Guide <span>Beginner → Monster</span>
        </Link>
        <button className="icon-btn" aria-label="Switch light or dark mode" onClick={toggleTheme}>
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </header>

      <nav className={'sidebar' + (menuOpen ? ' open' : '')}>
        {groups.map((g) => (
          <div key={g} className="nav-group">
            <div className="nav-group-title">{g}</div>
            {pages
              .filter((p) => p.group === g)
              .map((p) => (
                <NavLink key={p.path} to={p.path} end className="nav-link">
                  <span className="nav-icon">{p.icon}</span>
                  {p.title}
                </NavLink>
              ))}
          </div>
        ))}
      </nav>
      {menuOpen && <div className="backdrop" onClick={() => setMenuOpen(false)} />}

      <main className="main">
        <Routes>
          {pages.map((p) => (
            <Route key={p.path} path={p.path} element={<Page page={p} />} />
          ))}
          <Route path="*" element={<Page page={pages[0]} />} />
        </Routes>
      </main>
    </div>
  )
}
