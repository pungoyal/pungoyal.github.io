---
order: 3
slug: goodharts-law-and-incentives
title: "Every Metric You Tie to a Bonus Stops Measuring What You Care About"
subtitle: "Goodhart's Law shows up everywhere: engineering velocity dashboards, sprint commitments, and trading analyst leaderboards. Once a number becomes a target, smart people optimize the number instead of the outcome."
summary: "Why single-metric dashboards get gamed across engineering orgs and markets — and how counter-metrics and lower-confidence-bound scoring keep incentives honest."
category: "Engineering Leadership"
accent: "gold"
tags: ["Incentives", "Goodhart's Law", "Metrics", "Engineering Leadership"]
signoff: "Puneet Goyal trusts dashboards right up until someone's promotion depends on making a line go up."
---

Charles Goodhart wrote it down in 1975 about monetary policy, and every engineering leader ends up rediscovering it the hard way: *when a measure becomes a target, it ceases to be a good measure.*

The trap is subtle because the metric usually starts out genuinely useful. You notice your best teams ship small PRs frequently, so you put "PRs merged per week" on a leadership dashboard. You notice high-trust teams hit their sprint goals, so you tie quarterly reviews to "sprint commitment accuracy."

Within two quarters, the numbers look phenomenal. And the actual product feels slower, more brittle, and weirdly harder to move.

## How Smart People Game Bad Metrics (Usually Without Malice)

Most metric gaming is not cynical sabotage. It is rational adaptation by intelligent people responding to the exact scoreboard you hung on the wall.

I have watched almost every classic engineering metric invert on itself:

**Lines of code or PR count.** Tie recognition to commit volume and watch one coherent refactor split into seven micro-PRs, boilerplate proliferate, and nobody volunteer to delete 3,000 lines of dead code — even though deleting code is often the highest-value work of the month.

**Sprint completion percentage.** Make "90%+ sprint commitment hit rate" a management KPI and teams immediately pad estimates by 40%, break down ambition into timid safe tickets, and avoid tackling hairy architectural unknowns that might slip across a Friday boundary. Your sprint predictability goes to 98% while actual customer impact drops.

**Code coverage thresholds.** Mandate 90% unit test coverage in CI and you do not get 90% confidence. You get shallow snapshot tests that assert mocked functions return mocked objects, turning every legitimate refactor into a sea of brittle red tests that catch zero production bugs.

**Ticket resolution time in support or ops.** Reward fast ticket closure and complex issues get split, prematurely marked "cannot reproduce," or bounced between queues so each individual team's clock resets.

> You do not get the culture you write on your values poster. You get the culture your metrics, promotions, and bonus formulas quietly pay for.

## The Counter-Metric Rule

You cannot manage a large organization purely on vibes either. Abandoning measurement completely just replaces metric gaming with politics and whoever speaks loudest in meetings.

The simplest defense I have found is the **counter-metric rule**: never introduce a target metric without pairing it with an equally visible guardrail metric that measures the exact failure mode of gaming the first one.

| Primary Metric | What Happens If Optimized Alone | Paired Counter-Metric |
| --- | --- | --- |
| Deployment frequency | Unverified pushes, weekend hotfixes | Change failure rate & rollback count |
| Hiring velocity (hires / quarter) | Bar drops under seat pressure | 12-month retention & calibration bar |
| Feature ship speed | Mounting debt, silent regressions | P1/P2 incident rate & on-call page volume |
| Support resolution speed | Premature closes, user frustration | Ticket reopen rate & CSAT |
| Cloud cost reduction | Under-provisioned tails, latency spikes | P99 latency & error budget burn |

When both numbers sit side by side on the same screen, the cheap shortcuts stop working. You can still push deployment frequency up — in fact, you *should* — but now the only way to move both dials together is real engineering: smaller safe diffs, cleaner CI, better observability, and automatic rollbacks.

## The Exact Same Trap Exists in Trading and Markets

What surprised me most when I started building [AlphaDesk](../../p/alphadesk/) was how cleanly the exact same incentive problem shows up outside software teams — specifically in evaluating external market analysts and trading signals.

Walk into any Telegram trading channel or retail advisory feed and look at what gets advertised: **"85% win rate!"** or **"12 profitable calls in a row!"**

Raw win rate and streaks are classic Goodhart metrics. If you judge an analyst by win rate alone, the optimal way to game the scoreboard is trivially destructive:

1. Take tiny profits quickly (`+0.3R` or `+0.5R`) so the call counts as a "win."
2. Widen stops or quietly let losers run (`-3R` or `-5R`) hoping they bounce back before closing.
3. Publish ten vague calls and celebrate the two that moved while deleting or ignoring the eight that stalled.

An analyst with an 80% win rate who wins `₹1` and loses `₹6` is mathematically bleeding your capital dry — while looking like a genius on a naive leaderboard.

Even average return per trade is easy to game on small sample sizes. Someone who got lucky on three trades in a strong bull week will sit at the top of a naive ranking above a disciplined operator with sixty logged calls across choppy regimes.

So when I designed the analyst scoring model in AlphaDesk, I threw away raw win-rate leaderboards entirely:

```text
Naive ranking:       Win % or raw streak  ──▶ rewards tiny wins, hidden tail blowups
Better ranking:      Average R-multiple   ──▶ captures payoff asymmetry, still noisy at n = 3
What I actually use: Lower-Confidence-Bound (LCB) of Average R
                     ──▶ penalizes small sample sizes AND tail losses simultaneously
```

Every call is normalized into **R-multiples** (how much you made or lost relative to your initial pre-defined rupee risk budget `1R`). Then analysts are ranked by the **lower confidence bound** of their average R — meaning you cannot buy your way to the top of the table with a lucky three-trade streak or by hiding giant stops behind frequent tiny wins.

Same mathematical lesson as engineering management: **the scoreboard shapes what rises to the top.** Design a naive scoreboard and luck, noise, or gaming wins. Design a scoreboard that accounts for downside and sample size, and real edge starts separating itself.

## Three Questions Before Adding Any New Metric

Before I put any number on a recurring review or tie it to incentives, I run a quick inversion check:

1. **If a clever, mildly cynical person wanted to maximize this number with minimal real effort, what would they do?** If there is an obvious loophole, assume it will happen within two quarters.
2. **Is this a diagnostic metric or a target metric?** Many numbers are genuinely helpful as *diagnostic gauges* (like PR size or test coverage trends) and immediately become toxic the moment they become *targets* tied to ratings. Keep diagnostics out of performance reviews.
3. **Are we measuring output or outcome?** Shipping twelve features nobody uses is output. Moving retention, reducing operational incidents, or saving users real money is outcome. Output is easy to count, which is why organizations drown in it.

## The Uncomfortable Limit of All Scoreboards

Even with counter-metrics and statistical guardrails, some of the most valuable things in a career resist quantification completely.

How do you put a clean KPI on the senior engineer who spent two hours in a design review spotting a subtle data-corruption race condition that would have cost three months later? Or the manager who quietly convinced a burning-out teammate to take a week off and retained them for three more years?

You cannot reduce judgment to a dashboard. Good metrics narrow your blind spots and catch drift early; they never replace actually reading the work, talking to the people closest to the problem, and understanding the underlying system yourself. The moment leadership manages *only* through the numbers on a slide deck, Goodhart's Law has already won.
