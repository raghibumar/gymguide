import data from '../data/system.json'
import { Blocks, FoldCard, PageHead, SectionCard, fmt, useHashJump, useSaved } from '../ui.jsx'

const sec = (start) => data.sections.find((s) => s.title.startsWith(start))
const tableOf = (s) => s.blocks.find((b) => b.type === 'table')
const plain = (t) => t.replace(/\*\*/g, '')

const LEVELS = tableOf(sec('The 5 levels')).rows.map((r) => ({ n: +plain(r[0]), name: r[1], time: r[2], doing: r[3] }))
const TESTS = sec('Level tests')
const WEEK = sec('The forever week')
const SETS = sec('Sets, reps')
const PROGRESS = sec('How to progress')
const LADDERS = sec('Day-by-day')
const SKILLS = sec('Gymnastics skill ladders')
const HARDER = sec('Exercises that appear')
// Sections the level picker already shows. The rest are drawn as normal cards.
const USED = [sec('The 5 levels'), TESTS, WEEK, SETS, PROGRESS, LADDERS, SKILLS, HARDER, sec('How it works')]

// "Level 1–2" covers levels 1 and 2. "Level 3" covers 3.
function covers(head, level) {
  const nums = (head.match(/\d/g) || []).map(Number)
  if (!nums.length) return false
  return level >= nums[0] && level <= nums.at(-1)
}

function LevelView({ level }) {
  const info = LEVELS.find((l) => l.n === level)
  const weekTable = tableOf(WEEK)
  const setsTable = tableOf(SETS)
  const setsRow = setsTable.rows.find((r) => +plain(r[0]) === level)
  const progRow = tableOf(PROGRESS).rows.find((r) => +plain(r[0]) === level)
  const test = TESTS.subs.find((s) => s.title.startsWith(`Level ${level} `))
  const col = level === 1 ? 2 : 3

  return (
    <>
      <section className="card level-head">
        <span className="level-big" aria-hidden="true">{level}</span>
        <span className="level-badge">Level {level} of 5</span>
        <h2>{info.name}</h2>
        <p className="level-time">{info.time}</p>
        <p>{fmt(info.doing)}</p>
      </section>

      <div className="two-col">
        <section className="card">
          <h3>Your week</h3>
          <ul className="week-list">
            {weekTable.rows.map((r) => {
              const rest = r[col] !== '✔' || /Rest/.test(r[1])
              return (
                <li key={r[0]} className={rest ? 'rest' : ''}>
                  <span>{r[0]}</span>
                  <span>{rest && !/Rest/.test(r[1]) ? 'Rest' : fmt(r[1])}</span>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="card">
          <h3>Sets and reps</h3>
          <dl className="facts">
            {setsTable.head.slice(1).map((h, i) => (
              <div key={h}>
                <dt>{h}</dt>
                <dd>{fmt(setsRow[i + 1])}</dd>
              </div>
            ))}
          </dl>
          <h3>How you get stronger</h3>
          <p><strong>{fmt(plain(progRow[1]))}.</strong> {fmt(progRow[2])}</p>
        </section>
      </div>

      <section className="card" id="day-by-day-exercise-ladders">
        <h3>Your exercises at Level {level}</h3>
        <p className="soft">Each day has the same jobs. This is the exercise for each job at your level. {fmt("How to do them is on the [Workouts](/workouts) page.")}</p>
        <div className="ladder-grid">
          {LADDERS.subs.map((day) => {
            const t = tableOf(day)
            const c = t.head.findIndex((h) => covers(h, level))
            const rows = c < 0 ? [] : t.rows.filter((r) => r[c] && r[c] !== '—')
            return (
              <div className="ladder-day" key={day.id}>
                <h4>{day.title.replace(/\s*\(.*\)$/, '')}</h4>
                {c < 0 ? <p className="soft">Rest day at this level.</p> : (
                  <ul>
                    {rows.map((r) => (
                      <li key={r[0]}><span>{r[0]}</span>{fmt(r[c])}</li>
                    ))}
                  </ul>
                )}
              </div>
            )
          })}
        </div>
      </section>

      <section className="card test-card" id={test.id}>
        <h3>{level < 5 ? `The test to reach Level ${level + 1}` : 'Monster goals — things to chase for life'}</h3>
        {level < 5 && <p>Take it when you feel ready. Warm up first. <strong>You must pass every line.</strong> For lifts, do 5 good reps with that weight.</p>}
        <Blocks blocks={test.blocks} />
        {level < 5 && level > 1 && (
          <p className="soft">“× BW” means “times your body weight”. If you weigh 60 kg, “1.0 × BW” is 60 kg and “0.5 × BW” is 30 kg.</p>
        )}
      </section>
    </>
  )
}

// Turns "A (10) → B (5) → **C**" into a row of steps.
function Ladders() {
  const out = []
  const blocks = SKILLS.blocks
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i]
    const title = b.type === 'p' && /^\*\*[^*]*ladder\*\*/i.test(b.text)
    if (title && blocks[i + 1]?.text?.includes('→')) {
      const chains = blocks[i + 1].text.split(' · ')
      out.push(
        <div className="skill" key={i}>
          <h4>{fmt(b.text)}</h4>
          {chains.map((chain, c) => (
            <ol className="steps" key={c}>
              {chain.split('→').map((step, j) => <li key={j}>{fmt(step.trim())}</li>)}
            </ol>
          ))}
        </div>
      )
      i++
    } else out.push(<Blocks key={i} blocks={[b]} />)
  }
  return out
}

export default function System() {
  const [level, setLevel] = useSaved('level', 1)
  useHashJump((id) => {
    const m = /^level-(\d)-/.exec(id)
    return m ? +m[1] : null
  }, setLevel)
  const how = sec('How it works')
  const rest = data.sections.filter((s) => !USED.includes(s))

  return (
    <>
      <PageHead title="Training System" kicker="One plan for years">
        <p>One plan for years. The week never changes. Only the exercise and the weight change as you get stronger.</p>
      </PageHead>

      <SectionCard section={how} />

      <h2 className="band" id="level-tests--when-do-i-move-up">Pick your level</h2>
      <p className="soft">Trained for less than 3 months? You are Level 1. Your choice is remembered on this device.</p>
      <div className="level-steps" role="tablist" aria-label="Levels">
        {LEVELS.map((l) => (
          <button key={l.n} role="tab" aria-selected={level === l.n} className={'level-step lv' + l.n + (level === l.n ? ' on' : '')} onClick={() => setLevel(l.n)}>
            <b>{l.n}</b>
            <span>{l.name}</span>
          </button>
        ))}
      </div>
      <div className={'level-view lv' + level} key={level}>
        <LevelView level={level} />
      </div>

      <h2 className="band">For every level</h2>
      <FoldCard title="All 5 levels at a glance" id="the-5-levels">
        <Blocks blocks={sec('The 5 levels').blocks} />
      </FoldCard>
      <FoldCard title="How to add weight, and easy weeks" id={PROGRESS.id}>
        <Blocks blocks={PROGRESS.blocks.filter((b) => b.type !== 'table')} />
        <Blocks blocks={SETS.blocks.filter((b) => b.type === 'p')} />
      </FoldCard>
      <FoldCard title={SKILLS.title} id={SKILLS.id}>
        <Ladders />
      </FoldCard>
      <FoldCard title="Harder exercises, with photos (Level 3 and above)" id={HARDER.id} startOpen={level >= 3}>
        <div className="tool-grid">
          {HARDER.subs.map((s) => (
            <article key={s.id} id={s.id} className={'card tool' + (s.blocks.some((b) => b.type === 'table') || s.blocks.filter((b) => b.type === 'images').length > 1 ? ' wide' : '')}>
              <h3>{s.title}</h3>
              <Blocks blocks={s.blocks} />
            </article>
          ))}
        </div>
      </FoldCard>
      {rest.map((s) => (
        <FoldCard key={s.id} id={s.id} title={s.title}>
          <Blocks blocks={s.blocks} />
        </FoldCard>
      ))}
    </>
  )
}
