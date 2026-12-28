import { createRoot } from 'react-dom/client'
import './site.css'
import { App } from './App'
import { Demo } from './Demo'
// One bundle for both pages: index.html and pt.html are the site, demo.html and demo-pt.html the demo.
const demo = /\/demo(-pt)?(\.html)?$/.test(location.pathname)
createRoot(document.getElementById('root')!).render(demo ? <Demo /> : <App />)
