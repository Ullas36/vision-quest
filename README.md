<p align="center"><img src="plugins/vision-quest/.claude-plugin/icon.png" width="120" alt="Vision Quest"></p>

<h1 align="center">Vision Quest</h1>

<p align="center"><b>An AI agent team for Claude Code, modelled on Tony Stark's AIs.</b><br>
Jarvis, Vision, Friday, Loki, U, Dum-E, Edith and Ultron plan, design, build, test, review and red-team your code, in every project, with a live panel in VS Code.</p>

> **Unofficial fan project.** Marvel, J.A.R.V.I.S., F.R.I.D.A.Y., Vision, Ultron, E.D.I.T.H. and related names are trademarks of Marvel / Disney. This project is not affiliated with, sponsored by or endorsed by Marvel, Disney or Anthropic.

---

## The team

| Agent | Role | What they do | Can edit code? |
|---|---|---|---|
| 🛡️ **Jarvis** | Security & Command | Runs the mission, triages findings, fixes security issues, gives the final GO / NO-GO | Yes |
| 💎 **Vision** | Architect & Planner | Writes the plan and task list, rebuilds anything with a design or logic flaw | Yes |
| ⚡ **Friday** | Lead Developer | Implements the tasks, applies review feedback | Yes |
| 🎭 **Loki** | UI/UX & Motion | Designs pages, flows, visuals and animation before they are built, then reviews and polishes the real UI | UI layer |
| 🦾 **U** | Test Engineer | Writes and runs tests, adds regression tests for every fix | Tests only |
| 🤖 **Dum-E** | Helper & Ops | Scaffolding, dependencies, lint, CI, docs | Yes |
| 👓 **Edith** | Code Reviewer | Reviews every change: correctness, plan conformance, readability | Reviews only |
| 🔴 **Ultron** | Red Team | Attacks everyone else's work, files numbered findings with proof, verifies fixes | Findings only |

### How they work together

```
   you: /vision-quest:assemble build a todo API with auth
                         │
   ┌─────────── Jarvis (orchestrator, main session) ───────────┐
   │                                                            │
   │  Vision ─► Loki ─► Dum-E ─► Friday ─► U ─► Edith ─► Ultron │
   │   plan    design   setup   build   test  review  red-team  │
   │                         ▲                │         │       │
   │                         └── changes ─────┘         ▼       │
   │                                          findings/ULT-###  │
   │                                                    │       │
   │      security ──► Jarvis fixes ◄───── triage ──────┤       │
   │      design/logic ──► Vision rebuilds ◄────────────┘       │
   │                │                                           │
   │                ▼                                           │
   │      U regression test ──► Ultron verifies or reopens      │
   │                (loop until no critical/high, max 3 rounds) │
   │                                                            │
   └──────────────► Jarvis final security pass: GO / NO-GO ─────┘
```

- **Ultron never fixes anything.** He files findings in `.vision-quest/findings/` with severity, proof and an owner (`jarvis` for security, `vision` for the rest).
- **Nobody verifies their own work.** Edith approves code; only Ultron can mark a finding `verified`.
- **Jarvis's guard** is a real hook, not just a prompt: it blocks Ultron and Edith from writing outside their folders, keeps U to test files, lets only Ultron mark a finding `verified`, and blocks a few catastrophic shell commands (`rm -rf /`, force-push to `main`, `curl … | sh`, formatting disks) for every agent.

## What you get

- **A Claude Code plugin** with the 8 agents, 5 commands and hooks.
- **Auto-setup in every project.** Install once at user scope; each new Claude Code session creates `.vision-quest/` in the project and tells Claude the team is available.
- **A live VS Code side panel** showing each agent's status and latest action, the current mission and phase, Ultron's findings board and an activity feed. A status-bar item shows who is working.
- **A live Lab widget**: a small two-floor cutaway of the team at the top of the Team panel, driven by what they are really doing. Ultron works from a red-team cage, and finding slips fly to whoever must fix them; the phase and who is working are shown as plain text underneath. Hide it with *Vision Quest: Show or Hide the Lab* or pop it out with *Pop Out the Lab*. See the scripted demo in [`docs/lab/`](docs/lab/index.html) (serve the repo folder, e.g. `npx serve .`, and open `/docs/lab/`).
- **A terminal dashboard** for people who don't use VS Code.
- **Add your own agents** with one command.

## Install

### Requirements
- [Claude Code](https://code.claude.com/docs) (CLI, VS Code extension or desktop)
- [Node.js](https://nodejs.org) 18 or newer on your `PATH` (the hooks are small Node scripts, so they run the same on Windows, macOS and Linux). Check with `node -v`.
- VS Code, for the side panel (optional)

### 1. Install the plugin (once, works in every project)

Inside Claude Code:

```
/plugin marketplace add Ullas36/vision-quest
/plugin install vision-quest@vision-quest
```

Or from a terminal (PowerShell, cmd, bash):

```
claude plugin marketplace add Ullas36/vision-quest
claude plugin install vision-quest@vision-quest
```

Both install at **user scope** by default, so the team is on in every project you open. Restart Claude Code (or run `/reload-plugins`).

> Forked it? Replace `Ullas36/vision-quest` with `<your-github-user>/<your-repo>`.

### 2. Install the VS Code panel

Download `vision-quest-panel-<version>.vsix` from the [Releases](../../releases) page, then either:

- VS Code → Extensions view → `…` menu → **Install from VSIX…**, or
- `code --install-extension vision-quest-panel-0.3.0.vsix`

A 🛡 shield appears in the Activity Bar. The panel opens by itself when an agent starts working.

Building it yourself instead:

```
cd vscode-extension
npm run package
```

### 3. Use it

Open any project and start Claude Code. Then:

| Command | What it does |
|---|---|
| `/vision-quest:assemble <goal>` | Full pipeline: plan → setup → build → test → review → red-team → fix loop → sign-off |
| `/vision-quest:hunt [path]` | Let Ultron loose on existing code, then fix and verify |
| `/vision-quest:status` | Mission, each agent's last action, findings board |
| `/vision-quest:new-agent <Name> <purpose>` | Recruit your own agent |
| `/vision-quest:panel` | How to open the panel or terminal dashboard |

You can also call any agent directly, e.g. `@agent-vision-quest:ultron check the login flow`.

**No VS Code?** Run the terminal dashboard in a second terminal from your project folder:

- Windows: `.vision-quest\panel.cmd`
- macOS / Linux: `sh .vision-quest/panel.sh`

## What lands in your project

```
.vision-quest/
├── plan.md            Vision's plan and task list
├── mission.json       current goal, phase, round (read by the panel)
├── findings/          ULT-001-*.md … one file per Ultron finding
├── reviews/           Edith's reviews
├── reports/           Jarvis's final reports
├── config.json        settings (see below)
├── activity.jsonl     live activity log (git-ignored)
└── roster.json        team roster for the panel (git-ignored)
```

`plan.md`, `findings/`, `reviews/` and `reports/` are worth committing: they're the project's audit trail. The folder's own `.gitignore` keeps the noisy files out.

### Settings (`.vision-quest/config.json`)

```json
{
  "autoInit": true,
  "autoAssemble": true,
  "logMainSession": true,
  "guard": { "enabled": true, "extraBlockedPatterns": ["terraform\\s+destroy"] }
}
```

- `autoInit: false` in a project stops the plugin from managing it.
- `autoAssemble: false` stops Claude from running a full mission by itself when you ask for a new project; the team then only works when you call a command or an agent.
- Set the environment variable `VISION_QUEST_DISABLE=1` to stop auto-setup everywhere. Sessions started in your home folder or a drive root are always skipped.
- `extraBlockedPatterns` are regular expressions that Jarvis's guard blocks in shell commands.

To turn the whole team off for a while: `/plugin` → Installed → disable *vision-quest*.

## Add your own agent

The quick way, inside Claude Code:

```
/vision-quest:new-agent Karen a UX writer who reviews every user-facing string for clarity and tone
```

The manual way: copy [`plugins/vision-quest/templates/agent-template.md`](plugins/vision-quest/templates/agent-template.md) to

- `.claude/agents/<name>.md` in a project, for that project only, or
- `~/.claude/agents/<name>.md` (`%USERPROFILE%\.claude\agents\` on Windows), for every project,

and fill in the name, a one-sentence description of **when** to use it, its tools and its persona. It shows up in the panel from the next session, and Jarvis uses it whenever its description fits the job. Full guide: [docs/ADDING_AGENTS.md](docs/ADDING_AGENTS.md).

## How it works

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Short version: Claude Code subagents can't start other subagents, so the main session plays Jarvis-the-orchestrator by following the `assemble` playbook, and dispatches each specialist. Plugin hooks log every dispatch, tool call and handoff to `.vision-quest/activity.jsonl`; the VS Code panel and terminal dashboard rebuild the team's state from that file.

## Costs and limits

- A full `assemble` run starts many subagents, so it uses noticeably more tokens than a single chat. Use `hunt` or call one agent directly for small jobs. Agents inherit your session's model; add `model: sonnet` (or `haiku`) to an agent's frontmatter to make it cheaper.
- Jarvis's guard covers file-edit tools and a short list of dangerous commands. It is a seatbelt, not a sandbox: keep Claude Code's normal permission prompts on.
- Ultron and Edith can still run shell commands (to probe and run tests); their prompts forbid using them to modify files.

## Contributing

PRs welcome: new agents, better prompts, panel improvements. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE). Character names belong to their owners (see the notice above).
