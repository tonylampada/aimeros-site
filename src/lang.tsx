// The site in two languages, one address each: index.html and demo.html in English, pt.html and demo-pt.html in Portuguese.
export const PT = /(^|[/-])pt(\.html)?$/.test(location.pathname)
export const t = <T,>(en: T, pt: T): T => (PT ? pt : en)
export const HOME = t('./index.html', './pt.html'), DEMO = t('./demo.html', './demo-pt.html')

// The choice is kept, because index.html sends a browser in Portuguese to pt.html (see index.html).
const keep = (lang: string) => { try { localStorage.setItem('lang', lang) } catch {} }
const stars = [4, 8, 12].flatMap((y, r) => Array.from({ length: r % 2 ? 4 : 5 }, (_, i) => [2.6 + i * 4.6 + (r % 2 ? 2.3 : 0), y - 1]))
export const Flags = ({ demo }: { demo?: boolean }) => (
  <div className="flags" role="group" aria-label={t('Language', 'Idioma')}>
    <a href={demo ? './demo.html' : './index.html'} lang="en" title="English" aria-label="English" aria-current={PT ? undefined : 'true'} onClick={() => keep('en')}>
      <svg viewBox="0 0 48 32" aria-hidden="true"><path fill="#fff" d="M0 0h48v32H0z" />{[0, 2, 4, 6, 8, 10, 12].map((i) => <path key={i} fill="#c8313e" d={`M0 ${i * 32 / 13}h48v${32 / 13}H0z`} />)}<path fill="#2f3f78" d={`M0 0h23v${7 * 32 / 13}H0z`} />{stars.map(([x, y], i) => <circle key={i} cx={x} cy={y + 1.4} r="1" fill="#fff" />)}</svg>
    </a>
    <a href={demo ? './demo-pt.html' : './pt.html'} lang="pt-BR" title="Português" aria-label="Português" aria-current={PT ? 'true' : undefined} onClick={() => keep('pt')}>
      <svg viewBox="0 0 48 32" aria-hidden="true"><path fill="#179a4b" d="M0 0h48v32H0z" /><path fill="#fbd53c" d="M24 3.6 43.6 16 24 28.4 4.4 16z" /><circle cx="24" cy="16" r="7" fill="#27408b" /><path d="M17.3 14.4c5-.7 9.8.9 13.2 4.2" fill="none" stroke="#fff" strokeWidth="1.5" /></svg>
    </a>
  </div>
)
