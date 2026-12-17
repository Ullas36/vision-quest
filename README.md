<p align="center"><img src="plugins/vision-quest/.claude-plugin/icon.png" width="120" alt="Vision Quest"></p>

<h1 align="center">Vision Quest</h1>

<p align="center"><b>An AI agent team for Claude Code, modelled on Tony Stark's AIs.</b><br>
Jarvis, Vision, Friday, Loki, U, Dum-E, Edith and Ultron work like a professional product team: research, architecture, threat model, UX design, build, QA, review, red team and release, to production standards, in every project, with a live panel in VS Code.</p>

> **Unofficial fan project.** Marvel, J.A.R.V.I.S., F.R.I.D.A.Y., Vision, Ultron, E.D.I.T.H. and related names are trademarks of Marvel / Disney. This project is not affiliated with, sponsored by or endorsed by Marvel, Disney or Anthropic.

---

## The team

| Agent | Role | What they do | Can edit code? |
|---|---|---|---|
| 🛡️ **Jarvis** | Security & Release | Runs the mission; writes the threat model; fixes security findings; walks the launch checklist and gives the final GO / NO-GO | Yes |
| 💎 **Vision** | Research & Architecture | Researches users, market and requirements; picks the stack in ADRs; writes the full technical spec, ownership matrix and task plan; rebuilds design and logic flaws | Yes |
| ⚡ **Friday** | Lead Engineer | Implements the plan to production standard: validation, errors, migrations, timeouts, logging | Yes |
| 🎭 **Loki** | UX, UI & Motion | Designs journeys, every screen state, the design system, accessibility and performance budgets; reviews and polishes the real UI | UI layer |
| 🦾 **U** | QA & Test | Test pyramid, load tests against the NFR numbers, accessibility and upgrade tests, regression tests, QA report | Tests only |
| 🤖 **Dum-E** | Platform & Release | Repo, tooling, config, containers, CI/CD, migrations, observability; version, changelog, runbook, rollback; deploys only when asked | Yes |
| 👓 **Edith** | Principal Reviewer | Spec review before build, code review after, production-readiness review before release | Reviews only |
| 🔴 **Ultron** | Red Team | Pre-mortem of the spec; attacks security, abuse cases, edge cases, network, scale, upgrades, UX and ops; verifies fixes | Findings only |

### Professional standards, not college projects

Every project gets `.vision-quest/standards.md`: the bar every agent works to and every gate checks. It covers requirements with numbers, ADRs, threat model, migrations, timeouts and retries, pagination and indexes, observability, WCAG 2.2 AA, CI, containers, semantic versioning, runbook and rollback. **Edit it to match your own company's standards**; agents can read it but never change it.

### How they work together

```
   you: /vision-quest:assemble a notes web app with per-user API keys
                         │
   ┌──────────── Jarvis (commander, main session) ─────────────┐
   │ 0 Intake       ask at most 4 questions that change the design
   │ 1 Research     Vision: users, market, requirements, NFRs, stack ADRs
   │ 2 Architecture Vision: spec, data model, API, ownership matrix, tasks
   │ 3 Threat model Jarvis: STRIDE, abuse cases, security tasks
   │ 4 UX design    Loki: journeys, every state, design system, a11y
   │ 5 Spec gate    Edith spec review + Ultron pre-mortem → your approval
   │ 6 Platform     Dum-E: tooling, config, Docker, CI, migrations
   │ 7 Build        Friday (+ Loki, Jarvis) milestone by milestone, U tests each
   │ 8 QA           U: full pyramid, load vs NFRs, a11y, upgrades
   │ 9 Review       Edith code review, Loki polish
   │10 Red team     Ultron hunts → owners fix → U regression → Ultron verifies
   │                (loop until no critical/high, max 3 rounds)
   │11 Release      Edith readiness review, Dum-E release pack,
   │                Jarvis launch checklist: GO / NO-GO
   │12 Deploy       Dum-E, staging first; only if you asked
   └────────────────────────────────────────────────────────────┘
```

Add `--auto` to the goal to skip the intake questions and the plan approval.

- **Ultron never fixes anything.** He files findings in `.vision-quest/findings/` with severity, proof and an owner: `jarvis` for security, `loki` for UX, `dum-e` for ops, `vision` for the rest.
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
- `code --install-extension vision-quest-panel-0.4.0.vsix`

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
| `/vision-quest:assemble <goal> [--auto]` | Full professional pipeline: research → architecture → threat model → UX design → spec gate → platform → build → QA → review → red team → release sign-off (→ deploy if you asked) |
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
├── standards.md       the engineering bar (yours to edit)
├── research.md        Vision's research and requirements
├── adr/               architecture decision records
├── plan.md            Vision's spec, ownership matrix and tasks
├── threat-model.md    Jarvis's threat model
├── design.md          Loki's experience design
├── mission.json       current goal, phase, round (read by the panel)
├── findings/          ULT-001-*.md … one file per Ultron finding
├── reviews/           SPEC-, REVIEW-, PRR- (Edith) and UX- (Loki) reviews
├── reports/           U's QA reports and Jarvis's release reports
├── config.json        settings (see below)
├── activity.jsonl     live activity log (git-ignored)
└── roster.json        team roster for the panel (git-ignored)
```

Everything except the activity log and roster is worth committing: they're the project's audit trail. The folder's own `.gitignore` keeps the noisy files out.

### Settings (`.vision-quest/config.json`)

```json
{
  "autoInit": true,
  "autoAssemble": true,
  "approvePlan": true,
  "logMainSession": true,
  "guard": { "enabled": true, "extraBlockedPatterns": ["terraform\\s+destroy"] }
}
```

- `autoInit: false` in a project stops the plugin from managing it.
- `autoAssemble: false` stops Claude from running a full mission by itself when you ask for a new project; the team then only works when you call a command or an agent.
- `approvePlan: false` lets missions go from the spec gate straight into building without asking you to approve the plan.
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
