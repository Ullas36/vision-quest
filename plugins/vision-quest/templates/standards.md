# Vision Quest engineering standards

Every agent reads this file before working, and every review is held to it. The goal is
software a company could deploy to real users and run for years, not a demo, a tutorial,
or a college project.

This file belongs to the project. Edit it to match your company's own standards; agents may
read it but never change it.

## 1. The bar

- **Production, not prototype.** No mock data in place of real persistence, no hard-coded
  users, no "TODO: add auth later", no `console.log` debugging left behind, no single
  1,000-line file. If something is out of scope, it is written down in the plan as out of
  scope, not silently skipped.
- **Decided, not defaulted.** Every significant choice (stack, database, hosting, auth,
  state management, queueing) is written down with the alternatives considered and why
  they lost (an ADR in `.vision-quest/adr/`).
- **Owned, not orphaned.** Every task, risk, finding and non-functional requirement has
  exactly one owner agent before work starts.
- **Measured, not assumed.** Performance, scale and reliability targets are numbers, and
  tests or measurements show whether they are met.

## 2. What every project must have before it ships

| Area | Minimum |
|---|---|
| Requirements | Users, jobs to be done, functional requirements, non-functional requirements (NFRs) with numbers, out of scope |
| Architecture | Component diagram (text), data model, API contract, trust boundaries, ADRs for key decisions |
| Security | Threat model; authN/authZ on every non-public route; input validation at every boundary; secrets from environment or a secret manager; dependency audit clean of critical/high; security headers; rate limiting on public and auth endpoints |
| Data | Schema migrations (never hand-edited production schemas); backups and restore described; PII identified and minimised; retention stated |
| Reliability | Health and readiness endpoints; timeouts on every outbound call; retries with backoff and jitter only where idempotent; graceful shutdown; clear error responses that do not leak internals |
| Scalability | Stateless app tier; pagination on every list; indexes for every frequent query; no N+1 queries; caching strategy stated; capacity estimate (users, requests/s, data growth) |
| Network | Behaviour on slow, flaky and offline networks defined; payload sizes bounded; compression; CORS restricted to known origins |
| Observability | Structured logs with request IDs (no secrets/PII); metrics for the golden signals (latency, traffic, errors, saturation); errors reported |
| UX | Every screen has loading, empty, error and success states; WCAG 2.2 AA; keyboard usable; responsive from 360px; performance budget (e.g. LCP < 2.5s, INP < 200ms, CLS < 0.1 for web) |
| Quality | Lint, format and type-check enforced; test pyramid (unit, integration, end-to-end); coverage target stated and met on core logic; tests deterministic |
| Delivery | One-command local setup; CI runs lint, type-check, test, build and security scan on every change; reproducible builds (lockfile, pinned base images); container runs as non-root |
| Release | Semantic versioning; CHANGELOG; environment config documented (`.env.example`); deployment runbook; rollback procedure; database migration plan forwards and backwards |
| Upgrades | Dependency update policy (e.g. Renovate/Dependabot); API versioning and deprecation policy; data migrations safe to run on live data |
| Docs | README (what, why, setup, run, test, deploy), architecture overview, API reference, operations runbook |

## 3. Default technology posture

Prefer boring, well-supported, widely deployed technology over novelty. Reuse what the
project already uses. When starting fresh, choose from mainstream options (for example:
TypeScript with a typed framework, Python with type hints, Go; PostgreSQL by default for
relational data; a managed platform or containers for hosting) and justify the choice
against the requirements in an ADR. Never add a dependency that is unmaintained, has
known critical vulnerabilities, or duplicates one already present.

## 4. Definition of done (per task)

A task is done only when all of these are true:
1. It meets its acceptance criteria in `plan.md`.
2. It handles its error and edge cases, not just the happy path.
3. It has tests at the right level, and the whole suite passes.
4. Lint, format and type-check pass.
5. Docs and `.env.example` are updated if behaviour or configuration changed.
6. It has been reviewed by someone other than its author.

## 5. Severity and release gates

- `critical`: data loss, auth bypass, remote code execution, total outage. Blocks release.
- `high`: serious bug, exploitable flaw, NFR badly missed, broken core flow. Blocks release.
- `medium`: real defect with limited impact. Fix before release if cheap; otherwise logged
  with an owner and a date.
- `low`: hardening, polish. Logged.

A release is **GO** only when: no open critical/high finding, all tests pass, every
release-gate item in section 2 is met or explicitly waived by the user, and the deploy and
rollback procedures exist.
