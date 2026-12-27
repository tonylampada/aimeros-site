// Everything the playable AimerOS knows. The answers are written here; nothing on the page talks to an agent.
export type Item = { id: string; text: string; label?: string; answer: string; now?: string; add?: { after: string; id: string; text: string } }
export type Pane =
  | { id: string; kind: 'doc'; title: string; path: string; icon: string; h: string; lead: string; groups: { h: string; ordered?: boolean; items: Item[] }[] }
  | { id: string; kind: 'pr'; title: string; path: string; icon: string; h: string; lead: string; file: string; lines: (Item & { n: number; k: ' ' | '+' | '-' })[] }
  | { id: string; kind: 'runs'; title: string; path: string; icon: string; h: string; lead: string; items: (Item & { when: string; ok: boolean })[] }
export type Msg = { from: 'me' | 'agent' | 'said'; text: string; ref?: string }
export type Space = { id: string; name: string; emoji: string; theme: string; tab: string; agent: 'claude' | 'codex'; model: string; chat: Msg[]; panes: Pane[]; say: string; sayAnswer: string }

export const SPACES: Space[] = [
  {
    id: 'csv', name: 'CSV export', emoji: '📦', theme: 'aimeros', tab: 'Plan the CSV export', agent: 'claude', model: 'Claude',
    chat: [
      { from: 'me', text: 'Read plan.md. Which step first, and what worries you?' },
      { from: 'agent', text: '**The endpoint first.** The button and the tests both need it, and `listOrders` already filters by date.\n\nMy one worry is the last day of the range. `to` is a plain date, so every order placed after midnight that day would be left out, with no error.' },
    ],
    panes: [
      { id: 'plan', kind: 'doc', title: 'plan.md', path: 'work/plan.md', icon: 'file', h: 'CSV export', lead: 'Let people download their orders from the Orders page.', groups: [
        { h: 'Steps', ordered: true, items: [
          { id: 's1', text: '**Endpoint.** `GET /orders.csv`, streamed, one row per order.', label: 'Endpoint', answer: 'This is the piece I would build today. `listOrders` loads every row into memory, so I will read from a cursor instead. I put that in the plan.', now: '**Endpoint.** `GET /orders.csv`, streamed from a cursor, one row per order.' },
          { id: 's2', text: '**Columns.** Id, date, customer, items, total, status.', label: 'Columns', answer: 'Six columns, and `total` is the one people will add up. I will write it with two decimals and no currency sign, so a spreadsheet reads it as a number.', now: '**Columns.** Id, date, customer, items, total with two decimals, status.' },
          { id: 's3', text: '**Button.** "Export CSV", next to the date filter.', label: 'Button', answer: 'It should keep the filter that is on screen. If someone is looking at March, they get March. Added to the step.', now: '**Button.** "Export CSV", next to the date filter. It keeps the filter.' },
          { id: 's4', text: '**Tests.** An empty range, 10,000 rows, a name with a comma.', label: 'Tests', answer: 'I would add one more: an order placed at 23:59 on the last day. That is the bug I was worried about. It is in the list now.', now: '**Tests.** An empty range, 10,000 rows, a name with a comma, an order at 23:59 on the last day.' },
        ] },
        { h: 'Open questions', items: [
          { id: 'q1', text: 'Should refunded orders be included?', answer: 'Yes, with their status. Leave them out and the total will not match the Orders page, and someone will ask why. I wrote the answer down.', now: 'Refunded orders are included, with their status.' },
          { id: 'q2', text: 'Excel wants a BOM for UTF-8. Add it?', answer: 'Add it. Without those three bytes Excel turns "José" into "JosÃ©". Nothing else minds them. Settled in the plan.', now: 'Start the file with a UTF-8 BOM, for Excel.' },
        ] },
      ] },
      { id: 'pr', kind: 'pr', title: 'PR #482', path: 'acme/orders/pull/482', icon: 'branch', h: 'Stream orders as CSV', lead: 'claude wants to merge 3 commits into main', file: 'orders/export.js', lines: [
        { id: 'l1', n: 11, k: ' ', text: 'export async function* rows(from, to) {', answer: 'A generator, so the response starts before the query ends. That is what keeps memory flat.' },
        { id: 'l2', n: 12, k: '-', text: '  const all = await listOrders(from, to)', answer: 'This is the line that loaded everything at once. Gone.' },
        { id: 'l3', n: 12, k: '+', text: '  const end = endOfDay(to)', answer: 'That is the fix for the last day of the range. `endOfDay` uses the shop\'s time zone, not the server\'s.' },
        { id: 'l4', n: 13, k: '+', text: '  for await (const o of cursor(from, end))', answer: 'The cursor reads 500 orders at a time. I tried 10,000 rows and memory did not move.' },
        { id: 'l5', n: 14, k: '+', text: '    yield line(o)', answer: '`line` quotes a field only when it has a comma, a quote or a line break in it.' },
        { id: 'l6', n: 15, k: ' ', text: '}', answer: 'That one is a closing brace. I stand by it.' },
      ] },
    ],
    say: 'Start with the endpoint, and keep the tests small.', sayAnswer: 'On it. Endpoint first, with two tests: an empty range, and an order at 23:59 on the last day. I will open the pull request beside you when they pass.',
  },
  {
    id: 'flaky', name: 'Flaky tests', emoji: '🧪', theme: 'everforest-dark', tab: 'Find the flaky ones', agent: 'codex', model: 'Codex',
    chat: [
      { from: 'me', text: 'Run the suite 50 times tonight. Tell me what fails and why.' },
      { from: 'said', text: '**Three tests fail at random.** Two of them share one cause, a clock that is read twice.' },
    ],
    panes: [
      { id: 'report', kind: 'doc', title: 'report.md', path: 'work/report.md', icon: 'file', h: '50 runs, 3 flaky tests', lead: 'Everything else passed 50 times out of 50.', groups: [
        { h: 'What fails', ordered: true, items: [
          { id: 'f1', text: '**invoice due date.** 4 of 50. Reads the clock twice.', label: 'invoice due date', answer: 'It fails when midnight falls between the two reads. I will read the clock once and pass it in.', now: '**invoice due date.** Fixed. The clock is read once.' },
          { id: 'f2', text: '**trial ends today.** 3 of 50. Same clock.', label: 'trial ends today', answer: 'Same cause as the invoice test, so the same change fixes it. Both ticked off.', now: '**trial ends today.** Fixed by the same change.' },
          { id: 'f3', text: '**upload retry.** 1 of 50. Waits 200 ms and hopes.', label: 'upload retry', answer: 'It should wait for the retry itself, not for a number. I changed it to wait for the second request.', now: '**upload retry.** Fixed. Waits for the second request.' },
        ] },
      ] },
    ],
    say: 'Fix the clock one, then run it all again.', sayAnswer: 'Done, and running the 50 again. I will send a notification to your phone if anything fails.',
  },
  {
    id: 'docs', name: 'Docs site', emoji: '📚', theme: 'catppuccin-latte', tab: 'Rewrite the quickstart', agent: 'claude', model: 'Claude',
    chat: [
      { from: 'me', text: 'The quickstart takes 20 minutes. Get it under 5.' },
      { from: 'agent', text: 'I followed it as a new user. **Half the time goes to one step**, creating a key in the dashboard. The new draft starts with a test key that works right away.' },
    ],
    panes: [
      { id: 'quick', kind: 'doc', title: 'quickstart.md', path: 'docs/quickstart.md', icon: 'file', h: 'Quickstart', lead: 'Send your first event in under five minutes.', groups: [
        { h: 'Steps', ordered: true, items: [
          { id: 'd1', text: '**Install.** `npm install acme`', label: 'Install', answer: 'One line, nothing to choose. I would leave this one alone.' },
          { id: 'd2', text: '**Use the test key.** It works right away.', label: 'Use the test key', answer: 'It is the same key for everybody, and it only writes to a sandbox. I say so in the text now.', now: '**Use the test key.** It works right away and only writes to a sandbox.' },
          { id: 'd3', text: '**Send an event.** You will see it on this page.', label: 'Send an event', answer: 'Seeing it arrive is the reward, so it has to be on the same page. No tab to open.' },
        ] },
      ] },
    ],
    say: 'Read me the first paragraph.', sayAnswer: '"Send your first event in under five minutes. You need Node and nothing else, not even an account."',
  },
  {
    id: 'release', name: 'Release 2.4', emoji: '🛰️', theme: 'rose-pine', tab: 'Watch the release', agent: 'claude', model: 'Claude',
    chat: [
      { from: 'me', text: 'Every weekday at 9, check the error rate and tell me only if it moved.' },
      { from: 'agent', text: 'It is on the schedule. Each run opens as its own tab, so you can read it and answer it like any conversation.' },
    ],
    panes: [
      { id: 'sched', kind: 'runs', title: 'Schedules', path: '.aimeros/schedules/', icon: 'clock', h: 'Schedules', lead: 'Scripts and prompts that run on their own in this space.', items: [
        { id: 'r1', when: 'Weekdays, 9:00', ok: true, text: 'error-rate.md', answer: 'It is a prompt in a file. Last run today at 9:00: 0.2 percent, same as yesterday, so I kept quiet.' },
        { id: 'r2', when: 'Every 2 h', ok: true, text: 'sync-changelog.sh', answer: 'A plain script, no agent in it. It copies merged titles into the changelog.' },
        { id: 'r3', when: 'Fridays, 17:00', ok: false, text: 'weekly-summary.md', answer: 'Last Friday it failed because the token had expired. You got a notification. It is fixed, and it runs again this Friday.' },
      ] },
    ],
    say: 'Anything odd since yesterday?', sayAnswer: 'Nothing. 0.2 percent errors, the same as yesterday, and no new kinds of error.',
  },
]
