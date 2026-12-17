# Vision Quest Panel

A live side panel for the [Vision Quest](https://github.com/Ullas36/vision-quest) agent team in Claude Code.

- **Team**: each agent's status (working, done, idle), current task and latest action.
- **Mission**: goal, phase track (research → plan → design → setup → build → test → review → red-team → fix → verify → release → sign-off), round and the final GO / NO-GO.
- **Ultron's findings**: open, reopened, fixed and verified findings by severity. Click one to open it.
- **Activity**: every dispatch, handoff, blocked command and verdict, newest first.
- **Status bar**: who is working right now, and a warning when critical or high findings are open.
- **Lab**: an animated two-floor cutaway of the team at the top of the panel. Each character is the detailed art from `docs/design/team`; working agents are lit and move, resting ones dim and hold still. After changing that art, run `npm run art` to rebuild `media/lab-art.*`.

The panel opens by itself when an agent starts working (turn off with `visionQuest.autoOpen`).

## Requirements

The Vision Quest plugin for Claude Code. It creates `.vision-quest/` in your project at the start of each session; this extension only reads that folder and never sends data anywhere.

## Commands

- **Vision Quest: Show Team Panel**
- **Vision Quest: Open Plan**
- **Vision Quest: Open Terminal Dashboard**
- **Vision Quest: Refresh**

Unofficial fan project, not affiliated with Marvel, Disney or Anthropic.
