# Architecture

Vision Quest is three pieces that share one folder of plain files:

```
┌───────────── Claude Code ─────────────┐        ┌──── VS Code ────┐
│ main session = Jarvis, the commander  │        │  Team panel     │
│   runs commands/assemble.md           │        │  (webview)      │
│   dispatches subagents (Agent tool)   │        └───────▲─────────┘
│ agents/*.md = the specialists         │                │ watches
│ hooks/hooks.json ──► scripts/hook.js ─┼──writes──► .vision-quest/ ◄── reads ── terminal dashboard
└───────────────────────────────────────┘
```

## Why the main session is the orchestrator

Claude Code subagents cannot start other subagents. So there is no "Jarvis process" that commands
the others. Instead the `/vision-quest:assemble` command is a playbook: it turns the main session
into Jarvis-the-commander, which dispatches each specialist with the Agent tool
(`subagent_type: "vision-quest:<name>"`), reads what each returns and decides the next step.
The `jarvis` *agent* is a separate specialist that the commander calls for security fixes and the
final GO / NO-GO.

## Hooks (`plugins/vision-quest/hooks/hooks.json`)

Every hook runs `node scripts/hook.js <event>`. They are Node scripts so they work the same on
Windows, macOS and Linux. A hook never fails the session: errors are swallowed (set
`VISION_QUEST_DEBUG=1` to see them on stderr).

| Event | What it does |
|---|---|
| `SessionStart` | Skips the home folder, drive roots, `VISION_QUEST_DISABLE=1` and `autoInit: false`. Otherwise creates `.vision-quest/` (config, mission, findings/reviews/reports/adr folders, `.gitignore`, and `standards.md` from the template if the project has none), copies the dashboard in, rebuilds `roster.json` from all agent folders, and tells Claude the team exists. |
| `UserPromptSubmit` | Sees `/vision-quest:assemble <goal>` or `/vision-quest:hunt` and starts a mission in `mission.json`. |
| `PreToolUse` (Agent/Task) | Logs the dispatch and advances the mission phase and round from which agent was dispatched and the pass named in its description (research, plan, threat-model, design, spec-review, setup, build, test, qa, review, red-team, fix/rebuild, regression, verify, release, sign-off, deploy). |
| `PreToolUse` (Bash, PowerShell, Write, Edit, MultiEdit, NotebookEdit) | **Jarvis's guard** (`scripts/guard.js`): denies the call with a reason if it breaks a rule. |
| `PostToolUse` | Logs each tool call as the agent's "latest action"; notices new findings, reviews and the final report (and its verdict). |
| `SubagentStart` / `SubagentStop` | Marks agents working / done, with the last line of their reply. |
| `Stop` | Marks the commander as waiting for you during an active mission. |

Hook input includes `agent_type` for calls made inside a subagent (for plugin agents it is
`vision-quest:<name>`), which is how the guard knows *who* is writing.

## The guard's rules

| Rule | Applies to |
|---|---|
| Writes only inside `.vision-quest/findings/` | Ultron |
| Writes only inside `.vision-quest/reviews/` | Edith |
| Writes only to test files (and `.vision-quest/`) | U |
| Only Ultron can write `status: verified` into a finding | everyone, including the main session |
| Only Ultron creates new findings; only Edith writes code reviews (Loki may write `reviews/UX-*.md`) | subagents |
| No changes to `.vision-quest/config.json`, `roster.json`, `activity.jsonl` | subagents |
| No changes to `.vision-quest/standards.md` (the bar they are held to) | subagents |
| Catastrophic commands blocked: `rm -r` on `/`, `~`, `.`, `*` or system folders; force-push to `main`/`master`; download piped into a shell; `mkfs`, `format C:`, `diskpart`, `dd` to a disk; fork bombs; recursive delete of a drive root in PowerShell or cmd; plus `extraBlockedPatterns` | everyone |

It is a seatbelt, not a sandbox. Bash can still write files, so Ultron and Edith are also told
in their prompts never to modify files through the shell. Keep Claude Code's permission prompts on.

## Files in `.vision-quest/`

| File | Written by | Read by |
|---|---|---|
| `mission.json` | commander, hooks | panel, dashboard |
| `standards.md` | you (copied from the template once) | everyone |
| `research.md`, `adr/ADR-###-*.md` | Vision | everyone |
| `plan.md` | Vision (Jarvis and Loki add their tasks) | everyone |
| `threat-model.md` | Jarvis | Friday, U, Ultron, Edith |
| `findings/ULT-###-*.md` | Ultron (new), the owner Jarvis/Vision/Loki/Dum-E (`fixed`), Ultron (`verified`/`reopened`) | panel, commander |
| `reviews/SPEC-###`, `REVIEW-###`, `PRR-###` | Edith | owners, commander |
| `design.md` | Loki | Friday, Dum-E, commander |
| `reviews/UX-###-*.md` | Loki | Friday, commander |
| `reports/QA-###.md` | U | Edith, Jarvis |
| `reports/REPORT-*.md` | Jarvis | you |
| `activity.jsonl` | hooks only | panel, dashboard |
| `roster.json` | session hook | panel, dashboard |
| `config.json` | you | hooks |

### `activity.jsonl` events

One JSON object per line: `{ "ts": ISO time, "agent": "<roster name>", "event": "...", "summary": "..." }`.
Events: `session_start`, `mission`, `phase`, `dispatch`, `agent_start`, `agent_stop`, `tool`,
`blocked`, `finding`, `review`, `report`. The log is trimmed to the last 1,500 lines once it passes 2 MB.

### Finding lifecycle

```
open ──(Jarvis or Vision fixes, adds "## Fix")──► fixed ──(Ultron re-attacks)──► verified
  ▲                                                                          │
  └──────────────────────────── reopened ◄──────────────────────────────────┘
```

## The panel and the dashboard

`scripts/state.js` turns the folder into one state object (mission, roster, per-agent status,
findings and stats, recent feed). The terminal dashboard uses it directly (the session hook copies
both files into `.vision-quest/`). The VS Code extension gets a copy at package time
(`npm run sync`), watches `.vision-quest/**`, and re-renders its webview on every change. An agent
that has been "working" with no event for 15 minutes is shown as idle.

## Repository layout

```
.claude-plugin/marketplace.json      makes this repo a plugin marketplace
plugins/vision-quest/
  .claude-plugin/plugin.json         plugin manifest
  agents/                            the 8 agents
  commands/                          assemble, hunt, status, new-agent, panel
  hooks/hooks.json                   hook wiring
  scripts/hook.js                    hook entry point
  scripts/guard.js                   guard rules (pure functions, unit tested)
  scripts/state.js                   shared state model
  scripts/dashboard.js               terminal dashboard
  templates/                         agent and finding templates, panel launchers
vscode-extension/                    the VS Code panel
tests/                               node:test suites
docs/                                this file and the agent guide
```
