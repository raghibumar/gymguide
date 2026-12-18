import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { NAV } from './nav.js'
import { QUOTES, QUOTE_PHOTOS } from './quotes.js'
import { CountUp, Icon } from './ui.jsx'
import workouts from './data/workouts.json'
import equipment from './data/equipment.json'

// Monday = Day 1 … Saturday = Day 6. Sunday = rest.
const DAYS = [
  null,
  { name: 'Day 1 — Push', short: 'Push', about: 'Chest, shoulders, back of arms', hash: 'day-1--push-chest-shoulders-triceps' },
  { name: 'Day 2 — Pull', short: 'Pull', about: 'Back, front of arms, grip', hash: 'day-2--pull-back-biceps-grip' },
  { name: 'Day 3 — Legs + Core', short: 'Legs', about: 'Legs and stomach', hash: 'day-3--legs--core' },
  { name: 'Day 4 — Gymnastics Skills', short: 'Skills', about: 'Handstand, L-sit, stretching', hash: 'day-4--gymnastics-skills--mobility' },
  { name: 'Day 5 — Upper Body', short: 'Upper', about: 'Pushing and pulling', hash: 'day-5--upper-body-strength' },
  { name: 'Day 6 — Lower Body + Core', short: 'Lower', about: 'Deadlift, one-leg work (Level 2)', hash: 'day-6--lower-body--core-level-2' },
]
const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const STATS = [
  { n: 5, label: 'levels to climb' },
  { n: 6, label: 'training days' },
  { n: workouts.sections.filter((s) => s.level === 1).reduce((a, s) => a + s.subs.length, 0), label: 'exercises with photos' },
  { n: equipment.sections.reduce((a, s) => a + s.subs.length, 0), label: 'gym tools explained' },
]

// A new mixed-up order each visit, so you do not always see the same first quotes.
function shuffled(n) {
  const order = [...Array(n).keys()]
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}

function Hero({ day }) {
  const [order] = useState(() => shuffled(QUOTES.length))
  const [pos, setPos] = useState(0)
  const [paused, setPaused] = useState(false)
  const last = useRef(0)

  const photoAt = (p) => QUOTE_PHOTOS[order[p] % QUOTE_PHOTOS.length]
  const go = (to) => { last.current = pos; setPos((to + QUOTES.length) % QUOTES.length) }

  return (
    <section className="hero" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-label="Coach's words">
      {/* the old photo stays underneath while the new one fades in */}
      <img className="hero-photo" src={photoAt(last.current)} alt="" />
      <img className="hero-photo fresh" key={pos} src={photoAt(pos)} alt="" />
      <img src={photoAt((pos + 1) % QUOTES.length)} alt="" hidden />
      <div className="hero-shade" />

      <div className="hero-inner">
        <div className="hero-label"><i />Beginner → Monster</div>
        <p className="hero-quote" key={pos} aria-live="polite">{QUOTES[order[pos]]}</p>

        <div className="hero-actions">
          {day ? (
            <Link className="btn big" to={`/workouts#${day.hash}`}>Start today's workout <Icon name="arrow" size={18} /></Link>
          ) : (
            <Link className="btn big" to="/workouts">See the workouts <Icon name="arrow" size={18} /></Link>
          )}
          <Link className="btn big glass" to="/equipment">I am new here</Link>
        </div>

        <div className="hero-controls">
          <button aria-label="Previous quote" onClick={() => go(pos - 1)}>‹</button>
          <button aria-label={paused ? 'Play' : 'Pause'} onClick={() => setPaused(!paused)}>{paused ? '▶' : '❚❚'}</button>
          <button aria-label="Next quote" onClick={() => go(pos + 1)}>›</button>
          {/* this bar fills in 7 seconds, then the next quote comes */}
          <div className="hero-progress">
            <i key={pos} style={{ animationPlayState: paused ? 'paused' : 'running' }} onAnimationEnd={() => go(pos + 1)} />
          </div>
          <span className="hero-count">{pos + 1} / {QUOTES.length}</span>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  const today = new Date().getDay() // 0 = Sunday
  const day = DAYS[today]
  const todayIndex = (today + 6) % 7 // Monday first

  return (
    <div className="home">
      <Hero day={day} />

      <div className="stats">
        {STATS.map((s) => (
          <div className="stat" key={s.label}>
            <strong><CountUp value={s.n} /></strong>
            <span>{s.label}</span>
          </div>
        ))}
      </div>

      <section className="week">
        <div className="week-head">
          <h2>Your week</h2>
          <p>{day ? <>Today is <strong>{day.name}</strong>. {day.about}.</> : <>Today is your <strong>rest day</strong>. Walk 30 minutes. Stretch 10.</>}</p>
        </div>
        <div className="week-row">
          {WEEK.map((w, i) => {
            const d = DAYS[i + 1]
            const cls = 'week-day' + (i === todayIndex ? ' today' : '') + (d ? '' : ' rest')
            const inside = (
              <>
                <small>{w}</small>
                <strong>{(d ? d.short : 'Rest')}</strong>
                <span>{d ? 'Day ' + (i + 1) : 'Walk'}</span>
              </>
            )
            return d ? <Link key={w} className={cls} to={`/workouts#${d.hash}`}>{inside}</Link> : <div key={w} className={cls}>{inside}</div>
          })}
        </div>
      </section>

      <h2 className="band">Explore the guide</h2>
      <div className="page-cards">
        {NAV.filter((p) => p.path !== '/').map((p, i) => (
          <Link key={p.path} to={p.path} className="page-card">
            <img src={p.photo} alt="" loading="lazy" />
            <span className="page-card-num">0{i + 1}</span>
            <span className="page-card-body">
              <span className="page-card-icon"><Icon name={p.icon} size={20} /></span>
              <strong>{p.title}</strong>
              <span>{p.about}</span>
              <em>Open <Icon name="arrow" size={15} /></em>
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}
