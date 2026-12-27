import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// One plain script and one stylesheet, by relative path: the page works from any folder and from a file.
const classic = {
  name: 'classic-script',
  transformIndexHtml: { order: 'post', handler: (html) => html.replace(/<script type="module" crossorigin/g, '<script defer').replace(/ crossorigin/g, '') },
}
// demo.html is index.html under another name and title: main.tsx looks at the address.
const demoPage = {
  name: 'demo-page', enforce: 'post',
  generateBundle(_, files) {
    const source = String(files['index.html'].source).replace(/<title>.*<\/title>/, '<title>AimerOS demo</title>')
    this.emitFile({ type: 'asset', fileName: 'demo.html', source })
  },
}
export default defineConfig({
  base: './',
  plugins: [react(), classic, demoPage],
  build: { assetsInlineLimit: (file) => /\.woff2$/.test(file) || undefined, modulePreload: false, cssCodeSplit: false, rollupOptions: { output: { format: 'iife' } } },
})
