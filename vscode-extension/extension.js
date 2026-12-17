'use strict';
// Vision Quest Panel: a live view of the agent team, rebuilt from <workspace>/.vision-quest/.

const vscode = require('vscode');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const S = require('./lib/state');

const VIEW_ID = 'visionQuest.team';

/** @type {TeamViewProvider} */
let provider;
let statusItem;
let refreshTimer;
let lastAutoOpenTs = '';
/** @type {vscode.WebviewPanel | null} */
let labPanel = null;
let extensionUri;

function activate(context) {
  extensionUri = context.extensionUri;
  provider = new TeamViewProvider(context.extensionUri);
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(VIEW_ID, provider, { webviewOptions: { retainContextWhenHidden: true } })
  );

  statusItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 50);
  statusItem.command = 'visionQuest.showPanel';
  context.subscriptions.push(statusItem);

  context.subscriptions.push(
    vscode.commands.registerCommand('visionQuest.showPanel', showPanel),
    vscode.commands.registerCommand('visionQuest.refresh', () => scheduleRefresh(0)),
    vscode.commands.registerCommand('visionQuest.openTerminalDashboard', openTerminalDashboard),
    vscode.commands.registerCommand('visionQuest.openPlan', () => openProjectFile('plan.md')),
    vscode.commands.registerCommand('visionQuest.openLab', openLab),
    vscode.commands.registerCommand('visionQuest.toggleLab', () => {
      const cfg = vscode.workspace.getConfiguration('visionQuest');
      return cfg.update('showLab', !cfg.get('showLab', true), vscode.ConfigurationTarget.Global);
    }),
    vscode.workspace.onDidChangeWorkspaceFolders(() => { watchFolders(context); scheduleRefresh(0); }),
    vscode.workspace.onDidChangeConfiguration((e) => { if (e.affectsConfiguration('visionQuest')) scheduleRefresh(0); })
  );

  watchFolders(context);
  // Relative times and "stale" detection need a slow tick even with no file changes.
  const tick = setInterval(() => scheduleRefresh(0), 5000);
  context.subscriptions.push({ dispose: () => clearInterval(tick) });
  scheduleRefresh(0);
}

let watchers = [];
function watchFolders(context) {
  for (const w of watchers) w.dispose();
  watchers = [];
  for (const folder of vscode.workspace.workspaceFolders || []) {
    const w = vscode.workspace.createFileSystemWatcher(new vscode.RelativePattern(folder, '.vision-quest/**'));
    w.onDidChange(() => scheduleRefresh());
    w.onDidCreate(() => scheduleRefresh());
    w.onDidDelete(() => scheduleRefresh());
    watchers.push(w);
    context.subscriptions.push(w);
  }
}

/** The workspace folder with a .vision-quest/ folder and the most recent activity. */
function activeProjectDir() {
  let best = null;
  let bestTime = -1;
  for (const folder of vscode.workspace.workspaceFolders || []) {
    const dir = folder.uri.fsPath;
    const vq = path.join(dir, S.VQ_DIR);
    if (!fs.existsSync(vq)) continue;
    let t = 0;
    try { t = fs.statSync(path.join(vq, 'activity.jsonl')).mtimeMs; } catch { /* no activity yet */ }
    if (t > bestTime) { best = dir; bestTime = t; }
  }
  return best;
}

function scheduleRefresh(delay = 200) {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(refresh, delay);
}

function refresh() {
  const dir = activeProjectDir();
  const state = dir ? S.loadState(dir) : null;
  updateStatusBar(state);
  if (provider) provider.post(state);
  if (labPanel) labPanel.webview.postMessage({ type: 'state', state: state ? serialise(state) : null, now: Date.now() });
  maybeAutoOpen(state);
}

/** The animated lab: the team at their workstations, in an editor tab. */
function openLab() {
  if (labPanel) { labPanel.reveal(); return; }
  const media = vscode.Uri.joinPath(extensionUri, 'media');
  labPanel = vscode.window.createWebviewPanel('visionQuest.lab', 'Vision Quest Lab', vscode.ViewColumn.Active, {
    enableScripts: true,
    retainContextWhenHidden: true,
    localResourceRoots: [media],
  });
  labPanel.iconPath = vscode.Uri.joinPath(media, 'shield.svg');
  const wv = labPanel.webview;
  const nonce = crypto.randomBytes(16).toString('base64');
  const uri = (f) => wv.asWebviewUri(vscode.Uri.joinPath(media, f));
  wv.html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${wv.cspSource}; script-src 'nonce-${nonce}';">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link rel="stylesheet" href="${uri('lab.css')}">
<link rel="stylesheet" href="${uri('lab-art.css')}">
<title>Vision Quest Lab</title>
</head>
<body class="lab-page">
<div id="lab"></div>
<script nonce="${nonce}" src="${uri('lab-art.js')}"></script>
<script nonce="${nonce}" src="${uri('lab.js')}"></script>
<script nonce="${nonce}" src="${uri('lab-main.js')}"></script>
</body>
</html>`;
  wv.onDidReceiveMessage((msg) => { if (msg && msg.type === 'ready') scheduleRefresh(0); });
  labPanel.onDidDispose(() => { labPanel = null; });
}

function workingAgents(state) {
  return Object.values(state.agents).filter((a) => a.status === 'working');
}

function updateStatusBar(state) {
  const cfg = vscode.workspace.getConfiguration('visionQuest');
  if (!state || !cfg.get('showStatusBar', true)) { statusItem.hide(); return; }
  const working = workingAgents(state);
  const m = state.mission;
  let text = '$(shield) Vision Quest';
  if (working.length) text = `$(sync~spin) ${working.map((a) => a.displayName).join(', ')} working`;
  else if (m.verdict) text = `$(shield) ${m.verdict}`;
  if (m.status === 'active' && m.phase) text += ` · ${m.phase}${m.round ? ' R' + m.round : ''}`;
  if (state.stats.blocking) text += ` · $(error) ${state.stats.blocking}`;
  statusItem.text = text;
  statusItem.tooltip = new vscode.MarkdownString(
    `**Vision Quest**\n\n${m.goal ? 'Mission: ' + m.goal + '\n\n' : ''}Findings: ${state.stats.total} (${state.stats.open} open, ${state.stats.verified} verified)\n\nClick to open the Team panel.`
  );
  statusItem.backgroundColor = state.stats.blocking ? new vscode.ThemeColor('statusBarItem.warningBackground') : undefined;
  statusItem.show();
}

function maybeAutoOpen(state) {
  if (!state || !vscode.workspace.getConfiguration('visionQuest').get('autoOpen', true)) return;
  const starts = state.feed.filter((e) => e.event === 'dispatch' || e.event === 'agent_start' || e.event === 'mission');
  const last = starts[starts.length - 1];
  if (!last || last.ts === lastAutoOpenTs) return;
  const isFresh = Date.now() - Date.parse(last.ts) < 30000;
  const firstRun = lastAutoOpenTs === '';
  lastAutoOpenTs = last.ts;
  if (firstRun && !isFresh) return; // don't pop open for old activity at startup
  if (isFresh && !(provider && provider.visible)) showPanel(true);
}

function showPanel(preserveFocus) {
  vscode.commands.executeCommand(`${VIEW_ID}.focus`, { preserveFocus: !!preserveFocus }).then(undefined, () =>
    vscode.commands.executeCommand('workbench.view.extension.visionQuest')
  );
}

function openTerminalDashboard() {
  const dir = activeProjectDir();
  if (!dir) {
    vscode.window.showInformationMessage('Vision Quest: no .vision-quest/ folder in this workspace yet. Start a Claude Code session in the project first.');
    return;
  }
  const term = vscode.window.createTerminal({ name: 'Vision Quest', cwd: dir, iconPath: new vscode.ThemeIcon('shield') });
  term.sendText(`node "${path.join(S.VQ_DIR, 'dashboard.js')}"`);
  term.show();
}

function openProjectFile(rel) {
  const dir = activeProjectDir();
  if (!dir) return;
  const file = path.join(dir, S.VQ_DIR, rel);
  if (!fs.existsSync(file)) {
    vscode.window.showInformationMessage(`Vision Quest: ${S.VQ_DIR}/${rel} does not exist yet.`);
    return;
  }
  vscode.window.showTextDocument(vscode.Uri.file(file), { preview: true });
}

class TeamViewProvider {
  constructor(extensionUri) {
    this.extensionUri = extensionUri;
    this.view = null;
    this.lastState = null;
  }

  get visible() {
    return !!(this.view && this.view.visible);
  }

  resolveWebviewView(view) {
    this.view = view;
    const media = vscode.Uri.joinPath(this.extensionUri, 'media');
    view.webview.options = { enableScripts: true, localResourceRoots: [media] };
    view.webview.html = this.html(view.webview, media);
    view.webview.onDidReceiveMessage((msg) => this.onMessage(msg));
    view.onDidChangeVisibility(() => { if (view.visible) scheduleRefresh(0); });
    view.onDidDispose(() => { this.view = null; });
    scheduleRefresh(0);
  }

  post(state) {
    this.lastState = state;
    if (!this.view) return;
    const payload = state ? serialise(state) : null;
    this.view.webview.postMessage({ type: 'state', state: payload, now: Date.now() });
  }

  onMessage(msg) {
    if (!msg || typeof msg !== 'object') return;
    const dir = this.lastState && this.lastState.projectDir;
    if (msg.type === 'open' && dir && typeof msg.path === 'string') {
      // Only open files inside the project's .vision-quest/ folder.
      const vq = path.join(dir, S.VQ_DIR);
      const file = path.resolve(vq, msg.path);
      if (file.startsWith(vq + path.sep) && fs.existsSync(file)) vscode.window.showTextDocument(vscode.Uri.file(file), { preview: true });
    } else if (msg.type === 'command' && ['visionQuest.openTerminalDashboard', 'visionQuest.openPlan', 'visionQuest.refresh', 'visionQuest.openLab'].includes(msg.command)) {
      vscode.commands.executeCommand(msg.command);
    } else if (msg.type === 'ready') {
      scheduleRefresh(0);
    }
  }

  html(webview, media) {
    const nonce = crypto.randomBytes(16).toString('base64');
    const css = webview.asWebviewUri(vscode.Uri.joinPath(media, 'panel.css'));
    const js = webview.asWebviewUri(vscode.Uri.joinPath(media, 'panel.js'));
    const labCss = webview.asWebviewUri(vscode.Uri.joinPath(media, 'lab.css'));
    const labJs = webview.asWebviewUri(vscode.Uri.joinPath(media, 'lab.js'));
    const artCss = webview.asWebviewUri(vscode.Uri.joinPath(media, 'lab-art.css'));
    const artJs = webview.asWebviewUri(vscode.Uri.joinPath(media, 'lab-art.js'));
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource}; script-src 'nonce-${nonce}';">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link rel="stylesheet" href="${css}">
<link rel="stylesheet" href="${labCss}">
<link rel="stylesheet" href="${artCss}">
<title>Vision Quest</title>
</head>
<body>
<section id="lab-slot" aria-label="Team lab" hidden></section>
<main id="app"><p class="muted">Loading…</p></main>
<script nonce="${nonce}" src="${artJs}"></script>
<script nonce="${nonce}" src="${labJs}"></script>
<script nonce="${nonce}" src="${js}"></script>
</body>
</html>`;
  }
}

/** Only what the webview needs, with file paths made relative to .vision-quest/. */
function serialise(state) {
  const vq = state.vqDir;
  return {
    project: path.basename(state.projectDir),
    showLab: vscode.workspace.getConfiguration('visionQuest').get('showLab', true),
    initialized: state.initialized,
    mission: state.mission,
    roster: state.roster.map((r) => r.name),
    agents: state.agents,
    stats: state.stats,
    findings: state.findings.map((f) => ({ ...f, file: path.relative(vq, f.file).split(path.sep).join('/') })),
    feed: state.feed.slice(-40),
  };
}

function deactivate() {
  clearTimeout(refreshTimer);
}

module.exports = { activate, deactivate };
