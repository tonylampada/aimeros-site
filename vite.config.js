import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// One plain script and one stylesheet, by relative path: the page works from any folder and from a file.
const classic = {
  name: 'classic-script',
  transformIndexHtml: { order: 'post', handler: (html) => html.replace(/<script type="module" crossorigin/g, '<script defer').replace(/ crossorigin/g, '') },
}
// The other three pages are index.html under another name, title and language: main.tsx and lang.tsx look at the address.
const pages = {
  name: 'pages', enforce: 'post',
  generateBundle(_, files) {
    const en = String(files['index.html'].source), title = (html, t) => html.replace(/<title>.*<\/title>/, `<title>${t}</title>`)
    const pt = title(en, 'AimerOS: sente ao lado dos seus agentes').replace('<html lang="en">', '<html lang="pt-BR">').replace(/<!-- A browser in Portuguese[\s\S]*?<\/script>\n/, '')
      .replace(/(<meta name="description" content=")[^"]*/, '$1A interface que eu fiz pros agentes que já uso: Claude Code, Codex e Antigravity, na sua própria máquina, na mesa ou no celular.')
    const demo = (html) => html.replace(/<link rel="alternate".*\n/g, '')
    const emit = (fileName, source) => this.emitFile({ type: 'asset', fileName, source })
    emit('pt.html', pt)
    emit('demo.html', demo(title(en, 'AimerOS demo')).replace("'./pt.html'", "'./demo-pt.html'"))
    emit('demo-pt.html', demo(title(pt, 'Demo do AimerOS')))
  },
}
export default defineConfig({
  base: './',
  plugins: [react(), classic, pages],
  build: { assetsInlineLimit: (file) => /\.woff2$/.test(file) || undefined, modulePreload: false, cssCodeSplit: false, rollupOptions: { output: { format: 'iife' } } },
})
