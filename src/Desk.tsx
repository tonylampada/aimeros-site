import { useEffect, useRef, useState } from 'react'
import { Claude, Ico, rich, theme } from './ui'
import { t } from './lang'
import { SPACES as EN, type Item, type Msg, type Pane, type Space } from './spaces'
import { SPACES_PT } from './spaces.pt'
import { THEMES } from './themes.js'
import './desk.css'

const SPACES = t(EN, SPACES_PT)
// A small AimerOS that works: spaces, panes, pointing, dictation and themes, with written answers.
type Live = { chat: (Msg & { key: number })[]; text: Record<string, string>; pane: string; theme: string }
const LIMIT = t("I'm a demo on a web page, so I only know a few lines. Press the target in the pane and pick something, or install the real one and ask me that again.", 'Sou uma demo numa página, então só sei algumas falas. Aperte o alvo no painel e escolha alguma coisa, ou instale o de verdade e me pergunte de novo.')
const THINK = t('What do you think of this one?', 'O que você acha deste aqui?')
let key = 0
const fresh = (s: Space): Live => ({ chat: s.chat.map((m) => ({ ...m, key: key++ })), text: {}, pane: s.panes[0].id, theme: s.theme })
const plain = (s: string) => s.replace(/[*`]/g, '')
const items = (p: Pane): Item[] => p.kind === 'doc' ? p.groups.flatMap((g) => g.items) : p.kind === 'pr' ? p.lines : p.items

export function Desk() {
  const [id, setId] = useState('csv')
  const [all, setAll] = useState<Record<string, Live>>(() => Object.fromEntries(SPACES.map((s) => [s.id, fresh(s)])))
  const [picking, setPicking] = useState(false)
  const [ref, setRef] = useState<Item | null>(null)
  const [draft, setDraft] = useState('')
  const [mic, setMic] = useState<'off' | 'rec'>('off')
  const [work, setWork] = useState<string | null>(null)
  const [flash, setFlash] = useState<string | null>(null)
  const [face, setFace] = useState<'chat' | 'panes'>('chat')
  const log = useRef<HTMLDivElement>(null), input = useRef<HTMLTextAreaElement>(null), timers = useRef<number[]>([]), spoken = useRef('')
  const space = SPACES.find((s) => s.id === id)!, live = all[id], pane = space.panes.find((p) => p.id === live.pane)!

  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)) }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => { const l = log.current; if (l) l.scrollTo({ top: l.scrollHeight, behavior: 'smooth' }) }, [live.chat, work, id, face])
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setPicking(false) }
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [])

  const patch = (sid: string, fn: (l: Live) => Partial<Live>) => setAll((a) => ({ ...a, [sid]: { ...a[sid], ...fn(a[sid]) } }))
  const push = (sid: string, m: Msg) => patch(sid, (l) => ({ chat: [...l.chat, { ...m, key: key++ }] }))
  const go = (sid: string) => { setId(sid); setPicking(false); setRef(null); setDraft(''); setMic('off') }

  function answer(sid: string, text: string, item?: Item | null) {
    setWork(sid)
    later(() => {
      setWork(null)
      push(sid, { from: 'agent', text })
      if (item?.now) {
        patch(sid, (l) => ({ text: { ...l.text, [item.id]: item.now! } }))
        setFlash(item.id)
        later(() => setFlash(null), 2200)
      }
    }, 1100)
  }
  function send(text = draft) {
    const words = text.trim()
    if (work || (!words && !ref)) return
    push(id, { from: 'me', text: words || THINK, ref: ref ? ref.label || plain(ref.text) : undefined })
    answer(id, ref ? ref.answer : words === space.say ? space.sayAnswer : LIMIT, ref)
    setDraft(''); setRef(null); setMic('off')
  }
  function talk() {
    if (mic === 'rec') { const said = spoken.current; setMic('off'); return send(said) }
    if (work) return
    setMic('rec'); setPicking(false); setFace('chat')
    spoken.current = ref ? THINK : space.say
    const words = spoken.current.split(' ')
    words.forEach((_, i) => later(() => setDraft(words.slice(0, i + 1).join(' ')), 500 + i * 190))
  }
  function pick(item: Item) {
    if (!picking) return
    setRef(item); setPicking(false); setFace('chat')
    later(() => input.current?.focus({ preventScroll: true }), 60)
  }
  const tries: [string, string, () => void][] = [
    ['target', t('Point at something', 'Aponte alguma coisa'), () => { setPicking(true); setFace('panes') }],
    ['mic', t('Talk to it', 'Fale com ele'), talk],
    ['branch', t('Open a pull request', 'Abra um pull request'), () => {
      if (work) return
      go('csv'); setFace('panes')
      patch('csv', (l) => ({ pane: 'pr', chat: l.pane === 'pr' ? l.chat : [...l.chat, { from: 'me', text: t('Open PR 482.', 'Abre o PR 482.'), key: key++ }, { from: 'agent', text: t("It's beside you. Point at any line and ask.", "Está aí do lado. Aponte qualquer linha e pergunte."), key: key++ }] }))
    }],
    ['tabs', t('Change space', 'Troque de espaço'), () => { go(SPACES[(SPACES.indexOf(space) + 1) % SPACES.length].id) }],
  ]

  return (
    <div className="desk-wrap">
      <div className="tries" role="group" aria-label={t('Things to try', 'Coisas para testar')}>
        {tries.map(([icon, label, fn]) => <button key={label} type="button" onClick={fn} aria-pressed={icon === 'target' ? picking : icon === 'mic' ? mic === 'rec' : undefined}><Ico n={icon} />{icon === 'mic' && mic === 'rec' ? t('Send it', 'Enviar') : label}</button>)}
      </div>
      <div className="desk" style={theme(live.theme)} data-face={face} data-picking={picking || undefined}>
        <aside className="dk-side">
          <div className="dk-brand"><img src="./mark.svg" alt="" /><b>aimeros</b></div>
          <div className="dk-cap">{t('Spaces', 'Espaços')}</div>
          {SPACES.map((s) => (
            <button key={s.id} type="button" className="dk-space" style={theme(all[s.id].theme)} aria-current={s.id === id || undefined} onClick={() => go(s.id)}>
              <i>{s.emoji}</i><span><b>{s.name}</b><small data-on={work === s.id || undefined}>{work === s.id ? t('working', 'trabalhando') : t('ready', 'pronto')}</small></span>
            </button>
          ))}
          <label className="dk-theme"><Ico n="palette" /><span>{t('Theme', 'Tema')}</span>
            <select value={live.theme} onChange={(e) => patch(id, () => ({ theme: e.target.value }))} aria-label={t('Theme of this space', 'Tema deste espaço')}>
              {Object.entries(THEMES).map(([k, v]) => <option key={k} value={k}>{(v as { name: string }).name}</option>)}
            </select>
          </label>
        </aside>

        <div className="dk-phonebar">
          <b>{space.emoji} {space.name}</b>
          <span role="group" aria-label={t('Show', 'Mostrar')}>
            <button type="button" aria-pressed={face === 'chat'} onClick={() => setFace('chat')} aria-label={t('Conversation', 'Conversa')}><Ico n="chat" /></button>
            <button type="button" aria-pressed={face === 'panes'} onClick={() => setFace('panes')} aria-label={t('Panes', 'Painéis')}><Ico n="tabs" />{space.panes.length}</button>
          </span>
        </div>

        <section className="dk-chat" aria-label={`${t('Conversation in', 'Conversa em')} ${space.name}`}>
          <div className="dk-tabs"><span className="dk-tab on">{space.agent === 'claude' ? <Claude /> : <Ico n="codex" className="dk-codex" />}<em>{space.tab}</em></span></div>
          <div className="dk-log" ref={log} aria-live="polite">
            {live.chat.map((m) => m.from === 'me'
              ? <div key={m.key} className="dk-me">{m.ref && <span className="dk-ref"><Ico n="target" />{m.ref}</span>}{m.text}</div>
              : <div key={m.key} className={m.from === 'said' ? 'dk-said' : 'dk-agent'}>{m.from === 'said' && <small>{t('Said', 'Falado')}</small>}{m.text.split('\n\n').map((p, i) => <p key={i}>{rich(p)}</p>)}</div>)}
            {work === id && <div className="dk-work"><i /><i /><i /><span>{t('working', 'trabalhando')}</span></div>}
          </div>
          <form className="dk-dock" data-mic={mic} onSubmit={(e) => { e.preventDefault(); mic === 'rec' ? talk() : send() }}>
            {ref && <span className="dk-ref"><Ico n="target" /><span>{ref.label || plain(ref.text)}</span><button type="button" onClick={() => setRef(null)} aria-label={t('Remove', 'Remover')}><Ico n="x" /></button></span>}
            <textarea ref={input} rows={1} value={draft} placeholder={ref ? t('Ask about it, or just send', 'Pergunte, ou só envie') : `${t('Message', 'Mensagem para o')} ${space.model}...`} aria-label={t('Message', 'Mensagem')} readOnly={mic === 'rec'}
              onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); mic === 'rec' ? talk() : send() } }} />
            <div className="dk-keys">
              <span className="dk-model">{space.agent === 'claude' ? <Claude /> : <Ico n="codex" className="dk-codex" />}{space.model}</span>
              <span className="dk-wave" aria-hidden="true">{Array.from({ length: 22 }, (_, i) => <i key={i} style={{ animationDelay: `${(i * 137) % 700}ms` }} />)}</span>
              <button type="button" className="dk-mic" onClick={talk} aria-label={mic === 'rec' ? t('Stop and send', 'Parar e enviar') : t('Dictate', 'Ditar')}><Ico n="mic" /></button>
              <button type="submit" className="dk-send" aria-label={t('Send', 'Enviar')} disabled={!draft.trim() && !ref}><Ico n="up" /></button>
            </div>
          </form>
        </section>

        <section className="dk-pane" aria-label={`${t('Panes in', 'Painéis em')} ${space.name}`}>
          <div className="dk-tabs">{space.panes.map((p) => (
            <button key={p.id} type="button" className={'dk-tab' + (p === pane ? ' on' : '')} onClick={() => patch(id, () => ({ pane: p.id }))}><Ico n={p.icon} /><em>{p.title}</em></button>
          ))}</div>
          <div className="dk-addr"><span><Ico n={pane.kind === 'pr' ? 'branch' : 'folder'} />{pane.path}<small>{t('LIVE', 'AO VIVO')}</small></span>
            <button type="button" aria-pressed={picking} onClick={() => setPicking(!picking)} aria-label={t('Point at something', 'Apontar alguma coisa')}><Ico n="target" /></button></div>
          <div className="dk-doc" key={id + pane.id}>
            <h4>{pane.h}</h4><p>{pane.lead}</p>
            {pane.kind === 'doc' && pane.groups.map((g) => (
              <div key={g.h}><h5>{g.h}</h5><ol data-plain={!g.ordered || undefined}>{g.items.map((it) => <li key={it.id}><Pick {...{ it, picking, pick, flash }}>{rich(live.text[it.id] || it.text)}</Pick></li>)}</ol></div>
            ))}
            {pane.kind === 'pr' && <div className="dk-diff"><div className="dk-file"><Ico n="code" />{pane.file}<span><b>+3</b><i>-1</i></span></div>
              {pane.lines.map((l) => <Pick key={l.id} {...{ it: l, picking, pick, flash }} k={l.k}><small>{l.n}</small><u>{l.k}</u><code>{l.text}</code></Pick>)}
              <div className="dk-checks"><Ico n="check" />{t('3 checks passed', '3 verificações passaram')}</div></div>}
            {pane.kind === 'runs' && <div className="dk-runs">{pane.items.map((r) => <Pick key={r.id} {...{ it: r, picking, pick, flash }}><i data-ok={r.ok} /><b>{r.text}</b><small>{r.when}</small></Pick>)}</div>}
          </div>
          {picking && <div className="dk-hint" role="status"><Ico n="target" />{t('Pick any line', 'Escolha qualquer linha')}</div>}
        </section>
      </div>
    </div>
  )
}

function Pick({ it, picking, pick, flash, k, children }: { it: Item; picking: boolean; pick: (i: Item) => void; flash: string | null; k?: string; children: React.ReactNode }) {
  return picking
    ? <button type="button" className="dk-pick" data-k={k} onClick={() => pick(it)}>{children}</button>
    : <span className="dk-pick" data-k={k} data-flash={flash === it.id || undefined}>{children}</span>
}
