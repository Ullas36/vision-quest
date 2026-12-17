---
description: Show the Vision Quest mission, what each agent did last, and Ultron's findings board
---

# Vision Quest: Status

Run this and show its output to the user as-is in a code block:

```
node .vision-quest/dashboard.js --once --no-color
```

If that file does not exist, `.vision-quest/` has not been set up in this project yet: say so, and tell the user to start a new Claude Code session here (the plugin sets it up on session start) or run `/vision-quest:assemble <goal>`.

After the output, add at most three lines: what is blocking the mission (open critical/high findings, failing tests, changes requested), and the next step you would take.
