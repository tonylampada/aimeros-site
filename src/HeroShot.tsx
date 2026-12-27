import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Claude, Ico, theme } from './ui'
import './hero.css'

// The opening picture: AimerOS with a small system being built beside the conversation.
const COLS: [string, [string, string, string, boolean?][]][] = [
  ['To bake', [['118', 'Rye loaf', '2 for Ana', true], ['121', 'Cinnamon rolls', '12 for Studio Nove'], ['122', 'Baguette', '3 for Paulo']]],
  ['In the oven', [['116', 'Sourdough', '4 for Café Lume'], ['119', 'Focaccia', '1 for Marta']]],
  ['Ready', [['114', 'Croissants', '6 for Igor'], ['115', 'Corn bread', '2 for Lia'], ['117', 'Brioche', '1 for Bento']]],
]
const Me = ({ children }: { children: ReactNode }) => <div className="hs-me">{children}</div>

export const Shot = () => (
  <div className="hs" style={theme('aimeros')} role="img" aria-label="AimerOS: a conversation with Claude on the left, and on the right the kitchen screen for a bakery that they are building together">
    <div className="hs-chat" aria-hidden="true">
      <div className="hs-tabs"><span data-on><Claude />Kitchen screen</span></div>
      <div className="hs-talk">
        <Me>The bakery needs a screen for the kitchen, so nobody shouts orders.</Me>
        <p>It's beside you. Tap an order and it moves to the next column.</p>
        <Me><em><Ico n="target" />Order 118</em>Late ones should jump out.</Me>
        <p><b>Done.</b> After ten minutes an order turns red and goes to the top.</p>
      </div>
      <div className="hs-box"><span>Message Claude…</span><i><Ico n="mic" /></i></div>
    </div>
    <div className="hs-pane" aria-hidden="true">
      <div className="hs-tabs"><span data-on><Ico n="code" />kitchen.html</span></div>
      <div className="hs-bar"><code>bakery/kitchen.html</code><b>LIVE</b><Ico n="target" /></div>
      <div className="hs-app">
        <header><b>Kitchen</b><span>8 orders</span><time>7:42</time></header>
        <div className="hs-cols">{COLS.map(([name, list]) => (
          <div key={name}><h4>{name}<span>{list.length}</span></h4>
            {list.map(([n, what, who, late]) => <div key={n} className="hs-card" data-late={late || undefined}><small>{n}{late && <em>12 min late</em>}</small><b>{what}</b><span>{who}</span></div>)}
          </div>))}
        </div>
      </div>
    </div>
  </div>
)

// On a narrow screen it stays the desktop picture, whole and smaller: drawn at 800 wide and scaled to fit.
export function HeroShot() {
  const box = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const fit = () => box.current!.style.setProperty('--fit', String(box.current!.clientWidth / 800))
    const ro = new ResizeObserver(fit); fit(); ro.observe(box.current!)
    return () => ro.disconnect()
  }, [])
  return <div className="hs-fit" ref={box}><Shot /></div>
}
