import { Fragment, useState } from 'react'
import data from '../data/diet.json'
import { CountUp, JumpChips, PageHead, SectionCard, useHashJump, useSaved } from '../ui.jsx'

const ACTIVITY = [
  { id: 'sit', label: 'I sit most of the day', times: 30 },
  { id: 'train', label: 'I train 5–6 days a week', times: 33 },
  { id: 'hard', label: 'My job is physical too', times: 35 },
]
const GOALS = {
  lose: { label: 'Lean down', why: 'Lose fat first.', add: -400 },
  hold: { label: 'Hold my weight', why: 'Lose fat and gain muscle slowly, together.', add: 0 },
  gain: { label: 'Slow gain', why: 'Build muscle.', add: 250 },
}
const round = (n, to) => Math.round(n / to) * to

// The same 5 small sums that the page explains, done for you.
function Calculator() {
  const [weight, setWeight] = useSaved('diet-weight', '')
  const [height, setHeight] = useSaved('diet-height', '')
  const [waist, setWaist] = useSaved('diet-waist', '')
  const [activity, setActivity] = useSaved('diet-activity', 'train')
  const [pick, setPick] = useState('auto')

  const w = parseFloat(weight), h = parseFloat(height), wa = parseFloat(waist)
  const ok = w >= 30 && w <= 250
  let auto = 'hold'
  if (h > 0 && wa > 0) auto = wa / h > 0.5 ? 'lose' : wa / h < 0.46 ? 'gain' : 'hold'
  const goalId = pick === 'auto' ? auto : pick
  const goal = GOALS[goalId]

  const burn = ok ? w * ACTIVITY.find((a) => a.id === activity).times : 0
  const calories = ok ? Math.max(burn + goal.add, w * 25) : 0
  const protein = ok ? w * (goalId === 'lose' ? 2.0 : 1.8) : 0
  const fat = ok ? w * 0.9 : 0
  const carbs = ok ? Math.max((calories - protein * 4 - fat * 9) / 4, 0) : 0

  return (
    <section className="card calc" id="calculator">
      <h2>Your numbers</h2>
      <p className="soft">Type your details. The sums are done for you. Nothing leaves this device.</p>
      <div className="calc-inputs">
        <label>Body weight (kg)<input inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="like 70" /></label>
        <label>Height (cm)<input inputMode="decimal" value={height} onChange={(e) => setHeight(e.target.value)} placeholder="like 170" /></label>
        <label>Waist at the belly button (cm)<input inputMode="decimal" value={waist} onChange={(e) => setWaist(e.target.value)} placeholder="like 82" /></label>
        <label>My day
          <select value={activity} onChange={(e) => setActivity(e.target.value)}>
            {ACTIVITY.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
          </select>
        </label>
        <label>My goal
          <select value={pick} onChange={(e) => setPick(e.target.value)}>
            <option value="auto">Choose for me (from my waist)</option>
            {Object.entries(GOALS).map(([id, g]) => <option key={id} value={id}>{g.label}</option>)}
          </select>
        </label>
      </div>

      {ok ? (
        <>
          <p className="calc-goal">
            Goal: <strong>{goal.label}.</strong> {goal.why}
            {pick === 'auto' && !(h > 0 && wa > 0) && ' (Add your height and waist and I will choose the goal for you.)'}
          </p>
          <div className="calc-out">
            <div className="cal"><strong><CountUp value={round(calories, 50)} /></strong><span>calories a day</span></div>
            <div className="m-protein"><strong><CountUp value={round(protein, 5)} suffix=" g" /></strong><span>protein</span></div>
            <div className="m-fat"><strong><CountUp value={round(fat, 5)} suffix=" g" /></strong><span>fat</span></div>
            <div className="m-carbs"><strong><CountUp value={round(carbs, 5)} suffix=" g" /></strong><span>carbohydrates</span></div>
            <div><strong>3–4 L</strong><span>water</span></div>
          </div>
          <div className="macro-bar" role="img" aria-label="How your calories are split between protein, fat and carbohydrates">
            <i className="m-protein" style={{ flexGrow: protein * 4 }} />
            <i className="m-fat" style={{ flexGrow: fat * 9 }} />
            <i className="m-carbs" style={{ flexGrow: carbs * 4 }} />
          </div>
          <p className="macro-key"><span className="m-protein">Protein</span><span className="m-fat">Fat</span><span className="m-carbs">Carbohydrates</span> — how your calories are shared.</p>
          <p className="soft">These are close guesses. Weigh yourself 3 mornings a week. If your weight does not move the way you want after 2 weeks, eat 150–200 calories more or less.</p>
        </>
      ) : (
        <p className="empty">Type your body weight to see your numbers.</p>
      )}
    </section>
  )
}

// What to eat around the gym, for the time of day you train.
const TIMES = [
  { id: 'morning', label: 'Early morning', hours: '5 to 8 am',
    before: '1–2 bananas or 3–4 dates, and a glass of water. Tea or coffee if you like.',
    after: 'Breakfast within 1 hour: sattu or ankurit chana, with eggs or paneer, and roti or chura-dahi.',
    tip: 'Eat a good dinner the night before. It is your fuel.' },
  { id: 'evening', label: 'After work or college', hours: '5 to 8 pm',
    before: 'Eat a normal lunch. Then at 4–5 pm: 1 banana + a handful of bhuna chana.',
    after: 'Dinner within 1–2 hours: roti or rice + dal + sabzi + paneer, eggs, fish or chicken.',
    tip: 'Dinner far away? Drink a glass of milk right after the gym.' },
  { id: 'night', label: 'Late night', hours: 'after 8:30 pm',
    before: 'Eat dinner early, about 2 hours before the gym. Keep it light, not oily.',
    after: 'Something small: a glass of milk + bhuna chana, or dahi with a banana.',
    tip: 'No coffee. Go to sleep 1–2 hours after you finish.' },
]

function TrainTime() {
  const [time, setTime] = useSaved('diet-train-time', 'evening')
  const t = TIMES.find((x) => x.id === time) || TIMES[1]
  return (
    <section className="card when" id="when-do-you-train">
      <h2>When do you train?</h2>
      <p className="soft">Tap your time. See what to eat before and after.</p>
      <div className="when-pick" role="group" aria-label="When do you train?">
        {TIMES.map((x) => (
          <button key={x.id} className={x.id === t.id ? 'on' : ''} aria-pressed={x.id === t.id} onClick={() => setTime(x.id)}>
            <strong>{x.label}</strong><span>{x.hours}</span>
          </button>
        ))}
      </div>
      <div className="when-out" key={t.id}>
        <div><small>Before the gym</small><p>{t.before}</p></div>
        <div><small>After the gym</small><p>{t.after}</p></div>
      </div>
      <p className="when-tip"><strong>Tip:</strong> {t.tip}</p>
    </section>
  )
}

export default function Diet() {
  useHashJump()
  const [summary, ...rest] = data.sections
  return (
    <>
      <PageHead title="Diet" kicker="Food is half the work">
        <p>Training tells your body to change. Food is what it changes with.</p>
      </PageHead>
      <SectionCard section={summary} />
      <Calculator />
      <JumpChips sections={rest} />
      {rest.map((s) => (
        <Fragment key={s.id}>
          {s.id === 'what-to-eat-before-the-gym' && <TrainTime />}
          <SectionCard section={s} />
        </Fragment>
      ))}
    </>
  )
}
