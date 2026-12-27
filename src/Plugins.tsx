import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Ico } from './ui'

// The pictures are the real plugins with made-up content: plugin-shots/shoot.cjs takes them.
const PLUGINS: { id: string; icon: string; name: string; says: ReactNode; alt: string }[] = [
  { id: 'github', icon: 'branch', name: 'GitHub', says: 'Say "open PR 482" and it opens beside the conversation, with the diff, the checks and the threads. One click hands a comment to the agent.', alt: 'A pull request in a pane, with its checks, its reviews and the conversation' },
  { id: 'slack', icon: 'chat', name: 'Slack', says: 'Threads, channels and your inbox. An agent can leave a reply ready, and it waits there until you press Send.', alt: 'A Slack thread in a pane, with a reply written and not sent yet' },
  { id: 'browser', icon: 'screen', name: 'Agent browser', says: 'A real Chrome that your agent drives while you watch. Take over when you want. The passwords are yours to type.', alt: "The agent's browser in a pane, stopped at a sign-in form" },
  { id: 'fly', icon: 'bird', name: 'Fly', says: <>An endless calm world with music, for when a build takes too long. Based on <a href="https://github.com/kunchenguid/fly-with-me">Fly With Me</a> and the music of <a href="https://github.com/infinitary-labs/infinitary-apps">Infinitary</a>, both by Kun Chen.</>, alt: 'A bird over green hills and the sea, in a pane' },
  { id: 'recipes', icon: 'puzzle', name: 'Yours', says: 'When one is missing, ask an agent to make it. This one keeps recipes, and it lives in a tab like the others.', alt: 'A recipes plugin in a pane: fish tacos for four, with the quantities and the steps' },
]
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function Plugins() {
  const track = useRef<HTMLUListElement>(null)
  const goal = useRef<number | null>(null), timer = useRef(0)
  const [at, setAt] = useState(0)
  const [seen, setSeen] = useState(false)
  const [play, setPlay] = useState(() => !still())
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.6 })
    io.observe(track.current!)
    return () => io.disconnect()
  }, [])
  const go = (i: number) => {
    const t = track.current!, c = t.children[i] as HTMLElement
    goal.current = i; clearTimeout(timer.current); timer.current = window.setTimeout(() => { goal.current = null }, 1200)
    setAt(i); t.scrollTo({ left: c.offsetLeft - (t.clientWidth - c.offsetWidth) / 2, behavior: still() ? 'auto' : 'smooth' })
  }
  // Moved by hand: it stops playing. While `go` is still travelling, the slides it passes don't count.
  const moved = () => {
    if (goal.current != null) return
    const t = track.current!, step = (t.children[1] as HTMLElement).offsetLeft - (t.children[0] as HTMLElement).offsetLeft
    const i = Math.min(PLUGINS.length - 1, Math.max(0, Math.round(t.scrollLeft / step)))
    if (i !== at) { setAt(i); setPlay(false) }
  }
  const pick = (i: number) => { setPlay(false); go(i) }
  return (
    <section id="plugins" aria-roledescription="carousel" aria-label="Plugins that come with it">
      <h2>Plugins that come with it</h2>
      <ul className="pl-track" ref={track} onScroll={moved} onPointerDown={() => { goal.current = null; setPlay(false) }}>
        {PLUGINS.map((p, i) => (
          <li key={p.id} data-on={i === at || undefined} onClick={i === at ? undefined : () => pick(i)}>
            <picture><source media="(max-width: 600px)" srcSet={`./img/plugins/${p.id}-tall.webp`} width="800" height="1120" /><img src={`./img/plugins/${p.id}-wide.webp`} width="2000" height="1320" alt={p.alt} loading="lazy" draggable={false} /></picture>
            <div inert={i !== at}><h3><Ico n={p.icon} />{p.name}</h3><p>{p.says}</p></div>
          </li>
        ))}
      </ul>
      <div className="pl-nav">
        <button type="button" className="pl-btn pl-arrow" onClick={() => pick(at - 1)} disabled={at === 0} aria-label="Previous"><Ico n="left" /></button>
        <div>{PLUGINS.map((p, i) => (
          <button key={p.id} type="button" className="pl-dot" aria-label={p.name} aria-current={i === at || undefined} onClick={() => pick(i)}>
            <i>{i === at && <b key={String(play)} data-play={play || undefined} style={{ animationPlayState: seen ? 'running' : 'paused' } as CSSProperties} onAnimationEnd={() => go((at + 1) % PLUGINS.length)} />}</i>
          </button>))}</div>
        <button type="button" className="pl-btn pl-arrow" onClick={() => pick(at + 1)} disabled={at === PLUGINS.length - 1} aria-label="Next"><Ico n="chev" /></button>
        <button type="button" className="pl-btn" onClick={() => setPlay(!play)} aria-label={play ? 'Pause' : 'Play'}><svg viewBox="0 0 24 24" aria-hidden="true">{play ? <path d="M9 6v12M15 6v12" /> : <path className="f" d="M8 5.5v13l10.5-6.5z" />}</svg></button>
      </div>
    </section>
  )
}
