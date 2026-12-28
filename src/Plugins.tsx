import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { PT, t } from './lang'
import { Ico } from './ui'

// The pictures are the real plugins with made-up content: plugin-shots/shoot.cjs takes them.
const PLUGINS: { id: string; icon: string; name: string; says: ReactNode; alt: string; needs?: ReactNode }[] = [
  { id: 'github', needs: t('needs gh signed in', 'precisa do gh logado'), icon: 'branch', name: 'GitHub', says: t('Say "open PR 482" and it opens beside the conversation, with the diff, the checks and the threads. One click hands a comment to the agent.', 'Diga "abre o PR 482" e ele abre ao lado da conversa, com o diff, as verificações e os comentários. Um clique passa um comentário pro agente.'), alt: t('A pull request in a pane, with its checks, its reviews and the conversation', 'Um pull request num painel, com as verificações, as revisões e a conversa') },
  { id: 'slack', needs: t('needs your own Slack app', 'precisa de um app seu no Slack'), icon: 'chat', name: 'Slack', says: t('Threads, channels and your inbox. An agent can leave a reply ready, and it waits there until you press Send.', 'Threads, canais e a sua caixa de entrada. O agente pode deixar uma resposta pronta, e ela espera ali até você enviar.'), alt: t('A Slack thread in a pane, with a reply written and not sent yet', 'Uma thread do Slack num painel, com uma resposta escrita e ainda não enviada') },
  { id: 'browser', needs: t('needs Chrome or Chromium', 'precisa do Chrome ou Chromium'), icon: 'screen', name: t('Agent browser', 'Navegador do agente'), says: t('A real Chrome that your agent drives while you watch. Take over when you want. The passwords are yours to type.', 'Um Chrome de verdade que o agente pilota enquanto você assiste. Assuma quando quiser. As senhas, quem digita é você.'), alt: t("The agent's browser in a pane, stopped at a sign-in form", 'O navegador do agente num painel, parado num formulário de login') },
  { id: 'fly', needs: t('nothing to set up', 'nada a configurar'), icon: 'bird', name: 'Fly', says: <>{t('An endless calm world with music, for when a build takes too long. Based on', 'Um mundo calmo e sem fim, com música, pra quando o build demora. Baseado no')} <a href="https://github.com/kunchenguid/fly-with-me">Fly With Me</a> {t('and the music of', 'e na música do')} <a href="https://github.com/infinitary-labs/infinitary-apps">Infinitary</a>, {t('both by Kun Chen.', 'os dois do Kun Chen.')}</>, alt: t('A bird over green hills and the sea, in a pane', 'Um pássaro sobre colinas verdes e o mar, num painel') },
  { id: 'recipes', icon: 'puzzle', name: t('Yours', 'O seu'), says: t('When one is missing, ask an agent to make it. This one keeps recipes, and it lives in a tab like the others.', 'Se faltar um, peça pro agente fazer. Este guarda receitas, e mora numa aba como os outros.'), alt: t('A recipes plugin in a pane: fish tacos for four, with the quantities and the steps', 'Um plugin de receitas num painel: tacos de peixe para quatro, com as quantidades e os passos') },
]
// GitHub (a pull request in English) and Fly use one picture for both languages.
const pic = (id: string, shape: string) => `./img/plugins/${id}-${shape}${PT && ['slack', 'browser', 'recipes'].includes(id) ? '-pt' : ''}.webp`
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
    <section id="plugins" aria-roledescription={t('carousel', 'carrossel')} aria-label={t('Plugins that come with it', 'Plugins que já vêm junto')}>
      <h2>{t('Plugins that come with it', 'Plugins que já vêm junto')}</h2>
      <p className="pl-sub">{t('Built in, and off until you turn them on in Settings → Plugins.', 'Já vêm instalados e ficam desligados até você ligar em Settings → Plugins.')}</p>
      <ul className="pl-track" ref={track} onScroll={moved} onPointerDown={() => { goal.current = null; setPlay(false) }}>
        {PLUGINS.map((p, i) => (
          <li key={p.id} data-on={i === at || undefined} onClick={i === at ? undefined : () => pick(i)}>
            <picture><source media="(max-width: 600px)" srcSet={pic(p.id, 'tall')} width="800" height="1120" /><img src={pic(p.id, 'wide')} width="2000" height="1320" alt={p.alt} loading="lazy" draggable={false} /></picture>
            <div inert={i !== at}><h3><Ico n={p.icon} />{p.name}</h3><p>{p.says}{p.needs && <span className="pl-needs">{p.needs}</span>}</p></div>
          </li>
        ))}
      </ul>
      <div className="pl-nav">
        <button type="button" className="pl-btn pl-arrow" onClick={() => pick(at - 1)} disabled={at === 0} aria-label={t('Previous', 'Anterior')}><Ico n="left" /></button>
        <div>{PLUGINS.map((p, i) => (
          <button key={p.id} type="button" className="pl-dot" aria-label={p.name} aria-current={i === at || undefined} onClick={() => pick(i)}>
            <i>{i === at && <b key={String(play)} data-play={play || undefined} style={{ animationPlayState: seen ? 'running' : 'paused' } as CSSProperties} onAnimationEnd={() => go((at + 1) % PLUGINS.length)} />}</i>
          </button>))}</div>
        <button type="button" className="pl-btn pl-arrow" onClick={() => pick(at + 1)} disabled={at === PLUGINS.length - 1} aria-label={t('Next', 'Próximo')}><Ico n="chev" /></button>
        <button type="button" className="pl-btn" onClick={() => setPlay(!play)} aria-label={play ? t('Pause', 'Pausar') : t('Play', 'Tocar')}><svg viewBox="0 0 24 24" aria-hidden="true">{play ? <path d="M9 6v12M15 6v12" /> : <path className="f" d="M8 5.5v13l10.5-6.5z" />}</svg></button>
      </div>
    </section>
  )
}
