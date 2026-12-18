import { useMemo, useState } from 'react'
import data from '../data/plan.json'
import { Blocks, PageHead, SectionCard, Tabs, groupSections, holdsId, useAllSaved, useHashJump } from '../ui.jsx'

// A table with an "I did" column becomes a list of goals you can tick.
const withGoals = (blocks) =>
  blocks.map((b) => (b.type === 'table' && b.head.some((h) => /I did/i.test(h)) ? { type: 'goals', rows: b.rows } : b))

function buildTabs() {
  return groupSections(data.sections).map((g, i) => {
    const block = /^Block (\d) — [^:]*:\s*(.+)$/.exec(g.title)
    const label = i === 0 ? 'Start' : block ? 'Block ' + block[1] : g.title.startsWith('After') ? 'After year 1' : g.title.split(' — ')[0]
    const small = i === 0 ? 'Read first' : block ? block[2].toLowerCase() : ''
    return { ...g, label, small, sections: g.sections.map((s) => ({ ...s, blocks: withGoals(s.blocks) })) }
  })
}

export default function Plan() {
  const groups = useMemo(buildTabs, [])
  const [tab, setTab] = useState(groups[0].id)
  useHashJump((id) => groups.find((g) => g.sections.some((s) => holdsId(s, id)))?.id ?? null, setTab)
  const group = groups.find((g) => g.id === tab)
  const saved = useAllSaved()

  // how many goals this block has, and how many are ticked
  const goalSections = group.sections.filter((s) => s.blocks.some((b) => b.type === 'goals'))
  const total = goalSections.reduce((n, s) => n + s.blocks.filter((b) => b.type === 'goals').reduce((m, b) => m + b.rows.length, 0), 0)
  const done = goalSections.reduce((n, s) => n + Object.keys(saved).filter((k) => k.startsWith(`plan:${s.id}:`) && /:t\d+$/.test(k)).length, 0)

  return (
    <>
      <PageHead title="My Plan" kicker="3 months at a time">
        <Blocks blocks={data.intro} />
        <p className="soft">Ticks and numbers you type here are saved on this device only.</p>
      </PageHead>
      <Tabs tabs={groups.map((g) => ({ id: g.id, label: g.label, small: g.small }))} value={tab} onChange={(id) => { setTab(id); window.scrollTo(0, 0) }} label="Plan parts" />
      {total > 0 && (
        <div className="goal-meter">
          <div><strong>{done} of {total}</strong> goals reached in this block{done === total ? ' — block complete!' : ''}</div>
          <div className="meter"><i style={{ width: (done / total) * 100 + '%' }} /></div>
        </div>
      )}
      {group.sections.map((s) => <SectionCard key={s.id} section={s} saveKey="plan" />)}
    </>
  )
}
