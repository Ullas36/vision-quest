---
id: ULT-001
title: Login query is built by string concatenation (SQL injection)
severity: critical
category: security
owner: jarvis
status: open
round: 1
location: src/auth/login.js:27
---

## What is wrong
`findUser()` interpolates the `email` field directly into the SQL string.

## Proof
```
curl -s -X POST localhost:3000/login -d "email=' OR 1=1 --&password=x"
# -> 200 OK, logged in as the first user in the table
```

## Impact
Anyone can log in as any user without a password, and read or modify the whole database.

## Suggested direction
Use the driver's parameterised queries for every query in `src/auth/`.

<!-- Lifecycle: open -> fixed (by jarvis or vision, with a "## Fix" section) -> verified or reopened (by ultron only). -->
