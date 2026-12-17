---
description: Recruit a new agent into the Vision Quest team (e.g. Karen, Friday 2.0, Veronica)
argument-hint: <Name> <what it does, in a sentence>
---

# Vision Quest: Recruit a new agent

Request: **$ARGUMENTS**

The first word is the agent's name; the rest is its purpose. If either is missing, ask the user for it and stop.

1. Read the template at `.vision-quest/agent-template.md` (copied there by the plugin). If it is missing, use the structure of any agent you can see in `.claude/agents/`.
2. Ask the user **one** question, with these choices, unless they already said: should the agent be available in **this project only** (`.claude/agents/`) or in **every project** (`~/.claude/agents/`, on Windows `%USERPROFILE%\.claude\agents\`)? Default: this project.
3. Write `<scope>/<name-in-lowercase-with-dashes>.md` from the template:
   - `name`: lowercase-with-dashes.
   - `description`: one or two sentences on **when** the team should use it (Jarvis picks agents by this text). Start with the role, then concrete triggers.
   - `tools`: the minimum it needs. Reviewers and auditors: `Read, Grep, Glob, Bash` plus `Write` only if it writes a report. Builders: add `Edit, Write`. Never include `Agent`.
   - `color`: one of red, blue, green, yellow, purple, orange, pink, cyan (the core team uses all eight, so sharing one is fine).
   - The `<!-- vision-quest: emoji=... role="..." -->` line: pick a fitting emoji and a 1-3 word role. Keep this line: it is how the panel and the commander find team members.
   - Persona: a short paragraph in the character's voice (inspired by the name, without copying any copyrighted text), then **What you do**, **Output**, and **Rules** sections that are specific to the purpose. Include "End with a short summary of what you did and files changed."
   - If the agent should only write to one folder (like a reviewer), say so in Rules and suggest the user adds a guard rule (see `docs/ADDING_AGENTS.md` in the Vision Quest repo).
4. Show the user the file path and the description line, and tell them: start a new session (or run `/agents` to check it loaded); it appears in the panel and the commander will use it whenever its description fits; they can call it directly with `@agent-<name>`.
