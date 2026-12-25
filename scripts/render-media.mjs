import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const ROOT = path.resolve(import.meta.dirname, "..");
const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, "data/products.json"), "utf8"));
const { owner, products } = DATA;

const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

function imgDataUri(relPath) {
  const full = path.join(ROOT, relPath);
  const ext = path.extname(full).slice(1).toLowerCase();
  const mime = ext === "png" ? "image/png" : "image/jpeg";
  return `data:${mime};base64,${fs.readFileSync(full).toString("base64")}`;
}

const ACCENT = {
  ember: { solid: "#f97316", soft: "#fdba74", tint: "#23140b", glow: "rgba(249,115,22,0.34)" },
  cobalt: { solid: "#3b82f6", soft: "#93c5fd", tint: "#0e1a33", glow: "rgba(59,130,246,0.34)" },
  gold: { solid: "#fbbf24", soft: "#fde68a", tint: "#211909", glow: "rgba(251,191,36,0.30)" },
  emerald: { solid: "#10b981", soft: "#6ee7b7", tint: "#082118", glow: "rgba(16,185,129,0.32)" },
};

function ogShell(innerHtml, glow) {
  return `<!doctype html><html><head><meta charset="utf-8"/><style>
    * { box-sizing: border-box; }
    body {
      margin: 0; width: 1200px; height: 630px; overflow: hidden;
      background:
        radial-gradient(circle at 86% 14%, ${glow}, transparent 52%),
        radial-gradient(circle at 12% 88%, rgba(37,99,235,0.22), transparent 50%),
        #07090e;
      color: #f3f5f9;
      font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
      display: flex; align-items: center; justify-content: center;
      padding: 46px 56px;
    }
    /* Inner 80%+ safe-zone card so WhatsApp mobile edge crops never clip copy. */
    .frame {
      width: 100%; height: 100%;
      border-radius: 26px;
      border: 1.5px solid rgba(255,255,255,0.14);
      background: rgba(16,20,30,0.92);
      padding: 38px 44px;
      display: flex; flex-direction: column; justify-content: space-between;
    }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
  </style></head><body><div class="frame">${innerHtml}</div></body></html>`;
}

function homeOgHtml() {
  const alpha = imgDataUri("assets/shots/alphadesk.jpg");
  const souv = imgDataUri("assets/shots/souvenir.jpg");
  const hex = imgDataUri("assets/shots/hexfield.jpg");
  const aan = imgDataUri("assets/shots/aangan-diwali.jpg");
  return ogShell(
    `
    <div style="display:flex;justify-content:space-between;align-items:center">
      <div class="mono" style="font-size:17px;font-weight:700;letter-spacing:2px;color:#34d399;text-transform:uppercase">
        ● ${products.length} SHIPPED PRODUCTS · ${esc(owner.handle.toUpperCase())}
      </div>
      <div class="mono" style="font-size:16px;color:#9ca6ba">${esc(owner.siteUrl.replace("https://", ""))}</div>
    </div>
    <div style="display:grid;grid-template-columns:1.05fr 1fr;gap:28px;align-items:center;margin:10px 0">
      <div>
        <div style="font-size:54px;font-weight:800;line-height:1.02;letter-spacing:-0.03em">${esc(owner.name)}</div>
        <div style="margin-top:12px;font-size:21px;line-height:1.36;color:#a7b1c4">
          Wealth &amp; trading desks, E2EE consumer apps, strategy games, Android TV &amp; self-hosted infra.
        </div>
        <div class="mono" style="margin-top:16px;display:flex;flex-wrap:wrap;gap:7px;font-size:12.5px;font-weight:700;color:#f3f5f9">
          ${products
            .map(
              (p, i) =>
                `<span style="padding:4px 10px;border-radius:999px;background:${i === 0 ? "rgba(249,115,22,0.22)" : "rgba(255,255,255,0.08)"};border:1px solid ${i === 0 ? "rgba(249,115,22,0.55)" : "rgba(255,255,255,0.12)"};color:${i === 0 ? "#fdba74" : "#f3f5f9"}">${esc(p.name)}</span>`,
            )
            .join("")}
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <img src="${alpha}" style="width:100%;height:142px;object-fit:cover;object-position:top;border-radius:12px;border:1.5px solid rgba(249,115,22,0.5)"/>
        <img src="${souv}" style="width:100%;height:142px;object-fit:cover;object-position:top;border-radius:12px;border:1px solid rgba(255,255,255,0.15)"/>
        <img src="${hex}" style="width:100%;height:142px;object-fit:cover;object-position:top;border-radius:12px;border:1px solid rgba(255,255,255,0.15)"/>
        <img src="${aan}" style="width:100%;height:142px;object-fit:cover;object-position:top;border-radius:12px;border:1px solid rgba(255,255,255,0.15)"/>
      </div>
    </div>
    <div class="mono" style="display:flex;justify-content:space-between;border-top:1px dashed rgba(255,255,255,0.16);padding-top:14px;font-size:15px;color:#9ca6ba">
      <span>Rust · TypeScript · Java · Docker</span>
      <span style="color:#fdba74;font-weight:700">Zero bloat · Privacy by architecture</span>
    </div>`,
    "rgba(249,115,22,0.34)",
  );
}

function productOgHtml(p) {
  const a = ACCENT[p.accent] ?? ACCENT.cobalt;
  const footLeft = p.liveUrl
    ? p.liveUrl.replace("https://", "")
    : `${owner.siteUrl.replace("https://", "")}/p/${p.slug}/`;
  const right = p.screenshot
    ? `<img src="${imgDataUri(p.screenshot)}" style="width:100%;height:310px;object-fit:cover;object-position:top;border-radius:16px;border:1.5px solid rgba(255,255,255,0.16)"/>`
    : `<div class="mono" style="height:310px;border-radius:16px;border:1.5px solid rgba(255,255,255,0.14);background:#080b12;padding:24px;display:flex;flex-direction:column;justify-content:space-between;font-size:16px;line-height:1.55;color:#e6ebf5">
        <div style="color:${a.soft};font-weight:700">${esc(p.badge)}</div>
        <div>${p.features.map((f) => `<div style="margin-bottom:10px"><strong style="color:#fff">› ${esc(f.title)}:</strong> <span style="color:#a7b1c4">${esc(f.body.slice(0, 74))}…</span></div>`).join("")}</div>
        <div style="color:#34d399;font-size:14px">${esc(p.repoNote || footLeft)}</div>
      </div>`;

  return ogShell(
    `
    <div style="display:flex;justify-content:space-between;align-items:center">
      <div class="mono" style="font-size:16px;font-weight:700;letter-spacing:2px;color:${a.soft};text-transform:uppercase">
        ${esc(p.badge)}
      </div>
      <div class="mono" style="font-size:15px;color:#9ca6ba">${esc(owner.name)} · ${esc(owner.handle)}</div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1.05fr;gap:30px;align-items:center">
      <div>
        <div style="font-size:52px;font-weight:800;line-height:1.02;letter-spacing:-0.03em">${esc(p.name)}</div>
        <div style="margin-top:14px;font-size:21px;line-height:1.38;color:#a7b1c4">${esc(p.tagline)}</div>
        <div class="mono" style="margin-top:20px;display:flex;flex-wrap:wrap;gap:8px;font-size:13px;font-weight:700">
          ${p.tags.map((t) => `<span style="padding:5px 12px;border-radius:999px;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.14);color:#f3f5f9">${esc(t)}</span>`).join("")}
        </div>
      </div>
      <div>${right}</div>
    </div>
    <div class="mono" style="display:flex;justify-content:space-between;border-top:1px dashed rgba(255,255,255,0.16);padding-top:14px;font-size:15px;color:#9ca6ba">
      <span>${esc(footLeft)}</span>
      <span style="color:${a.soft};font-weight:700">Read 1-slide brief →</span>
    </div>`,
    a.glow,
  );
}

/* Bespoke high-contrast terminal / architecture diagrams for non-screenshot slides (zero duplicated prose). */
function deckToolVisual(p) {
  if (p.snippetKind === "kite") {
    return `
      <div class="win">
        <div class="win-bar">
          <div class="dots"><span class="dot r"></span><span class="dot y"></span><span class="dot g"></span></div>
          <span class="mono win-title">zsh — @pungoyal/kite-cli</span>
          <span class="mono win-badge" style="color:#6ee7b7">OS KEYRING</span>
        </div>
        <div class="term-body mono">
          <div><span class="t-dim">$</span> <span class="t-hi">kite holdings --json | jq '.[:2]'</span></div>
          <div class="term-row"><span>INFY  · 50 qty  · avg ₹1,412.00</span><span class="t-up">+₹7,477  (+10.6%)</span></div>
          <div class="term-row"><span>TCS   · 20 qty  · avg ₹3,980.00</span><span class="t-ember">-₹1,752   (-2.2%)</span></div>
          <div class="term-sep"></div>
          <div><span class="t-dim">$</span> <span class="t-hi">kite orders place NSE:INFY BUY 10 --limit 1550 --dry-run</span></div>
          <div class="term-card">
            <div><span class="t-blue">DRY-RUN</span>  NSE:INFY · BUY 10 shares @ ₹1,550 · value <span class="t-hi">₹15,500</span></div>
            <div class="t-dim">tag: kcli-9f4a21 · cap check: PASS (≤ ₹1,00,000) · kill switch: OFF</div>
            <div class="t-up">✓ Confirm resolved contract &amp; rupee value required before live send</div>
          </div>
        </div>
      </div>`;
  }
  if (p.snippetKind === "caddy") {
    return `
      <div class="win">
        <div class="win-bar">
          <div class="dots"><span class="dot r"></span><span class="dot y"></span><span class="dot g"></span></div>
          <span class="mono win-title">sites/alphadesk.caddy — private config repo</span>
          <span class="mono win-badge" style="color:#93c5fd">AUTO TLS</span>
        </div>
        <div class="term-body mono">
          <div class="caddy-split">
            <div class="code-col">
              <div class="t-dim"># 4 lines per hosted Docker app</div>
              <div style="margin-top:8px"><span class="t-blue">alphadesk.vaari.dev</span> {</div>
              <div>&nbsp;&nbsp;import <span class="t-up">hardened-app-policy</span> 10MB</div>
              <div>&nbsp;&nbsp;import app <span class="t-ember">alphadesk:3000</span></div>
              <div>}</div>
              <div class="t-dim" style="margin-top:12px"># Zero host ports published:</div>
              <div>networks: [<span class="t-up">edge</span>]</div>
            </div>
            <div class="pipe-col">
              <div class="pipe-step"><span class="pipe-n">01</span><span><strong>git push</strong> private site file</span></div>
              <div class="pipe-step"><span class="pipe-n">02</span><span><strong>CI validates</strong> full Caddyfile</span></div>
              <div class="pipe-step"><span class="pipe-n">03</span><span><strong>Atomic reload</strong> + auto HTTPS</span></div>
              <div class="pipe-step"><span class="pipe-n">04</span><span><strong>Zero exposed ports</strong> on host</span></div>
            </div>
          </div>
        </div>
      </div>`;
  }
  return `
    <div class="win">
      <div class="win-bar">
        <div class="dots"><span class="dot r"></span><span class="dot y"></span><span class="dot g"></span></div>
        <span class="mono win-title">ARM64 Docker Host — Zero-Change Observability &amp; Agent MCP</span>
        <span class="mono win-badge" style="color:#6ee7b7">READ-ONLY MCP</span>
      </div>
      <div class="term-body mono">
        <div class="arch-flow">
          <div class="flow-node"><span class="t-blue">docker.sock</span><small>every container</small></div>
          <div class="flow-arr">→</div>
          <div class="flow-node"><span class="t-hi">Grafana Alloy</span><small>labels + levels</small></div>
          <div class="flow-arr">→</div>
          <div class="flow-node flow-accent"><span class="t-up">Loki :3100</span><small>internal only</small></div>
        </div>
        <div class="arch-branch">
          <div class="branch-box">
            <div class="t-ember" style="font-weight:700">Grafana UI · Humans</div>
            <div class="t-dim" style="margin-top:4px">Dashboards, LogQL explore, bounded JSON log rotation</div>
          </div>
          <div class="branch-box branch-green">
            <div class="t-up" style="font-weight:700">mcp-grafana · AI Coding Agents</div>
            <div class="t-dim" style="margin-top:4px">6 read-only LogQL tools · dual-token auth · Origin 403 · SSRF header stripped</div>
          </div>
        </div>
      </div>
    </div>`;
}

function deckHtml() {
  const linkedinPath = owner.linkedin
    .replace(/^https?:\/\/(www\.)?linkedin\.com\//, "")
    .replace(/\/+$/, "");
  const ownerEmail = `${owner.emailParts.user}@${owner.emailParts.domain}`;
  const shotObjPos = {
    alphadesk: "top center",
    souvenir: "top center",
    vesper: "center 28%",
    hexfield: "top center",
    aangan: "top center",
    poker: "top center",
    pantry: "center 24%",
  };

  const coverMosaic = ["alphadesk", "souvenir", "vesper", "hexfield"].map((slug, idx) => {
    const prod = products.find((x) => x.slug === slug);
    const border = idx === 0 ? "#f97316" : "#2a344a";
    return `
      <div class="mosaic-item" style="border-color:${border}">
        <img src="${imgDataUri(prod.screenshot)}" style="object-position:${shotObjPos[slug] || "top center"}"/>
        <div class="mosaic-cap mono">${esc(prod.name)}</div>
      </div>`;
  });

  const cover = `
    <section class="slide cover" style="--accent:#f97316">
      <div class="top-row">
        <span class="pill pill-emerald">● ${products.length} SHIPPED PRODUCTS</span>
        <a class="mono link-pill" href="${esc(owner.siteUrl)}">${esc(owner.siteUrl.replace("https://", ""))} ↗</a>
      </div>

      <div class="cover-hero">
        <div class="eyebrow">${esc(owner.name)} · ${esc(owner.location)}</div>
        <h1>${esc(owner.tagline)}</h1>
        <p class="lead">${esc(owner.bio)}</p>
      </div>

      <div class="mosaic-strip">
        ${coverMosaic.join("")}
      </div>

      <div class="toc-wrap">
        <div class="eyebrow" style="margin-bottom:10px">Inside this deck · tap any product to open</div>
        <div class="cover-grid">
          ${products
            .map((p, i) => {
              const target = p.liveUrl || `${owner.siteUrl}/p/${p.slug}/`;
              const cls = i === 0 ? "mini-tile mini-tile-hero" : "mini-tile";
              const num = String(i + 1).padStart(2, "0");
              return `
            <a class="${cls}" href="${esc(target)}">
              <div class="tile-left">
                <span class="tile-num mono">${num}</span>
                <div>
                  <strong>${esc(p.name)}</strong>
                  <span class="mono tile-badge">${esc(p.badge)}</span>
                </div>
              </div>
              <span class="mono tile-go">↗</span>
            </a>`;
            })
            .join("")}
        </div>
      </div>

      <div class="slide-foot">
        <a href="${esc(owner.siteUrl)}" style="color:#fdba74;font-weight:700">Portfolio: ${esc(owner.siteUrl)}</a>
        <span><a href="${esc(owner.x)}">x.com/${esc(owner.handle)}</a> · <a href="${esc(owner.linkedin)}">linkedin.com/${esc(linkedinPath)}</a> · <a href="${esc(owner.github)}">github.com/${esc(owner.handle)}</a></span>
      </div>
    </section>`;

  const slides = products
    .map((p, idx) => {
      const a = ACCENT[p.accent] ?? ACCENT.cobalt;
      const briefUrl = `${owner.siteUrl}/p/${p.slug}/`;
      const primaryUrl = p.liveUrl || briefUrl;
      const primaryLabel = p.liveUrl
        ? `${p.liveUrl.replace("https://", "")} ↗`
        : `${briefUrl.replace("https://", "")} ↗`;

      const visual = p.screenshot
        ? `<div class="win">
            <div class="win-bar">
              <div class="dots"><span class="dot r"></span><span class="dot y"></span><span class="dot g"></span></div>
              <span class="mono win-title">${esc((p.liveUrl || briefUrl).replace("https://", ""))}</span>
              <span class="mono win-badge" style="color:${a.soft}">LIVE</span>
            </div>
            <div class="shot">
              <img src="${imgDataUri(p.screenshot)}" style="object-position:${shotObjPos[p.slug] || "top center"}"/>
            </div>
          </div>`
        : deckToolVisual(p);

      const metricsStrip = p.metrics?.length
        ? `<div class="metrics-row">${p.metrics
            .map(
              (m) =>
                `<div class="m-cell"><strong style="color:${a.soft}">${esc(m.value)}</strong><span class="mono">${esc(m.label)}</span></div>`,
            )
            .join("")}</div>`
        : "";

      const footLeft = p.liveUrl
        ? `<a href="${esc(p.liveUrl)}" style="color:${a.soft};font-weight:700">${esc(p.liveUrl.replace("https://", ""))} ↗</a><span class="muted"> · </span><a href="${esc(briefUrl)}" class="muted">Brief: /p/${esc(p.slug)}/</a>`
        : `<a href="${esc(briefUrl)}" style="color:${a.soft};font-weight:700">Brief: ${esc(briefUrl.replace("https://", ""))} ↗</a>`;

      const footRight = p.repoUrl
        ? `<a href="${esc(p.repoUrl)}">github.com/${esc(p.repoUrl.replace("https://github.com/", ""))}</a>`
        : `<span class="muted">${esc(p.repoNote || "Private repo")}</span>`;

      return `
      <section class="slide" style="--accent:${a.solid};--accent-soft:${a.soft};--accent-tint:${a.tint}">
        <div class="top-row">
          <span class="pill" style="color:${a.soft};border-color:${a.solid};background:${a.tint}">${String(idx + 1).padStart(2, "0")} / ${String(products.length).padStart(2, "0")} · ${esc(p.badge)}</span>
          <a class="mono link-pill" href="${esc(primaryUrl)}">${esc(primaryLabel)}</a>
        </div>

        <div class="head-block">
          <h2>${esc(p.name)}</h2>
          <p class="sub">${esc(p.tagline)}</p>
          <div class="tags">${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
        </div>

        ${visual}
        ${metricsStrip}

        <div class="cols">
          <div class="box">
            <div class="eyebrow">What it does</div>
            ${p.features
              .map(
                (f, fi) =>
                  `<div class="item">
                    <div class="item-head"><span class="item-num mono" style="color:${a.soft}">0${fi + 1}</span><strong>${esc(f.title)}</strong></div>
                    <span>${esc(f.body)}</span>
                  </div>`,
              )
              .join("")}
          </div>
          <div class="box">
            <div class="eyebrow">Why &amp; under the hood</div>
            <p class="prob" style="border-left-color:${a.solid}">${esc(p.problem)}</p>
            ${p.architecture.map((line) => `<div class="arch"><span style="color:${a.soft};font-weight:700">›</span> ${esc(line)}</div>`).join("")}
          </div>
        </div>

        <div class="slide-foot">
          <div>${footLeft}</div>
          <div>${footRight}</div>
        </div>
      </section>`;
    })
    .join("");

  const closing = `
    <section class="slide closing" style="--accent:#10b981">
      <div class="top-row">
        <span class="pill pill-emerald">● DIRECT LINE · ${esc(owner.location.toUpperCase())}</span>
        <span class="mono muted">IDEAS · FEEDBACK · COLLAB</span>
      </div>

      <div class="closing-main">
        <div class="eyebrow">${esc(owner.name)} · @${esc(owner.handle)}</div>
        <h2 class="closing-h">Let’s build something worth shipping.</h2>
        <p class="lead">
          Always happy to talk shop on ontology-first fintech, local-first cryptography, zero-bloat consumer apps, or anything in this lineup. Best reached on X, LinkedIn, or GitHub.
        </p>

        <div class="contact-rows">
          <a class="c-row" href="${esc(owner.x)}" style="border-color:#2563eb">
            <div class="c-icon" style="background:#0e1a33;border-color:#2563eb;color:#93c5fd">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            </div>
            <div class="c-mid">
              <div class="c-title">X / Twitter <span class="mono" style="color:#93c5fd;font-size:15px">@${esc(owner.handle)}</span></div>
              <div class="c-sub">Fastest place for a DM, product feedback, or shipping threads.</div>
            </div>
            <span class="mono c-go" style="color:#93c5fd">x.com/${esc(owner.handle)} ↗</span>
          </a>

          <a class="c-row" href="${esc(owner.linkedin)}" style="border-color:#0ea5e9">
            <div class="c-icon" style="background:#0b2438;border-color:#0ea5e9;color:#7dd3fc">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002ZM7 8.48H3V21h4V8.48Zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68Z"/></svg>
            </div>
            <div class="c-mid">
              <div class="c-title">LinkedIn <span class="mono" style="color:#7dd3fc;font-size:15px">/${esc(linkedinPath)}</span></div>
              <div class="c-sub">Background, work history, advisory chats, and professional intros.</div>
            </div>
            <span class="mono c-go" style="color:#7dd3fc">linkedin.com/${esc(linkedinPath)} ↗</span>
          </a>

          <a class="c-row" href="${esc(owner.github)}" style="border-color:#f97316">
            <div class="c-icon" style="background:#23140b;border-color:#f97316;color:#fdba74">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"/></svg>
            </div>
            <div class="c-mid">
              <div class="c-title">GitHub <span class="mono" style="color:#fdba74;font-size:15px">@${esc(owner.handle)}</span></div>
              <div class="c-sub">Open-source code for Vesper, Souvenir, Hexfield, Poker, Pantry, Kite CLI, and Caddy Edge.</div>
            </div>
            <span class="mono c-go" style="color:#fdba74">github.com/${esc(owner.handle)} ↗</span>
          </a>

          <a class="c-row" href="${esc(owner.orgGithub)}" style="border-color:#10b981">
            <div class="c-icon" style="background:#082118;border-color:#10b981;color:#6ee7b7">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 2 7l10 5 10-5-10-5Z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/></svg>
            </div>
            <div class="c-mid">
              <div class="c-title">vaari.dev <span class="mono" style="color:#6ee7b7;font-size:15px">@vaari-dev</span></div>
              <div class="c-sub">Product studio home of AlphaDesk, Aangan, and shared self-hosted infra.</div>
            </div>
            <span class="mono c-go" style="color:#6ee7b7">github.com/vaari-dev ↗</span>
          </a>

          <a class="c-row" href="mailto:${esc(ownerEmail)}" style="border-color:#fbbf24">
            <div class="c-icon" style="background:#211909;border-color:#fbbf24;color:#fde68a">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
            </div>
            <div class="c-mid">
              <div class="c-title">Direct Email <span class="mono" style="color:#fde68a;font-size:15px">${esc(ownerEmail)}</span></div>
              <div class="c-sub">Direct inbox for deeper product notes, collaborations, or intros.</div>
            </div>
            <span class="mono c-go" style="color:#fde68a">${esc(ownerEmail)} ↗</span>
          </a>
        </div>

        <a class="site-banner" href="${esc(owner.siteUrl)}">
          <div>
            <div class="eyebrow" style="color:#fdba74;margin-bottom:4px">Interactive Portfolio &amp; Live Links</div>
            <strong style="font-size:28px;color:#f3f5f9">${esc(owner.siteUrl.replace("https://", ""))}</strong>
          </div>
          <span class="mono banner-btn">Open live site ↗</span>
        </a>
      </div>

      <div class="slide-foot">
        <span>${esc(owner.name)} · ${esc(owner.location)}</span>
        <span class="mono">Zero bloat · Privacy by architecture · Shipped &amp; self-hosted</span>
      </div>
    </section>`;

  return `<!doctype html><html><head><meta charset="utf-8"/>
  <style>
    @page { size: 1080px 1350px; margin: 0; }
    * { box-sizing: border-box; }
    html, body {
      margin: 0; padding: 0; height: auto; overflow: visible;
      background: #07090e; color: #f3f5f9;
      font-family: "Liberation Sans", "DejaVu Sans", sans-serif;
    }
    a { color: inherit; text-decoration: none; }
    .mono { font-family: "Noto Sans Mono", "DejaVu Sans Mono", monospace; }
    .muted { color: #9ca6ba; }

    /* Strictly opaque fills only (zero radial-gradient / rgba transparency groups) so Safari, Preview, and iOS WhatsApp render every page crisply. */
    .slide {
      width: 1080px; height: 1350px; padding: 44px 52px;
      page-break-after: always; break-after: page;
      display: flex; flex-direction: column; justify-content: space-between;
      background: #07090e;
      border-top: 7px solid var(--accent, #f97316);
    }
    .slide:last-child { page-break-after: auto; break-after: auto; }

    .top-row { display: flex; justify-content: space-between; align-items: center; }
    .pill {
      font-family: "Noto Sans Mono", "DejaVu Sans Mono", monospace;
      font-size: 13.5px; font-weight: 700; letter-spacing: 1.4px; text-transform: uppercase;
      padding: 8px 16px; border-radius: 999px;
      background: #10141e; border: 1.5px solid #263044; color: #f3f5f9;
    }
    .pill-emerald { background: #082118; border-color: #10b981; color: #6ee7b7; }
    .link-pill {
      font-size: 13.5px; font-weight: 700; color: #f3f5f9;
      padding: 8px 16px; border-radius: 999px; background: #141a27;
      border: 1.5px solid #2a344a;
    }
    .eyebrow {
      font-family: "Noto Sans Mono", "DejaVu Sans Mono", monospace;
      font-size: 12.5px; font-weight: 700; letter-spacing: 1.8px; text-transform: uppercase;
      color: #8c97ae; margin-bottom: 8px;
    }

    /* Cover */
    .cover-hero h1 { margin: 4px 0 0; font-size: 72px; font-weight: 700; line-height: 1.02; letter-spacing: -0.025em; }
    .lead { margin: 14px 0 0; font-size: 20px; line-height: 1.42; color: #a7b1c4; max-width: 920px; }
    .mosaic-strip { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
    .mosaic-item {
      border-radius: 14px; overflow: hidden; border: 2px solid #2a344a; background: #10141e;
      display: flex; flex-direction: column;
    }
    .mosaic-item img { width: 100%; height: 148px; object-fit: cover; display: block; }
    .mosaic-cap {
      padding: 7px 10px; font-size: 12px; font-weight: 700; color: #e2e8f0;
      background: #10141e; border-top: 1px solid #22293a;
    }
    .cover-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 11px; }
    .mini-tile {
      padding: 13px 14px; border-radius: 14px;
      background: #10141e; border: 1.5px solid #222a3c;
      display: flex; align-items: center; justify-content: space-between;
      gap: 8px;
    }
    .mini-tile-hero {
      grid-column: span 3;
      background: #23140b; border-color: #f97316;
      padding: 16px 20px;
    }
    .tile-left { display: flex; align-items: center; gap: 11px; min-width: 0; }
    .tile-num {
      font-size: 12px; font-weight: 700; color: #8c97ae;
      background: #181f2e; border: 1px solid #2a344a;
      padding: 5px 7px; border-radius: 8px; flex-shrink: 0;
    }
    .mini-tile-hero .tile-num { background: #381d0c; border-color: #f97316; color: #fdba74; font-size: 13px; padding: 5px 8px; }
    .mini-tile strong { display: block; font-size: 18px; line-height: 1.15; color: #f3f5f9; }
    .mini-tile-hero strong { font-size: 24px; color: #fdba74; }
    .tile-badge { display: block; font-size: 11px; color: #9ca6ba; margin-top: 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .mini-tile-hero .tile-badge { font-size: 12.5px; }
    .tile-go { font-size: 14px; color: #8c97ae; flex-shrink: 0; }
    .mini-tile-hero .tile-go { color: #fdba74; font-weight: 700; }

    /* Product Header */
    .head-block h2 { margin: 0; font-size: 56px; font-weight: 700; line-height: 1.02; letter-spacing: -0.025em; }
    .sub { margin: 10px 0 0; font-size: 20px; line-height: 1.35; color: #a7b1c4; }
    .tags { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
    .tag {
      font-family: "Noto Sans Mono", "DejaVu Sans Mono", monospace;
      font-size: 12.5px; font-weight: 700;
      padding: 5px 12px; border-radius: 999px; background: #141a27;
      border: 1.5px solid #263044; color: #e2e8f0;
    }

    /* Framed Browser / Terminal Window */
    .win {
      border-radius: 18px; overflow: hidden;
      border: 1.5px solid #2a344a; background: #0c1018;
    }
    .win-bar {
      height: 36px; padding: 0 16px;
      background: #141a27; border-bottom: 1px solid #22293a;
      display: flex; align-items: center; justify-content: space-between;
    }
    .dots { display: flex; gap: 7px; }
    .dot { width: 10px; height: 10px; border-radius: 999px; display: inline-block; }
    .dot.r { background: #ef4444; }
    .dot.y { background: #f59e0b; }
    .dot.g { background: #10b981; }
    .win-title { font-size: 12px; color: #9ca6ba; }
    .win-badge { font-size: 11px; font-weight: 700; letter-spacing: 1px; }
    .shot { height: 344px; overflow: hidden; background: #07090e; }
    .shot img { width: 100%; height: 100%; object-fit: cover; display: block; }

    /* Custom Terminal / Architecture Visuals */
    .term-body {
      height: 332px; padding: 22px 24px;
      background: #0a0e16; color: #e2e8f0; font-size: 14.5px; line-height: 1.55;
      display: flex; flex-direction: column; justify-content: center; gap: 10px;
    }
    .t-dim { color: #8c97ae; }
    .t-hi { color: #f8fafc; font-weight: 700; }
    .t-up { color: #6ee7b7; font-weight: 700; }
    .t-ember { color: #fdba74; font-weight: 700; }
    .t-blue { color: #93c5fd; font-weight: 700; }
    .term-row { display: flex; justify-content: space-between; padding: 4px 12px; background: #111723; border-radius: 8px; }
    .term-sep { border-top: 1px dashed #222a3c; margin: 4px 0; }
    .term-card {
      padding: 14px 16px; border-radius: 12px; background: #101622;
      border: 1.5px solid #1e3a5f; display: flex; flex-direction: column; gap: 6px;
    }
    .caddy-split { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 18px; align-items: stretch; }
    .code-col {
      padding: 18px 20px; border-radius: 12px; background: #101622; border: 1.5px solid #222a3c;
      font-size: 15px; line-height: 1.6;
    }
    .pipe-col { display: flex; flex-direction: column; justify-content: space-between; gap: 10px; }
    .pipe-step {
      padding: 11px 14px; border-radius: 10px; background: #101622; border: 1.5px solid #222a3c;
      display: flex; align-items: center; gap: 12px; font-size: 13.5px;
    }
    .pipe-n {
      font-size: 12px; font-weight: 700; color: #93c5fd;
      background: #0e1a33; border: 1px solid #2563eb; padding: 3px 7px; border-radius: 6px;
    }
    .arch-flow { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
    .flow-node {
      flex: 1; padding: 16px 14px; border-radius: 12px; background: #101622;
      border: 1.5px solid #263044; text-align: center; display: flex; flex-direction: column; gap: 4px;
    }
    .flow-node small { color: #8c97ae; font-size: 12px; }
    .flow-accent { border-color: #10b981; background: #082118; }
    .flow-arr { font-size: 22px; color: #8c97ae; font-weight: 700; }
    .arch-branch { display: grid; grid-template-columns: 1fr 1.25fr; gap: 14px; margin-top: 8px; }
    .branch-box {
      padding: 16px 18px; border-radius: 12px; background: #101622; border: 1.5px solid #263044;
      font-size: 13.5px; line-height: 1.45;
    }
    .branch-green { border-color: #10b981; background: #0a1b16; }

    /* Metrics Strip */
    .metrics-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
    .m-cell {
      padding: 12px 16px; border-radius: 14px; background: #10141e;
      border: 1.5px solid #222a3c; display: flex; flex-direction: column; gap: 3px;
    }
    .m-cell strong { font-size: 24px; line-height: 1.1; }
    .m-cell span { font-size: 11.5px; color: #9ca6ba; }

    /* Two-column Brief */
    .cols { display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 16px; }
    .box {
      padding: 18px 20px; border-radius: 16px; background: #10141e;
      border: 1.5px solid #222a3c;
    }
    .item { margin-top: 10px; }
    .item-head { display: flex; align-items: baseline; gap: 8px; margin-bottom: 2px; }
    .item-num { font-size: 12px; font-weight: 700; }
    .item strong { font-size: 15.5px; color: #f3f5f9; }
    .item > span { display: block; font-size: 13.3px; line-height: 1.38; color: #a7b1c4; }
    .prob {
      margin: 0 0 11px; padding-left: 12px; border-left: 3px solid #f97316;
      font-size: 14px; line-height: 1.4; color: #f3f5f9;
    }
    .arch { margin-top: 8px; font-size: 13.3px; line-height: 1.38; color: #a7b1c4; }

    /* Closing Contact Slide */
    .closing-main { display: flex; flex-direction: column; gap: 15px; }
    .closing-h { margin: 4px 0 0; font-size: 58px; font-weight: 700; line-height: 1.03; letter-spacing: -0.025em; }
    .contact-rows { display: flex; flex-direction: column; gap: 10px; margin-top: 4px; }
    .c-row {
      padding: 13px 18px; border-radius: 16px;
      background: #10141e; border: 1.5px solid #263044;
      display: flex; align-items: center; gap: 16px;
    }
    .c-icon {
      width: 48px; height: 48px; border-radius: 12px; border: 1.5px solid #263044;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .c-mid { flex: 1; }
    .c-title { font-size: 20px; font-weight: 700; color: #f3f5f9; display: flex; align-items: baseline; gap: 10px; }
    .c-sub { margin-top: 3px; font-size: 14px; color: #a7b1c4; line-height: 1.35; }
    .c-go {
      font-size: 13.5px; font-weight: 700; padding: 8px 13px; border-radius: 999px;
      background: #141a27; border: 1px solid #2a344a; white-space: nowrap;
    }
    .site-banner {
      margin-top: 4px; padding: 18px 24px; border-radius: 16px;
      background: #23140b; border: 2px solid #f97316;
      display: flex; align-items: center; justify-content: space-between;
    }
    .banner-btn {
      font-size: 16px; font-weight: 700; color: #07090e; background: #f97316;
      padding: 12px 20px; border-radius: 12px;
    }

    /* Footer */
    .slide-foot {
      display: flex; justify-content: space-between; align-items: center;
      border-top: 1.5px dashed #263044; padding-top: 14px;
      font-family: "Noto Sans Mono", "DejaVu Sans Mono", monospace;
      font-size: 13.5px; color: #9ca6ba;
    }
  </style></head><body>${cover}${slides}${closing}</body></html>`;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(data.length, 0);
  head.write(type, 4, 4, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])), 0);
  return Buffer.concat([head, data, crcBuf]);
}

// Recompress an 8-bit RGB/RGBA PNG with Sub filter + zlib level 9 when Playwright's output exceeds 300 KB;
// if lossless Sub still exceeds maxBytes (WhatsApp's 300 KB OG cap), mask LSB noise (1-2 bits) until under budget.
function recompressPngIfOversized(filePath, maxBytes = 300_000) {
  const buf = fs.readFileSync(filePath);
  if (buf.length <= maxBytes) return;
  let pos = 8;
  let ihdr = null;
  const idats = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.subarray(pos + 4, pos + 8).toString("ascii");
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === "IHDR") ihdr = data;
    else if (type === "IDAT") idats.push(data);
    pos += 12 + len;
  }
  if (!ihdr || ihdr[8] !== 8 || (ihdr[9] !== 2 && ihdr[9] !== 6)) return;
  const w = ihdr.readUInt32BE(0);
  const h = ihdr.readUInt32BE(4);
  const bpp = ihdr[9] === 6 ? 4 : 3;
  const stride = w * bpp;
  const raw = zlib.inflateSync(Buffer.concat(idats));
  const pixels = Buffer.alloc(h * stride);
  const paeth = (a, b, c) => {
    const p = a + b - c;
    const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    const src = y * (stride + 1) + 1;
    const dst = y * stride;
    for (let x = 0; x < stride; x++) {
      const v = raw[src + x];
      const a = x >= bpp ? pixels[dst + x - bpp] : 0;
      const b = y > 0 ? pixels[dst - stride + x] : 0;
      const c = x >= bpp && y > 0 ? pixels[dst - stride + x - bpp] : 0;
      pixels[dst + x] =
        f === 1 ? (v + a) & 255 :
        f === 2 ? (v + b) & 255 :
        f === 3 ? (v + ((a + b) >> 1)) & 255 :
        f === 4 ? (v + paeth(a, b, c)) & 255 : v;
    }
  }
  const encodeSub = (mask) => {
    const sub = Buffer.alloc(h * (stride + 1));
    for (let y = 0; y < h; y++) {
      sub[y * (stride + 1)] = 1;
      for (let x = 0; x < stride; x++) {
        const cur = pixels[y * stride + x] & mask;
        const a = x >= bpp ? pixels[y * stride + x - bpp] & mask : 0;
        sub[y * (stride + 1) + 1 + x] = (cur - a) & 255;
      }
    }
    return Buffer.concat([
      buf.subarray(0, 8),
      pngChunk("IHDR", ihdr),
      pngChunk("IDAT", zlib.deflateSync(sub, { level: 9 })),
      pngChunk("IEND", Buffer.alloc(0)),
    ]);
  };
  let best = encodeSub(0xff);
  for (const mask of [0xfe, 0xfc]) {
    if (best.length <= maxBytes) break;
    best = encodeSub(mask);
  }
  if (best.length < buf.length) fs.writeFileSync(filePath, best);
}

async function main() {
  const ogDir = path.join(ROOT, "assets/og");
  fs.mkdirSync(ogDir, { recursive: true });
  const browser = await chromium.launch({ args: ["--no-sandbox"] });

  // Optimize oversized flagship shots to fast web sizes (< 220 KB) without degrading already-optimized files
  for (const name of ["alphadesk.jpg", "souvenir.jpg", "vesper.jpg", "hexfield.jpg", "poker.jpg", "pantry.jpg"]) {
    const file = path.join(ROOT, "assets/shots", name);
    if (fs.statSync(file).size <= 220_000) continue;
    const uri = imgDataUri(`assets/shots/${name}`);
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    await p.setContent(`<body style="margin:0;background:#07090e"><img src="${uri}" style="width:1280px;height:800px;object-fit:cover;object-position:top center;display:block"/></body>`);
    await p.screenshot({ path: file, type: "jpeg", quality: 84 });
    await ctx.close();
  }

  // Render 1200x630 OG PNGs (< 300 KB target — WhatsApp-safe!)
  const ogCtx = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  const ogPage = await ogCtx.newPage();

  const renderOg = async (html, outName) => {
    await ogPage.setContent(html, { waitUntil: "load" });
    const outPath = path.join(ogDir, outName);
    await ogPage.screenshot({ path: outPath, type: "png" });
    recompressPngIfOversized(outPath);
    const kb = Math.round(fs.statSync(outPath).size / 1024);
    console.log(`OG ${outName}: ${kb} KB`);
  };

  await renderOg(homeOgHtml(), "home.png");
  for (const p of products) {
    await renderOg(productOgHtml(p), `${p.slug}.png`);
  }
  await ogCtx.close();

  // Render clickable 4:5 vertical mobile PDF deck for WhatsApp (Cover + 10 products + Closing Contact = 12 slides)
  const pdfCtx = await browser.newContext({ viewport: { width: 1080, height: 1350 } });
  const pdfPage = await pdfCtx.newPage();
  await pdfPage.emulateMedia({ media: "screen" });
  await pdfPage.setContent(deckHtml(), { waitUntil: "load" });
  const pdfPath = path.join(ROOT, "assets/deck.pdf");
  await pdfPage.pdf({
    path: pdfPath,
    width: "1080px",
    height: "1350px",
    preferCSSPageSize: true,
    printBackground: true,
    margin: { top: 0, right: 0, bottom: 0, left: 0 },
  });
  await pdfCtx.close();
  await browser.close();
  console.log(`PDF deck.pdf: ${Math.round(fs.statSync(pdfPath).size / 1024)} KB`);
}

main();
