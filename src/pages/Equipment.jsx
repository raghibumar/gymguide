import { useMemo, useState } from 'react'
import data from '../data/equipment.json'
import { Blocks, FoldCard, Icon, PageHead, SectionCard, useHashJump } from '../ui.jsx'

const short = (title) => title.replace(/^\d+\.\s*/, '')
const textOf = (sub) => (sub.title + ' ' + JSON.stringify(sub.blocks)).toLowerCase()

export default function Equipment() {
  const groups = useMemo(() => data.sections.filter((s) => s.subs.length), [])
  const others = useMemo(() => data.sections.filter((s) => !s.subs.length), [])
  const [cat, setCat] = useState('all')
  const [query, setQuery] = useState('')
  useHashJump((id) => (groups.some((g) => g.id === id || g.subs.some((s) => s.id === id)) ? 'all' : null), setCat)

  const q = query.trim().toLowerCase()
  const shown = groups
    .filter((g) => cat === 'all' || g.id === cat)
    .map((g) => ({ ...g, subs: g.subs.filter((s) => !q || textOf(s).includes(q)) }))
    .filter((g) => g.subs.length)
  const count = shown.reduce((n, g) => n + g.subs.length, 0)
  const [first, ...rest] = others

  return (
    <>
      <PageHead title="Gym Equipment" kicker="Know your tools">
        <p>Every tool in a gym: a photo, its name, what it is for, and one tip. The photos show the tool being used.</p>
      </PageHead>

      {first && <SectionCard section={first} />}

      <div className="tool-bar">
        <label className="search-box"><Icon name="search" />
        <input className="search" type="search" placeholder="Search a tool, like “bench” or “cable”" aria-label="Search tools" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
        <div className="chips">
          <button className={'chip' + (cat === 'all' ? ' on' : '')} onClick={() => setCat('all')}>All</button>
          {groups.map((g) => (
            <button key={g.id} className={'chip' + (cat === g.id ? ' on' : '')} onClick={() => setCat(g.id)}>
              {short(g.title)}
            </button>
          ))}
        </div>
        <p className="count">{count} {count === 1 ? 'tool' : 'tools'}</p>
      </div>

      {shown.length === 0 && <p className="empty">No tool matches “{query}”. Try a shorter word.</p>}

      {shown.map((g) => (
        <section key={g.id} id={g.id} className="tool-group">
          <h2>{short(g.title)}</h2>
          {g.blocks.length > 0 && <Blocks blocks={g.blocks} />}
          <div className="tool-grid">
            {g.subs.map((s) => (
              <article key={s.id} id={s.id} className={'card tool' + (s.blocks.some((b) => b.type === 'table') ? ' wide' : '')}>
                {s.blocks[0]?.type === 'images' && <Blocks blocks={s.blocks.slice(0, 1)} photoTitle={s.title} />}
                <h3>{s.title}</h3>
                <Blocks blocks={s.blocks[0]?.type === 'images' ? s.blocks.slice(1) : s.blocks} />
              </article>
            ))}
          </div>
        </section>
      ))}

      <h2 className="band">Good to know</h2>
      {rest.map((s) => (
        <FoldCard key={s.id} id={s.id} title={short(s.title)}>
          <Blocks blocks={s.blocks} />
        </FoldCard>
      ))}
    </>
  )
}
