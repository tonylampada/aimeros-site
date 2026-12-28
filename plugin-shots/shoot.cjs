// node plugin-shots/shoot.cjs <github|slack|browser|fly|recipes> <out folder> [pt]
// With pt, what the people in the picture wrote is in Portuguese (slack, browser, recipes); AimerOS itself speaks English.
// The real plugins, in a scratch AimerOS (its own tests' harness), with made-up content: GitHub and Slack are the tests' stand-ins, and
// nothing of the user's is read. Wide for a desk, 4:5 for a phone.
const fs = require('fs'), path = require('path'), net = require('net')
const ROOT = path.resolve(__dirname, '../../aimeros'), FIX = path.join(ROOT, 'test/fixtures')
const [,, name, out, lang] = process.argv, t_ = (en, pt) => (lang === 'pt' ? pt : en)
fs.mkdirSync(out, { recursive: true })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const until = async (f, ms = 20000) => { for (const end = Date.now() + ms; Date.now() < end;) { try { const v = await f(); if (v) return v } catch {} await sleep(100) } throw Error('never: ' + f) }
const free = () => new Promise((ok) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => ok(port)) }) })
const HOTEL = `<!doctype html><meta charset="utf-8"><title>Harbor Hotel</title><style>body{margin:0;font:18px Inter,system-ui,sans-serif;color:#1c2b33;background:#f4f1ea}header{display:flex;justify-content:space-between;padding:26px 60px;font-weight:600;background:#fff}
main{display:grid;grid-template-columns:1.2fr 1fr;gap:60px;padding:56px 60px 90px}h1{margin:0 0 14px;font:52px/1.05 Georgia,serif}.pic{height:430px;margin-top:28px;border-radius:14px;background:linear-gradient(#9cc9d8 0 55%,#3f7f93 55% 72%,#e8cf9f 72%)}
form{padding:34px;border-radius:16px;background:#fff;box-shadow:0 10px 40px #0001}label{display:block;margin:18px 0 6px;font-size:15px;color:#5a6a72}input{box-sizing:border-box;width:100%;height:50px;padding:0 14px;border:1px solid #cbd3d6;border-radius:9px;font:18px Inter,system-ui}
button{width:100%;height:54px;margin-top:26px;border:0;border-radius:9px;background:#1f6377;color:#fff;font:600 18px Inter,system-ui}h2{margin:0;font-size:26px}</style>
<header><span>Harbor Hotel</span><span>${t_('Rooms &nbsp;&nbsp; Breakfast &nbsp;&nbsp; Find us', 'Quartos &nbsp;&nbsp; Café da manhã &nbsp;&nbsp; Onde fica')}</span></header><main><div><h1>${t_('Two nights by the water', 'Duas noites à beira-mar')}</h1>${t_('Friday to Sunday, room 12, breakfast included.', 'De sexta a domingo, quarto 12, com café da manhã.')}<div class="pic"></div></div>
<form><h2>${t_('Sign in to book', 'Entre para reservar')}</h2>${t_('<label>Email', '<label>E-mail')}</label><input value="robin@example.com">${t_('<label>Password', '<label>Senha')}</label><input id="pw" type="password">${t_('<button type="button">Sign in', '<button type="button">Entrar')}</button></form></main>`

// The tests' Slack, with a thread of its own to show, this year's dates, and initials for faces.
function bakery() {
  const f = path.join(FIX, 'slack/fake-slack.js'), m = new (require('module'))(f); m.paths = module.paths
  const say = (n, user, text, more = '') => `{ ts: ts(${n}), user: '${user}', thread_ts: ROOT, text: ${JSON.stringify(text)}${more} }`
  const thread = [say('0, 100', 'U0INES', t_('The *Export* button in <https://github.com/kestrel-labs/courier/pull/490|PR 490> leaves out orders from the last day. <@U0ROBIN>, can you look before Friday? :eyes:', 'O botão *Exportar* do <https://github.com/kestrel-labs/courier/pull/490|PR 490> deixa de fora os pedidos do último dia. <@U0ROBIN>, consegue olhar antes de sexta? :eyes:'), ", reply_count: 2, reactions: [{ name: 'eyes', count: 2, users: ['U0JONAS', ME] }]"),
    say('420, 200', 'U0JONAS', t_('I can reproduce it. An order from 23:40 yesterday is missing:\n```\nrows(from, to)  →  to = "2026-12-22T00:00"\n```', 'Consegui reproduzir. Falta um pedido das 23:40 de ontem:\n```\nrows(from, to)  →  to = "2026-12-22T00:00"\n```')),
    say('900, 300', 'U0PRIYA', t_('Two customers asked about it this morning, so it would be good to tell them something today.', 'Dois clientes perguntaram disso hoje de manhã, seria bom responder ainda hoje.'), ", reactions: [{ name: '+1', count: 3, users: ['U0INES', 'U0JONAS', ME] }]")]
  const src = fs.readFileSync(f, 'utf8').replace('T0 = 1900000000', 'T0 = 1797940000').replace(/image_(48|72): `[^`]*_\1\.png`/g, "image_$1: ''")
    .replace(/(\[`C0DEPLOYS\/\$\{ROOT\}`\]: \[)[\s\S]*?(\n    \],\n    \/\/ Long enough)/, (_, a, z) => a + thread.join(',\n') + z)
  m._compile(src, f); return m.exports
}

const RECIPES_PT = { 'lang="en"': 'lang="pt-BR"', '<title>Recipes': '<title>Receitas', 'Fish tacos': 'Tacos de peixe', '>Steps<': '>Preparo<', 'Salt the fish and squeeze a lime over it.': 'Salgue o peixe e esprema um limão por cima.', 'Fry it, three minutes a side.': 'Frite, três minutos de cada lado.', 'Warm the tortillas in the same pan.': 'Aqueça as tortilhas na mesma frigideira.', 'Avocado first, then fish, then lime.': 'Primeiro o abacate, depois o peixe e o limão.', '>people<': '>pessoas<', 'Add to the shopping list': 'Pôr na lista de compras', 'White fish': 'Peixe branco', Tortillas: 'Tortilhas', Limes: 'Limões', Avocados: 'Abacates', 'Red cabbage': 'Repolho roxo' }
function recipesPt(dir) {
  const view = path.join(dir, 'views/recipes.html'), json = path.join(dir, 'plugin.json')
  fs.writeFileSync(view, Object.entries(RECIPES_PT).reduce((s, [en, pt]) => s.replace(en, pt), fs.readFileSync(view, 'utf8')))
  fs.writeFileSync(json, fs.readFileSync(json, 'utf8').replace(/"Recipes"/g, '"Receitas"'))
}

;(async () => {
  let slack, agent
  if (name === 'github') Object.assign(process.env, { AIMEROS_GH: path.join(FIX, 'github/fake-gh.js'), FAKE_GH_STORY: 'courier' })
  if (name === 'slack') { slack = await bakery().start(); process.env.AIMEROS_SLACK_API = slack.url }
  if (name === 'browser') process.env.AIMEROS_BROWSER_PORT = String(await free())
  const { open } = require(path.join(ROOT, 'test/e2e/harness.js'))
  const t = await open({ spaces: [{ name: '📦 Courier', tabs: 1 }] })
  try {
    await t.page.context().close()
    if (name === 'recipes') { const { dir } = await t.get('/api/plugins'); fs.mkdirSync(dir, { recursive: true }); fs.cpSync(path.join(__dirname, 'recipes'), path.join(dir, 'recipes'), { recursive: true }); if (lang === 'pt') recipesPt(path.join(dir, 'recipes')); await t.api('/api/plugin/reload', { id: 'recipes' }).catch(() => {}); await until(async () => (await t.get('/api/plugins')).plugins.some((p) => p.id === 'recipes')) }
    if (slack) await fetch(`${t.url}/api/plugin/settings`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: 'slack', settings: { token: slack.token } }) })
    await t.api('/api/plugin/enable', { id: name, on: true })
    if (name === 'browser') {
      const { chromium } = require(path.join(ROOT, 'node_modules/playwright-core'))
      const { endpoint } = await until(async () => { const s = await t.get('/api/plugins/browser/endpoint').catch(() => null) || {}; return { endpoint: s.endpoint || s.url || `http://127.0.0.1:${process.env.AIMEROS_BROWSER_PORT}` } })
      agent = await until(() => chromium.connectOverCDP(endpoint), 20000)
      const c = agent.contexts()[0]; await c.route('**/*', (r) => r.fulfill({ contentType: 'text/html; charset=utf-8', body: HOTEL }))
      const p = c.pages()[0] || await c.newPage(); await p.goto('https://harbor-hotel.example/book'); await p.bringToFront()
    }
    // Fly draws two million triangles: on the machine's own graphics card, when there is one.
    const screen = name === 'fly' ? await require(path.join(ROOT, 'node_modules/playwright-core')).chromium.launch({ channel: 'chrome', args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=' + (process.env.ANGLE || 'gl-egl')] }) : t.browser
    const target = { github: 'plugin:github/pr?n=482&repo=kestrel-labs/courier', slack: 'plugin:slack/thread?channel=C0DEPLOYS&ts=p1797940000000100', browser: 'plugin:browser/live', fly: 'plugin:fly/fly?seed=' + (process.env.SEED || 11) + '', recipes: 'plugin:recipes/recipes' }[name]
    const S = t.spaces[0].id
    await t.api('/api/pane/open', { space: S, target })
    for (const [shape, vp] of [['wide', { width: 1000, height: 660 }], ['tall', { width: 400, height: 612 }]]) {
      const phone = shape === 'tall'
      const ctx = await screen.newContext({ viewport: vp, deviceScaleFactor: Number(process.env.DSF) || 2 })
      await t.pair(ctx); const p = await ctx.newPage(); await p.goto(t.url); await p.waitForSelector('body[data-ready="1"]')
      if (phone) await p.evaluate(() => AM.phone('panes'))
      else await p.locator('#lay-maxr').click()
      await until(() => p.locator('#view .pane.on.plugin iframe').isVisible(), 8000).catch(() => console.log(name, shape, 'pane not visible'))
      const fr = p.frameLocator('#view .pane.on.plugin iframe')
      if (name === 'fly') {
        p.on('pageerror', (e) => console.log(e.message)); const v = await until(() => p.frames().find((f) => f.url().includes('/plugins/fly/')))
        await until(() => v.evaluate(() => window.__fly && window.__fly.ready), 120000)
        await v.evaluate(() => { document.getElementById('beginBtn').click() }); await until(() => v.evaluate(() => window.__fly.running)); console.log(await v.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'); return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL) }))
        await v.evaluate(() => { const key = (t) => document.body.dispatchEvent(new KeyboardEvent(t, { key: 'ArrowLeft', code: 'ArrowLeft', bubbles: true }))
          for (let i = 0; i < 160; i++) window.__fly.step(0.05); key('keydown'); for (let i = 0; i < 16; i++) window.__fly.step(0.05); document.activeElement.blur() }); await sleep(5000)
      } else await sleep(2500)
      if (slack) await fr.locator('textarea').first().fill(t_('Found it. The range ended at midnight, so the last day was cut. The fix is up, and it ships today.', 'Achei. O período terminava à meia-noite, então o último dia ficava cortado. A correção está pronta e sai hoje.'))
      await p.addStyleTag({ content: '#mini, .mini, .island, #island, [class*=island], [id*=island] { display: none !important }' }); await p.mouse.move(2, 2); await sleep(300)
      // From the tab strip down: on a phone the bar above it is about the conversation.
      await p.screenshot({ path: `${out}/${name}-${shape}${t_('', '-pt')}.png`, clip: phone ? { x: 0, y: 52, width: 400, height: 560 } : undefined })
      console.log(name, shape)
      await ctx.close()
    }
  } finally { if (agent) await agent.close().catch(() => {}); await t.stop(); if (slack) await slack.stop() }
  process.exit(0)
})().catch((e) => { console.log(name, 'FAIL', e.stack.slice(0, 600)); process.exit(1) })
