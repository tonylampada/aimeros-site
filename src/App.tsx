import { useEffect, useRef, useState } from 'react'
import { Desk } from './Desk'
import { HeroShot } from './HeroShot'
import { Plugins } from './Plugins'
import { DEMO, Flags, t } from './lang'
import { Ico } from './ui'

const REPO = 'https://github.com/tonylampada/aimeros'
const PROMPT = t(`Install AimerOS on this machine: ${REPO}
Read the README, install what is missing, start it so it keeps running, and open it for me with \`aimeros open\`. If you can't open a browser here, give me the link it prints.`, `Instale o AimerOS nesta máquina: ${REPO}
Leia o README, instale o que faltar, deixe rodando e abra para mim com \`aimeros open\`. Se não der para abrir um navegador daqui, me passe o link que ele imprimir.`)

function CopyPrompt() {
  const [done, setDone] = useState(false)
  const box = useRef<HTMLPreElement>(null)
  async function copy() {
    try { await navigator.clipboard.writeText(PROMPT) } catch {
      const r = document.createRange(); r.selectNodeContents(box.current!)
      const s = getSelection()!; s.removeAllRanges(); s.addRange(r); document.execCommand('copy')
    }
    setDone(true); setTimeout(() => setDone(false), 1800)
  }
  return (
    <div className="prompt">
      <pre ref={box}>{PROMPT}</pre>
      <button type="button" className="btn gold" onClick={copy}><Ico n={done ? 'check' : 'copy'} />{done ? t('Copied', 'Copiado') : t('Copy the prompt', 'Copiar o prompt')}</button>
    </div>
  )
}

// One film for each language, always the wide one, on a phone too.
function Film() {
  const [on, setOn] = useState(false)
  return on
    ? <video className="film" src={`./film/v6-${t('en', 'pt')}.mp4`} controls autoPlay playsInline />
    : <button type="button" className="film" onClick={() => setOn(true)} aria-label={t('Play the film, 2 minutes 14, with music', 'Assistir ao filme, 2 minutos e 14, com música')}>
        <img src={`./film/v6-${t('en', 'pt')}.webp`} alt={t('I built the interface I wanted for my agents.', 'Fiz a interface que eu queria pros meus agentes.')} />
        <span><Ico n="play" />{t('Play', 'Assistir')}, 2:14</span>
      </button>
}

export function App() {
  // The page is drawn after the browser looked for the #section in the address, so go there once it exists.
  useEffect(() => { if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }) }, [])
  return <Page />
}

const Page = () => (
  <>
    <header className="nav">
      <a href="#top" aria-label="AimerOS"><img src="./lockup.svg" alt="AimerOS" /></a>
      <nav><a href="#film">{t('Film', 'Filme')}</a><a href="#plugins">Plugins</a><a href="#install">{t('Install', 'Instalar')}</a><a href={DEMO}>Demo</a><a href={REPO} className="gh-link">GitHub<Ico n="ext" /></a><Flags /></nav>
    </header>

    <main id="top">
      <section className="hero">
        <div>
          <h1>{t('Sit next to your agents.', 'Sente ao lado dos seus agentes.')}</h1>
          <p>{t('AimerOS is the interface I made for the agents I already use. You talk on one side, and the work happens in front of you both on the other.', 'O AimerOS é a interface que eu fiz pros agentes que já uso. De um lado vocês conversam. Do outro, o trabalho acontece na frente dos dois.')}</p>
        </div>
        <HeroShot />
      </section>

      <section id="film" className="wrap" aria-label={t('The film', 'O filme')}>
        <Film />
        <p className="try"><a href={DEMO}>{t('Or try a demo in your browser', 'Ou teste uma demo no navegador')}<Ico n="chev" /></a></p>
      </section>

      <Plugins />

      <section id="install" className="install">
        <img src="./img/target.webp" alt="" loading="lazy" />
        <div className="wrap">
          <h2>{t('Your agent can install it.', 'Seu agente instala pra você.')}</h2>
          <p>{t('Paste this into Claude Code or Codex, on the machine where your agents run.', 'Cole isto no Claude Code ou no Codex, na máquina onde seus agentes rodam.')}</p>
          <CopyPrompt />
          <details><summary>{t("I'd rather do it by hand", 'Prefiro instalar na mão')}<Ico n="chevdown" /></summary>
            <p>{t('You need Node 22.9 or newer, and Claude Code or Codex. On Linux, also python3, make and g++.', 'Você precisa do Node 22.9 ou mais novo, e do Claude Code ou do Codex. No Linux, também de python3, make e g++.')}</p>
            <pre>{`# ${t('herdr-core runs the terminals that AimerOS shows', 'o herdr-core roda os terminais que o AimerOS mostra')}
curl -fsSL https://releases.herdr.dev/core/install.sh | sh

git clone ${REPO} && cd aimeros
npm install
mkdir -p ~/.local/bin && ln -sf "$PWD/bin/aimeros" ~/.local/bin/aimeros
npm start`}</pre>
            <p>{t('Then open the link it prints: it pairs this browser. Later, from another terminal:', 'Depois abra o link que ele imprime: ele pareia este navegador. Mais tarde, em outro terminal:')} <code>aimeros open</code>. {t('To use it from your phone, put both on Tailscale.', 'Para usar no celular, ponha os dois no Tailscale.')}</p>
          </details>
        </div>
      </section>
    </main>
    <footer><img src="./lockup.svg" alt="AimerOS" /><span>{t('Say "Aimer-OS".', 'A pronúncia é "Eimer-OS".')}</span><a href={REPO}>GitHub</a></footer>
  </>
)

