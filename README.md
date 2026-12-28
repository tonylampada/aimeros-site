# AimerOS site

`npm install`, then `npm run dev` or `npm run build` (the site ends up in `dist/`, and works from any folder).

- `src/App.tsx`: the site: opening, film, plugins, install. `src/Demo.tsx`: the demo's own page (`demo.html`), with `src/Desk.tsx` and `src/spaces.ts`, the AimerOS visitors can use and its written answers.
- Two languages: `index.html` and `demo.html` in English, `pt.html` and `demo-pt.html` in Portuguese, all from the same bundle (`vite.config.js` makes the pages, `src/lang.tsx` has the flags). A text is `t('English', 'Português')` where it is used; the demo's are in `src/spaces.ts` and `src/spaces.pt.ts`. **Change one language, change the other.** A browser in Portuguese goes to `pt.html` by itself, until a flag is picked.
- `src/Plugins.tsx`: the plugins carousel. Its pictures (`public/img/plugins`) are the real plugins with made-up content: `node plugin-shots/shoot.cjs <github|slack|browser|fly|recipes> <out> [pt]` takes them from `../aimeros` in a scratch server, then ffmpeg makes the webp (`-c:v libwebp -quality 86`). Fly needs a graphics card, and its slide credits Kun Chen.
- `public/film/`: the film in each language, always wide, made in `../aimeros-films/fable-2` (version 6). Its first pictures are that project's posters.
- `src/icons.js` and `src/themes.js` are copied from AimerOS. `art/`: the original pictures, drawn by Codex.
- `shoot.mjs`: photographs and tests both pages in both languages.
- Fonts: TeX Gyre Pagella (GUST Font License) and Inter (OFL).

Online: https://aimeros.dev/ (GitHub Pages; the domain is in Route 53). Every push to `main` publishes it (`.github/workflows/pages.yml`).
