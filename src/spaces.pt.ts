// spaces.ts in Brazilian Portuguese: the same spaces, panes and ids. Code stays as it is.
import type { Space } from './spaces'

export const SPACES_PT: Space[] = [
  {
    id: 'csv', name: 'Exportar CSV', emoji: '📦', theme: 'aimeros', tab: 'Planejar o CSV', agent: 'claude', model: 'Claude',
    chat: [
      { from: 'me', text: 'Lê o plano.md. Qual passo vem primeiro, e o que te preocupa?' },
      { from: 'agent', text: '**Primeiro o endpoint.** O botão e os testes dependem dele, e o `listOrders` já filtra por data.\n\nMinha única preocupação é o último dia do período. O `to` é uma data sem hora, então todo pedido feito depois da meia-noite daquele dia ficaria de fora, sem nenhum erro.' },
    ],
    panes: [
      { id: 'plan', kind: 'doc', title: 'plano.md', path: 'work/plano.md', icon: 'file', h: 'Exportar CSV', lead: 'Deixar as pessoas baixarem seus pedidos pela página de Pedidos.', groups: [
        { h: 'Passos', ordered: true, items: [
          { id: 's1', text: '**Endpoint.** `GET /orders.csv`, em streaming, uma linha por pedido.', label: 'Endpoint', answer: 'É a parte que eu faria hoje. O `listOrders` carrega todas as linhas na memória, então vou ler de um cursor. Já pus isso no plano.', now: '**Endpoint.** `GET /orders.csv`, em streaming a partir de um cursor, uma linha por pedido.' },
          { id: 's2', text: '**Colunas.** Id, data, cliente, itens, total, status.', label: 'Colunas', answer: 'Seis colunas, e `total` é a que as pessoas vão somar. Vou escrever com duas casas decimais e sem o símbolo da moeda, pra planilha ler como número.', now: '**Colunas.** Id, data, cliente, itens, total com duas casas decimais, status.' },
          { id: 's3', text: '**Botão.** "Exportar CSV", ao lado do filtro de data.', label: 'Botão', answer: 'Ele deve respeitar o filtro que está na tela. Quem está vendo março recebe março. Acrescentei ao passo.', now: '**Botão.** "Exportar CSV", ao lado do filtro de data. Respeita o filtro.' },
          { id: 's4', text: '**Testes.** Um período vazio, 10.000 linhas, um nome com vírgula.', label: 'Testes', answer: 'Eu acrescentaria mais um: um pedido feito às 23:59 do último dia. É o bug que me preocupava. Já está na lista.', now: '**Testes.** Um período vazio, 10.000 linhas, um nome com vírgula, um pedido às 23:59 do último dia.' },
        ] },
        { h: 'Perguntas em aberto', items: [
          { id: 'q1', text: 'Pedidos reembolsados entram?', answer: 'Entram, com o status deles. Sem eles o total não bate com a página de Pedidos, e alguém vai perguntar por quê. Anotei a resposta.', now: 'Pedidos reembolsados entram, com o status deles.' },
          { id: 'q2', text: 'O Excel quer um BOM pra ler UTF-8. Colocamos?', answer: 'Coloca. Sem esses três bytes o Excel transforma "José" em "JosÃ©". Nenhum outro programa se incomoda. Resolvido no plano.', now: 'Começar o arquivo com um BOM de UTF-8, por causa do Excel.' },
        ] },
      ] },
      { id: 'pr', kind: 'pr', title: 'PR #482', path: 'acme/orders/pull/482', icon: 'branch', h: 'Exporta pedidos em CSV, em streaming', lead: 'claude quer fazer merge de 3 commits em main', file: 'orders/export.js', lines: [
        { id: 'l1', n: 11, k: ' ', text: 'export async function* rows(from, to) {', answer: 'Um generator, então a resposta começa antes de a consulta terminar. É isso que mantém a memória estável.' },
        { id: 'l2', n: 12, k: '-', text: '  const all = await listOrders(from, to)', answer: 'Era esta a linha que carregava tudo de uma vez. Saiu.' },
        { id: 'l3', n: 12, k: '+', text: '  const end = endOfDay(to)', answer: 'É a correção do último dia do período. O `endOfDay` usa o fuso horário da loja, não o do servidor.' },
        { id: 'l4', n: 13, k: '+', text: '  for await (const o of cursor(from, end))', answer: 'O cursor lê 500 pedidos por vez. Testei com 10.000 linhas e a memória nem se mexeu.' },
        { id: 'l5', n: 14, k: '+', text: '    yield line(o)', answer: 'O `line` só põe aspas num campo quando ele tem vírgula, aspas ou quebra de linha.' },
        { id: 'l6', n: 15, k: ' ', text: '}', answer: 'Essa é uma chave fechando. Eu assino embaixo.' },
      ] },
    ],
    say: 'Começa pelo endpoint, e faz poucos testes.', sayAnswer: 'Pode deixar. Primeiro o endpoint, com dois testes: um período vazio e um pedido às 23:59 do último dia. Quando passarem, abro o pull request aí do seu lado.',
  },
  {
    id: 'flaky', name: 'Testes instáveis', emoji: '🧪', theme: 'everforest-dark', tab: 'Achar os instáveis', agent: 'codex', model: 'Codex',
    chat: [
      { from: 'me', text: 'Roda os testes 50 vezes hoje à noite. Me diz o que falha e por quê.' },
      { from: 'said', text: '**Três testes falham de vez em quando.** Dois têm a mesma causa, um relógio que é lido duas vezes.' },
    ],
    panes: [
      { id: 'report', kind: 'doc', title: 'relatorio.md', path: 'work/relatorio.md', icon: 'file', h: '50 rodadas, 3 testes instáveis', lead: 'Todo o resto passou 50 vezes em 50.', groups: [
        { h: 'O que falha', ordered: true, items: [
          { id: 'f1', text: '**vencimento da fatura.** 4 de 50. Lê o relógio duas vezes.', label: 'vencimento da fatura', answer: 'Ele falha quando a meia-noite cai entre as duas leituras. Vou ler o relógio uma vez só e passar o valor adiante.', now: '**vencimento da fatura.** Corrigido. O relógio é lido uma vez.' },
          { id: 'f2', text: '**teste grátis acaba hoje.** 3 de 50. O mesmo relógio.', label: 'teste grátis acaba hoje', answer: 'A causa é a mesma do teste da fatura, então a mesma mudança resolve. Os dois estão riscados da lista.', now: '**teste grátis acaba hoje.** Corrigido pela mesma mudança.' },
          { id: 'f3', text: '**nova tentativa de upload.** 1 de 50. Espera 200 ms e torce.', label: 'nova tentativa de upload', answer: 'Ele deveria esperar a nova tentativa, não um número. Mudei pra esperar a segunda requisição.', now: '**nova tentativa de upload.** Corrigido. Espera a segunda requisição.' },
        ] },
      ] },
    ],
    say: 'Corrige o do relógio e roda tudo de novo.', sayAnswer: 'Feito, e as 50 já estão rodando de novo. Se algo falhar, mando uma notificação pro seu celular.',
  },
  {
    id: 'docs', name: 'Site de docs', emoji: '📚', theme: 'catppuccin-latte', tab: 'Refazer o guia rápido', agent: 'claude', model: 'Claude',
    chat: [
      { from: 'me', text: 'O guia rápido leva 20 minutos. Faz caber em 5.' },
      { from: 'agent', text: 'Segui o guia como se fosse um usuário novo. **Metade do tempo vai num passo só**, criar uma chave no painel. O rascunho novo começa com uma chave de teste que já funciona.' },
    ],
    panes: [
      { id: 'quick', kind: 'doc', title: 'guia-rapido.md', path: 'docs/guia-rapido.md', icon: 'file', h: 'Guia rápido', lead: 'Envie seu primeiro evento em menos de cinco minutos.', groups: [
        { h: 'Passos', ordered: true, items: [
          { id: 'd1', text: '**Instale.** `npm install acme`', label: 'Instale', answer: 'Uma linha, nada pra escolher. Nesse eu não mexeria.' },
          { id: 'd2', text: '**Use a chave de teste.** Ela já funciona.', label: 'Use a chave de teste', answer: 'É a mesma chave pra todo mundo, e ela só grava num ambiente de teste. Agora o texto diz isso.', now: '**Use a chave de teste.** Ela já funciona e só grava num ambiente de teste.' },
          { id: 'd3', text: '**Envie um evento.** Ele aparece nesta página.', label: 'Envie um evento', answer: 'Ver o evento chegar é a recompensa, então tem que ser na mesma página. Sem abrir outra aba.' },
        ] },
      ] },
    ],
    say: 'Lê pra mim o primeiro parágrafo.', sayAnswer: '"Envie seu primeiro evento em menos de cinco minutos. Você só precisa do Node, nem de conta precisa."',
  },
  {
    id: 'release', name: 'Versão 2.4', emoji: '🛰️', theme: 'rose-pine', tab: 'Acompanhar a versão', agent: 'claude', model: 'Claude',
    chat: [
      { from: 'me', text: 'Todo dia útil às 9h, confere a taxa de erro e só me avisa se ela mudou.' },
      { from: 'agent', text: 'Está agendado. Cada execução abre na própria aba, então você pode ler e responder como em qualquer conversa.' },
    ],
    panes: [
      { id: 'sched', kind: 'runs', title: 'Agendamentos', path: '.aimeros/schedules/', icon: 'clock', h: 'Agendamentos', lead: 'Scripts e prompts que rodam sozinhos neste espaço.', items: [
        { id: 'r1', when: 'Dias úteis, 9h', ok: true, text: 'taxa-de-erro.md', answer: 'É um prompt num arquivo. Rodou hoje às 9h: 0,2 por cento, igual a ontem, então fiquei quieto.' },
        { id: 'r2', when: 'A cada 2 h', ok: true, text: 'atualiza-changelog.sh', answer: 'Um script comum, sem agente. Ele copia pro changelog os títulos do que entrou.' },
        { id: 'r3', when: 'Sextas, 17h', ok: false, text: 'resumo-semanal.md', answer: 'Falhou na sexta passada porque o token tinha vencido. Você recebeu uma notificação. Já está corrigido, e roda de novo nesta sexta.' },
      ] },
    ],
    say: 'Algo estranho desde ontem?', sayAnswer: 'Nada. 0,2 por cento de erros, igual a ontem, e nenhum tipo novo de erro.',
  },
]
