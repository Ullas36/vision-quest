// Scripted mission playback for the Vision Quest Lab demo page.
// It produces the same state shape the VS Code panel sends, one event at a time.
(function () {
  'use strict';

  const ROSTER = [
    ['jarvis', '🛡️', 'Jarvis', 'Security & Release'],
    ['vision', '💎', 'Vision', 'Research & Architecture'],
    ['friday', '⚡', 'Friday', 'Lead Engineer'],
    ['loki', '🎭', 'Loki', 'UX, UI & Motion'],
    ['u', '🦾', 'U', 'QA & Test'],
    ['dum-e', '🤖', 'Dum-E', 'Platform & Release'],
    ['edith', '👓', 'Edith', 'Principal Reviewer'],
    ['ultron', '🔴', 'Ultron', 'Red Team'],
  ];

  const GOAL = 'Notes web app with per-user API keys';

  // [seconds to wait before this step, mission patch or null, event or null, finding change or null]
  const SCRIPT = [
    [0.5, { goal: GOAL, phase: 'research', round: 0, status: 'active', verdict: null }, { agent: 'jarvis', event: 'mission', summary: 'Mission started: ' + GOAL }],
    [1.0, null, { agent: 'vision', event: 'dispatch', summary: 'Research pass' }],
    [1.6, null, { agent: 'vision', event: 'tool', summary: 'Comparing 4 note apps; NFRs: p95 < 200 ms, 10k users' }],
    [1.6, null, { agent: 'vision', event: 'tool', summary: 'Wrote ADR-001: PostgreSQL over SQLite' }],
    [1.0, null, { agent: 'vision', event: 'agent_stop', summary: 'research.md and 3 ADRs' }],
    [0.6, { phase: 'plan' }, { agent: 'vision', event: 'dispatch', summary: 'Architecture and plan' }],
    [1.8, null, { agent: 'vision', event: 'tool', summary: 'Wrote .vision-quest/plan.md' }],
    [1.0, null, { agent: 'vision', event: 'agent_stop', summary: '3 milestones, 18 owned tasks' }],
    [0.6, { phase: 'threat-model' }, { agent: 'jarvis', event: 'dispatch', summary: 'Threat model' }],
    [1.8, null, { agent: 'jarvis', event: 'agent_stop', summary: 'STRIDE: 11 threats, 7 controls added to plan' }],
    [0.6, { phase: 'design' }, { agent: 'loki', event: 'dispatch', summary: 'Design the notes page' }],
    [1.8, null, { agent: 'loki', event: 'tool', summary: 'Sketching the flow: list, create, empty state' }],
    [1.8, null, { agent: 'loki', event: 'tool', summary: 'Wrote .vision-quest/design.md' }],
    [1.0, null, { agent: 'loki', event: 'agent_stop', summary: 'Design spec: tokens, 3 states, motion' }],
    [0.6, { phase: 'spec-review' }, { agent: 'edith', event: 'dispatch', summary: 'Spec review' }],
    [0.3, null, { agent: 'ultron', event: 'dispatch', summary: 'Pre-mortem of the spec' }],
    [1.8, null, { agent: 'edith', event: 'review', summary: 'SPEC-001: APPROVED' }],
    [0.6, null, { agent: 'edith', event: 'agent_stop', summary: 'Spec approved' }],
    [0.8, null, { agent: 'ultron', event: 'agent_stop', summary: 'Pre-mortem: no fatal flaws. Disappointing.' }],
    [0.6, { phase: 'setup' }, { agent: 'dum-e', event: 'dispatch', summary: 'Platform pass: CI, Docker, migrations' }],
    [2.0, null, { agent: 'dum-e', event: 'tool', summary: 'Wrote .github/workflows/ci.yml' }],
    [1.2, null, { agent: 'dum-e', event: 'agent_stop', summary: 'npm test runs' }],
    [0.6, { phase: 'build' }, { agent: 'friday', event: 'dispatch', summary: 'Implement T2-T4' }],
    [1.4, null, { agent: 'friday', event: 'tool', summary: 'Wrote src/server.js' }],
    [1.6, null, { agent: 'friday', event: 'tool', summary: 'Edited src/notes.js' }],
    [1.6, null, { agent: 'friday', event: 'agent_stop', summary: 'All endpoints working' }],
    [0.6, { phase: 'test' }, { agent: 'u', event: 'dispatch', summary: 'Tests for all endpoints' }],
    [1.8, null, { agent: 'u', event: 'tool', summary: 'Ran: npm test (14 passed)' }],
    [1.2, null, { agent: 'u', event: 'agent_stop', summary: '14 passed, 0 failed' }],
    [0.6, { phase: 'review' }, { agent: 'edith', event: 'dispatch', summary: 'Review the API' }],
    [2.0, null, { agent: 'edith', event: 'review', summary: 'Review 001: APPROVED' }],
    [1.0, null, { agent: 'edith', event: 'agent_stop', summary: 'APPROVED, 2 nits' }],
    [0.6, null, { agent: 'loki', event: 'dispatch', summary: 'Polish the notes page' }],
    [1.8, null, { agent: 'loki', event: 'tool', summary: 'Edited public/styles.css: focus rings, spacing' }],
    [1.4, null, { agent: 'loki', event: 'review', summary: 'UX-001: contrast and empty state fixed' }],
    [0.8, null, { agent: 'loki', event: 'agent_stop', summary: 'UI polished, reduced motion respected' }],
    [0.6, { phase: 'red-team', round: 1 }, { agent: 'ultron', event: 'dispatch', summary: 'Red-team round 1' }],
    [1.6, null, { agent: 'ultron', event: 'tool', summary: 'Probing GET /notes/:id' }],
    [1.6, null, { agent: 'ultron', event: 'finding', id: 'ULT-001', status: 'open', summary: 'ULT-001 [high] open: Other users can read a note by ID' }, ['ULT-001', 'Other users can read a note by ID', 'high', 'open', 'jarvis', 'security']],
    [1.6, null, { agent: 'ultron', event: 'blocked', summary: 'Ultron files findings only. Blocked write to src/server.js' }],
    [1.4, null, { agent: 'ultron', event: 'finding', id: 'ULT-002', status: 'open', summary: 'ULT-002 [medium] open: Huge request body crashes the server' }, ['ULT-002', 'Huge request body crashes the server', 'medium', 'open', 'vision', 'robustness']],
    [1.2, null, { agent: 'ultron', event: 'agent_stop', summary: '2 filed. Every lock has a key.' }],
    [0.6, { phase: 'fix' }, { agent: 'jarvis', event: 'dispatch', summary: 'Fix ULT-001 (owner check)' }],
    [0.3, null, { agent: 'vision', event: 'dispatch', summary: 'Rebuild body parsing (ULT-002)' }],
    [2.0, null, { agent: 'jarvis', event: 'finding', id: 'ULT-001', status: 'fixed', summary: 'ULT-001 [high] fixed' }, ['ULT-001', null, null, 'fixed']],
    [0.6, null, { agent: 'jarvis', event: 'agent_stop', summary: 'Owner checked on every read' }],
    [0.8, null, { agent: 'vision', event: 'finding', id: 'ULT-002', status: 'fixed', summary: 'ULT-002 [medium] fixed' }, ['ULT-002', null, null, 'fixed']],
    [0.6, null, { agent: 'vision', event: 'agent_stop', summary: '1 MB body limit, 413 response' }],
    [0.6, { phase: 'regression' }, { agent: 'u', event: 'dispatch', summary: 'Regression tests ULT-001, ULT-002' }],
    [1.8, null, { agent: 'u', event: 'agent_stop', summary: '17 passed, 0 failed' }],
    [0.6, { phase: 'verify' }, { agent: 'ultron', event: 'dispatch', summary: 'Verify fixes' }],
    [1.8, null, { agent: 'ultron', event: 'finding', id: 'ULT-001', status: 'verified', summary: 'ULT-001 verified' }, ['ULT-001', null, null, 'verified']],
    [0.8, null, { agent: 'ultron', event: 'finding', id: 'ULT-002', status: 'verified', summary: 'ULT-002 verified' }, ['ULT-002', null, null, 'verified']],
    [0.6, null, { agent: 'ultron', event: 'agent_stop', summary: 'Both closed. For now.' }],
    [0.6, { phase: 'release' }, { agent: 'dum-e', event: 'dispatch', summary: 'Release pass' }],
    [1.6, null, { agent: 'dum-e', event: 'agent_stop', summary: 'v1.0.0, CHANGELOG, runbook, rollback' }],
    [0.6, { phase: 'sign-off' }, { agent: 'jarvis', event: 'dispatch', summary: 'Final sign-off' }],
    [2.2, { verdict: 'GO', status: 'done' }, { agent: 'jarvis', event: 'report', verdict: 'GO', summary: 'Final verdict: GO' }],
    [0.4, null, { agent: 'jarvis', event: 'agent_stop', summary: 'All clear. GO.' }],
    [6.0, 'reset', null],
  ];

  function fresh() {
    const agents = {};
    for (const [name, emoji, displayName, role] of ROSTER) {
      agents[name] = { name, emoji, displayName, role, inRoster: true, status: 'idle', task: '', lastAction: '', lastTs: 0 };
    }
    return { mission: { goal: '', phase: 'idle', round: 0, status: 'idle' }, roster: ROSTER.map((r) => r[0]), agents, findings: [], feed: [] };
  }

  function apply(state, e) {
    const a = state.agents[e.agent];
    if (!a) return;
    const ts = Date.now();
    a.lastTs = ts;
    if (e.event === 'dispatch') { a.status = 'working'; a.task = e.summary; a.lastAction = 'Dispatched: ' + e.summary; }
    else if (e.event === 'agent_stop') { a.status = 'done'; a.lastAction = 'Finished: ' + e.summary; }
    else if (e.event === 'blocked') { a.lastAction = '⛔ Blocked: ' + e.summary; }
    else if (e.event !== 'mission' && e.event !== 'report') { a.status = 'working'; a.lastAction = e.summary; }
    state.feed.push({ ts: new Date(ts).toISOString(), ...e });
  }

  const lab = window.VQLab.mount(document.getElementById('lab'));
  const log = document.getElementById('log');
  let state = fresh();
  let i = 0;

  function next() {
    const [wait, patch, event, finding] = SCRIPT[i];
    setTimeout(() => {
      if (patch === 'reset') {
        state = fresh();
        log.textContent = '';
      } else {
        if (patch) Object.assign(state.mission, patch);
        if (finding) {
          const [id, title, severity, status, owner, category] = finding;
          let f = state.findings.find((x) => x.id === id);
          if (!f) { f = { id, title, severity, status, owner, category }; state.findings.push(f); }
          else f.status = status;
        }
        if (event) {
          apply(state, event);
          const li = document.createElement('li');
          li.textContent = `${state.agents[event.agent].displayName}: ${event.summary}`;
          log.prepend(li);
          while (log.children.length > 6) log.lastChild.remove();
        }
      }
      lab.update(state, Date.now());
      i = (i + 1) % SCRIPT.length;
      next();
    }, wait * 1000);
  }

  lab.update(state, Date.now());
  setInterval(() => lab.update(state, Date.now()), 1000);
  next();
})();
