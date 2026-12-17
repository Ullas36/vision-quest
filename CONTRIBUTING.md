# Contributing

Thanks for helping the team grow.

## Setup

You need Node.js 18+ and, to try changes end to end, Claude Code.

```
git clone https://github.com/<you>/vision-quest
cd vision-quest
npm test
```

Try your local copy in Claude Code without publishing anything:

```
claude --plugin-dir ./plugins/vision-quest
```

Check the plugin and marketplace files:

```
claude plugin validate .
claude plugin validate ./plugins/vision-quest
```

## What to change where

| You want to... | Edit |
|---|---|
| Improve an agent's behaviour | `plugins/vision-quest/agents/<name>.md` |
| Change the mission flow | `plugins/vision-quest/commands/assemble.md` |
| Add or change a guard rule | `plugins/vision-quest/scripts/guard.js` + `tests/guard.test.js` |
| Change what is logged or how state is derived | `scripts/hook.js`, `scripts/state.js` + tests |
| Improve the panel | `vscode-extension/` (run `npm run check` there; `npm run package` builds the `.vsix`) |
| Add an agent to the core team | see [docs/ADDING_AGENTS.md](docs/ADDING_AGENTS.md) |

## Rules

- Hooks must never break a user's session: catch errors and exit 0.
- No runtime dependencies in the plugin or the extension. Plain Node and the VS Code API only.
- Every guard rule needs a test that shows it blocks the bad case and allows the normal one.
- Agent personas are inspired by the characters, written in our own words. Do not paste film
  scripts, artwork or logos.
- Bump `version` in `plugins/vision-quest/.claude-plugin/plugin.json` (and in
  `vscode-extension/package.json` if the panel changed) in release PRs.

## Releasing

1. Bump the versions and update the README if needed.
2. `cd vscode-extension && npm run package` builds `vision-quest-panel-<version>.vsix`.
3. Create a GitHub release tagged `v<version>` and attach the `.vsix`. (The `release` workflow
   does this automatically when you push a `v*` tag.)
4. Users update with `/plugin marketplace update vision-quest`.
