// Every page of the site. The text comes straight from the Markdown files,
// so editing a .md file changes the website.
import home from '../content/universal/00-start-here.md?raw'
import equipment from '../content/universal/01-gym-equipment.md?raw'
import system from '../content/universal/02-training-system.md?raw'
import workouts from '../content/universal/03-workouts.md?raw'
import diet from '../content/universal/04-diet.md?raw'
import myPlan from '../content/personal/my-plan.md?raw'

// The personal page shows while you work on your own computer (npm run dev).
// It is left out of the built site (npm run build), so it never goes public by mistake.
// To build it in on purpose:  VITE_SHOW_PERSONAL=true npm run build
export const SHOW_PERSONAL = import.meta.env.DEV || import.meta.env.VITE_SHOW_PERSONAL === 'true'

export const pages = [
  { path: '/', file: '00-start-here.md', title: 'Start Here', icon: '🏁', group: 'Guide', content: home },
  { path: '/equipment', file: '01-gym-equipment.md', title: 'Gym Equipment', icon: '🏋️', group: 'Guide', content: equipment },
  { path: '/system', file: '02-training-system.md', title: 'Training System', icon: '🪜', group: 'Guide', content: system },
  { path: '/workouts', file: '03-workouts.md', title: 'Workouts', icon: '💪', group: 'Guide', content: workouts },
  { path: '/diet', file: '04-diet.md', title: 'Diet', icon: '🍽️', group: 'Guide', content: diet },
  ...(SHOW_PERSONAL
    ? [{ path: '/my-plan', file: 'my-plan.md', title: 'My Plan', icon: '🎯', group: 'Personal', content: myPlan }]
    : []),
]

// Turns a link written in Markdown ("02-training-system.md#the-5-levels")
// into a route on this site ("/system#the-5-levels").
export function resolveLink(href) {
  if (!href || /^(https?:|mailto:)/.test(href) || href.startsWith('#')) return null
  const [filePart, hash] = href.split('#')
  const name = filePart.split('/').filter(Boolean).pop()
  const page = pages.find((p) => p.file === name)
  if (!page) return null
  return page.path + (hash ? '#' + hash : '')
}
