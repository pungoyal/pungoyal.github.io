---
order: 7
slug: expected-value-risk-and-games
title: "Expected Value, Position Sizing, and What Poker Teaches About Markets and Leadership"
subtitle: "Engineering leadership, Indian equity trading, poker, and multiplayer strategy games look like unrelated worlds until you realize they are all the same problem: making repeated decisions under incomplete information without blowing up."
summary: "Connecting poker's expected value and Bayesian range reading, hex-board trade incentives, rupee risk sizing, candle-close stops, and inversion across markets and leadership."
category: "Decisions & Risk"
accent: "gold"
tags: ["Expected Value", "Poker", "Markets", "Game Theory", "Risk"]
signoff: "Puneet Goyal folds most hands, sizes every risk before entry, and tries not to confuse a lucky outcome with a good decision."
disclaimer: "Note: Nothing here is financial or investment advice. These are personal frameworks from engineering systems and managing my own risk."
---

People sometimes ask why an engineering leader spends weekends building a Rust WebAssembly poker trainer, a beam-search Catan-style hex strategy game, and an Indian wealth and trading desk.

To me, they have always felt like variations of the exact same subject.

Whether you are scaling an engineering org, allocating capital in Indian equities and derivatives, negotiating a three-way trade on a hex board, or facing a river bet in No-Limit Hold'em, the underlying math is identical: **you have incomplete information, noisy feedback, other rational (and irrational) actors, and finite capital or trust.** Good players survive long enough for small edges to compound. Bad players confuse noise with skill and bet too big when they feel certain.

## Lesson 1: Separate Process Quality From Outcome (Stop Resulting)

Poker players have a great word for one of the most destructive cognitive biases in business and investing: **resulting** — judging the quality of a decision purely by how it turned out.

You can call all-in as a 20% underdog, spike a miracle river card, and drag the pot. That does not make the call good. Repeat it a hundred times and you go broke. Conversely, you can get your money in as an 80% favorite and lose two hands in a row. That does not mean you should abandon your strategy on hand three.

Engineering organizations and investors fall into resulting constantly:

- A team skips staging checks, pushes on Friday evening, nothing breaks, and everyone concludes the checks were unnecessary bureaucracy.
- An investor takes an oversized concentrated bet without a stop loss, catches a lucky macro rally, and walks away convinced their risk discipline was genius.
- A leader makes a thoughtful, well-researched product bet with asymmetric upside that fails due to an unpredictable market shift, and gets punished more harshly than the manager who played it safe and delivered nothing.

When I built [Poker](../../p/poker/), the entire user interface was designed to break resulting. Instead of just telling you whether you won or lost a hand, the action columns morph after every decision into an **in-place EV waterfall priced in percentage of pot**, showing exactly how much expected value your chosen line gained or bled relative to alternatives. Over time, it tracks your cross-session EV bleed per 100 hands and turns your costliest recurring leaks into focused drills.

You improve by auditing your *decisions*, not celebrating your lucky cards.

## Lesson 2: Play the Actual Opponent, Not an Abstract Textbook

Most poker solvers teach Game Theory Optimal (GTO) equilibrium — how to be unexploitable against a hypothetical superhuman opponent.

In real home games, nobody plays like a supercomputer. One friend calls way too wide because they hate folding top pair. Another over-bluffs every scary turn card. Playing rigid textbook equilibrium against an opponent with massive, repeatable leaks leaves enormous expected value on the table.

That is why Poker is built as an **exploitative** trainer. It gives you a live Bayesian street funnel, a 2D read compass (`Loose/Tight` × `Passive/Aggressive`), and a 13×13 hand grid color-coded by opponent response — plus a lab to fit custom bots from real logged tendencies. Every action the opponent takes updates your posterior distribution of their range.

The exact same principle applies in leadership and markets:

- **In organizations:** Importing a textbook playbook from Google or Netflix into a 40-person product team without reading the actual constraints, talent density, and bottlenecks in front of you is playing GTO against the wrong table.
- **In markets:** Knowing what *should* happen in an efficient-market textbook matters far less than observing actual flows, volatility regimes, tax drag, and hidden concentration in what you actually own.

## Lesson 3: Size the Risk Before You Fall in Love With the Trade

In both poker and equities, **position sizing kills more smart people than bad analysis.**

You can be right on direction 60% of the time and still blow up an account if your sizing is arbitrary — small bets on your winners, double-sized emotional revenge bets on your losers.

This is why every execution path in [AlphaDesk](../../p/alphadesk/) works backward from a fixed **rupee risk budget (`1R`)** rather than a gut-feel quantity:

```text
Step 1: Define max rupee loss you are willing to take on this setup (e.g., 1R)
Step 2: Define the invalidation level (stop) BEFORE entry
Step 3: Position size = floor( Rupee Risk Budget / |Entry - Stop| )
```

Notice what happens psychologically when sizing is mechanical:

1. A wider stop automatically shrinks your share count, so a volatile stock never silently takes 4x the risk of a calm one.
2. You know your exact rupee downside before clicking confirm — eliminating panic decisions mid-candle.
3. Every outcome can be measured honestly in **R-multiples**, making post-mortems objective.

Two additional operational rules from real market scars also made it straight into AlphaDesk's engine:

- **Fire stops on candle closes, never intra-candle wicks** (paired with a wider broker-side backstop order for catastrophe protection). Intraday noise regularly hunts tight market stops only to reverse ten minutes later.
- **Price overnight gap risk explicitly.** A stop order does not protect you when a stock opens 8% lower at 9:15 AM. Looking at gap-cover options *before* market close — and seeing the actual cost of holding overnight risk — turns vague anxiety into clear arithmetic.

And on the long-term wealth side, the unglamorous math compounds hardest: looking through Indian mutual funds company-by-company exposes hidden stock overlap across five "diversified" funds, quantifies annual Direct-plan expense drag in actual rupees, and surfaces financial-year tax harvesting opportunities before March sneaks up. Boring compounding beats exciting speculation almost every year.

## Lesson 4: Multi-Party Incentives and the Table-Threat Problem

Two-player games (like heads-up poker) are pure zero-sum math. Three-to-six player games — like Catan or [Hexfield](../../p/hexfield/) — introduce something much closer to real corporate and startup life: **coalitions, reputation, and asymmetric trades.**

While writing the beam-search negotiating bots for Hexfield, two insights jumped straight off the board and matched everything I had seen in executive rooms:

**1. A trade that gives you `+1` and gives the leader `+1` is a bad trade.** Beginners evaluate trades purely in isolation ("I got wheat I needed, great!"). Strong players — and strong operators — ask *who gains more relative to the table* and whether a locally beneficial deal hands a competitor an insurmountable lead.

**2. Being visibly ahead changes how everyone plays against you.** In a six-player hex game, the moment you jump out in front with an obvious lead, every remaining player quietly stops trading with you and points every robber at your best tile. In organizations and markets, premature signaling attracts friction before your moat is locked in. Sometimes the strongest play is building compounding production quietly until your closing turn is already inevitable.

## Lesson 5: Invert First — Survive Before Optimizing

Charlie Munger borrowed Jacobi's line — *"invert, always invert"* — and it remains the cleanest decision filter I know across every domain.

Instead of asking only "how do I make this project succeed?" or "how do I maximize returns this year?", start by listing the five ways this completely blows up, and engineer those out first:

| Domain | Naive Optimization | Inversion Check (How Do I Die?) |
| --- | --- | --- |
| Engineering Org | Maximize sprint feature output | Bus factor of 1, unreviewed deploys, hero burnout |
| Trading & Wealth | Chase highest raw win rate | Oversized loser, overnight gap blowup, hidden fund overlap & fee drag |
| Software Architecture | Build the most impressive stack | Dependency rot, unmaintainable microservices, silent duplicate writes |
| Poker | Play flashy hero calls | Tilting after a bad beat, ignoring opponent range shifts, bankroll ruin |

In any compounding system — career reputation, engineering culture, or personal capital — **avoiding zero is worth far more than squeezing an extra 10% at the top.** Multiply any ten-year winning streak by zero once, and you are back at the start.

## What Keeps Me Honest

Frameworks like expected value, Bayesian updating, and inversion sound clean when written down in an essay. Living by them in real time is dramatically harder.

When a production outage is roaring, or a market position gaps against you at the open, or you have been card-dead for forty minutes at a poker table, your nervous system does not naturally think in probabilities. It wants certainty, relief, and action *right now*.

That is ultimately why I keep building software tools around my own mental models — coaches, risk calculators, EV waterfalls, confirm gates, and pre-open briefs. Not because I think software replaces judgment, but because I know how easily human judgment degrades under stress. Writing the rules down in calm moments — and letting clean systems enforce them when emotions run hot — is the closest thing to an unfair advantage I have found.
