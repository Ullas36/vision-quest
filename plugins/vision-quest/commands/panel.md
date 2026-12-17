---
description: How to open the Vision Quest live panel in VS Code, or the terminal dashboard
---

# Vision Quest: Panel

Tell the user, briefly:

**VS Code**: install the *Vision Quest Panel* extension (`vision-quest-panel-<version>.vsix` from the GitHub Releases page: Extensions view, `...` menu, *Install from VSIX...*). A shield appears in the Activity Bar; the panel opens by itself when an agent starts working. Command palette: *Vision Quest: Show Team Panel*.

**Terminal** (any editor): in a second terminal, from the project folder, run
- Windows: `.vision-quest\panel.cmd`
- macOS / Linux: `sh .vision-quest/panel.sh`

Then check `.vision-quest/` exists in this project. If it does not, say the plugin sets it up at the start of every Claude Code session in a project folder (not in the home folder or a drive root), unless `autoInit` is false in `.vision-quest/config.json` or `VISION_QUEST_DISABLE=1` is set.
