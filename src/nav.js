// The pages of the site, in menu order.
// "My Plan" shows on your own computer (npm run dev). It is left out of the built
// site unless you build with VITE_SHOW_PERSONAL=true.
export const SHOW_PERSONAL = import.meta.env.DEV || import.meta.env.VITE_SHOW_PERSONAL === 'true'

export const NAV = [
  { path: '/', title: 'Start Here', short: 'Home', icon: 'home', group: 'Guide', about: 'What this guide is and where to begin.' },
  { path: '/equipment', title: 'Gym Equipment', short: 'Tools', icon: 'tools', group: 'Guide', about: 'A photo of every tool. Its name. What it is for.', photo: '/photos/ex/Barbell_Squat/0.jpg' },
  { path: '/system', title: 'Training System', short: 'Levels', icon: 'steps', group: 'Guide', about: 'The 5 levels, the tests, and the week you follow.', photo: '/photos/ex/Muscle_Up/1.jpg' },
  { path: '/workouts', title: 'Workouts', short: 'Workouts', icon: 'bolt', group: 'Guide', about: 'Day 1 to Day 6, with photos and simple steps.', photo: '/photos/ex/Pullups/1.jpg' },
  { path: '/diet', title: 'Diet', short: 'Diet', icon: 'food', group: 'Guide', about: 'What to eat, how much, and when.', photo: '/photos/ex/Farmers_Walk/0.jpg' },
  { path: '/motivation', title: 'Motivation', short: 'Boost', icon: 'fire', group: 'Guide', about: 'Speeches and gym music for the hard days.', photo: '/photos/ex/Sled_Push/0.jpg' },
  ...(SHOW_PERSONAL
    ? [{ path: '/my-plan', title: 'My Plan', short: 'Plan', icon: 'target', group: 'Personal', about: 'Your own road map, 3 months at a time.', photo: '/photos/ex/Handstand_Push-Ups/0.jpg' }]
    : []),
]
