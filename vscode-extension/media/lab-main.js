// Boots the Lab inside its VS Code webview and feeds it the state the extension posts.
(function () {
  const vscode = acquireVsCodeApi();
  const lab = window.VQLab.mount(document.getElementById('lab'));
  window.addEventListener('message', (ev) => {
    if (ev.data && ev.data.type === 'state') lab.update(ev.data.state, ev.data.now);
  });
  vscode.postMessage({ type: 'ready' });
})();
