import { type CSSProperties, type ReactNode } from 'react'
import { ICONS } from './icons.js'
import { themeVars } from './themes.js'

export const Ico = ({ n, className }: { n: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" dangerouslySetInnerHTML={{ __html: (ICONS as Record<string, string>)[n] || '' }} />
)
// The theme's tokens, as AimerOS itself computes them, as a React style.
export const theme = (key: string): CSSProperties =>
  Object.fromEntries(themeVars(key).split(';').filter(Boolean).map((s: string) => { const i = s.indexOf(':'); return [s.slice(0, i) === 'color-scheme' ? 'colorScheme' : s.slice(0, i), s.slice(i + 1)] })) as CSSProperties
export const Claude = () => (
  <svg viewBox="0 0 24 24" className="am-claude" aria-hidden="true"><path d="M12 4v16M4 12h16M6.3 6.3l11.4 11.4M17.7 6.3L6.3 17.7" /></svg>
)
// `code` and **bold**, all the replies need.
export const rich = (text: string): ReactNode[] =>
  text.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((p, i) => p[0] === '`' ? <code key={i}>{p.slice(1, -1)}</code> : p.startsWith('**') ? <b key={i}>{p.slice(2, -2)}</b> : p)
