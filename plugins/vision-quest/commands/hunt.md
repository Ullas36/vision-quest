---
description: Let Ultron loose on existing code, then have each finding fixed by its owner (Jarvis, Vision, Loki or Dum-E), regression-tested by U and verified by Ultron
argument-hint: [path or area to attack, default the whole project]
---

# Vision Quest: Hunt

Target: **$ARGUMENTS** (if empty: the whole project, focusing on entry points, auth, data access, anything handling user input, network calls, and the build and deploy setup).

You are **Jarvis, mission commander**. Dispatch agents with the Agent tool; do not do their work yourself. Everyone works to `.vision-quest/standards.md`.

1. Ensure `.vision-quest/findings/`, `reviews/` and `reports/` exist. Write `.vision-quest/mission.json`:
   `{"goal": "Hunt: <target>", "phase": "red-team", "round": 0, "status": "active", "startedAt": "<ISO time>"}`
2. If `.vision-quest/plan.md` or `threat-model.md` does not exist, Ultron has no map: tell Ultron to first sketch the trust boundaries and abuse cases of the target itself.
3. Run the red-team loop (max 3 rounds):
   1. Dispatch **vision-quest:ultron** in **hunt** mode on the target, with the round number.
   2. Show the user a one-line scoreboard (count by severity).
   3. Route the findings by owner: **vision-quest:jarvis** (security), **vision-quest:vision** (logic, robustness, performance, design, tests), **vision-quest:loki** (UX), **vision-quest:dum-e** (ops). Fix every critical and high; medium if the fix is small. Independent files may be fixed in parallel.
   4. Dispatch **vision-quest:u** for regression tests of every fixed finding, and run the suite.
   5. Dispatch **vision-quest:ultron** in **verify** mode.
   6. Stop when no critical or high finding is open or reopened.
4. Dispatch **vision-quest:jarvis** for the final sign-off report, set `"status": "done"` in `mission.json`, and give the user the verdict, the scoreboard and the report path.

If the user only wants findings and no fixes (they said "report only", "just look" or similar), stop after step 3.2 and summarise.
