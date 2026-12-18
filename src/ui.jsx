// Shared building blocks used by every page.
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

// ---------- small text formatter ----------
// Page text is stored as plain strings. A few marks are allowed inside them:
//   **bold**   *soft*   [words](link)   `code`
const MARKS = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|\*[^*\s][^*]*\*|`[^`]+`)/g

export function fmt(text) {
  if (!text) return null
  return text.split(MARKS).map((part, i) => {
    if (part.startsWith('**')) return <strong key={i}>{fmt(part.slice(2, -2))}</strong>
    if (part.startsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>
    if (part.startsWith('[')) {
      const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part)
      return <A key={i} href={m[2]}>{fmt(m[1])}</A>
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) return <em key={i}>{fmt(part.slice(1, -1))}</em>
    return part.split('\n').map((line, j) => (j ? [<br key={j} />, line] : line))
  })
}

// A link: inside the site, to a spot on this page, or out to the internet.
export function A({ href, children, className }) {
  if (href.startsWith('/')) return <Link to={href} className={className}>{children}</Link>
  if (href.startsWith('#')) return <a href={href} className={className}>{children}</a>
  const video = href.includes('youtube.com')
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className || (video ? 'video-link' : undefined)}>
      {children}
    </a>
  )
}

// ---------- things saved in this browser (ticks and typed numbers) ----------
const KEY = 'gym-guide-saved-v1'
const readAll = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} }
}
export function useSaved(name, start) {
  const [value, setValue] = useState(() => readAll()[name] ?? start)
  useEffect(() => {
    const all = readAll()
    if (value === start || value === '' || value === false) delete all[name]
    else all[name] = value
    localStorage.setItem(KEY, JSON.stringify(all))
    window.dispatchEvent(new Event('saved-change'))
  }, [name, value, start])
  return [value, setValue]
}

// Everything saved on this device. Updates when a tick or number changes.
export function useAllSaved() {
  const [all, setAll] = useState(readAll)
  useEffect(() => {
    const update = () => setAll(readAll())
    window.addEventListener('saved-change', update)
    return () => window.removeEventListener('saved-change', update)
  }, [])
  return all
}

function Blank({ name, hint }) {
  const [value, setValue] = useSaved(name, '')
  return <input className="blank" value={value} placeholder={hint || 'write here'} aria-label={hint || 'Your answer'} onChange={(e) => setValue(e.target.value)} />
}

function Tick({ name, children }) {
  const [on, setOn] = useSaved(name, false)
  return (
    <label className={'tick' + (on ? ' on' : '')}>
      <input type="checkbox" checked={!!on} onChange={(e) => setOn(e.target.checked)} />
      <span>{children}</span>
    </label>
  )
}

// ---------- blocks ----------
const IMG_IN_CELL = /\{\{img:([^}]+)\}\}/
const BLANK = /_{3,}/

function Cell({ text, saveKey }) {
  const img = IMG_IN_CELL.exec(text)
  if (img) return <button className="photo cell-photo" onClick={() => zoom([{ src: img[1], tag: '' }], 0)} aria-label="Open this photo big"><img className="cell-img" src={img[1]} alt="" loading="lazy" /></button>
  // every run of ____ becomes a box you can type in
  if (BLANK.test(text) && saveKey) {
    const parts = text.split(/_{3,}/)
    return (
      <span className="blank-wrap">
        {parts.map((part, i) => (
          <span key={i}>
            {fmt(part)}
            {i < parts.length - 1 && <Blank name={`${saveKey}:${i}`} hint=" " />}
          </span>
        ))}
      </span>
    )
  }
  if (text === '☐' || text === '☐ done') return saveKey ? <Tick name={saveKey}>done</Tick> : text
  return fmt(text)
}

export function Table({ head, rows, saveKey }) {
  // Empty cells in a table you are meant to fill in become boxes you can type in.
  const fillable = saveKey && rows.some((r) => r.some((c) => c === '' || BLANK.test(c) || c.startsWith('☐')))
  // On phones: a table with 4 columns of words is shown as one small card per row (easier to read
  // than sliding sideways). A very wide table keeps its first column in view while you slide.
  const stack = head.length === 4 && head[0] !== '#' && !fillable
  const label = (h) => String(h).replace(/[*`]/g, '')
  return (
    <div className={'table-wrap' + (stack ? ' stack' : '') + (head.length >= 6 ? ' wide' : '')}>
      <table>
        <thead>
          <tr>{head.map((h, i) => <th key={i}>{fmt(h)}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>
              {row.map((c, i) => (
                <td key={i} data-label={label(head[i] ?? '')}>
                  {fillable && c === '' && i > 0 ? <Blank name={`${saveKey}:${r}:${i}`} hint=" " /> : <Cell text={c} saveKey={fillable ? `${saveKey}:${r}:${i}` : null} />}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// Opens the photo viewer. "list" is every photo in the group, "index" is the one tapped.
const zoom = (list, index, title) => window.dispatchEvent(new CustomEvent('zoom-photo', { detail: { list, index, title } }))

export function Photos({ items, caption, labels, title }) {
  const pair = labels && items.length === 2
  const list = items.map((im, i) => ({ src: im.src, tag: pair ? (i === 0 ? 'Start' : 'Finish') : '' }))
  return (
    <figure className="photos">
      <div className="photos-row">
        {items.map((im, i) => (
          <button key={i} className="photo" onClick={() => zoom(list, i, (title || caption))} aria-label="Open this photo big">
            <img src={im.src} alt={caption || ''} loading="lazy" onError={(e) => (e.currentTarget.parentElement.style.display = 'none')} />
            {pair && <span className="photo-tag">{list[i].tag}</span>}
            <span className="photo-zoom"><Icon name="zoom" size={16} /></span>
          </button>
        ))}
      </div>
      {caption && <figcaption>{fmt(caption)}</figcaption>}
    </figure>
  )
}

export function Videos({ items, note }) {
  return (
    <p className="videos">
      {items.map((v, i) => (
        <a key={i} className="video-btn" href={v.url} target="_blank" rel="noopener noreferrer">
          <Icon name="play" size={14} /> {v.label}
        </a>
      ))}
      {note && <span className="videos-note">{fmt(note)}</span>}
    </p>
  )
}

// Lines that start with these labels get their own colour and sign.
const KIND = { 'Do it': 'yes', 'Do not': 'no', 'Stay safe': 'warn', 'Get ready': 'prep', Why: 'why', 'Too hard?': 'easy', Weight: 'info', Tip: 'warn', 'What it is': 'info', 'Used for': 'info', 'Also called': 'info', 'Best for': 'info' }

// Draws a list of content blocks. saveKey lets fill-in tables remember what you typed.
export function Blocks({ blocks, saveKey, photoLabels, photoTitle }) {
  return blocks.map((b, i) => {
    const key = saveKey ? `${saveKey}:${i}` : null
    switch (b.type) {
      case 'p': return <p key={i}>{fmt(b.text)}</p>
      case 'list': {
        const L = b.ordered ? 'ol' : 'ul'
        const kinds = b.items.map((t) => KIND[/^\*\*([^*:]+):\*\*/.exec(t)?.[1]])
        const marked = !b.ordered && kinds.some(Boolean)
        return (
          <L key={i} className={marked ? 'marked' : b.ordered ? 'numbered' : undefined}>
            {b.items.map((t, j) => <li key={j} className={marked ? 'k-' + (kinds[j] || 'info') : undefined}>{fmt(t)}</li>)}
          </L>
        )
      }
      case 'checklist':
        return <div key={i} className="ticks">{b.items.map((t, j) => <Tick key={j} name={`${key || 'check'}:${j}`}>{fmt(t)}</Tick>)}</div>
      case 'table': return <Table key={i} head={b.head} rows={b.rows} saveKey={key} />
      case 'images': return <Photos key={i} items={b.items} caption={b.caption} labels={photoLabels} title={photoTitle} />
      case 'videos': return <Videos key={i} items={b.items} note={b.note} />
      case 'goals':
        return (
          <div key={i} className="goals">
            {b.rows.map((r, j) => (
              <div className="goal" key={j}>
                <Tick name={`${key}:t${j}`}>
                  <strong>{fmt(r[0])}</strong>
                  <span className="goal-text">{fmt(r[1])}</span>
                </Tick>
                <Blank name={`${key}:v${j}`} hint="I did…" />
              </div>
            ))}
          </div>
        )
      case 'note': return <div key={i} className="note"><Blocks blocks={b.blocks} /></div>
      default: return null
    }
  })
}

// ---------- layout pieces ----------
export function PageHead({ title, kicker, children }) {
  useEffect(() => { document.title = `${title} — Gym Guide` }, [title])
  return (
    <header className="page-head">
      {kicker && <span className="kicker">{kicker}</span>}
      <h1>{title}</h1>
      {children}
    </header>
  )
}

// A section drawn as a card: its title, its content, and any smaller parts inside it.
export function SectionCard({ section, saveKey, children }) {
  return (
    <section className="card" id={section.id}>
      {section.title && <h2>{section.title}</h2>}
      <Blocks blocks={section.blocks} saveKey={saveKey && `${saveKey}:${section.id}`} />
      {children}
      {section.subs?.map((sub) => (
        <div className="sub" key={sub.id} id={sub.id}>
          <h3>{sub.title}</h3>
          <Blocks blocks={sub.blocks} saveKey={saveKey && `${saveKey}:${sub.id}`} />
        </div>
      ))}
    </section>
  )
}

// A card that opens and closes when you tap its title.
export function FoldCard({ title, id, startOpen, children }) {
  const [open, setOpen] = useState(!!startOpen)
  useEffect(() => {
    const check = () => { if (id && decodeURIComponent(window.location.hash.slice(1)) === id) setOpen(true) }
    check()
    window.addEventListener('hashchange', check)
    return () => window.removeEventListener('hashchange', check)
  }, [id])
  return (
    <section className={'card fold' + (open ? ' open' : '')} id={id}>
      <button className="fold-head" aria-expanded={open} onClick={() => setOpen(!open)}>
        <h2>{title}</h2>
        <span className="fold-arrow">{open ? '−' : '+'}</span>
      </button>
      {open && <div className="fold-body">{children}</div>}
    </section>
  )
}

// A row of tabs. The page decides what to show for the chosen tab.
export function Tabs({ tabs, value, onChange, label }) {
  const row = useRef(null)
  useEffect(() => {
    const el = row.current, on = el?.querySelector('.tab.on')
    if (on) el.scrollTo({ left: on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2, behavior: 'smooth' })
  }, [value])
  return (
    <div className="tabs" role="tablist" aria-label={label} ref={row}>
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} className={'tab' + (value === t.id ? ' on' : '')} onClick={() => onChange(t.id)}>
          {t.label}
          {t.small && <small>{t.small}</small>}
        </button>
      ))}
    </div>
  )
}

// Level-1 headings start a group; the smaller sections after them belong to it.
export function groupSections(sections) {
  const groups = [{ id: 'intro', title: '', sections: [] }]
  for (const s of sections) {
    if (s.level === 1) groups.push({ id: s.id, title: s.title, sections: [s] })
    else groups.at(-1).sections.push(s)
  }
  return groups
}

// Finds which section (or part) has this id.
export const holdsId = (section, id) => section.id === id || section.subs?.some((s) => s.id === id)

// When the address has a #spot, open the right tab (if the page has tabs) and scroll to it.
export function useHashJump(tabFor, setTab) {
  const { hash, pathname } = useLocation()
  useEffect(() => {
    if (!hash) { window.scrollTo(0, 0); return }
    const id = decodeURIComponent(hash.slice(1))
    const tab = tabFor?.(id)
    if (tab != null) setTab(tab)
    // photos load late and push things down, so jump a few times until it settles
    const timers = [60, 400, 1200].map((ms) => setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }), ms))
    return () => timers.forEach(clearTimeout)
  }, [hash, pathname])
}

// A row of small buttons that jump to the sections of a long page.
export function JumpChips({ sections }) {
  return (
    <nav className="chips" aria-label="On this page">
      {sections.filter((s) => s.title).map((s) => (
        <a key={s.id} className="chip" href={'#' + s.id} onClick={(e) => { e.preventDefault(); window.history.replaceState(null, '', '#' + s.id); document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}>
          {s.title.replace(/^\d+\.\s*/, '')}
        </a>
      ))}
    </nav>
  )
}

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// A number that counts up to its value the first time you see it, and glides when it changes.
export function CountUp({ value, suffix = '' }) {
  const [shown, setShown] = useState(calm() ? value : 0)
  const el = useRef(null)
  const from = useRef(0)
  const seen = useRef(false)
  useEffect(() => {
    if (calm()) { setShown(value); return }
    let frame
    const run = () => {
      const start = performance.now(), a = from.current
      const tick = (now) => {
        const t = Math.min(Math.max((now - start) / 800, 0), 1)
        const v = a + (value - a) * (1 - Math.pow(1 - t, 3))
        from.current = v
        setShown(v)
        if (t < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }
    if (seen.current) { run(); return () => cancelAnimationFrame(frame) }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen.current = true; io.disconnect(); run() } })
    io.observe(el.current)
    return () => { io.disconnect(); cancelAnimationFrame(frame) }
  }, [value])
  return <span ref={el}>{Math.round(shown).toLocaleString()}{suffix}</span>
}

// The photo viewer. It covers the page and shows one photo as big as the screen allows.
//  - tap the photo to zoom in, then move your finger or mouse to look around
//  - arrows, arrow keys or a swipe go to the next photo in the group
//  - the X, the dark area or Esc closes it
export function Lightbox() {
  const [view, setView] = useState(null) // { list, index, title }
  const [zoomed, setZoomed] = useState(false)
  const [spot, setSpot] = useState('50% 50%')
  const touch = useRef(null)

  const close = () => { setView(null); setZoomed(false) }
  const move = (by) => { setZoomed(false); setView((v) => v && { ...v, index: (v.index + by + v.list.length) % v.list.length }) }

  useEffect(() => {
    const open = (e) => { setZoomed(false); setView(e.detail) }
    window.addEventListener('zoom-photo', open)
    return () => window.removeEventListener('zoom-photo', open)
  }, [])

  useEffect(() => {
    if (!view) return
    const key = (e) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') move(1)
      if (e.key === 'ArrowLeft') move(-1)
    }
    window.addEventListener('keydown', key)
    document.body.style.overflow = 'hidden' // the page behind must not scroll
    return () => { window.removeEventListener('keydown', key); document.body.style.overflow = '' }
  }, [!!view])

  if (!view) return null
  const photo = view.list[view.index]
  const many = view.list.length > 1

  // where the finger or mouse is on the photo, so the zoom follows it
  const look = (e) => {
    if (!zoomed) return
    const p = e.touches ? e.touches[0] : e
    const box = e.currentTarget.getBoundingClientRect()
    const x = Math.min(Math.max(((p.clientX - box.left) / box.width) * 100, 0), 100)
    const y = Math.min(Math.max(((p.clientY - box.top) / box.height) * 100, 0), 100)
    setSpot(x + '% ' + y + '%')
  }
  const toggle = (e) => {
    e.stopPropagation()
    const box = e.currentTarget.getBoundingClientRect()
    setSpot(((e.clientX - box.left) / box.width) * 100 + '% ' + ((e.clientY - box.top) / box.height) * 100 + '%')
    setZoomed(!zoomed)
  }
  const stop = (e) => e.stopPropagation()

  return (
    <div
      className="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={close}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - (touch.current ?? 0)
        if (!zoomed && many && Math.abs(dx) > 60) move(dx < 0 ? 1 : -1)
      }}
    >
      <div className="lb-top" onClick={stop}>
        <span className="lb-title">
          {photo.tag && <b>{photo.tag}</b>}
          {view.title}
          {many && <i>{view.index + 1} / {view.list.length}</i>}
        </span>
        <button onClick={() => setZoomed(!zoomed)} aria-label={zoomed ? 'Zoom out' : 'Zoom in'}><Icon name={zoomed ? 'zoomOut' : 'zoom'} /></button>
        <button onClick={close} aria-label="Close photo" autoFocus>✕</button>
      </div>

      <div className={'lb-frame' + (zoomed ? ' zoomed' : '')} onClick={toggle} onMouseMove={look} onTouchMove={look}>
        <img key={photo.src} src={photo.src} alt={view.title || ''} style={{ transformOrigin: spot }} draggable="false" />
      </div>

      {many && (
        <>
          <button className="lb-arrow left" onClick={(e) => { stop(e); move(-1) }} aria-label="Previous photo">‹</button>
          <button className="lb-arrow right" onClick={(e) => { stop(e); move(1) }} aria-label="Next photo">›</button>
          <div className="lb-thumbs" onClick={stop}>
            {view.list.map((p, i) => (
              <button key={p.src} className={i === view.index ? 'on' : ''} onClick={() => { setZoomed(false); setView({ ...view, index: i }) }} aria-label={'Photo ' + (i + 1)}>
                <img src={p.src} alt="" />
              </button>
            ))}
          </div>
        </>
      )}
      <p className="lb-hint">{(zoomed ? 'Move to look around. Tap to zoom out.' : 'Tap the photo to zoom in.')}</p>
    </div>
  )
}

// Small line icons, drawn here so they look the same on every phone and computer.
const ICONS = {
  fire: <path d="M12 3c.6 3.2 5 5.2 5 10a5 5 0 0 1-10 0c0-1.9.8-3.2 2-4.3.2 1.5.8 2.4 1.7 2.9C10.6 8.6 11 5.8 12 3z" />,
  home: <path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  tools: <path d="M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11" />,
  steps: <path d="M3 20h4.5v-4.5H12V11h4.5V6.5H21" />,
  bolt: <path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z" />,
  food: <path d="M3.5 12h17a8.5 8.5 0 0 1-17 0zM9 3.5c-1 1.2 1 2.3 0 3.5M13 3.5c-1 1.2 1 2.3 0 3.5" />,
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  down: <path d="M12 4v11M6.5 10.5 12 16l5.5-5.5M5 20h14" />,
  up: <path d="M12 19V5M6 11l6-6 6 6" />,
  zoom: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5M11 8v6M8 11h6" /></>,
  zoomOut: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5M8 11h6" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  moon: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  play: <path d="M7 4.5v15l12-7.5z" />,
}
export function Icon({ name, size = 20 }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  )
}
