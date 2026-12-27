import { createRoot } from 'react-dom/client'
import './site.css'
import { App } from './App'
import { Demo } from './Demo'
// One bundle for both pages: index.html is the site, demo.html (or /demo) the demo.
const demo = /\/demo(\.html)?$/.test(location.pathname)
createRoot(document.getElementById('root')!).render(demo ? <Demo /> : <App />)
