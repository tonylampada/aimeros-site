import { useEffect, useRef, useState } from 'react'
import { Desk } from './Desk'
import { HeroShot } from './HeroShot'
import { Plugins } from './Plugins'
import { Ico } from './ui'

const REPO = 'https://github.com/tonylampada/aimeros'
const PROMPT = `Install AimerOS on this machine: ${REPO}
Read the README, install what is missing, start it, and give me the address to open.`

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
      <button type="button" className="btn gold" onClick={copy}><Ico n={done ? 'check' : 'copy'} />{done ? 'Copied' : 'Copy the prompt'}</button>
    </div>
  )
}

// The film has two shapes: wide, and 4:5 for a phone held upright. The one that fits is chosen when it is played.
function Film() {
  const [src, setSrc] = useState('')
  return src
    ? <video className="film" src={src} controls autoPlay playsInline />
    : <button type="button" className="film" onClick={() => setSrc(`./film/aimeros-${matchMedia('(max-width: 860px) and (orientation: portrait)').matches ? 'tall' : 'wide'}.mp4`)} aria-label="Play the film, 2 minutes 14, with music">
        <picture><source media="(max-width: 860px) and (orientation: portrait)" srcSet="./film/poster-tall.webp" /><img src="./film/poster-wide.webp" alt="I built the interface I wanted for my agents." /></picture>
        <span><Ico n="play" />Play, 2:14</span>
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
      <nav><a href="#film">Film</a><a href="#plugins">Plugins</a><a href="#install">Install</a><a href="./demo.html">Demo</a><a href={REPO} className="gh-link">GitHub<Ico n="ext" /></a></nav>
    </header>

    <main id="top">
      <section className="hero">
        <div>
          <h1>Sit next to your agents.</h1>
          <p>AimerOS is the interface I made for the agents I already use. You talk on one side, and the work happens in front of you both on the other.</p>
        </div>
        <HeroShot />
      </section>

      <section id="film" className="wrap" aria-label="The film">
        <Film />
        <p className="try"><a href="./demo.html">Or try a demo in your browser<Ico n="chev" /></a></p>
      </section>

      <Plugins />

      <section id="install" className="install">
        <img src="./img/target.webp" alt="" loading="lazy" />
        <div className="wrap">
          <h2>Your agent can install it.</h2>
          <p>Paste this into Claude Code or Codex, on the machine where your agents run.</p>
          <CopyPrompt />
          <details><summary>I'd rather do it by hand<Ico n="chevdown" /></summary>
            <p>You need Node 22.9 or newer, and Claude Code or Codex. On Linux, also python3, make and g++.</p>
            <pre>{`# herdr-core runs the terminals that AimerOS shows
curl -fsSL https://releases.herdr.dev/core/install.sh | sh

git clone ${REPO} && cd aimeros
npm install && npm start`}</pre>
            <p>Then open <code>http://127.0.0.1:7330</code>. To use it from your phone, put both on Tailscale.</p>
          </details>
        </div>
      </section>
    </main>
    <footer><img src="./lockup.svg" alt="AimerOS" /><span>Say "Aimer-OS".</span><a href={REPO}>GitHub</a></footer>
  </>
)

