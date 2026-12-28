import { Desk } from './Desk'
import { Flags, HOME, t } from './lang'
import { Ico } from './ui'

// The playable AimerOS, on its own page and as large as the window.
export const Demo = () => (
  <div className="demo">
    <header>
      <a href={HOME}><Ico n="left" />{t('Back to the site', 'Voltar ao site')}</a>
      <p>{t('A demo: made-up spaces, written answers.', 'Uma demo: espaços inventados, respostas prontas.')}</p>
      <div><Flags demo /><a href={HOME + '#install'} className="btn gold">{t('Install', 'Instalar')}</a></div>
    </header>
    <main><Desk /></main>
  </div>
)
