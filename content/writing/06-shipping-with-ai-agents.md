---
order: 6
slug: shipping-with-ai-agents
title: "AI Coding Agents Changed What the Hard Part of Engineering Is"
subtitle: "Writing code used to be the bottleneck. Now generating plausible code is nearly free — which makes problem framing, domain invariants, verification loops, and observability the whole game."
summary: "Field notes from building real products with AI coding agents and production LLMs: where agents accelerate dramatically, where they fail silently, and the guardrails that make them trustworthy."
category: "AI in Production"
accent: "ember"
tags: ["AI Agents", "MCP", "LLM Verification", "Engineering Velocity"]
signoff: "Puneet Goyal ships faster with coding agents than at any point in his career — mostly because he trusts their output less and his CI checks more."
---

Two years ago, most discussions about AI in engineering were binary: either "AI is going to replace every software engineer next quarter" or "it is just fancy autocomplete that writes buggy boilerplate."

Both takes missed what actually happened on the ground.

Using AI coding agents every day to ship real production software — web apps, Rust WebAssembly engines, Java APKs, TypeScript CLIs, Docker infrastructure — changed my velocity dramatically. More importantly, it inverted *which* engineering skills matter most.

Typing syntax is no longer the scarce resource. **Knowing what should exist, defining invariants that cannot break, and verifying reality after every change** is now almost the entire job.

## Where Agents Excel — and Where They Quietly Lie

If you treat a coding agent like a junior teammate who writes fast, never gets tired, and occasionally hallucinates with complete confidence, its strengths and failure modes become predictable.

Where agents consistently deliver 5x–10x leverage:

- **Cross-stack execution.** Moving fluidly between TypeScript, Python, Rust, Java, shell scripts, and GitHub Actions without spending two days remembering boilerplate syntax for a language you touched six months ago.
- **Exhaustive refactors and test scaffolding.** Updating thirty call sites cleanly, writing property-based edge-case tests, or auditing every error path to ensure secrets never leak into logs.
- **Rapid prototyping of real UI and tooling.** Getting from a rough mental model to a working, clickable prototype in an afternoon so you can react to real software instead of arguing over static mockups.

Where agents quietly hurt you if you stop paying attention:

- **Plausible-looking abstractions.** Left unguided, agents love inventing unnecessary helper layers, wrapper classes, and defensive fallbacks that swallow real errors instead of surfacing them.
- **Sycophantic agreement.** Ask an agent "should we add a cache here?" and it will happily agree and write 200 lines of cache invalidation bugs — even when a single SQL index would have solved the problem in two lines.
- **Silent drift between code, config, and docs.** An agent will cleanly refactor a flag name in one file while leaving deployment scripts, README examples, or edge rules pointing to the old contract unless something automated catches it.

> The faster code becomes to generate, the more expensive weak review discipline becomes. Velocity without verification just lets you ship technical debt at machine speed.

## Closing the Loop: Giving Agents Safe Eyes on Production

For months, one of the clumsiest bottlenecks in my own workflow was post-deploy verification. An agent could write the feature, pass local tests, push a PR, watch CI go green, and deploy — and then go completely blind the moment the container started running on the server.

Giving an AI agent SSH access to a live Linux host is a terrible idea. Letting it stay blind to production logs wastes half the value of the loop.

So I built the [Logging Stack](../../p/logging/) specifically around a **read-only agent observability boundary**:

```text
Every Docker container ──▶ docker.sock ──▶ Grafana Alloy ──▶ Loki (internal)
                                                                │
                              ┌─────────────────────────────────┴────────────────────────┐
                              ▼                                                          ▼
                     Grafana UI (humans)                                  mcp-grafana (AI agents)
                                                                          6 read-only LogQL tools
                                                                          Dual-token auth · Origin 403
                                                                          SSRF header stripped at Edge
```

With zero changes to any application codebase, Alloy tails every container and indexes `compose_project`, `service_name`, and detected log levels. Right after a deploy, a coding agent can query live production error rates, patterns, and startup logs across AlphaDesk, Souvenir, Hexfield, and Pantry through six strictly read-only MCP tools — without ever holding shell access or write credentials.

That single architectural boundary turned "deploy and hope" into "deploy, inspect real logs, confirm zero regressions, then report done."

## Production LLMs: Designing for Ambiguity Instead of Hoping for Accuracy

Using LLMs *inside* a product is a completely different discipline from using them to write code.

In a consumer or financial product, an LLM that is right 94% of the time and confidently fabricates the remaining 6% is unusable if it triggers real-world side effects.

Two patterns have worked reliably for me in production:

### 1. Dual-Model Consensus With an Explicit Escape Hatch

In [AlphaDesk](../../p/alphadesk/), external analyst Telegram posts are notoriously messy: shorthand tickers, partial exits, edits, Hindi-English phrasing, and ambiguous stop updates. Feeding a message to one model and trusting the parsed JSON to trigger risk-sized trade alerts is asking for trouble.

Instead, AlphaDesk runs **two independent models** against each analyst post and the currently open calls. Both models must agree on the structured interpretation before a call is filed automatically. If they disagree — or if any required field is ambiguous — the system does *not* guess or pick the higher-confidence hallucination. It drops the post straight into a **Drafts** queue with the exact reason attached for human inspection.

### 2. Constrained Tool Execution With Deterministic Verification

In [Pantry](../../p/pantry/), local server-side Whisper transcribes Hinglish voice notes (and deletes the audio immediately), Claude parses intent and cart edits (`"aadha kilo paneer"`, `"bread hata do"`), and Zepto's MCP server executes search and cart operations.

The critical design choice is **where the LLM stops.** Claude is great at turning messy natural language into structured shopping intent. Claude is *never* trusted to decide whether the final bill is safe to pay. Deterministic Python code verifies every single item, quantity, pack-size optimization, delivery address, and household daily spend limit before touching the checkout ledger.

| Layer | Best Tool | Why |
| --- | --- | --- |
| Unstructured natural language & fuzzy edits | LLM | Excels at Hinglish, shorthand, context resolution |
| Consensus / ambiguity detection | Dual independent LLMs | Catches single-model hallucinations before they act |
| Money, risk caps, order ledgers, bill checks | Deterministic code + DB constraints | Zero variance, unit-testable, auditable |
| Production verification | Read-only MCP observability + CI checks | Ground truth over hopeful assumptions |

## What This Changes for Engineering Leaders

If you lead an engineering team today, the worst thing you can do is measure AI adoption by "percentage of lines written by AI." That is Goodhart's Law on steroids — it rewards verbose, unreviewed code dumps.

The teams actually compounding with AI right now are doing four much quieter things:

1. **Investing heavily in fast, deterministic CI and integration tests.** When agents can iterate against a 30-second test suite and real browser E2E checks (like two-tab Playwright WebRTC tests in [Vesper](../../p/vesper/)), their output quality jumps by an order of magnitude.
2. **Enforcing minimal code and strict invariants.** Pushing back on bloated PRs, enforcing dependency budgets, and keeping domain state transitions behind a single audited path.
3. **Encoding institutional lessons into repo instructions and checks.** Whenever an agent (or human) hits a non-obvious trap once, turn it into a check or explicit invariant so the same class of mistake never repeats.
4. **Raising the bar on product taste and problem definition.** When implementation speed increases 5x, building the *wrong* thing just happens five times faster. Senior judgment — deciding what *not* to build, spotting subtle edge cases, caring deeply about user feel — became more valuable, not less.

## What I Still Do Not Know

I am genuinely uncertain how junior engineer career progression works five years from now.

My generation built debugging intuition by spending painful nights fighting stack traces, memory leaks, and broken SQL queries by hand. When an agent resolves the first eight layers of friction automatically, junior engineers ship much more on day one — yet risk accumulating shallow intuition unless teams deliberately create space for them to understand systems from first principles.

I do not have a settled answer for that yet. What I do know is that the engineers who thrive in this era are not the ones who resist agents or blindly delegate to them. They are the ones who keep their hands close enough to the metal to spot a subtle flaw in ten seconds — and use agents to turn a one-person or small-team studio into something that previously required a department.
