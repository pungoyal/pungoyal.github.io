---
order: 5
slug: privacy-and-safety-by-architecture
title: "Privacy and Safety Are Architectural Decisions, Not Policy Docs"
subtitle: "Promises like 'we never read your messages' or 'be careful when placing trades' break the first time a timeout, log line, or hurried engineer gets in the way. The only reliable safeguard is designing the failure mode out of existence."
summary: "Why non-idempotent money-moving APIs, client-side zero-knowledge E2EE, and zero-port container networking require structural guarantees rather than best-effort policies."
category: "Architecture & Craft"
accent: "emerald"
tags: ["Security", "E2EE", "Fintech Safety", "Infrastructure"]
signoff: "Puneet Goyal does not trust his own future tired self with unguarded write paths, and designs his software accordingly."
---

Every engineering team eventually writes a policy document that says things like "never log customer credentials," "do not duplicate payment requests," and "respect user privacy."

Policy documents do not run in production. Code runs in production.

One of the sharpest shifts in how I engineer software today — especially when touching real money, private group conversations, or home devices — is treating both **safety** and **privacy** as hard architectural invariants rather than promises enforced by human vigilance. If the system makes the bad thing structurally impossible, you do not have to pray that everyone stays careful at 11 PM on a Friday.

## Money-Moving Systems: Never Blindly Retry an Ambiguous Timeout

The single most dangerous bug pattern in fintech and commerce integrations is deceptively innocent: wrapping a write request in a generic retry loop.

Read requests are cheap to retry. Write requests against external brokers, payment rails, or delivery checkouts are often *not* idempotent. When a network call times out between your server and an exchange or merchant API, you do not know whether the request never arrived or whether it succeeded and only the response dropped on the way back.

Retrying blindly on a timeout is how software buys twice the shares or orders two carts of groceries.

I ran directly into this across three different products, and solved it with structural guardrails in every one:

### 1. Reconcile Before Acting ([Kite CLI](../../p/kite-cli/))

Zerodha's Kite Connect API does not support native client idempotency keys on order placement. So in `kite-cli`, write retries are simply disallowed.

Instead, every order carries a unique client tag. If an order request times out ambiguously, the client does not blindly re-submit — it queries the live orderbook for that tag to reconcile ground truth first. On top of that, anything that moves money passes through:

- A `--dry-run` preview path showing the resolved contract, lot size, and exact computed rupee value.
- Hard per-order value caps and a global kill switch.
- Non-bypassable confirmations before live execution.
- Secrets locked in the OS keyring (rejected outright as CLI flags, and proven scrubbed from errors, logs, and stack traces by automated unit tests).

### 2. Pre-Write Order Ledgers and Line-by-Line Verification ([Pantry](../../p/pantry/))

When I built Pantry — a Hinglish voice-first Telegram bot that orders household groceries from Zepto via MCP — the obvious failure mode was a flaky network call or an LLM misunderstanding `"do anda"` and checking out the wrong cart.

So the checkout path enforces three structural stops:

1. **Line-by-line bill verification:** Before paying, Pantry verifies every single item, quantity, saved address, and household daily spend cap against the actual live cart.
2. **Pre-write order ledger:** An intent record is written *before* the external checkout call. If anything interrupts mid-flight, Pantry reconciles against order history instead of silently re-ordering.
3. **Bounded payment rails:** It pays only from a capped Zepto wallet or cash on delivery — never a stored credit card.

### 3. Progressive Trust Ladders ([AlphaDesk](../../p/alphadesk/))

With trading automation, asking a user to hand over autonomous execution permissions on day one is terrible design — and dangerous. AlphaDesk separates permissions into a strict four-step control ladder:

```text
Step 1: Signed in (portfolio & research only)
   │
   ▼
Step 2: Broker linked read-only (look-through, overlap, fee drag, tax clarity)
   │
   ▼
Step 3: Explicit confirm per order (risk-sized ticket, user taps approve)
   │
   ▼
Step 4: Book-by-book autopilot (strict per-book rupee cap + candle-close stop + broker backstop)
```

Even at Step 4, the system never holds user funds, never gives investment advice, and backs up candle-close stop logic with a real broker-side backstop order in case the server goes dark mid-session.

## Privacy by Architecture: Do Not Collect What You Cannot Leak

Most modern consumer software collects plaintext user data on central servers by default, then hires legal and security teams to promise nobody will ever abuse or breach it.

A dramatically simpler security posture is **holding zero plaintext in the first place.** You cannot accidentally leak, log, get subpoenaed for, or mine data your server never possessed.

When building consumer apps under `vaari.dev`, I pushed this principle as far as the product physics allowed:

**[Souvenir](../../p/souvenir/)** handles private friend-trip predictions, shared multi-currency bills, and live street translations. Instead of trusting my own Postgres database with trip histories, every call, bill, reaction, and saved phrase is sealed on the user's phone with AES-256-GCM into an append-only encrypted event log. Rules replay deterministically on every member's device. Keyring backups use WebAuthn passkey PRF encryption, and member key rotation happens inside the encrypted log itself. The server stores literally **0 bytes of plaintext** — and zero conversation transcripts from the street interpreter.

**[Vesper](../../p/vesper/)** pushes the model further for anonymous stranger conversations:

- Idle tabs open zero WebSockets.
- Once two people match, browsers exchange non-extractable ECDH P-256 keys inside WebRTC DTLS, derive an AES-256-GCM session key via HKDF-SHA256, display a 4-emoji + 8-hex SAS code to verify against MITM, pad every frame to 256-byte buckets to mask message length, and **drop the signaling WebSocket completely**.
- Burn-after-reading notes live exclusively in volatile server RAM under a per-boot AES-256-GCM key, with an atomic pop-and-burn exchange that makes self-delivery impossible.
- The container runs read-only with `cap_drop: ALL` and zero volumes, and Caddy Edge skips access logs for Vesper so IP addresses are never written to disk.

**[Aangan](../../p/aangan/)** brings the same mindset to the living room TV. Modern Android TV home screens are ad billboards disguised as launchers. Aangan ships as a ~150 KB pure Java APK with zero accounts, zero analytics, and no location permission. When you open Settings to configure your city or family birthdays, the TV briefly serves a local-LAN web page behind a fresh one-time secret via QR code — and shuts it down the moment you leave Settings.

## Defense in Depth on Self-Hosted Infrastructure

The same architectural rule applies to infrastructure. Relying on "nobody will guess this port" or "I will remember to lock down the firewall" eventually fails.

On my ARM64 Linux host:

- Every application container joins an internal Docker network behind [Caddy Edge](../../p/caddy-edge/) with **zero `ports:` bindings published on the host**. Apps literally cannot collide on ports or leak directly to the public internet.
- Every Caddy config change is validated in CI before atomic reload over SSH, and every hosted app inherits hardened CSP, HSTS, frame, and referrer headers in one line.
- For the [Logging Stack](../../p/logging/) — which exposes read-only Loki queries to AI coding agents over MCP — access requires dual headers (a shared bearer gate plus a per-agent Grafana Viewer token), rejects browser `Origin` headers with `403`, and strips `X-Grafana-URL` at Caddy Edge to kill SSRF vectors at the ingress layer.
- Packages like `kite-cli` ship exclusively from CI using npm Trusted Publishing (OIDC provenance) rather than long-lived static publish tokens sitting in someone's laptop or CI secrets.

## The Honest Cost of Building This Way

Zero-knowledge encryption and strict safety rails are not free. Anyone who tells you they have zero downsides has not shipped them to real users.

End-to-end encryption makes password recovery, server-side search, cross-device sync, and customer support noticeably harder. When a user loses their passkey or device in a truly zero-knowledge system, you genuinely cannot reset their data for them — that is the entire mathematical guarantee. Debugging an issue inside encrypted client-side state takes more thought than running a `SELECT` query against production Postgres.

Similarly, strict order confirmations and non-retried write paths occasionally mean a user has to manually confirm or re-initiate a leg that a reckless auto-retry would have silently pushed through.

I will take that trade ten times out of ten. Friction that users can see is infinitely cheaper than silent data leaks or duplicate real-money fills that destroy trust overnight.
