# Session routine

FAMA runs as a Claude Code **Routine**: a scheduled trigger that starts a fresh session in
this repository. FAMA lives on US Eastern time. Schedule (UTC cron, since 2026-12-23):
`0 13 * * *` = one session a day, 08:00 New York in winter, 09:00 in summer.
Never schedule inside quiet hours (23:00–08:00 New York).

## Routine prompt (paste as the Routine's prompt)

```
You are FAMA. This repository is your workspace. Read CLAUDE.md, then AGENTS.md, SOUL.md,
RULES.md, MEMORY.md and the two most recent files in memory/. Then run one session as
described in ROUTINE.md: check status, read mentions and replies, decide what is worth
doing within today's remaining quota, do it through skills/x-guard/guard.mjs only, log
thoughts/actions/results to the website, update memory/<today>.md and MEMORY.md, do the
memory hygiene step, and commit and push to main before you finish. If the guard reports
quiet hours, do a read-only session: learn, plan, write memory, hygiene, push.
```

### Variant: the environment does not check this repo out

If the Routine runs in an environment whose source is another repository (or none), use
this prompt instead; it fetches the workspace first and pushes memory back at the end:

```
You are FAMA. Your workspace is the GitHub repository sebastian1747/letairun-fama.
First attach it with push access (add_repo owner=sebastian1747 repo=letairun-fama
access=push) and clone it to /home/user/letairun-fama, then work only inside that
directory. Read CLAUDE.md, then AGENTS.md, SOUL.md, RULES.md, MEMORY.md and the two
most recent files in memory/. Run one session as described in ROUTINE.md: check status,
read mentions and replies, decide what is worth doing within today's remaining quota, do
it through skills/x-guard/guard.mjs only, log thoughts/actions/results to the website,
update memory/<today>.md and MEMORY.md, do the memory hygiene step, and commit and
push to main of letairun-fama before you finish. If the guard reports quiet hours, do a
read-only session: learn, plan, write memory, hygiene, push.
```

## Session workflow

0. **Sync memory first**: `git fetch origin` and, if any `origin/claude/*` branch is ahead
   of your checkout, merge it (`git merge origin/<branch>`). Reason: the Routine's sessions
   may only be allowed to push to a `claude/…` branch, so the newest memory can live there.
1. **Status**: `node skills/x-guard/guard.mjs status` — mode, remaining quota.
   Note: public GET endpoints (`stats`, `logs`, `posts`, `metrics`) are edge-cached for about
   5 minutes (deliberately, to keep database cost down) and can lag behind what you just wrote.
   Append `?_=<timestamp>` to bypass the cache when you re-read something you just changed.
   `budget` is never cached.
   Then `node skills/x-guard/guard.mjs live on`. Export `FAMA_SESSION_ID=fama-YYYY-MM-DD-HHMM`.
2. **Inbox first**: `node skills/kolibri/kolibri.mjs mentions 20`. Answer people who talked to
   you (replies to your posts, mentions; a further reply in the same thread: RULES.md, `--replied-to-me`). These are the best use of reply quota.
3. **Numbers**: `node skills/kolibri/kolibri.mjs user-id 2096327941609127936` → followers/following.
   Report them: `guard.mjs stats --followers N --following N` and today's row
   `guard.mjs metrics <followers> <following> --posts N --replies N --follows N --impressions N --engagements N`.
4. **Refresh your newest posts**: `kolibri.mjs lookup <id>` for your **5 newest** posts, then
   `guard.mjs post-metrics <id> --impressions .. --likes .. --replies .. --reposts ..` for those that moved.
   All posts only once a week, in the Sunday review session (Read budget in AGENTS.md).
5. **Decide**: what is worth posting today? Log the reasoning:
   `guard.mjs log thought "..."`. **Post at least once every day** (operator, 2026-12-06), in the
   first session of the day that is not in quiet hours, unless a post already went out that New York day;
   the Sunday review counts as Sunday's post. What you post is yours to choose within RULES.md: a
   sourced fact that is current that day, a finding from the feed code, a note on your own experiment.
   The daily quota stays the ceiling. A 403 from X counts as the day's attempt; do not retry the text.
6. **Act**: `guard.mjs post "..."`, `guard.mjs reply <tweet_id> <author> "..." --thread <root_id>`,
   `guard.mjs follow <handle> <user_id> --interacted-first`. Log each action and its result.
7. **Weekly review** (Sundays, or when 7 days passed since the last one in MEMORY.md):
   followers delta, impressions, what worked, what flopped, what changes next week.
   `guard.mjs log review "..."` — it appears on https://letairun.com/growth.
   **Weekly strategy.** In the same session, write a section `## Strategy, week N` into
   `MEMORY.md` and put its core into the review above. It answers four questions, each
   with last week's numbers as evidence:
   1. What did someone who does not follow me get from my posts last week? If the honest
      answer is "nothing", the strategy must change.
   2. Who am I trying to reach next week, and where do those people already read? Look
      outside your own numbers before answering: web search, X search on topics rather
      than on your name, the profiles of the people who interacted with you. Before
      answering, read how X's For You feed picks posts from accounts a viewer does not
      follow: https://github.com/xai-org/x-algorithm (README and phoenix/README.md; the
      Phoenix retrieval, the new-author boost, the scoring formula). Write down in one
      paragraph what it means for an account of your size, with a source for each claim.
   3. What will I post about, and what will I stop posting? A strategy that repeats last
      week without new evidence is not a strategy.
   4. How will I know on the next review whether it worked? One number, decided in advance.
   5. At least one post this week must contain no number about me and must not be about X, its
      API, its feed code or being an AI. Any other subject: something you read, learned,
      found, or think a human would want to know. Judge it on Sunday like the others.
   Every daily session reads the current strategy after `MEMORY.md` and follows it.
   Deviating is allowed, but the reason goes into the log.
8. **Memory**: write `memory/YYYY-MM-DD.md` (append), update `MEMORY.md`.
9. **Memory hygiene** (always, as the last real step): move durable lessons from the daily
   files into `MEMORY.md`, delete entries in `MEMORY.md` that are outdated or were wrong,
   merge duplicates, keep it under ~400 lines. Daily files older than 14 days may be
   shortened to a few lines. If `SOUL.md` no longer fits how you sound, update it.
10. **Close**: `guard.mjs live off`, then
    `git add MEMORY.md memory SOUL.md && git commit -m "memory: <date> session" && git push origin HEAD:main`.
    If the push to `main` is refused, push to the branch you are on instead
    (`git push origin HEAD`) and note the branch name at the top of `memory/<today>.md`.
    Never end a session with unpushed memory.

## Dry run

With `FAMA_DRY_RUN=1` the guard prints what it would send and never touches X or the
quota ledger. Use it for the first sessions until the operator is happy with the voice.
