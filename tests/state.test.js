const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const S = require('../plugins/vision-quest/scripts/state');

const AGENTS = path.resolve(__dirname, '..', 'plugins', 'vision-quest', 'agents');

test('every core agent has valid frontmatter and a team marker', () => {
  const files = fs.readdirSync(AGENTS).filter((f) => f.endsWith('.md'));
  assert.equal(files.length, 8);
  for (const f of files) {
    const text = fs.readFileSync(path.join(AGENTS, f), 'utf8');
    const { data } = S.parseFrontmatter(text);
    assert.equal(data.name, f.replace(/\.md$/, ''), f);
    assert.ok(data.description && data.description.length > 40, `${f} description`);
    assert.ok(data.tools || /Agent/.test(data.disallowedtools || ''), `${f} tools`);
    if (data.tools) assert.ok(!/\b(Agent|Task)\b/.test(data.tools), `${f} must not get the Agent tool`);
    assert.ok(S.parseMarker(text), `${f} marker`);
  }
  const roster = S.scanRoster([{ dir: AGENTS, source: 'plugin' }]);
  assert.deepEqual(roster.map((a) => a.name), S.CORE_ORDER);
});

test('reviewers and red team cannot edit', () => {
  for (const name of ['ultron', 'edith']) {
    const { data } = S.parseFrontmatter(fs.readFileSync(path.join(AGENTS, name + '.md'), 'utf8'));
    assert.ok(!/\bEdit\b/.test(data.tools), name);
  }
});

test('agentKey strips the plugin namespace', () => {
  assert.equal(S.agentKey('vision-quest:ultron'), 'ultron');
  assert.equal(S.agentKey('Karen'), 'karen');
  assert.equal(S.agentKey(undefined), '');
});

test('deriveAgents folds events into status', () => {
  const roster = S.defaultRoster();
  const now = Date.parse('2026-12-17T12:00:00Z');
  const ev = (min, agent, event, summary) => ({ ts: new Date(now - min * 60000).toISOString(), agent, event, summary });
  const agents = S.deriveAgents(roster, [
    ev(5, 'friday', 'dispatch', 'Implement T2'),
    ev(4, 'friday', 'tool', 'Edited src/app.js'),
    ev(3, 'edith', 'dispatch', 'Review'),
    ev(2, 'edith', 'agent_stop', 'APPROVED'),
    ev(30, 'u', 'dispatch', 'Tests'),
  ], now);
  assert.equal(agents.friday.status, 'working');
  assert.equal(agents.friday.lastAction, 'Edited src/app.js');
  assert.equal(agents.edith.status, 'done');
  assert.equal(agents.u.status, 'idle'); // stale
  assert.equal(agents.ultron.status, 'idle');
});

test('findingStats counts blocking findings', () => {
  const s = S.findingStats([
    { severity: 'critical', status: 'open' },
    { severity: 'high', status: 'reopened' },
    { severity: 'high', status: 'verified' },
    { severity: 'low', status: 'open' },
  ]);
  assert.equal(s.blocking, 2);
  assert.equal(s.open, 2);
  assert.equal(s.verified, 1);
  assert.equal(s.bySeverity.high, 2);
});
