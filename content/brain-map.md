# Puneet's Brain Map — Career Learnings & Essay Backlog

A living map of topics, mental models, shipped work, and open prompts for `/writing/`.
Edit directly: flip statuses, add raw bullets under any pillar, add new pillars, or delete what doesn't feel worth writing.

**Status tags**
- `[written]` — already drafted in `content/writing/`
- `[next]` — high-signal topic grounded in your work, ready to write next
- `[idea]` — interesting angle or deeper cut worth considering
- `[?]` — open prompt where only you know the real story or preference

---

## 1. Engineering Leadership & Scaling Orgs

- `[written]` **Systems over hero culture** — bus factor of 1, 2-week offline rule, measuring leaders by how little they intervene (`01-systems-over-heroes.md`)
- `[written]` **Hiring as a product funnel** — candidate as user, debugging real code over whiteboard theater, calibrating rounds (`02-hiring-as-a-product-funnel.md`)
- `[written]` **Goodhart's Law & incentives** — why bonus-tied metrics break, counter-metrics, diagnostic vs target KPIs (`03-goodharts-law-and-incentives.md`)
- `[next]` **Navigating hyper-growth & post-merger transitions** — lessons from Gojek / GoTo scale: preserving speed, standards, and sanity as orgs grow into the thousands
- `[next]` **Engineering brand as a recruiting moat** — real technical writing, talks, and open-source craft vs corporate PR
- `[idea]` **Returning to hands-on building after executive leadership** — what stays sharp, what atrophies, and what you see differently once you carry your own pager again
- `[?]` **Hardest people or org call you've made** — letting go of a strong performer, re-orging a team, or pushing back on leadership
- `[?]` **Early career chapters (pre-Gojek)** — formative mistakes, mentors, or inflection points that shaped your engineering bar

## 2. Software Architecture & Zero-Bloat Craft

- `[written]` **Architecture as a cost center** — premature microservices, rule of three, boring tech vs complexity tax (`04-architecture-as-a-cost-center.md`)
- `[written]` **Privacy & safety by architecture** — non-idempotent money writes, client-side E2EE, progressive trust ladders (`05-privacy-and-safety-by-architecture.md`)
- `[next]` **Ontology-first domain design** — closed domain objects and a single audited mutation path (AlphaDesk)
- `[next]` **The ~150 KB philosophy** — ruthless size and dependency budgets (Aangan pure Java APK, Hexfield zero-dep Python, Kite CLI ~10 CI-enforced deps)
- `[next]` **Local-first & client-side compute** — Rust WASM offline engines (Poker), AES-256-GCM event-log replay (Souvenir), WebRTC P2P signaling drop-off (Vesper)
- `[idea]` **Self-hosting without DevOps misery** — one ARM64 Linux box, Caddy Edge 4-line site files, zero host ports, cookieless Umami analytics
- `[idea]` **Coupling docs, configs & supply chain to CI** — OIDC npm publishing, OpenSSF Scorecard, failing CI when docs disagree with code (Pantry)
- `[?]` **Worst production outage or rewrite scar** — a specific system failure that permanently changed how you design software

## 3. AI in Production & Coding Agents

- `[written]` **AI coding agents shifted the bottleneck** — from typing code to specs, invariants, verification loops, and review discipline (`06-shipping-with-ai-agents.md`)
- `[next]` **Safe agent observability** — giving coding agents read-only Loki LogQL over MCP with dual-token auth and SSRF stripping instead of SSH (Logging Stack)
- `[next]` **Making probabilistic LLMs safe around money** — dual-LLM independent consensus + Drafts fallback (AlphaDesk); deterministic bill verification (Pantry)
- `[next]` **Personal AI infrastructure & multi-agent workflows** — self-hosted agent tooling, `agent-factory`, `openclaw`, disciplined repo rules and CI loops
- `[idea]` **Voice-first Hinglish UX for Indian households** — local Whisper + Claude + Zepto MCP (Pantry)
- `[idea]` **How junior engineers build first-principles intuition in an agentic world** — where the old debugging ladder broke and what replaces it
- `[?]` **Where AI completely failed you in production** — concrete cases where you ripped an LLM out and replaced it with deterministic code

## 4. Markets, Trading & Systematic Risk

- `[written]` **Expected value, 1R rupee sizing, candle-close stops & gap cover** — connecting poker, markets, and risk rules (`07-expected-value-risk-and-games.md`)
- `[next]` **Indian mutual fund look-through reality** — exposing hidden stock overlap across funds, annual Direct-plan fee drag, AMC monthly buys/sells, FY tax harvesting
- `[next]` **Scoring external trading signals honestly** — why raw win-rate streaks lie and why lower-confidence-bound average R separates edge from luck
- `[next]` **Systematic options & theta harvesting** — lessons from `golden-theta` / `theta-miner`: selling volatility, tail risk, and when theta works vs blows up
- `[next]` **Automating retail broker workflows safely** — Kite Connect v3, headless auth trade-offs (`zerodha-auto-auth`), non-retried writes, kill switches
- `[idea]` **Gold, silver & macro hedging through an operator's risk lens** — portfolio insurance vs speculation
- `[?]` **Biggest trading or market mistake** — the loss that taught you the most durable rule

## 5. Capital Allocation, Investing & Optionality

- `[next]` **Running personal finances like a P&L** — cashflow, concentration risk, and decoupling your net worth from your employer's stock
- `[next]` **The optionality stack** — building resilience through code, capital, and reputation (not dogmatic FIRE)
- `[next]` **Operator angel investing in India** — backing early-stage fintech, payments, and platforms: how an engineering leader evaluates founders
- `[idea]` **The indie studio thesis (`vaari.dev`)** — why ship 10 focused products across consumer, fintech, games, TV, and infra
- `[?]` **Angel investing misses & surprises** — patterns from bets that worked vs wrote off
- `[?]` **Asymmetric career bets** — moments where you chose non-obvious risk over the safe corporate track

## 6. Games, Game Theory & Mental Models

- `[written]` **Poker & hex-board strategy as decision labs** — resulting vs EV, Bayesian exploitative play, multi-party trade dynamics (`07-expected-value-risk-and-games.md`)
- `[next]` **Second-order thinking & inversion** — avoiding zero before chasing +10% across orgs, architecture, and capital
- `[idea]` **Building AI coaches that actually teach** — EV waterfalls, leak drills, and miss reports (Poker & Hexfield) vs opaque win/loss feedback
- `[idea]` **Catan, 7 Wonders & corporate politics** — why table-threat perception and coalition incentives mirror executive alignment
- `[?]` **Favorite mental model you actually use weekly** — one that sounds simple but repeatedly saves you from bad calls

## 7. Product Craft & Consumer Design

- `[next]` **Designing against enshittification** — calm ad-free Android TV (Aangan), zero-account zero-log chat (Vesper), zero-tracker apps
- `[next]` **Building for real Indian context** — Hinglish voice notes, CPCB 36-hour AQI, hand-drawn Indian festivals, Zerodha & AMC disclosures
- `[idea]` **Zero-friction onboarding without accounts** — 1-link passkey joins (Souvenir), LAN QR phone config (Aangan), instant P2P sessions (Vesper)
- `[idea]` **How to actually finish what you start** — scoping tightly across 5 languages so projects ship instead of stalling at 80%
- `[?]` **Products you killed or shelved** — what didn't make the `vaari.dev` lineup and why

## 8. Life Systems, Learning & Personal Scope

- `[idea]` **Approaching a new sport as an engineer** — squash: deliberate practice, pattern recognition, and ego management
- `[idea]` **Systems thinking outside work** — applying reliability, energy budgets, and low-friction defaults to everyday life
- `[?]` **Personal vs professional scope on `vaari.dev`** — should `/writing/` stay strictly career, engineering, AI & markets, or include life/parenting/sport essays too?
- `[?]` **Your strongest contrarian takes** — 3–5 beliefs about Indian tech, engineering leadership, or markets that most peers disagree with
