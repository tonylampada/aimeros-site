import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { PT, t } from './lang'
import { Claude, Ico, theme } from './ui'
import './hero.css'

// The opening picture: AimerOS with a small system being built beside the conversation.
const COLS: [string, [string, string, string, boolean?][]][] = PT ? [
  ['Pra assar', [['118', 'Pão de centeio', '2 para Ana', true], ['121', 'Pão de canela', '12 para Studio Nove'], ['122', 'Baguete', '3 para Paulo']]],
  ['No forno', [['116', 'Pão rústico', '4 para Café Lume'], ['119', 'Focaccia', '1 para Marta']]],
  ['Prontos', [['114', 'Croissants', '6 para Igor'], ['115', 'Pão de milho', '2 para Lia'], ['117', 'Brioche', '1 para Bento']]],
] : [
  ['To bake', [['118', 'Rye loaf', '2 for Ana', true], ['121', 'Cinnamon rolls', '12 for Studio Nove'], ['122', 'Baguette', '3 for Paulo']]],
  ['In the oven', [['116', 'Sourdough', '4 for Café Lume'], ['119', 'Focaccia', '1 for Marta']]],
  ['Ready', [['114', 'Croissants', '6 for Igor'], ['115', 'Corn bread', '2 for Lia'], ['117', 'Brioche', '1 for Bento']]],
]
const Me = ({ children }: { children: ReactNode }) => <div className="hs-me">{children}</div>

export const Shot = () => (
  <div className="hs" style={theme('aimeros')} role="img" aria-label={t('AimerOS: a conversation with Claude on the left, and on the right the kitchen screen for a bakery that they are building together', 'AimerOS: à esquerda uma conversa com o Claude, e à direita a tela da cozinha de uma padaria que os dois estão fazendo juntos')}>
    <div className="hs-chat" aria-hidden="true">
      <div className="hs-tabs"><span data-on><Claude />{t('Kitchen screen', 'Tela da cozinha')}</span></div>
      <div className="hs-talk">
        <Me>{t('The bakery needs a screen for the kitchen, so nobody shouts orders.', 'A padaria precisa de uma tela na cozinha, pra ninguém gritar pedido.')}</Me>
        <p>{t("It's beside you. Tap an order and it moves to the next column.", "Está aí do lado. Toque num pedido e ele vai pra próxima coluna.")}</p>
        <Me><em><Ico n="target" />{t('Order 118', 'Pedido 118')}</em>{t('Late ones should jump out.', 'Os atrasados têm que saltar aos olhos.')}</Me>
        <p><b>{t('Done.', 'Pronto.')}</b> {t('After ten minutes an order turns red and goes to the top.', 'Depois de dez minutos o pedido fica vermelho e vai pro topo.')}</p>
      </div>
      <div className="hs-box"><span>{t('Message Claude…', 'Mensagem para o Claude…')}</span><i><Ico n="mic" /></i></div>
    </div>
    <div className="hs-pane" aria-hidden="true">
      <div className="hs-tabs"><span data-on><Ico n="code" />{t('kitchen.html', 'cozinha.html')}</span></div>
      <div className="hs-bar"><code>{t('bakery/kitchen.html', 'padaria/cozinha.html')}</code><b>{t('LIVE', 'AO VIVO')}</b><Ico n="target" /></div>
      <div className="hs-app">
        <header><b>{t('Kitchen', 'Cozinha')}</b><span>{t('8 orders', '8 pedidos')}</span><time>7:42</time></header>
        <div className="hs-cols">{COLS.map(([name, list]) => (
          <div key={name}><h4>{name}<span>{list.length}</span></h4>
            {list.map(([n, what, who, late]) => <div key={n} className="hs-card" data-late={late || undefined}><small>{n}{late && <em>{t('12 min late', '+12 min')}</em>}</small><b>{what}</b><span>{who}</span></div>)}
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
