# Adding your own agent

Any Claude Code subagent can join the team. Joining means two things: Claude Code can dispatch it,
and Vision Quest shows it on the panel and tells the commander it exists.

## The quick way

Inside Claude Code:

```
/vision-quest:new-agent Karen a UX writer who reviews every user-facing string for clarity and tone
```

It asks whether the agent is for this project or every project, writes the file and tells you how
to call it.

## The manual way

1. Copy [`plugins/vision-quest/templates/agent-template.md`](../plugins/vision-quest/templates/agent-template.md)
   (also copied into every project as `.vision-quest/agent-template.md`) to:
   - `.claude/agents/<name>.md` for this project only, or
   - `~/.claude/agents/<name>.md` (`%USERPROFILE%\.claude\agents\` on Windows) for every project.
2. Fill in the frontmatter:

   ```yaml
   ---
   name: karen                 # lowercase-with-dashes; call it with @agent-karen
   description: UX writer of the Vision Quest team. Use after any change to user-facing text (UI labels, errors, emails, docs) to review clarity, tone and consistency. Writes a review to .vision-quest/reviews/.
   tools: Read, Grep, Glob, Bash, Write
   color: pink
   ---
   <!-- vision-quest: emoji=🎙️ role="UX Writer" order=20 -->
   ```

   - **description** is the most important line. The commander picks agents by it, so say *when*
     to use the agent, with concrete triggers.
   - **tools**: the minimum. Never include `Agent` (subagents cannot start subagents).
   - **color**: red, blue, green, yellow, purple, orange, pink or cyan.
   - The **`<!-- vision-quest: ... -->` line** is what puts the agent on the panel and in the team.
     `emoji`, `role`, `display` (shown name) and `order` (panel position; the core team is 1-7) are optional.
3. Write the persona and its **What you do**, **Output** and **Rules** sections.
4. Start a new Claude Code session. The agent appears on the panel, and `/agents` lists it.

## How the commander uses it

The session hook tells Claude about every team member. During `/vision-quest:assemble`, the
commander uses extra members in the phase their description fits: a UX writer next to Edith's
review, a performance engineer after U's tests, a docs writer at the end. You can also call it
any time with `@agent-karen ...`.

## Ideas

| Name | Role |
|---|---|
| Karen | UX writer: user-facing text, tone, accessibility of copy |
| Veronica | Performance and load testing |
| Friday Jr. | Docs writer: README, API docs, changelog |
| Gideon | Data engineer: migrations, schema review, data integrity |
| Homer | Release manager: versioning, changelog, release notes |

## Confining a new agent with the guard

If your agent must only write to one folder (as reviewers should), add it to `WRITE_JAILS` in
[`plugins/vision-quest/scripts/guard.js`](../plugins/vision-quest/scripts/guard.js) in your fork:

```js
const WRITE_JAILS = {
  ultron: { dirs: ['.vision-quest/findings/'], label: '...' },
  edith:  { dirs: ['.vision-quest/reviews/'],  label: '...' },
  karen:  { dirs: ['.vision-quest/reviews/'],  label: 'Karen writes reviews only' },
};
```

and add a test for it in `tests/guard.test.js`. (The rule "only Edith writes reviews" would then
block Karen, so also allow her in rule 5 of `checkWrite`.)

## Sharing an agent

Open a pull request that adds it to `plugins/vision-quest/agents/`, with its marker line, and a
row in the README's team table.
