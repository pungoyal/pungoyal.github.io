---
order: 4
slug: architecture-as-a-cost-center
title: "Architecture Is a Cost Center, Not a Feature"
subtitle: "After years of scaling large systems — and returning to building products hands-on — the best technical insight I have kept is unglamorous: every layer, dependency, and abstraction is ongoing rent."
summary: "Lessons on premature microservices, dependency bloat, ontology-first domain modeling, and why boring, compact architectures outlast clever ones."
category: "Architecture & Craft"
accent: "cobalt"
tags: ["Architecture", "Zero Bloat", "Ontology", "Software Craft"]
signoff: "Puneet Goyal likes clean abstractions almost as much as he likes deleting unnecessary ones."
---

Engineers love architecture because architecture is where the intellectually interesting problems live. Distributed consensus, event buses, pluggable micro-frontends, service meshes — these are genuinely fun to design on a whiteboard.

Customers do not pay for any of it.

One of the hardest-earned lessons of my career is framing architecture properly: **architecture is a cost center, not a feature.** Its only job is to make the product reliable, safe, and cheap to change over the next twelve to thirty-six months. Every moving part beyond what your actual problem demands is recurring rent you pay in build times, cognitive load, on-call incidents, and onboarding friction.

## The Premature Complexity Tax

Across teams I have led and advised, the most common architectural mistake is rarely under-engineering. It is building for an imagined future scale that arrives two years later — or never arrives at all — while starving today's product of simplicity.

Three failure modes repeat constantly:

**Splitting a monolith before your boundaries are stable.** A network call is not a free function call. The moment you turn an in-process module into a separate microservice, you inherit partial failures, distributed tracing, versioned schemas, cascading timeouts, and cross-repo deploys. Microservices solve an *organizational* scaling problem (dozens of teams stepping on each other's deploys), not a day-one code cleanliness problem. Splitting a messy domain across five services does not clean up the domain — it just turns a local monolith into a distributed one.

**Abstracting on the first use case.** I have built "extensible workflow engines" for a business that had one workflow, and "pluggable provider interfaces" for a product with one provider. The abstraction almost always hardcodes the wrong seam because you do not actually know what varies until you have seen multiple real cases. My rule now is strict: **wait for three concrete use cases before generalizing.** One is a feature. Two might be coincidence. Three shows you the real shape of the abstraction.

**Choosing distributed when concurrent would do.** Teams reach for Kafka, Kubernetes, and multi-region setups for workloads that a single well-indexed Postgres instance and an in-process worker queue would handle without breaking a sweat. The distributed stack looks impressive in a conference talk. The single-host stack lets two engineers ship three times faster and debug production in five minutes.

## What Returning to Hands-On Building Reinforced

Over the last couple of years, building and shipping my own products end to end under `vaari.dev` stripped away every excuse for accidental complexity. When you are the architect, the implementer, *and* the only person on call, bloat hurts immediately.

So I started setting brutal constraints on every project — and watching how much cleaner the software got because of them:

| Project | Deliberate Constraint | Architectural Payoff |
| --- | --- | --- |
| [Aangan](../../p/aangan/) | Pure Java Android TV APK, ~150 KB, zero SDKs | Instant launch, zero background CPU, runs across Android TV 9 to Google TV 16 |
| [Hexfield](../../p/hexfield/) | Pure Python 3.11 stdlib + vanilla HTML/CSS/JS, 0 runtime deps | Zero `node_modules` rot, zero build step, identical local CLI and live server |
| [Poker](../../p/poker/) | Deterministic Rust engine compiled to WebAssembly | 100% offline client-side compute, zero server bill, instant EV evaluation |
| [Kite CLI](../../p/kite-cli/) | CI-enforced ~10 direct dependencies | Tiny supply-chain surface, auditable code, fast installs |
| [Caddy Edge](../../p/caddy-edge/) | 4-line site file per Docker app, zero host ports | One ARM64 Linux box hosts everything with auto-TLS and zero Nginx sprawl |

None of those constraints were nostalgia or minimalism for aesthetics. Every dependency you do not add is a CVE you never patch, a breaking upgrade you never migrate on a weekend, and a black box you never have to debug at midnight.

> Every kilobyte, every dependency, and every running container should have to justify why it deserves to exist in production.

## Where Complexity *Does* Earn Its Keep: Domain Ontology

Being ruthless about infrastructure bloat does not mean writing sloppy, unstructured code. Quite the opposite: saving your complexity budget on plumbing lets you spend it where it actually matters — **the core domain model**.

The biggest mess in long-lived business applications rarely comes from the database or framework. It comes from state leaking everywhere: half-updated rows, five different endpoints mutating the same entity with subtly different rules, and business invariants enforced only in UI buttons.

When I built [AlphaDesk](../../p/alphadesk/) — where real Indian mutual fund holdings, external analyst calls, open positions, broker orders, and user risk budgets interact — I chose an **ontology-first core**:

```text
External inputs (Telegram posts, TradingView alerts, Zerodha fills, UI taps)
                              │
                              ▼
             ┌────────────────────────────────┐
             │   Single Audited Action Path   │  ◀── validates invariants,
             │   (closed domain transitions)  │      sizes risk, writes audit log
             └────────────────────────────────┘
                              │
                              ▼
    Closed Domain Objects: Recommendation · Position · Order · Book · Member
```

Instead of letting random controllers or cron jobs mutate rows directly, every state transition passes through one explicit, audited action path over a closed set of domain objects.

The payoff compounds over months. When a bug happens, there is only one door state could have walked through. When you add a new interface — a web desk, a Telegram alert, or an MCP tool — it cannot accidentally bypass risk caps or leave an order orphaned. Complexity at the *domain invariant* layer pays dividends forever; complexity at the *infrastructure glue* layer charges interest forever.

## Optimize for Reads First, and Keep Docs Coupled to Code

Two smaller architectural habits have saved me an unreasonable amount of time:

**Look at reads before obsessing over writes.** Most engineering debates gravitate toward write throughput because write-path concurrency is sexy. Yet in the majority of real products I have operated, the bottleneck that actually degraded user experience was read-side queries, N+1 fetches, missing indexes, or uncached aggregations. Measure the read path before redesigning the write path.

**Make drift fail CI.** Architecture diagrams and documentation rot within weeks of being written because nothing breaks when they go stale. For [Pantry](../../p/pantry/), I wired the static site build check so CI literally fails if the documented behavior disagrees with the code. The same mindset applies to OpenAPI specs, database migrations, and dependency budgets: if an architectural invariant matters, put a cheap automated check in CI rather than a paragraph in a wiki nobody reads.

## The Opposite Failure Mode

It is easy to read all of this as "never split, never abstract, stay on a monolith forever." I have been burned by that side too.

Twice in my career, a team stayed on a tightly coupled monolith too long. Deployments turned into high-anxiety batch trains, unrelated teams stepped on the same migrations every week, and a broken test in one corner blocked releases for forty engineers. By the time we committed to extracting boundaries, the separation took triple the effort it would have taken a year earlier.

Under-investing in structure creates quiet, compounding drag just as surely as over-engineering does.

The honest takeaway is that good architecture is never a static religion — neither "microservices everywhere" nor "monolith forever." It is matching the shape of your system to the actual bottlenecks in front of you today, keeping seams clean inside the codebase so you *can* split later when real evidence demands it, and remembering that every week spent tending unnecessary infrastructure is a week stolen from the product.
