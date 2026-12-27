# AimerOS site

`npm install`, then `npm run dev` or `npm run build` (the site ends up in `dist/`, and works from any folder).

- `src/App.tsx`: the site: opening, film, plugins, install. `src/Demo.tsx`: the demo's own page (`demo.html`), with `src/Desk.tsx` and `src/spaces.ts`, the AimerOS visitors can use and its written answers.
- `src/Plugins.tsx`: the plugins carousel. Its pictures (`public/img/plugins`) are the real plugins with made-up content: `node plugin-shots/shoot.cjs <github|slack|browser|fly|recipes> <out>` takes them from `../aimeros` in a scratch server, then ffmpeg makes the webp (`-c:v libwebp -quality 86`). Fly needs a graphics card, and its slide credits Kun Chen.
- `public/film/`: the film, wide and 4:5, made in `../aimeros-films/fable-2` (version 5). Its first pictures are frames at 4 seconds.
- `src/icons.js` and `src/themes.js` are copied from AimerOS. `art/`: the original pictures, drawn by Codex.
- `shoot.mjs`: photographs and tests both pages.
- Fonts: TeX Gyre Pagella (GUST Font License) and Inter (OFL).

Online: https://aimeros.dev/ (GitHub Pages; the domain is in Route 53). Every push to `main` publishes it (`.github/workflows/pages.yml`).
