import fs from "node:fs";
import path from "node:path";
import { esc, parseBrainMap, parseFrontmatter, renderMarkdown } from "./markdown.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const DIST = path.join(ROOT, "dist");
const WRITING_DIR = path.join(ROOT, "content/writing");
const BRAIN_MAP_FILE = path.join(ROOT, "content/brain-map.md");
const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, "data/products.json"), "utf8"));
const CSS = fs.readFileSync(path.join(ROOT, "src/styles.css"), "utf8");
const { owner, products } = DATA;
const OG_VERSION = "v4";

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(from, to);
    else fs.copyFileSync(from, to);
  }
}

function snippetHtml(kind) {
  if (kind === "kite") {
    return `
      <div class="snippet-box" aria-label="Kite CLI terminal preview">
        <div>
          <div class="snip-dim">$ kite holdings --json | jq</div>
          <div style="display:flex;justify-content:space-between;margin-top:6px"><span>INFY · 50 qty</span><span class="snip-up">+₹7,477 (+10.6%)</span></div>
          <div style="display:flex;justify-content:space-between"><span>TCS · 20 qty</span><span class="snip-ember">-₹1,752 (-2.2%)</span></div>
        </div>
        <div class="snip-blue">--dry-run verified · OS keyring · confirm required</div>
      </div>`;
  }
  if (kind === "logging") {
    return `
      <div class="snippet-box" aria-label="Logging Stack architecture preview">
        <div>
          <div class="snip-dim"># Zero-change Docker host observability</div>
          <div style="margin-top:6px"><span class="snip-blue">docker.sock</span> → alloy → <span class="snip-up">loki:3100</span></div>
          <div style="margin-top:4px">&nbsp;&nbsp;├─ <span class="snip-ember">grafana</span> (humans)</div>
          <div>&nbsp;&nbsp;└─ <span class="snip-up">mcp-grafana</span> (6 read-only LogQL tools)</div>
        </div>
        <div class="snip-dim">Dual-token auth · Origin denied · ARM64 Docker</div>
      </div>`;
  }
  return `
    <div class="snippet-box" aria-label="Caddy Edge site config preview">
      <div>
        <div class="snip-dim"># sites/alphadesk.caddy</div>
        <div style="margin-top:6px"><span class="snip-blue">alphadesk.vaari.dev</span> {</div>
        <div>&nbsp;&nbsp;import <span class="snip-up">hardened-app-policy</span> 10MB</div>
        <div>&nbsp;&nbsp;import app <span class="snip-ember">alphadesk:3000</span></div>
        <div>}</div>
      </div>
      <div class="snip-dim">Auto TLS · zero host ports · validated in CI</div>
    </div>`;
}

function fontsHead() {
  return `
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet" />`;
}

function analyticsHead() {
  const a = owner.analytics;
  if (!a?.scriptUrl || !a?.websiteId) return "";
  const domainsAttr = a.domains ? ` data-domains="${esc(a.domains)}"` : "";
  return `\n  <script defer src="${esc(a.scriptUrl)}" data-website-id="${esc(a.websiteId)}"${domainsAttr}></script>`;
}

function themeBootstrap() {
  return `<script>(function(){try{var t=localStorage.getItem("pg-theme");if(t)document.documentElement.setAttribute("data-theme",t)}catch(e){}})();</script>`;
}

function pageScript() {
  return `<script>
  (function(){
    var btn=document.getElementById("theme-toggle");
    if(btn){
      btn.addEventListener("click",function(){
        var cur=document.documentElement.getAttribute("data-theme")||"dark";
        var next=cur==="light"?"dark":"light";
        document.documentElement.setAttribute("data-theme",next);
        try{localStorage.setItem("pg-theme",next);}catch(e){}
      });
    }
    var pills=document.querySelectorAll("[data-filter]");
    if(pills.length){
      pills.forEach(function(pill){
        pill.addEventListener("click",function(){
          var cat=pill.getAttribute("data-filter");
          pills.forEach(function(p){p.setAttribute("aria-pressed",p===pill?"true":"false");});
          document.querySelectorAll("[data-cat]").forEach(function(el){
            var show=cat==="all"||el.getAttribute("data-cat")===cat;
            el.classList.toggle("hidden",!show);
          });
          var sec=document.getElementById("tools-section");
          if(sec) sec.classList.toggle("hidden",cat==="consumer");
          var flag=document.getElementById("flagship-grid");
          if(flag) flag.classList.toggle("hidden",cat==="tools");
        });
      });
    }
    var bar=document.getElementById("read-progress");
    if(bar){
      var article=document.getElementById("essay-body");
      var pctEl=document.getElementById("read-pct");
      var leftEl=document.getElementById("read-left");
      var totalMins=Number(bar.getAttribute("data-mins")||"5");
      var tocLinks=Array.prototype.slice.call(document.querySelectorAll(".toc-link"));
      var headings=tocLinks.map(function(a){
        var id=a.getAttribute("href").slice(1);
        return {link:a,el:document.getElementById(id)};
      }).filter(function(h){return h.el;});
      var ticking=false;
      function onScroll(){
        if(ticking)return;
        ticking=true;
        requestAnimationFrame(function(){
          ticking=false;
          if(article){
            var rect=article.getBoundingClientRect();
            var total=Math.max(1,article.offsetHeight-window.innerHeight*0.65);
            var passed=Math.max(0,Math.min(1,-rect.top/total));
            bar.style.transform="scaleX("+passed.toFixed(4)+")";
            var pct=Math.round(passed*100);
            if(pctEl) pctEl.textContent=pct+"% READ";
            if(leftEl){
              var rem=Math.max(0,Math.ceil(totalMins*(1-passed)));
              leftEl.textContent=rem===0?"DONE":"~"+rem+" MIN LEFT";
            }
          }
          if(headings.length){
            var active=headings[0];
            for(var i=0;i<headings.length;i++){
              if(headings[i].el.getBoundingClientRect().top<=130) active=headings[i];
            }
            headings.forEach(function(h){
              h.link.classList.toggle("is-active",h===active);
            });
          }
        });
      }
      window.addEventListener("scroll",onScroll,{passive:true});
      onScroll();
    }
  })();
  </script>`;
}

function topbar(prefix = "") {
  return `
  <header class="topbar">
    <div class="wrap topbar-inner">
      <a href="${prefix || "./"}" class="brand">
        <span>${esc(owner.name)}</span>
        <span class="handle-pill">${esc(owner.handle)}</span>
      </a>
      <nav class="nav-links" aria-label="Primary">
        <a href="${prefix}#products">Products</a>
        <a href="${prefix}#tools-section">Tools &amp; Infra</a>
      </nav>
      <div class="top-actions">
        <a href="${esc(owner.x)}" class="icon-btn" target="_blank" rel="noopener noreferrer" aria-label="X / Twitter" title="X / Twitter">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
        </a>
        <a href="${esc(owner.linkedin)}" class="icon-btn" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002ZM7 8.48H3V21h4V8.48Zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68Z"/></svg>
        </a>
        <button id="theme-toggle" type="button" class="icon-btn" aria-label="Toggle light or dark theme" title="Toggle theme">
          ◐
        </button>
      </div>
    </div>
  </header>`;
}

function footer() {
  return `
  <footer class="site-footer">
    <div class="wrap footer-inner">
      <span><strong style="color:var(--ink)">${esc(owner.name)}</strong> · ${esc(owner.location)}</span>
      <div class="footer-links">
        <a href="${esc(owner.x)}" target="_blank" rel="noopener noreferrer">X</a>
        <a href="${esc(owner.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a href="${esc(owner.github)}" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href="${esc(owner.orgGithub)}" target="_blank" rel="noopener noreferrer">vaari-dev</a>
      </div>
    </div>
  </footer>`;
}

function renderIndex() {
  const flagships = products.filter((p) => p.tier === "spotlight" || p.tier === "flagship");
  const secondary = products.filter((p) => p.tier === "secondary");
  const ogImg = `${owner.siteUrl}/og/home.png?${OG_VERSION}`;
  const title = `${owner.name} — Shipped Products`;
  const desc = `${products.length} shipped products led by AlphaDesk, Souvenir, Vesper, Hexfield, Poker, Aangan, and Pantry — plus Kite CLI, Caddy Edge, and self-hosted Loki/MCP observability.`;

  const flagshipCards = flagships
    .map((p, i) => {
      const isSpotlight = p.tier === "spotlight";
      const spanClass = isSpotlight ? "card-spotlight card-span-6" : "card-span-3";
      const btnClass = isSpotlight ? "btn-ember" : "btn-cobalt";
      const btnSize = "";
      const href = p.liveUrl || `./p/${p.slug}/`;
      return `
      <article class="card card-accent-${esc(p.accent)} ${spanClass}" data-cat="${esc(p.category)}">
        <a href="${esc(href)}" class="shot-stage" aria-label="Open ${esc(p.name)}">
          <img src="${esc(p.screenshot)}" alt="${esc(p.name)} screenshot" loading="${i < 3 ? "eager" : "lazy"}" width="1280" height="800" />
        </a>
        <div class="card-body">
          ${isSpotlight ? `<span class="spotlight-kicker">${esc(p.badge)}</span>` : ""}
          <div class="card-head">
            <h2 class="display card-title">${esc(p.name)}</h2>
            ${isSpotlight ? "" : `<span class="badge">${esc(p.badge)}</span>`}
          </div>
          <p class="card-tagline">${esc(p.shortDesc)}</p>
          <div class="tag-row">
            ${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}
          </div>
          <div class="card-actions">
            ${p.liveUrl ? `<a href="${esc(p.liveUrl)}" class="btn${btnSize} ${btnClass}">${esc(p.liveLabel)} →</a>` : ""}
            <a href="./p/${esc(p.slug)}/" class="btn${btnSize} btn-line">1-slide brief</a>
            ${p.repoNote && isSpotlight ? `<span class="meta-pill">${esc(p.repoNote)}</span>` : ""}
          </div>
        </div>
      </article>`;
    })
    .join("\n");

  const secondaryCards = secondary
    .map(
      (p) => `
      <article class="card card-accent-${esc(p.accent)}" data-cat="${esc(p.category)}">
        ${snippetHtml(p.snippetKind)}
        <div class="card-body">
          <div class="card-head">
            <h3 class="display card-title" style="font-size:21px">${esc(p.name)}</h3>
            <span class="badge">${esc(p.badge)}</span>
          </div>
          <p class="card-tagline">${esc(p.shortDesc)}</p>
          <div class="tag-row">
            ${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}
          </div>
          <div class="card-actions">
            ${
              p.liveUrl
                ? `<a href="${esc(p.liveUrl)}" class="btn btn-sm btn-cobalt">${esc(p.liveLabel)} →</a>
                   <a href="./p/${esc(p.slug)}/" class="btn btn-sm btn-line">1-slide brief</a>`
                : `<a href="./p/${esc(p.slug)}/" class="btn btn-sm btn-cobalt">1-slide brief →</a>
                   <span class="meta-pill">${esc(p.repoNote || "Private infra")}</span>`
            }
          </div>
        </div>
      </article>`,
    )
    .join("\n");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${esc(owner.siteUrl)}/" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:image" content="${esc(ogImg)}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(desc)}" />
  <meta name="twitter:image" content="${esc(ogImg)}" />
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%2307090e'/%3E%3Ctext x='16' y='22' text-anchor='middle' font-family='sans-serif' font-weight='700' font-size='16' fill='%23f97316'%3EP%3C/text%3E%3C/svg%3E" />
  ${fontsHead()}${analyticsHead()}
  <style>${CSS}</style>
  ${themeBootstrap()}
</head>
<body>
  ${topbar("")}
  <main class="wrap">
    <section class="hero">
      <div class="status-pill">
        <span class="status-dot" aria-hidden="true"></span>
        <span>${products.length} shipped products · ${esc(owner.location)}</span>
      </div>
      <h1 class="display">${esc(owner.tagline)}</h1>
      <p class="hero-bio">${esc(owner.bio)}</p>
      <div class="controls-bar">
        <div class="filter-group" role="group" aria-label="Filter products">
          <button type="button" class="filter-pill" data-filter="all" aria-pressed="true">All (${products.length})</button>
          <button type="button" class="filter-pill" data-filter="consumer" aria-pressed="false">Products &amp; Games (${flagships.length})</button>
          <button type="button" class="filter-pill" data-filter="tools" aria-pressed="false">Tools &amp; Infra (${secondary.length})</button>
        </div>
      </div>
    </section>

    <section id="products" aria-label="Flagship products">
      <div id="flagship-grid" class="flagship-grid">
        ${flagshipCards}
      </div>
    </section>

    <section id="tools-section" aria-label="Developer Tools and Infrastructure">
      <div class="section-head">
        <h2 class="display">Developer Tools &amp; Infra</h2>
        <span class="eyebrow">CLI · Ingress · Observability (${secondary.length})</span>
      </div>
      <div class="secondary-grid">
        ${secondaryCards}
      </div>
    </section>

    <section class="ethos" aria-label="Engineering principles">
      <div class="ethos-item">
        <h3 class="display"><span style="color:var(--cobalt-soft)">⚡</span> Zero bloat</h3>
        <p>~150 KB Android TV APKs, zero-dependency Python servers, and client-side Rust WASM. Every kilobyte earns its keep.</p>
      </div>
      <div class="ethos-item">
        <h3 class="display"><span style="color:var(--emerald-soft)">◆</span> Privacy &amp; safety by architecture</h3>
        <p>Explicit broker confirmations, candle-close backstop stops, client-side E2EE apps &amp; P2P chat, and zero third-party ad trackers.</p>
      </div>
      <div class="ethos-item">
        <h3 class="display"><span style="color:var(--ember-soft)">▣</span> Shipped &amp; self-hosted</h3>
        <p>Built for daily use across Web, TV, Telegram, and terminal — deployed with Sigstore provenance, Caddy Edge, and Loki MCP observability.</p>
      </div>
    </section>
  </main>
  ${footer()}
  ${pageScript()}
</body>
</html>`;
}

function renderBrief(p, index) {
  const prev = products[(index - 1 + products.length) % products.length];
  const next = products[(index + 1) % products.length];
  const pageUrl = `${owner.siteUrl}/p/${p.slug}/`;
  const ogImg = `${owner.siteUrl}/og/${p.slug}.png?${OG_VERSION}`;
  const title = `${p.name} — ${owner.name}`;
  const waText = encodeURIComponent(`${p.name} — ${p.tagline}\n${pageUrl}`);

  const visual = p.screenshot
    ? `<div class="brief-shot"><img src="../../${esc(p.screenshot)}" alt="${esc(p.name)} screenshot" width="1280" height="800" /></div>`
    : snippetHtml(p.snippetKind);

  const metricsHtml = p.metrics?.length
    ? `<section class="brief-stats" aria-label="Key facts">
        ${p.metrics
          .map(
            (m) => `<div class="stat-cell"><span class="stat-val">${esc(m.value)}</span><span class="stat-label">${esc(m.label)}</span></div>`,
          )
          .join("")}
      </section>`
    : "";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(p.tagline)}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${esc(pageUrl)}" />
  <meta property="og:title" content="${esc(p.name)} — ${esc(p.badge)}" />
  <meta property="og:description" content="${esc(p.tagline)}" />
  <meta property="og:image" content="${esc(ogImg)}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(p.name)} — ${esc(p.badge)}" />
  <meta name="twitter:description" content="${esc(p.tagline)}" />
  <meta name="twitter:image" content="${esc(ogImg)}" />
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%2307090e'/%3E%3Ctext x='16' y='22' text-anchor='middle' font-family='sans-serif' font-weight='700' font-size='16' fill='%23f97316'%3EP%3C/text%3E%3C/svg%3E" />
  ${fontsHead()}${analyticsHead()}
  <style>${CSS}</style>
  ${themeBootstrap()}
</head>
<body>
  ${topbar("../../")}
  <main class="wrap brief-wrap">
    <a href="../../" class="back-link">← All ${products.length} shipped products</a>

    <section class="brief-hero card-accent-${esc(p.accent)}">
      <div>
        <p class="eyebrow">${esc(p.badge)}</p>
        <h1 class="display">${esc(p.name)}</h1>
        <p style="margin:12px 0 0;font-size:16px;color:var(--soft)">${esc(p.tagline)}</p>
        <div class="tag-row" style="margin-top:16px">
          ${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}
        </div>
        <div class="card-actions" style="margin-top:20px">
          ${p.liveUrl ? `<a href="${esc(p.liveUrl)}" class="btn btn-ember">${esc(p.liveLabel)} →</a>` : ""}
          ${
            p.repoUrl
              ? `<a href="${esc(p.repoUrl)}" class="btn btn-line">GitHub source</a>`
              : `<span class="meta-pill">${esc(p.repoNote || "Private repo")}</span>`
          }
          <a href="https://wa.me/?text=${waText}" class="btn btn-emerald-outline">WhatsApp</a>
        </div>
      </div>
      <div>${visual}</div>
    </section>

    ${metricsHtml}

    <div class="brief-grid">
      <section class="panel">
        <p class="eyebrow">The problem</p>
        <p style="margin:8px 0 20px;font-size:14.5px;color:var(--ink)">${esc(p.problem)}</p>
        <h2 class="display">What it does</h2>
        <ul class="feature-list">
          ${p.features
            .map(
              (f) => `<li><strong>${esc(f.title)}</strong><span>${esc(f.body)}</span></li>`,
            )
            .join("")}
        </ul>
      </section>

      <section class="panel">
        <p class="eyebrow">Under the hood</p>
        <h2 class="display" style="margin-top:6px">Built to ship</h2>
        <ul class="arch-list">
          ${p.architecture.map((a) => `<li>${esc(a)}</li>`).join("")}
        </ul>
      </section>
    </div>

    <nav class="brief-nav" aria-label="Other products">
      <a href="../${esc(prev.slug)}/" class="btn btn-sm btn-line">← ${esc(prev.name)}</a>
      <a href="../${esc(next.slug)}/" class="btn btn-sm btn-line">${esc(next.name)} →</a>
    </nav>
  </main>
  ${footer()}
  ${pageScript()}
</body>
</html>`;
}

function loadPosts() {
  if (!fs.existsSync(WRITING_DIR)) return [];
  const files = fs
    .readdirSync(WRITING_DIR)
    .filter((f) => f.endsWith(".md"))
    .sort();

  const posts = files.map((file, idx) => {
    const raw = fs.readFileSync(path.join(WRITING_DIR, file), "utf8");
    const { meta, body } = parseFrontmatter(raw);
    const rendered = renderMarkdown(body);
    const fallbackSlug = file.replace(/^\d+-/, "").replace(/\.md$/, "");
    return {
      file,
      order: typeof meta.order === "number" ? meta.order : idx + 1,
      slug: meta.slug || fallbackSlug,
      title: meta.title || fallbackSlug,
      subtitle: meta.subtitle || "",
      summary: meta.summary || meta.subtitle || "",
      category: meta.category || "Engineering",
      categorySlug: (meta.category || "Engineering")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, ""),
      accent: meta.accent || "cobalt",
      tags: Array.isArray(meta.tags) ? meta.tags : [],
      signoff: meta.signoff || "",
      disclaimer: meta.disclaimer || "",
      html: rendered.html,
      toc: rendered.toc,
      wordCount: rendered.wordCount,
      readingMins: rendered.readingMins,
      mentionedSlugs: rendered.mentionedSlugs,
    };
  });

  posts.sort((a, b) => a.order - b.order || a.file.localeCompare(b.file));
  return posts;
}

function spotlightVisualHtml() {
  return `
    <div class="spotlight-term" aria-label="Hero vs System Topology preview">
      <div class="spotlight-term-head mono">
        <span class="snip-dim">topology_diff.txt</span>
        <span class="snip-ember">SPOF_DETECTED</span>
      </div>
      <div class="spotlight-term-body mono">
        <div class="snip-ember" style="font-weight:700">HERO TOPOLOGY (Star)</div>
        <div class="snip-dim">  [Eng] ──┐</div>
        <div>  [Eng] ──┼─▶ <span class="snip-ember">★ HERO</span> ──▶ [PROD]</div>
        <div class="snip-dim">  [Eng] ──┘</div>
        <div style="margin-top:4px"><span class="snip-ember">bus_factor = 1</span> <span class="snip-dim">(single point of failure)</span></div>
        <div class="snip-up" style="font-weight:700;margin-top:12px">SYSTEM TOPOLOGY (Mesh)</div>
        <div class="snip-dim">  [Runbooks] ── [CI/CD] ── [Alerts]</div>
        <div class="snip-dim">       └─────── <span class="snip-up">[TEAM]</span> ───────┘</div>
        <div style="margin-top:4px"><span class="snip-up">bus_factor = N</span> <span class="snip-dim">(shared ownership)</span></div>
      </div>
    </div>`;
}

function renderWritingIndex(posts) {
  const ogImg = `${owner.siteUrl}/og/home.png?${OG_VERSION}`;
  const pageUrl = `${owner.siteUrl}/writing/`;
  const title = `Career Notes & Essays — ${owner.name}`;
  const desc = `Long-form field notes on scaling engineering teams, zero-bloat architecture, privacy by design, shipping with AI agents, and decision-making under uncertainty.`;
  const totalMins = posts.reduce((acc, p) => acc + p.readingMins, 0);

  const catMap = new Map();
  for (const p of posts) {
    const existing = catMap.get(p.categorySlug);
    if (existing) existing.count++;
    else catMap.set(p.categorySlug, { slug: p.categorySlug, label: p.category, count: 1 });
  }
  const categories = Array.from(catMap.values());

  const [lead, ...rest] = posts;
  const spotlightCard = lead
    ? `
      <article class="essay-spotlight card-accent-${esc(lead.accent)}" data-cat="${esc(lead.categorySlug)}">
        <div class="essay-spotlight-body">
          <div class="essay-card-meta">
            <span class="essay-num mono">01</span>
            <span class="eyebrow essay-cat-${esc(lead.accent)}">${esc(lead.category)}</span>
            <span class="essay-dot-sep mono" aria-hidden="true">·</span>
            <span class="essay-read-inline mono">${lead.readingMins} min read</span>
          </div>
          <h2 class="display essay-spotlight-title">
            <a href="./${esc(lead.slug)}/">${esc(lead.title)}</a>
          </h2>
          <p class="essay-card-summary">${esc(lead.summary)}</p>
          <div class="tag-row" style="margin-top:16px">
            ${lead.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}
          </div>
          <div style="margin-top:20px">
            <a href="./${esc(lead.slug)}/" class="btn btn-cobalt">Read essay →</a>
          </div>
        </div>
        ${spotlightVisualHtml()}
      </article>`
    : "";

  const archiveCards = rest
    .map((p, idx) => {
      const num = String(idx + 2).padStart(2, "0");
      return `
      <article class="essay-card card-accent-${esc(p.accent)}" data-cat="${esc(p.categorySlug)}">
        <a href="./${esc(p.slug)}/" class="essay-card-link">
          <div class="essay-card-meta">
            <span class="essay-num-plain mono">${num}</span>
            <span class="eyebrow essay-cat-${esc(p.accent)}">${esc(p.category)}</span>
            <span class="essay-dot-sep mono" aria-hidden="true">·</span>
            <span class="essay-read-inline mono">${p.readingMins} min read</span>
          </div>
          <h2 class="display essay-card-title">${esc(p.title)}</h2>
          <p class="essay-card-summary">${esc(p.summary)}</p>
          <div class="tag-row" style="margin-top:14px">
            ${p.tags.slice(0, 3).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}
          </div>
          <div class="essay-card-foot">
            <span class="essay-go mono">Read essay →</span>
          </div>
        </a>
      </article>`;
    })
    .join("\n");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${esc(pageUrl)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:image" content="${esc(ogImg)}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(desc)}" />
  <meta name="twitter:image" content="${esc(ogImg)}" />
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%2307090e'/%3E%3Ctext x='16' y='22' text-anchor='middle' font-family='sans-serif' font-weight='700' font-size='16' fill='%23f97316'%3EP%3C/text%3E%3C/svg%3E" />
  ${fontsHead()}${analyticsHead()}
  <style>${CSS}</style>
  ${themeBootstrap()}
</head>
<body>
  ${topbar("../")}
  <main class="wrap writing-wrap">
    <section class="hero writing-hero">
      <div class="status-pill">
        <span class="status-dot" aria-hidden="true"></span>
        <span>${posts.length} long-form essays · ~${totalMins} min total · Field Notes</span>
      </div>
      <h1 class="display">Things I learned the hard way.</h1>
      <p class="hero-bio">
        Long-form career notes from scaling engineering organizations, returning to hands-on building, shipping software with AI agents, and making decisions under uncertainty across systems, markets, and games. Written as field notes — not playbooks.
      </p>
      <div class="controls-bar">
        <div class="filter-group" role="group" aria-label="Filter essays by topic">
          <button type="button" class="filter-pill" data-filter="all" aria-pressed="true">All (${posts.length})</button>
          ${categories
            .map(
              (c) =>
                `<button type="button" class="filter-pill" data-filter="${esc(c.slug)}" aria-pressed="false">${esc(c.label)} (${c.count})</button>`,
            )
            .join("\n          ")}
        </div>
      </div>
    </section>

    <section aria-label="Career essays" class="writing-archive">
      ${spotlightCard}
      <div class="essay-grid">
        ${archiveCards}
      </div>
    </section>
  </main>
  ${footer()}
  ${pageScript()}
</body>
</html>`;
}

function renderEssay(post, index, posts) {
  const prev = index > 0 ? posts[index - 1] : null;
  const next = index < posts.length - 1 ? posts[index + 1] : null;
  const pageUrl = `${owner.siteUrl}/writing/${post.slug}/`;
  const ogImg = `${owner.siteUrl}/og/home.png?${OG_VERSION}`;
  const title = `${post.title} — ${owner.name}`;
  const waText = encodeURIComponent(`${post.title}\n${pageUrl}`);
  const num = String(index + 1).padStart(2, "0");

  const mentionedProducts = (post.mentionedSlugs || [])
    .map((slug) => products.find((p) => p.slug === slug))
    .filter(Boolean)
    .slice(0, 4);

  const tocItems = post.toc
    .map((h) => `<li><a class="toc-link" href="#${esc(h.id)}">${esc(h.text)}</a></li>`)
    .join("");

  const mentionedCard = mentionedProducts.length
    ? `<div class="side-card">
        <div class="eyebrow">Mentioned systems</div>
        <div class="mentioned-list">
          ${mentionedProducts
            .map(
              (mp) => `<a href="../../p/${esc(mp.slug)}/" class="mentioned-item">
                <div>
                  <strong>${esc(mp.name)}</strong>
                  <span>${esc(mp.badge)}</span>
                </div>
                <span class="mono" aria-hidden="true">↗</span>
              </a>`,
            )
            .join("")}
        </div>
      </div>`
    : "";

  const sidebarDesktop = `<aside class="essay-toc" aria-label="Article navigation and context">
      ${
        post.toc.length
          ? `<div class="side-card">
              <div class="eyebrow">On this page</div>
              <ol class="toc-list">${tocItems}</ol>
              <div class="toc-foot mono">
                <span id="read-pct">0% READ</span>
                <span id="read-left">~${post.readingMins} MIN LEFT</span>
              </div>
            </div>`
          : ""
      }
      ${mentionedCard}
      <div class="side-card side-actions">
        <a href="https://wa.me/?text=${waText}" class="btn btn-sm btn-emerald-outline">Share on WhatsApp</a>
      </div>
    </aside>`;

  const tocMobile = post.toc.length
    ? `<details class="toc-mobile">
        <summary class="eyebrow">Jump to section (${post.toc.length})</summary>
        <ol class="toc-list">${tocItems}</ol>
      </details>`
    : "";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(post.summary)}" />
  <meta property="og:type" content="article" />
  <meta property="og:url" content="${esc(pageUrl)}" />
  <meta property="og:title" content="${esc(post.title)}" />
  <meta property="og:description" content="${esc(post.summary)}" />
  <meta property="og:image" content="${esc(ogImg)}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(post.title)}" />
  <meta name="twitter:description" content="${esc(post.summary)}" />
  <meta name="twitter:image" content="${esc(ogImg)}" />
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%2307090e'/%3E%3Ctext x='16' y='22' text-anchor='middle' font-family='sans-serif' font-weight='700' font-size='16' fill='%23f97316'%3EP%3C/text%3E%3C/svg%3E" />
  ${fontsHead()}${analyticsHead()}
  <style>${CSS}</style>
  ${themeBootstrap()}
</head>
<body>
  <div id="read-progress" class="read-progress read-progress-${esc(post.accent)}" data-mins="${post.readingMins}" aria-hidden="true"></div>
  ${topbar("../../")}
  <main class="wrap essay-wrap">
    <a href="../" class="back-link">← All ${posts.length} essays</a>

    <header class="essay-header card-accent-${esc(post.accent)}">
      <div class="essay-header-meta">
        <span class="essay-num mono">${num} / ${String(posts.length).padStart(2, "0")}</span>
        <span class="eyebrow essay-cat-${esc(post.accent)}">${esc(post.category)}</span>
        <span class="essay-read mono">${post.readingMins} min read · ${post.wordCount.toLocaleString("en-US")} words</span>
      </div>
      <h1 class="display">${esc(post.title)}</h1>
      ${post.subtitle ? `<p class="essay-subtitle">${esc(post.subtitle)}</p>` : ""}
      <div class="tag-row" style="margin-top:18px">
        ${post.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}
      </div>
    </header>

    ${tocMobile}

    <div class="essay-layout">
      <article id="essay-body" class="prose prose-accent-${esc(post.accent)}">
        ${post.html}

        ${
          post.signoff || post.disclaimer
            ? `<footer class="essay-signoff">
                ${post.signoff ? `<p class="signoff-line">${esc(post.signoff)}</p>` : ""}
                ${post.disclaimer ? `<p class="signoff-disclaimer">${esc(post.disclaimer)}</p>` : ""}
              </footer>`
            : ""
        }
      </article>
      ${sidebarDesktop}
    </div>

    <nav class="essay-pager" aria-label="More essays">
      ${
        prev
          ? `<a href="../${esc(prev.slug)}/" class="pager-card">
              <span class="eyebrow">← Previous</span>
              <strong class="display">${esc(prev.title)}</strong>
            </a>`
          : `<a href="../" class="pager-card">
              <span class="eyebrow">← Index</span>
              <strong class="display">All ${posts.length} career essays</strong>
            </a>`
      }
      ${
        next
          ? `<a href="../${esc(next.slug)}/" class="pager-card pager-card-next">
              <span class="eyebrow">Next →</span>
              <strong class="display">${esc(next.title)}</strong>
            </a>`
          : `<a href="../" class="pager-card pager-card-next">
              <span class="eyebrow">Index →</span>
              <strong class="display">Back to all essays</strong>
            </a>`
      }
    </nav>
  </main>
  ${footer()}
  ${pageScript()}
</body>
</html>`;
}

function renderBrainMap(pillars, postsCount) {
  const ogImg = `${owner.siteUrl}/og/home.png?${OG_VERSION}`;
  const pageUrl = `${owner.siteUrl}/writing/map/`;
  const title = `Brain Map & Essay Backlog — ${owner.name}`;
  const desc = `Interactive mindmap of career learnings, shipped systems, mental models, and essay topics for vaari.dev/writing/.`;
  const safeJson = JSON.stringify(pillars).replaceAll("<", "\\u003c");
  const totalTopics = pillars.reduce((acc, p) => acc + p.nodes.length, 0);

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${esc(pageUrl)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:image" content="${esc(ogImg)}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(desc)}" />
  <meta name="twitter:image" content="${esc(ogImg)}" />
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%2307090e'/%3E%3Ctext x='16' y='22' text-anchor='middle' font-family='sans-serif' font-weight='700' font-size='16' fill='%23f97316'%3EP%3C/text%3E%3C/svg%3E" />
  ${fontsHead()}${analyticsHead()}
  <style>${CSS}</style>
  ${themeBootstrap()}
</head>
<body>
  ${topbar("../../")}
  <main class="wrap map-wrap">
    <a href="../" class="back-link">← All ${postsCount} essays</a>

    <header class="map-header">
      <div class="map-head-top">
        <div>
          <div class="status-pill">
            <span class="status-dot" aria-hidden="true"></span>
            <span>${pillars.length} pillars · ${totalTopics} topics · content/brain-map.md</span>
          </div>
          <h1 class="display">Brain Map &amp; Essay Backlog</h1>
          <p class="map-lead">
            Living map of career learnings, shipped systems, and open <code class="inline-code">[?]</code> prompts. Click any node to edit or re-prioritize, add new branches, and export straight back to <code class="inline-code">content/brain-map.md</code>. Edits auto-save locally in your browser.
          </p>
        </div>
        <div class="map-head-actions">
          <button id="btn-reset-map" type="button" class="btn btn-sm btn-line hidden">Reset local edits</button>
          <button id="btn-add-pillar" type="button" class="btn btn-sm btn-line">+ New pillar</button>
          <button id="btn-download-md" type="button" class="btn btn-sm btn-line">Download .md</button>
          <button id="btn-copy-md" type="button" class="btn btn-sm btn-cobalt">Copy Markdown</button>
        </div>
      </div>

      <div class="map-toolbar">
        <div class="filter-group" role="group" aria-label="Filter topics by status">
          <button type="button" class="filter-pill" data-map-status="all" aria-pressed="true">All (<span id="cnt-all">0</span>)</button>
          <button type="button" class="filter-pill" data-map-status="written" aria-pressed="false">Written (<span id="cnt-written">0</span>)</button>
          <button type="button" class="filter-pill" data-map-status="next" aria-pressed="false">Write Next (<span id="cnt-next">0</span>)</button>
          <button type="button" class="filter-pill" data-map-status="idea" aria-pressed="false">Ideas (<span id="cnt-idea">0</span>)</button>
          <button type="button" class="filter-pill" data-map-status="prompt" aria-pressed="false">Prompts [?] (<span id="cnt-prompt">0</span>)</button>
        </div>
        <div class="map-toolbar-right">
          <input id="map-search" type="search" class="map-input" placeholder="Search topics, products..." aria-label="Search brain map" />
          <div class="view-switch" role="group" aria-label="Switch layout">
            <button id="view-map" type="button" class="view-btn is-active">Mindmap</button>
            <button id="view-board" type="button" class="view-btn">Grid</button>
          </div>
        </div>
      </div>
    </header>

    <div class="map-workspace">
      <div class="map-stage">
        <section id="mindmap-view" class="map-panel">
          <div class="map-panel-bar">
            <span>Click a pillar to expand/collapse or click any leaf node to edit status &amp; notes.</span>
            <div class="map-panel-btns">
              <button id="btn-expand-all" type="button" class="mini-btn mono">Expand all</button>
              <button id="btn-collapse-all" type="button" class="mini-btn mono">Pillars only</button>
            </div>
          </div>
          <div id="svg-wrap" class="svg-wrap"></div>
        </section>

        <section id="board-view" class="map-board hidden"></section>
      </div>

      <aside class="map-inspector">
        <div id="inspector-empty" class="insp-empty">
          <div class="eyebrow">Inspector &amp; Augmenter</div>
          <h2 class="display">Select any node to refine</h2>
          <p>Prune what feels generic, promote what you want to write next, or answer <code class="inline-code">[?]</code> prompts with your real war stories.</p>
          <ul class="legend-list">
            <li><span class="dot-ind dot-emerald"></span><strong>Written</strong> — live in <code>content/writing/</code></li>
            <li><span class="dot-ind dot-cobalt"></span><strong>Write Next</strong> — strong signal, ready to draft</li>
            <li><span class="dot-ind dot-soft"></span><strong>Idea</strong> — worth considering later</li>
            <li><span class="dot-ind dot-gold"></span><strong>Prompt [?]</strong> — private gap for you to fill in</li>
          </ul>
          <button id="btn-quick-add" type="button" class="btn btn-sm btn-line" style="width:100%">+ Add a new topic</button>
        </div>

        <form id="inspector-form" class="insp-form hidden">
          <div class="insp-top">
            <span id="insp-pillar-badge" class="eyebrow"></span>
            <button id="btn-close-insp" type="button" class="mini-btn mono">Close</button>
          </div>

          <div class="field">
            <label for="insp-title">Topic / Thesis</label>
            <input id="insp-title" type="text" class="map-input" style="width:100%" />
          </div>

          <div class="field">
            <label for="insp-pillar">Pillar</label>
            <select id="insp-pillar" class="map-input" style="width:100%"></select>
          </div>

          <div class="field">
            <span class="field-label">Status</span>
            <div class="status-grid">
              <button type="button" class="status-pick" data-pick-status="written">Written</button>
              <button type="button" class="status-pick" data-pick-status="next">Write Next</button>
              <button type="button" class="status-pick" data-pick-status="idea">Idea</button>
              <button type="button" class="status-pick" data-pick-status="prompt">Prompt [?]</button>
            </div>
          </div>

          <div class="field">
            <label for="insp-note">Angle, Evidence &amp; War Stories</label>
            <textarea id="insp-note" rows="5" class="map-input map-textarea"></textarea>
          </div>

          <a id="insp-essay-link" href="#" class="btn btn-sm btn-emerald-outline hidden" style="width:100%">Open drafted essay →</a>

          <div class="insp-actions">
            <button id="btn-delete-node" type="button" class="btn btn-sm btn-danger">Delete</button>
            <button id="btn-add-sibling" type="button" class="btn btn-sm btn-line">+ Add in pillar</button>
          </div>
        </form>
      </aside>
    </div>

    <div id="map-toast" class="map-toast mono hidden">Copied Markdown!</div>
  </main>
  ${footer()}
  ${pageScript()}
  <script>
  (function(){
    var REPO_DATA=${safeJson};
    var STORAGE_KEY="pg-brain-map-v1";
    var STATUS_META={
      written:{label:"Written",mdTag:"written",cssVar:"--emerald"},
      next:{label:"Write Next",mdTag:"next",cssVar:"--cobalt"},
      idea:{label:"Idea",mdTag:"idea",cssVar:"--soft"},
      prompt:{label:"Prompt [?]",mdTag:"?",cssVar:"--gold"}
    };
    var ACCENT_VAR={ember:"--ember",cobalt:"--cobalt",emerald:"--emerald",gold:"--gold"};

    function clone(o){return JSON.parse(JSON.stringify(o));}
    function loadSaved(){
      try{
        var raw=localStorage.getItem(STORAGE_KEY);
        if(!raw) return null;
        var parsed=JSON.parse(raw);
        return Array.isArray(parsed)&&parsed.length?parsed:null;
      }catch(e){return null;}
    }

    var saved=loadSaved();
    var state={
      pillars:saved||clone(REPO_DATA),
      dirty:Boolean(saved),
      filter:"all",
      search:"",
      view:"map",
      selectedNodeId:null
    };

    var $=function(id){return document.getElementById(id);};
    function cssVar(name){return getComputedStyle(document.documentElement).getPropertyValue(name).trim()||"#888";}
    function escXml(s){return String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");}
    function trunc(s,n){return s.length>n?s.slice(0,n-1)+"…":s;}
    function allNodes(){
      var out=[];
      state.pillars.forEach(function(p){p.nodes.forEach(function(n){out.push({pillar:p,node:n});});});
      return out;
    }
    function persist(){
      state.dirty=true;
      try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state.pillars));}catch(e){}
      var resetBtn=$("btn-reset-map");
      if(resetBtn) resetBtn.classList.remove("hidden");
    }
    function matches(n,p){
      if(state.filter!=="all"&&n.status!==state.filter) return false;
      if(state.search){
        var q=state.search.toLowerCase();
        var hay=(p.title+" "+n.title+" "+n.note).toLowerCase();
        if(hay.indexOf(q)===-1) return false;
      }
      return true;
    }
    function updateCounts(){
      var items=allNodes();
      $("cnt-all").textContent=items.length;
      $("cnt-written").textContent=items.filter(function(x){return x.node.status==="written";}).length;
      $("cnt-next").textContent=items.filter(function(x){return x.node.status==="next";}).length;
      $("cnt-idea").textContent=items.filter(function(x){return x.node.status==="idea";}).length;
      $("cnt-prompt").textContent=items.filter(function(x){return x.node.status==="prompt";}).length;
      var resetBtn=$("btn-reset-map");
      if(resetBtn) resetBtn.classList.toggle("hidden",!state.dirty);
    }
    function findNode(id){
      for(var i=0;i<state.pillars.length;i++){
        var p=state.pillars[i];
        for(var j=0;j<p.nodes.length;j++){
          if(p.nodes[j].id===id) return {pillar:p,node:p.nodes[j]};
        }
      }
      return null;
    }

    function renderSvg(){
      var wrap=$("svg-wrap");
      var fg=cssVar("--ink"), soft=cssVar("--soft"), surf=cssVar("--surface"),
          surf2=cssVar("--surface-2"), line=cssVar("--line"), cobalt=cssVar("--cobalt");
      var visible=state.pillars.map(function(p){
        return {pillar:p,nodes:p.nodes.filter(function(n){return matches(n,p);})};
      }).filter(function(x){return (state.filter==="all"&&!state.search)?true:x.nodes.length>0;});

      var leafH=38, leafGap=8, pillarPad=18;
      var rootX=20, rootW=166, pillarX=246, pillarW=246, leafX=556, leafW=360;
      var totalW=leafX+leafW+20;
      var yCursor=20;
      var blocks=visible.map(function(x){
        var show=x.pillar.expanded||state.filter!=="all"||Boolean(state.search);
        var leafCount=show?x.nodes.length+1:0;
        var blockH=show?Math.max(52,leafCount*(leafH+leafGap)-leafGap):48;
        var pillarY=yCursor+blockH/2;
        var leaves=show?x.nodes.map(function(n,idx){return {node:n,y:yCursor+idx*(leafH+leafGap)+leafH/2};}):[];
        var addY=show?yCursor+x.nodes.length*(leafH+leafGap)+leafH/2:null;
        var b={pillar:x.pillar,nodes:x.nodes,show:show,pillarY:pillarY,leaves:leaves,addY:addY};
        yCursor+=blockH+pillarPad;
        return b;
      });
      var totalH=Math.max(220,yCursor+12);
      var rootY=totalH/2;

      var s='<svg viewBox="0 0 '+totalW+' '+totalH+'" width="'+totalW+'" height="'+totalH+'" style="display:block;min-width:'+totalW+'px;user-select:none">';
      blocks.forEach(function(b){
        var col=cssVar(ACCENT_VAR[b.pillar.accent]||"--cobalt");
        var x1=rootX+rootW, mx=(x1+pillarX)/2;
        s+='<path d="M '+x1+' '+rootY+' C '+mx+' '+rootY+', '+mx+' '+b.pillarY+', '+pillarX+' '+b.pillarY+'" fill="none" stroke="'+col+'" stroke-opacity="0.45" stroke-width="2"/>';
        if(b.show){
          var px=pillarX+pillarW, lmx=(px+leafX)/2;
          b.leaves.forEach(function(lf){
            var scol=cssVar(STATUS_META[lf.node.status].cssVar);
            s+='<path d="M '+px+' '+b.pillarY+' C '+lmx+' '+b.pillarY+', '+lmx+' '+lf.y+', '+leafX+' '+lf.y+'" fill="none" stroke="'+scol+'" stroke-opacity="0.4" stroke-width="1.5"/>';
          });
          if(b.addY!==null){
            s+='<path d="M '+px+' '+b.pillarY+' C '+lmx+' '+b.pillarY+', '+lmx+' '+b.addY+', '+leafX+' '+b.addY+'" fill="none" stroke="'+line+'" stroke-dasharray="4 4" stroke-width="1.2"/>';
          }
        }
      });

      s+='<g><rect x="'+rootX+'" y="'+(rootY-38)+'" width="'+rootW+'" height="76" rx="14" fill="'+surf2+'" stroke="'+cobalt+'" stroke-width="2"/>';
      s+='<text x="'+(rootX+rootW/2)+'" y="'+(rootY-6)+'" text-anchor="middle" fill="'+fg+'" font-size="14" font-weight="700" font-family="Space Grotesk, sans-serif">Puneet&#39;s Brain</text>';
      s+='<text x="'+(rootX+rootW/2)+'" y="'+(rootY+15)+'" text-anchor="middle" fill="'+soft+'" font-size="11.5" font-family="JetBrains Mono, monospace">'+state.pillars.length+' pillars · '+allNodes().length+' topics</text></g>';

      blocks.forEach(function(b){
        var col=cssVar(ACCENT_VAR[b.pillar.accent]||"--cobalt");
        var py=b.pillarY-23;
        var chev=b.show?"−":"+";
        s+='<g style="cursor:pointer" data-pillar-toggle="'+escXml(b.pillar.id)+'">';
        s+='<rect x="'+pillarX+'" y="'+py+'" width="'+pillarW+'" height="46" rx="11" fill="'+surf2+'" stroke="'+col+'" stroke-width="1.6"/>';
        s+='<circle cx="'+(pillarX+16)+'" cy="'+b.pillarY+'" r="4.5" fill="'+col+'"/>';
        s+='<text x="'+(pillarX+28)+'" y="'+(b.pillarY+4)+'" fill="'+fg+'" font-size="12.5" font-weight="700" font-family="Plus Jakarta Sans, sans-serif">'+escXml(trunc(b.pillar.title,25))+'</text>';
        s+='<rect x="'+(pillarX+pillarW-44)+'" y="'+(b.pillarY-11)+'" width="32" height="22" rx="11" fill="'+surf+'" stroke="'+line+'"/>';
        s+='<text x="'+(pillarX+pillarW-28)+'" y="'+(b.pillarY+4)+'" text-anchor="middle" fill="'+soft+'" font-size="11.5" font-family="JetBrains Mono, monospace">'+chev+b.nodes.length+'</text></g>';

        b.leaves.forEach(function(lf){
          var n=lf.node, st=STATUS_META[n.status], scol=cssVar(st.cssVar), sel=n.id===state.selectedNodeId;
          var ly=lf.y-leafH/2;
          s+='<g style="cursor:pointer" data-node-id="'+escXml(n.id)+'">';
          s+='<rect x="'+leafX+'" y="'+ly+'" width="'+leafW+'" height="'+leafH+'" rx="9" fill="'+(sel?surf2:surf)+'" stroke="'+(sel?cobalt:line)+'" stroke-width="'+(sel?2:1.2)+'"/>';
          s+='<circle cx="'+(leafX+16)+'" cy="'+lf.y+'" r="4" fill="'+scol+'"/>';
          s+='<text x="'+(leafX+28)+'" y="'+(lf.y+4)+'" fill="'+fg+'" font-size="12.5" font-weight="'+(sel?700:500)+'" font-family="Plus Jakarta Sans, sans-serif">'+escXml(trunc(n.title,38))+'</text>';
          s+='<text x="'+(leafX+leafW-12)+'" y="'+(lf.y+4)+'" text-anchor="end" fill="'+scol+'" font-size="11.5" font-family="JetBrains Mono, monospace">'+escXml(st.mdTag)+'</text></g>';
        });

        if(b.addY!==null){
          s+='<g style="cursor:pointer" data-add-pillar="'+escXml(b.pillar.id)+'">';
          s+='<rect x="'+leafX+'" y="'+(b.addY-16)+'" width="144" height="32" rx="8" fill="transparent" stroke="'+line+'" stroke-dasharray="4 3"/>';
          s+='<text x="'+(leafX+72)+'" y="'+(b.addY+4)+'" text-anchor="middle" fill="'+soft+'" font-size="11.5" font-family="JetBrains Mono, monospace">+ Add topic</text></g>';
        }
      });
      s+='</svg>';
      wrap.innerHTML=s;

      wrap.querySelectorAll("[data-pillar-toggle]").forEach(function(el){
        el.addEventListener("click",function(){
          var id=el.getAttribute("data-pillar-toggle");
          var p=state.pillars.find(function(x){return x.id===id;});
          if(p){p.expanded=!p.expanded;render();}
        });
      });
      wrap.querySelectorAll("[data-node-id]").forEach(function(el){
        el.addEventListener("click",function(){state.selectedNodeId=el.getAttribute("data-node-id");render();});
      });
      wrap.querySelectorAll("[data-add-pillar]").forEach(function(el){
        el.addEventListener("click",function(){addTopic(el.getAttribute("data-add-pillar"));});
      });
    }

    function renderBoard(){
      var board=$("board-view");
      board.innerHTML="";
      state.pillars.forEach(function(p){
        var nodes=p.nodes.filter(function(n){return matches(n,p);});
        if((state.filter!=="all"||state.search)&&nodes.length===0) return;
        var card=document.createElement("div");
        card.className="board-card card-accent-"+p.accent;
        var head=document.createElement("div");
        head.className="board-card-head";
        head.innerHTML='<h3 class="display">'+escXml(p.title)+'</h3><button type="button" class="mini-btn mono">+ Add</button>';
        head.querySelector("button").addEventListener("click",function(){addTopic(p.id);});
        card.appendChild(head);
        var list=document.createElement("div");
        list.className="board-list";
        nodes.forEach(function(n){
          var st=STATUS_META[n.status];
          var btn=document.createElement("button");
          btn.type="button";
          btn.className="board-item"+(n.id===state.selectedNodeId?" is-selected":"");
          btn.innerHTML='<div class="board-item-top"><strong>'+escXml(n.title)+'</strong><span class="board-tag mono" style="color:var('+st.cssVar+')">'+escXml(st.mdTag)+'</span></div>'+(n.note?'<p>'+escXml(n.note)+'</p>':"");
          btn.addEventListener("click",function(){state.selectedNodeId=n.id;render();});
          list.appendChild(btn);
        });
        card.appendChild(list);
        board.appendChild(card);
      });
    }

    function renderInspector(){
      var found=state.selectedNodeId?findNode(state.selectedNodeId):null;
      if(!found){
        $("inspector-empty").classList.remove("hidden");
        $("inspector-form").classList.add("hidden");
        return;
      }
      $("inspector-empty").classList.add("hidden");
      $("inspector-form").classList.remove("hidden");
      var p=found.pillar, n=found.node;
      $("insp-pillar-badge").textContent=p.title;
      $("insp-title").value=n.title;
      $("insp-note").value=n.note;
      $("insp-pillar").innerHTML=state.pillars.map(function(x){
        return '<option value="'+escXml(x.id)+'"'+(x.id===p.id?" selected":"")+'>'+escXml(x.title)+'</option>';
      }).join("");
      document.querySelectorAll(".status-pick").forEach(function(btn){
        var st=btn.getAttribute("data-pick-status");
        var act=st===n.status;
        btn.classList.toggle("is-active",act);
        btn.style.borderColor=act?"var("+STATUS_META[st].cssVar+")":"";
        btn.style.color=act?"var("+STATUS_META[st].cssVar+")":"";
      });
      var link=$("insp-essay-link");
      if(n.essaySlug){
        link.href="../"+n.essaySlug+"/";
        link.classList.remove("hidden");
      }else{
        link.classList.add("hidden");
      }
    }

    function addTopic(pillarId){
      var p=state.pillars.find(function(x){return x.id===pillarId;})||state.pillars[0];
      p.expanded=true;
      var n={id:"n-"+Date.now(),status:"next",title:"New essay idea",note:"Add thesis, concrete example, or war story.",essaySlug:null};
      p.nodes.push(n);
      state.selectedNodeId=n.id;
      persist();
      render();
      $("insp-title").focus();
      $("insp-title").select();
    }

    function exportMd(){
      var bt=String.fromCharCode(96);
      var lines=[
        "# Puneet's Brain Map — Career Learnings & Essay Backlog",
        "",
        "A living map of topics, mental models, shipped work, and open prompts for "+bt+"/writing/"+bt+".",
        "Edit directly: flip statuses, add raw bullets under any pillar, add new pillars, or delete what doesn't feel worth writing.",
        "",
        "**Status tags**",
        "- "+bt+"[written]"+bt+" — already drafted in "+bt+"content/writing/"+bt,
        "- "+bt+"[next]"+bt+" — high-signal topic grounded in your work, ready to write next",
        "- "+bt+"[idea]"+bt+" — interesting angle or deeper cut worth considering",
        "- "+bt+"[?]"+bt+" — open prompt where only you know the real story or preference",
        "",
        "---",
        ""
      ];
      state.pillars.forEach(function(p,idx){
        lines.push("## "+(idx+1)+". "+p.title,"");
        p.nodes.forEach(function(n){
          var tag=STATUS_META[n.status].mdTag;
          lines.push("- "+bt+"["+tag+"]"+bt+" **"+n.title+"**"+(n.note?" — "+n.note:""));
        });
        lines.push("");
      });
      return lines.join("\\n");
    }

    function toast(msg){
      var t=$("map-toast");
      t.textContent=msg;
      t.classList.remove("hidden");
      clearTimeout(t._tm);
      t._tm=setTimeout(function(){t.classList.add("hidden");},2400);
    }

    function render(){
      updateCounts();
      if(state.view==="map"){
        $("mindmap-view").classList.remove("hidden");
        $("board-view").classList.add("hidden");
        renderSvg();
      }else{
        $("mindmap-view").classList.add("hidden");
        $("board-view").classList.remove("hidden");
        renderBoard();
      }
      renderInspector();
    }

    document.querySelectorAll("[data-map-status]").forEach(function(btn){
      btn.addEventListener("click",function(){
        state.filter=btn.getAttribute("data-map-status");
        document.querySelectorAll("[data-map-status]").forEach(function(b){b.setAttribute("aria-pressed",b===btn?"true":"false");});
        render();
      });
    });
    $("map-search").addEventListener("input",function(e){state.search=e.target.value.trim();render();});
    $("view-map").addEventListener("click",function(){
      state.view="map";
      $("view-map").classList.add("is-active");
      $("view-board").classList.remove("is-active");
      render();
    });
    $("view-board").addEventListener("click",function(){
      state.view="board";
      $("view-board").classList.add("is-active");
      $("view-map").classList.remove("is-active");
      render();
    });
    $("btn-expand-all").addEventListener("click",function(){state.pillars.forEach(function(p){p.expanded=true;});render();});
    $("btn-collapse-all").addEventListener("click",function(){state.pillars.forEach(function(p){p.expanded=false;});render();});
    $("btn-quick-add").addEventListener("click",function(){addTopic(state.pillars[0].id);});
    $("btn-add-pillar").addEventListener("click",function(){
      var name=prompt("Name of the new pillar / brain domain:");
      if(!name||!name.trim()) return;
      var acc=["ember","cobalt","emerald","gold"];
      var n={id:"n-"+(Date.now()+1),status:"next",title:"First topic in "+name.trim(),note:"Add angle and concrete experience.",essaySlug:null};
      state.pillars.push({id:"p-"+Date.now(),title:name.trim(),accent:acc[state.pillars.length%acc.length],expanded:true,nodes:[n]});
      state.selectedNodeId=n.id;
      persist();
      render();
    });
    $("btn-reset-map").addEventListener("click",function(){
      if(!confirm("Discard local browser edits and reload from content/brain-map.md?")) return;
      try{localStorage.removeItem(STORAGE_KEY);}catch(e){}
      state.pillars=clone(REPO_DATA);
      state.dirty=false;
      state.selectedNodeId=null;
      render();
      toast("Reset to repo version");
    });
    $("btn-close-insp").addEventListener("click",function(){state.selectedNodeId=null;render();});
    $("insp-title").addEventListener("input",function(e){
      var f=findNode(state.selectedNodeId);
      if(f){f.node.title=e.target.value;persist();if(state.view==="map")renderSvg();else renderBoard();}
    });
    $("insp-note").addEventListener("input",function(e){
      var f=findNode(state.selectedNodeId);
      if(f){f.node.note=e.target.value;persist();if(state.view==="board")renderBoard();}
    });
    $("insp-pillar").addEventListener("change",function(e){
      var f=findNode(state.selectedNodeId);
      var target=state.pillars.find(function(x){return x.id===e.target.value;});
      if(f&&target&&f.pillar.id!==target.id){
        f.pillar.nodes=f.pillar.nodes.filter(function(x){return x.id!==f.node.id;});
        target.nodes.push(f.node);
        target.expanded=true;
        persist();
        render();
      }
    });
    document.querySelectorAll(".status-pick").forEach(function(btn){
      btn.addEventListener("click",function(){
        var f=findNode(state.selectedNodeId);
        if(f){f.node.status=btn.getAttribute("data-pick-status");persist();render();}
      });
    });
    $("btn-delete-node").addEventListener("click",function(){
      var f=findNode(state.selectedNodeId);
      if(f){
        f.pillar.nodes=f.pillar.nodes.filter(function(x){return x.id!==f.node.id;});
        state.selectedNodeId=null;
        persist();
        render();
      }
    });
    $("btn-add-sibling").addEventListener("click",function(){
      var f=findNode(state.selectedNodeId);
      if(f) addTopic(f.pillar.id);
    });
    $("btn-copy-md").addEventListener("click",function(){
      var md=exportMd();
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(md).then(function(){toast("Copied Markdown for content/brain-map.md");}).catch(function(){toast("Copy failed — use Download .md");});
      }
    });
    $("btn-download-md").addEventListener("click",function(){
      var blob=new Blob([exportMd()],{type:"text/markdown;charset=utf-8"});
      var a=document.createElement("a");
      a.href=URL.createObjectURL(blob);
      a.download="brain-map.md";
      a.click();
      setTimeout(function(){URL.revokeObjectURL(a.href);},1000);
      toast("Downloaded brain-map.md");
    });

    var themeBtn=$("theme-toggle");
    if(themeBtn) themeBtn.addEventListener("click",function(){setTimeout(render,20);});
    render();
  })();
  </script>
</body>
</html>`;
}

function build() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });

  copyDir(path.join(ROOT, "assets/shots"), path.join(DIST, "assets/shots"));
  copyDir(path.join(ROOT, "assets/og"), path.join(DIST, "og"));
  // Ship deck.pdf privately at /deck.pdf for owner sharing without linking it on the site.
  const deckPdf = path.join(ROOT, "assets/deck.pdf");
  if (fs.existsSync(deckPdf)) fs.copyFileSync(deckPdf, path.join(DIST, "deck.pdf"));

  fs.writeFileSync(path.join(DIST, "index.html"), renderIndex());
  fs.writeFileSync(path.join(DIST, ".nojekyll"), "");

  for (const [i, p] of products.entries()) {
    const dir = path.join(DIST, "p", p.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), renderBrief(p, i));
  }

  // Build long-form career essays under /writing/ (kept unlinked from the main page until ready).
  const posts = loadPosts();
  if (posts.length) {
    const writingOut = path.join(DIST, "writing");
    fs.mkdirSync(writingOut, { recursive: true });
    fs.writeFileSync(path.join(writingOut, "index.html"), renderWritingIndex(posts));
    for (const [i, post] of posts.entries()) {
      const dir = path.join(writingOut, post.slug);
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, "index.html"), renderEssay(post, i, posts));
    }
  }

  // Build interactive brain map at /writing/map/ straight from content/brain-map.md (unlinked from main page).
  let mapPillars = 0;
  if (fs.existsSync(BRAIN_MAP_FILE)) {
    const pillars = parseBrainMap(fs.readFileSync(BRAIN_MAP_FILE, "utf8"));
    mapPillars = pillars.length;
    const mapOut = path.join(DIST, "writing", "map");
    fs.mkdirSync(mapOut, { recursive: true });
    fs.writeFileSync(path.join(mapOut, "index.html"), renderBrainMap(pillars, posts.length));
  }

  console.log(`Built ${products.length} briefs + ${posts.length} essays + brain map (${mapPillars} pillars) + index into ${DIST}`);
}

build();
