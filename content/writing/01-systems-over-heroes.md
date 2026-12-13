---
order: 1
slug: systems-over-heroes
title: "Systems Over Heroes: Why Your Best Engineer Can Quietly Break the Team"
subtitle: "A 10x individual rescuer often behaves like a 0.1x multiplier on the rest of the organization. Here is how hero culture forms, what it actually costs, and how I started measuring leadership by how little intervention a team needs."
summary: "Why 2 AM solo rescues create a bus factor of one, turn institutional knowledge into personal leverage, and starve everyone else of growth — plus the system habits that replace heroics."
category: "Engineering Leadership"
accent: "ember"
tags: ["Engineering Leadership", "Org Design", "On-Call", "Systems Thinking"]
signoff: "Puneet Goyal builds teams and products from Gurgaon. The best compliment an org can pay its leader is running smoothly when they are offline."
---

Every fast-growing engineering organization eventually falls in love with a hero.

You know the archetype immediately. They fix the 2 AM production outage before the incident channel even wakes up. They rewrite the fragile billing worker over a weekend. Whenever a launch deadline slips, leadership quietly hands them the hardest piece, and somehow it ships by Monday morning.

Early in my career, I rewarded this behavior aggressively. When you are scaling fast and everything is on fire, the person holding the biggest extinguisher feels indispensable.

It took watching that pattern play out across multiple teams — and cleaning up the aftermath when those individuals moved on — to realize a painful truth: hero culture feels like velocity, while quietly compounding organizational fragility.

## The Hidden Math of the Hero Tax

On paper, the hero looks like a massive positive outlier. In a single sprint, they can out-ship three teammates combined.

The mistake is evaluating them as an isolated function instead of a node inside a system. Once you look at second-order effects across six to twelve months, the math flips.

```topology
HERO TOPOLOGY (Star)                 SYSTEM TOPOLOGY (Mesh)

      [ Eng ]                              [ Eng ] ─── [ Eng ]
         │                                    │  ╲   ╱  │
[ Eng ]─[HERO]─[ Eng ]                        │   ╲ ╱   │
         │                                 [Runbooks & Shared Ownership]
      [ Eng ]                                 │   ╱ ╲   │
                                              │  ╱   ╲  │
Single point of failure.                   [ Eng ] ─── [ Eng ]
Knowledge concentrates;                    Load and context distribute;
team atrophies around the center.          any node can go on vacation.
```

Three costs show up almost every time:

**1. Bus factor of one.** If one person leaving tomorrow for a better offer leaves two critical services unmaintainable, you do not have a high-performing team. You have a single point of failure with a payroll line. The recovery cost is never just recruiting a replacement — it is months of reverse-engineering undocumented decisions under production load.

**2. Knowledge becomes personal leverage.** Heroes rarely write runbooks or clean handoffs. "It is faster if I just fix it myself" is locally true every single time. Over a year, that locally rational shortcut creates an opaque moat around core systems. Nobody else can safely touch the code, so nobody else learns it, so the hero gets paged again, reinforcing the loop.

**3. Everyone else stops growing.** Strong mid-level and junior engineers join wanting hard problems. When the same person grabs every critical incident and architecture call, the rest of the team gets relegated to peripheral tickets. The ambitious ones leave within a year. The ones who stay stop taking ownership because they have been trained to wait for the rescue.

> A team that requires heroics to hit its goals is not a disciplined team. It is an under-instrumented system borrowing reliability from someone's sleep schedule.

## Why Management Accidentally Manufactures Heroes

It is tempting to blame the individual engineer. Almost every time I have looked closely, though, leadership created the incentive structure that built the hero.

Look at what actually gets celebrated in all-hands meetings, performance calibrations, and Slack channels.

| Behavior | Visibility | Typical Org Reaction | Long-Term Effect |
| --- | --- | --- | --- |
| Staying up until 3 AM to patch a cascading outage | Very high | Public praise, "above and beyond" bonus | Trains team to value rescues over prevention |
| Adding an idempotency guard that prevents the outage | Nearly zero | Unnoticed because nothing broke | Eliminates an entire class of incidents |
| Solving a hairy bug solo in a private branch | High | Seen as decisive, fast ownership | Concentrates context in one head |
| Writing a clear runbook and pairing a teammate through the fix | Low | Looks slower on this week's sprint board | Multiplies the team's permanent capacity |

If you give spot bonuses to firefighters and ignore the person who installed sprinklers, you will never run out of fires.

I fell into this trap myself during hyper-growth. When product roadmaps are aggressive and hiring is racing to keep up, praising the person who "just got it done" is effortless. Asking *why* only one person could fix it, and *what* we are going to pause next sprint so two more engineers can run that system cold, takes deliberate friction.

## Measuring Leaders by How Little They Have to Intervene

The biggest mindset shift in my own leadership came when I stopped measuring senior engineers and engineering managers by how many crises they personally solved, and started measuring them by how boring their systems became.

In practice, that meant changing four concrete mechanisms.

### Make the Rescue Visible as a System Bug

Whenever an incident required a specific person to wake up and run magic commands from memory, we started treating *that dependency itself* as a P1 follow-up item — right alongside the root technical bug.

The incident is not closed when the service recovers. It is closed when the alert links to a runbook, the recovery action is scriptable or automated, and someone who was *not* the author can execute it without calling anyone.

### Force Knowledge Transfer Before Anyone Leaves

Waiting for a two-week notice period to transfer context is theater. By the time someone resigns, their mind is already halfway out the door, and nobody remembers the subtle edge cases from eighteen months ago.

A much cleaner test is what I call the **two-week offline rule**: every critical service should be able to survive its primary author taking two completely disconnected weeks off. If the team panics at the thought of someone turning off Slack for fourteen days, you just discovered your highest-priority engineering work.

### Rewrite the Promotion Rubric Around Multiplication

If staff and principal promotions only look at "led the biggest solo technical rewrite," you are explicitly telling your best people to hoard complexity.

Real seniority at scale looks different:

- **Deleting complexity** instead of adding clever layers only you understand.
- **Unblocking five engineers** through better tooling, clearer boundaries, or sharper reviews rather than out-coding them individually.
- **Raising the floor of on-call sanity** so junior engineers can deploy safely on a Tuesday afternoon without praying.
- **Leaving a system easier to change** than you found it.

### Protect Unsexy Work on the Roadmap

Engineers do not skip documentation, automated rollbacks, or clean observability because they are lazy. They skip them because product pressure consumes 100% of every sprint, and nobody gave them explicit air cover.

When I built my own self-hosted stack later — [Caddy Edge](../../p/caddy-edge/) and the [Logging Stack](../../p/logging/) — I enforced the exact same discipline on a team of one. Every site config is four lines and validated in CI before deploy. Every container's logs flow automatically into Loki without touching app code. If future-me at 11 PM has to remember custom Nginx flags or SSH into a box to grep stdout, I built the system wrong.

## The Hardest Conversation Is With the Hero

Changing systems is straightforward compared to sitting down with a genuinely talented engineer who has been praised for years for being the rescuer — and telling them that the job has changed.

Some heroes genuinely want to grow into multipliers. Once you make it clear that their next level depends on making *three other people* capable of owning their domain, they lean in. They discover that teaching, designing cleaner abstractions, and stepping back from the 2 AM pager is actually a relief.

Others do not want to give up the spotlight. Their identity and organizational leverage are tied to being the only person who holds the keys. Keeping someone who actively resists shared ownership is one of the most expensive mistakes an engineering leader can make, no matter how fast they write code.

## Where I Am Still Uncertain

There is a real failure mode on the opposite side of this philosophy, and I have brushed against it too.

In very early zero-to-one work — a brand-new product before product-market fit, or a three-person team racing to prove whether an idea should exist at all — over-indexing on process, committees, and premature runbooks can kill momentum completely. Sometimes a single obsessed builder *should* lock in and ship the v1 end to end without five consensus meetings.

The hard judgment call is timing the transition. Heroic individual execution is a reasonable seed-stage tactic; it is a terrible scaling architecture. Most organizations miss the inflection point by twelve to eighteen months — keeping the early-stage reflex long after the team has grown past twenty engineers and the cost of fragility has quietly overtaken the speed of solo work.

I still do not have a neat formula for the exact headcount where you flip the switch. My rough heuristic now is simpler: the moment another engineer hesitates to touch a critical module because "only X really knows how it works," you are already late.
