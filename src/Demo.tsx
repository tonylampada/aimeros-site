import { Desk } from './Desk'
import { Ico } from './ui'

// The playable AimerOS, on its own page and as large as the window.
export const Demo = () => (
  <div className="demo">
    <header>
      <a href="./index.html"><Ico n="left" />Back to the site</a>
      <p>A demo: made-up spaces, written answers.</p>
      <a href="./index.html#install" className="btn gold">Install</a>
    </header>
    <main><Desk /></main>
  </div>
)
