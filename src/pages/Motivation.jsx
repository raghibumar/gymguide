import { Icon, PageHead } from '../ui.jsx'

// Every link opens YouTube in a new tab. Nothing plays inside this site.
// "channel" links go to a channel. "search" links open a YouTube search, so they never go dead.
const channel = (handle) => `https://www.youtube.com/@${handle}`
const search = (words) => `https://www.youtube.com/results?search_query=${encodeURIComponent(words)}`

const GROUPS = [
  {
    title: 'Gym speeches',
    about: 'Strong words over gym clips. Play one on the way to the gym.',
    items: [
      { name: 'Alex Kalts Motivation', about: 'Made for the gym and bodybuilding.', url: channel('AlexKaltsMotivation') },
      { name: 'Motiversity', about: 'Big speech mixes. Many are made for training.', url: channel('motiversity') },
      { name: 'Ben Lionel Scott', about: 'Calm, deep speeches about discipline.', url: channel('BenLionelScott') },
      { name: 'Mulligan Brothers', about: 'Speeches about hard work and not giving up.', url: channel('MulliganBrothers') },
      { name: 'Absolute Motivation', about: 'Short talks for when you feel low.', url: channel('AbsoluteMotivation') },
    ],
  },
  {
    title: 'Great speakers',
    about: 'Tap a name to see their gym speeches.',
    items: [
      { name: 'David Goggins', about: 'When you want to quit. He does not let you.', url: search('David Goggins gym motivation') },
      { name: 'Eric Thomas', about: 'Loud, fast, full of fire.', url: search('Eric Thomas workout motivation') },
      { name: 'Coach Pain', about: 'A coach shouting you through the last rep.', url: search('Coach Pain gym motivation') },
      { name: 'Arnold Schwarzenegger', about: 'His rules for success, from the man himself.', url: search('Arnold Schwarzenegger rules of success speech') },
    ],
  },
  {
    title: 'In Hindi',
    about: 'Gym motivation in Hindi.',
    items: [
      { name: 'Hindi MotivationIQ', about: 'Hindi gym and bodybuilding motivation.', url: channel('HindiMotivationIQ') },
      { name: 'Bhupinder Aesthetics', about: 'Workout and bodybuilding motivation.', url: channel('BhupinderAesthetics') },
      { name: 'More in Hindi', about: 'A YouTube search for Hindi gym motivation.', url: search('gym motivation hindi') },
    ],
  },
]

const MUSIC = [
  { name: 'Hindi gym songs', url: search('hindi gym workout songs') },
  { name: 'Punjabi gym songs', url: search('punjabi gym workout songs') },
  { name: 'English workout mix', url: search('gym workout music mix') },
  { name: 'Beats, no words', url: search('workout beats no vocals') },
  { name: 'Slow songs for stretching', url: search('calm music for stretching') },
]

const open = { target: '_blank', rel: 'noopener noreferrer' }

export default function Motivation() {
  return (
    <>
      <PageHead title="Motivation" kicker="For the hard days">
        <p>Some days you do not feel like going. Play one of these, then go anyway.</p>
      </PageHead>
      <p className="mv-note"><Icon name="play" size={16} /> Every button opens YouTube. You need internet for this page.</p>

      {GROUPS.map((g) => (
        <section key={g.title}>
          <h2 className="band">{g.title}</h2>
          <p className="soft mv-about">{g.about}</p>
          <div className="mv-grid">
            {g.items.map((v) => (
              <a key={v.name} className="mv-card" href={v.url} {...open}>
                <span className="mv-play"><Icon name="play" size={20} /></span>
                <span className="mv-text"><strong>{v.name}</strong><span>{v.about}</span></span>
                <Icon name="arrow" size={18} />
              </a>
            ))}
          </div>
        </section>
      ))}

      <h2 className="band">Gym music</h2>
      <p className="soft mv-about">Tap one, press play, put the phone away.</p>
      <div className="mv-music">
        {MUSIC.map((m) => <a key={m.name} className="chip" href={m.url} {...open}>♪ {m.name}</a>)}
      </div>

      <section className="card mv-rule">
        <h2>One rule</h2>
        <p>Watch <strong>one</strong> video, then start your warm-up. Watching ten videos is not training.</p>
        <p className="soft">Some speeches use strong words. These channels are not made by Gym Guide.</p>
      </section>
    </>
  )
}
