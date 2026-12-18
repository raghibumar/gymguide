import { useMemo, useState } from 'react'
import data from '../data/workouts.json'
import { Blocks, PageHead, SectionCard, Tabs, groupSections, holdsId, useHashJump } from '../ui.jsx'

// Sections that go under the "Help" tab.
const HELP = ['Cool-down', 'If a tool', 'No gym', 'Questions', 'Pre-gym']
const isHelp = (s) => HELP.some((start) => s.title.startsWith(start))

// "Day 3 — Legs + Core" -> { n: 3, name: "Legs + Core" }
const dayInfo = (title) => {
  const m = /^Day (\d) — ([^(]+)/.exec(title)
  return m ? { n: +m[1], name: m[2].trim() } : null
}

function buildTabs() {
  const groups = groupSections(data.sections)
  const days = groups
    .filter((g) => dayInfo(g.title))
    .map((g) => ({ ...dayInfo(g.title), id: 'day' + dayInfo(g.title).n, title: g.title, sections: g.sections.filter((s) => !isHelp(s)) }))
  const basics = groups[0].sections
  const help = data.sections.filter(isHelp)
  return { days, basics, help }
}

function Exercise({ sub }) {
  const title = sub.title
  const m = /^(\d+)\.\s*(.+)$/.exec(title)
  return (
    <article className="card exercise" id={sub.id}>
      <h3>
        {m && <span className="num">{m[1]}</span>}
        {m ? m[2] : title}
      </h3>
      <Blocks blocks={sub.blocks} photoLabels photoTitle={m ? m[2] : title} />
    </article>
  )
}

function Day({ day, onGo, last }) {
  const [main, ...extra] = day.sections
  return (
    <>
      <section className="day-banner" id={main.id}>
        <img src={main.subs.flatMap((s) => s.blocks).find((b) => b.type === 'images')?.items[0].src} alt="" />
        <div>
          <span className="day-num">Day {day.n}</span>
          <h2>{day.name}</h2>
          <p>{main.subs.length} exercises · about 60 minutes</p>
        </div>
      </section>
      <section className="card">
        <h3>Today's list</h3>
        <Blocks blocks={main.blocks} />
      </section>
      {main.subs.map((sub) => <Exercise key={sub.id} sub={sub} />)}
      {extra.map((s) => <SectionCard key={s.id} section={s} />)}
      <div className="next-row">
        {day.n > 1 ? <button className="btn ghost" onClick={() => onGo('day' + (day.n - 1))}>← Day {day.n - 1}</button> : <span />}
        {day.n < last ? <button className="btn" onClick={() => onGo('day' + (day.n + 1))}>Day {day.n + 1} →</button> : <span />}
      </div>
    </>
  )
}

export default function Workouts() {
  const { days, basics, help } = useMemo(buildTabs, [])
  const weekday = new Date().getDay() // 0 = Sunday. Monday = Day 1 … Saturday = Day 6.
  const [tab, setTab] = useState(weekday === 0 ? 'basics' : 'day' + weekday)

  const tabFor = (id) => {
    const d = days.find((day) => day.sections.some((s) => holdsId(s, id)))
    if (d) return d.id
    if (basics.some((s) => holdsId(s, id))) return 'basics'
    if (help.some((s) => holdsId(s, id))) return 'help'
    return null
  }
  useHashJump(tabFor, setTab)

  const go = (id) => { setTab(id); window.history.replaceState(null, '', window.location.pathname); window.scrollTo(0, 0) }
  const tabs = [
    ...days.map((d) => ({ id: d.id, label: 'Day ' + d.n, small: d.name + (weekday === d.n ? ' · today' : '') })),
    { id: 'basics', label: 'Basics', small: 'Rules, warm-up' },
    { id: 'help', label: 'Help', small: 'Swaps, questions' },
  ]
  const day = days.find((d) => d.id === tab)

  return (
    <>
      <PageHead title="Workouts" kicker="Day by day">
        <p>Pick a day. Each exercise has photos, a video and simple steps. Level 1 does Days 1–5. Level 2 adds Day 6.</p>
        {weekday === 0 && <p className="rest-note">Today is Sunday: your rest day. Walk 30 minutes and stretch.</p>}
      </PageHead>
      <Tabs tabs={tabs} value={tab} onChange={go} label="Workout days" />
      {day && <Day day={day} onGo={go} last={days.length} />}
      {tab === 'basics' && basics.map((s) => <SectionCard key={s.id} section={s} />)}
      {tab === 'help' && help.map((s) => <SectionCard key={s.id} section={s} />)}
    </>
  )
}
