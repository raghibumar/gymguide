import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { pages } from './pages.js'
import { QUOTES, QUOTE_PHOTOS } from './quotes.js'

// Monday = Day 1 … Saturday = Day 6. Sunday = rest.
const DAYS = [
  null,
  { name: 'Day 1 — Push', about: 'Chest, shoulders, back of arms', hash: 'day-1--push-chest-shoulders-triceps' },
  { name: 'Day 2 — Pull', about: 'Back, front of arms, grip', hash: 'day-2--pull-back-biceps-grip' },
  { name: 'Day 3 — Legs + Core', about: 'Legs and stomach', hash: 'day-3--legs--core' },
  { name: 'Day 4 — Gymnastics Skills', about: 'Handstand, L-sit, stretching', hash: 'day-4--gymnastics-skills--mobility' },
  { name: 'Day 5 — Upper Body', about: 'Pushing and pulling', hash: 'day-5--upper-body-strength' },
  { name: 'Day 6 — Lower Body + Core', about: 'Deadlift, one-leg work (Level 2)', hash: 'day-6--lower-body--core-level-2' },
]

const CARD_TEXT = {
  '/equipment': 'A photo of every tool. Its name. What it is for.',
  '/system': 'The 5 levels, the tests, and the week you follow.',
  '/workouts': 'Day 1 to Day 6, with photos and simple steps.',
  '/diet': 'What to eat, how much, and when.',
  '/my-plan': 'Your own road map, 3 months at a time.',
}

// A new mixed-up order each visit, so you do not always see the same first quotes.
function shuffled(n) {
  const order = [...Array(n).keys()]
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}

function QuoteBanner() {
  const [order] = useState(() => shuffled(QUOTES.length))
  const [pos, setPos] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setPos((n) => (n + 1) % QUOTES.length), 6000)
    return () => clearInterval(t)
  }, [paused])

  const step = (by) => setPos((n) => (n + by + QUOTES.length) % QUOTES.length)
  const quote = QUOTES[order[pos]]
  const photo = QUOTE_PHOTOS[order[pos] % QUOTE_PHOTOS.length]
  const nextPhoto = QUOTE_PHOTOS[order[(pos + 1) % QUOTES.length] % QUOTE_PHOTOS.length]

  return (
    <section
      className="hero"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Coach's words"
    >
      <img className="hero-photo" key={photo + pos} src={photo} alt="" />
      {/* load the next photo early so the change is smooth */}
      <img src={nextPhoto} alt="" hidden />
      <div className="hero-shade" />
      <div className="hero-inner">
        <div className="hero-label">Beginner → Monster</div>
        <p className="hero-quote" key={pos} aria-live="polite">
          “{quote}”
        </p>
        <div className="hero-controls">
          <button aria-label="Previous quote" onClick={() => step(-1)}>‹</button>
          <button aria-label={paused ? 'Play' : 'Pause'} onClick={() => setPaused(!paused)}>
            {paused ? '▶' : '❚❚'}
          </button>
          <button aria-label="Next quote" onClick={() => step(1)}>›</button>
          <span className="hero-count">
            {pos + 1} / {QUOTES.length}
          </span>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  const day = DAYS[new Date().getDay()]

  return (
    <div className="home">
      <QuoteBanner />

      <div className="home-row">
        {day ? (
          <Link className="today-card" to={`/workouts#${day.hash}`}>
            <span className="today-card-label">Today's workout</span>
            <strong>{day.name}</strong>
            <span>{day.about}</span>
            <span className="today-card-go">Open it →</span>
          </Link>
        ) : (
          <div className="today-card rest">
            <span className="today-card-label">Today</span>
            <strong>Rest day</strong>
            <span>Walk for 30 minutes. Stretch for 10.</span>
          </div>
        )}
      </div>

      <div className="page-cards">
        {pages
          .filter((p) => p.path !== '/')
          .map((p) => (
            <Link key={p.path} to={p.path} className="page-card">
              <span className="page-card-icon">{p.icon}</span>
              <strong>{p.title}</strong>
              <span>{CARD_TEXT[p.path]}</span>
            </Link>
          ))}
      </div>
    </div>
  )
}
