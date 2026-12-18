import { useEffect } from 'react'
import data from '../data/start.json'
import Home from '../Home.jsx'
import { SectionCard, useHashJump } from '../ui.jsx'

export default function Start() {
  useHashJump()
  useEffect(() => { document.title = 'Gym Guide — Beginner to Monster' }, [])
  // The "pages" table is already shown as cards on the home screen.
  const sections = data.sections.filter((s) => s.title !== 'The pages')
  return (
    <>
      <Home />
      <h2 className="band">New here? Read this</h2>
      <div className="two-col">
        {sections.map((s) => <SectionCard key={s.id} section={s} />)}
      </div>
    </>
  )
}
