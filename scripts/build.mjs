import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const DIST = path.join(ROOT, "dist");
const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, "data/products.json"), "utf8"));
const CSS = fs.readFileSync(path.join(ROOT, "src/styles.css"), "utf8");
const { owner, products } = DATA;
const OG_VERSION = "v4";

const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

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

// Encode email into reversed XOR-shifted char codes so no plaintext address or mailto: appears in static HTML.
function encodeEmailPayload() {
  const raw = `${owner.emailParts.user}@${owner.emailParts.domain}`;
  const key = 42;
  return Array.from(raw, (ch) => ch.charCodeAt(0) ^ key).reverse().join(",");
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
    var clock=document.getElementById("ist-clock");
    if(clock){
      function tick(){
        try{
          var now=new Date();
          var t=new Intl.DateTimeFormat("en-IN",{timeZone:"Asia/Kolkata",hour:"2-digit",minute:"2-digit",hour12:false}).format(now);
          var d=new Intl.DateTimeFormat("en-IN",{timeZone:"Asia/Kolkata",weekday:"short"}).format(now).toUpperCase();
          clock.textContent=t+" IST · "+d;
        }catch(e){}
      }
      tick();
      setInterval(tick,30000);
    }
    var copyBtn=document.getElementById("copy-handle");
    if(copyBtn){
      copyBtn.addEventListener("click",function(){
        var val=copyBtn.getAttribute("data-copy")||"@pungoyal";
        if(navigator.clipboard&&navigator.clipboard.writeText){
          navigator.clipboard.writeText(val).catch(function(){});
        }
        copyBtn.setAttribute("data-copied","true");
        copyBtn.textContent="✓ Copied "+val;
        setTimeout(function(){
          copyBtn.removeAttribute("data-copied");
          copyBtn.textContent="Copy "+val;
        },2200);
      });
    }
    var emailBtn=document.getElementById("reveal-email");
    if(emailBtn){
      var decoded=null;
      emailBtn.addEventListener("click",function(){
        if(!decoded){
          var raw=emailBtn.getAttribute("data-e")||"";
          decoded=raw.split(",").reverse().map(function(n){return String.fromCharCode((+n)^42);}).join("");
          var out=document.getElementById("email-value");
          if(out){
            out.textContent=decoded;
            out.setAttribute("data-revealed","true");
          }
          var compose=document.getElementById("compose-email");
          if(compose){
            compose.setAttribute("href","mai"+"lto:"+decoded);
            compose.classList.remove("hidden");
          }
        }
        if(navigator.clipboard&&navigator.clipboard.writeText){
          navigator.clipboard.writeText(decoded).catch(function(){});
        }
        emailBtn.setAttribute("data-copied","true");
        emailBtn.textContent="✓ Copied email";
        setTimeout(function(){
          emailBtn.removeAttribute("data-copied");
          emailBtn.textContent="Copy email";
        },2200);
      });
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
        <a href="${prefix}#contact">Contact</a>
      </nav>
      <div class="top-actions">
        <a href="${prefix}#contact" class="btn btn-sm btn-emerald-outline">Say hello</a>
        <button id="theme-toggle" type="button" class="icon-btn" aria-label="Toggle light or dark theme" title="Toggle theme">
          ◐
        </button>
      </div>
    </div>
  </header>`;
}

function contactSection() {
  const names = products.map((p) => p.name).join(", ");
  const waText = encodeURIComponent(
    `${owner.name} — ${products.length} shipped products (${names}): ${owner.siteUrl}`,
  );
  const linkedinPath = owner.linkedin
    .replace(/^https?:\/\/(www\.)?linkedin\.com\//, "")
    .replace(/\/+$/, "");
  return `
    <section id="contact" class="contact-section" aria-labelledby="contact-title">
      <div class="contact-shell">
        <div class="contact-telemetry">
          <div class="telemetry-live">
            <span class="status-dot" aria-hidden="true"></span>
            <span>Direct Line · ${esc(owner.location)}</span>
          </div>
          <div class="telemetry-clock">
            <span id="ist-clock" class="clock-pill">IST</span>
            <span>Ideas · Feedback · Collab</span>
          </div>
        </div>

        <div class="contact-head">
          <div>
            <h2 id="contact-title" class="display">Let’s build something worth shipping.</h2>
            <p class="contact-lead">
              Always happy to talk shop on ontology-first fintech, local-first cryptography, zero-bloat consumer apps, or anything in this lineup. Best reached on X, LinkedIn, or GitHub.
            </p>
          </div>
          <div class="contact-quick">
            <button id="copy-handle" type="button" class="btn btn-sm btn-line copy-btn" data-copy="@${esc(owner.handle)}">
              Copy @${esc(owner.handle)}
            </button>
            <a href="https://wa.me/?text=${waText}" class="btn btn-sm btn-emerald-outline">
              Share on WhatsApp ↗
            </a>
          </div>
        </div>

        <div class="contact-grid">
          <a href="${esc(owner.x)}" class="handle-card handle-card-x" target="_blank" rel="noopener noreferrer">
            <div>
              <div class="handle-top">
                <span class="handle-icon" aria-hidden="true">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                </span>
                <span class="handle-arrow" aria-hidden="true">↗</span>
              </div>
              <h3 class="display handle-name" style="margin-top:14px">X / Twitter</h3>
              <div class="handle-slug">@${esc(owner.handle)}</div>
              <p class="handle-desc">Fastest place for a DM, product feedback, or shipping threads.</p>
            </div>
            <div class="handle-foot">
              <span>x.com/${esc(owner.handle)}</span>
              <span style="color:var(--cobalt-soft)">Fastest reply</span>
            </div>
          </a>

          <a href="${esc(owner.linkedin)}" class="handle-card handle-card-li" target="_blank" rel="noopener noreferrer">
            <div>
              <div class="handle-top">
                <span class="handle-icon" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002ZM7 8.48H3V21h4V8.48Zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68Z"/></svg>
                </span>
                <span class="handle-arrow" aria-hidden="true">↗</span>
              </div>
              <h3 class="display handle-name" style="margin-top:14px">LinkedIn</h3>
              <div class="handle-slug">/${esc(linkedinPath)}</div>
              <p class="handle-desc">Background, work history, advisory chats, and professional intros.</p>
            </div>
            <div class="handle-foot">
              <span>linkedin.com/${esc(linkedinPath)}</span>
              <span style="color:var(--sky-soft)">Work &amp; bio</span>
            </div>
          </a>

          <a href="${esc(owner.github)}" class="handle-card handle-card-gh" target="_blank" rel="noopener noreferrer">
            <div>
              <div class="handle-top">
                <span class="handle-icon" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"/></svg>
                </span>
                <span class="handle-arrow" aria-hidden="true">↗</span>
              </div>
              <h3 class="display handle-name" style="margin-top:14px">GitHub</h3>
              <div class="handle-slug">@${esc(owner.handle)}</div>
              <p class="handle-desc">Open-source code for Vesper, Souvenir, Hexfield, Poker, Kite CLI, and Caddy Edge.</p>
            </div>
            <div class="handle-foot">
              <span>github.com/${esc(owner.handle)}</span>
              <span style="color:var(--ember-soft)">Personal repos</span>
            </div>
          </a>

          <a href="${esc(owner.orgGithub)}" class="handle-card handle-card-org" target="_blank" rel="noopener noreferrer">
            <div>
              <div class="handle-top">
                <span class="handle-icon" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 2 7l10 5 10-5-10-5Z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/></svg>
                </span>
                <span class="handle-arrow" aria-hidden="true">↗</span>
              </div>
              <h3 class="display handle-name" style="margin-top:14px">vaari.dev</h3>
              <div class="handle-slug">@vaari-dev</div>
              <p class="handle-desc">Product studio home of AlphaDesk, Aangan, Pantry, and shared self-hosted infra.</p>
            </div>
            <div class="handle-foot">
              <span>github.com/vaari-dev</span>
              <span style="color:var(--emerald-soft)">Studio org</span>
            </div>
          </a>
        </div>

        <div class="email-strip" aria-label="Direct email">
          <div class="email-strip-left">
            <span class="handle-icon email-icon" aria-hidden="true">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
            </span>
            <div style="min-width:0">
              <div class="email-label">Direct Email</div>
              <div id="email-value" class="email-value">Protected from spam bots · click to reveal &amp; copy</div>
            </div>
          </div>
          <div class="email-actions">
            <button id="reveal-email" type="button" class="btn btn-sm btn-line email-btn" data-e="${esc(encodeEmailPayload())}">
              Reveal email
            </button>
            <a id="compose-email" href="#contact" class="btn btn-sm btn-emerald-outline hidden">
              Open mail app ↗
            </a>
          </div>
        </div>
      </div>
    </section>`;
}

function footer(prefix = "") {
  return `
  <footer class="site-footer">
    <div class="wrap footer-inner">
      <span><strong style="color:var(--ink)">${esc(owner.name)}</strong> · ${esc(owner.location)}</span>
      <div class="footer-links">
        <a href="${prefix}#contact">Contact</a>
        <a href="${esc(owner.x)}">X</a>
        <a href="${esc(owner.linkedin)}">LinkedIn</a>
        <a href="${esc(owner.github)}">GitHub</a>
        <a href="${esc(owner.orgGithub)}">vaari-dev</a>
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

    ${contactSection()}
  </main>
  ${footer("")}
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

    <div class="brief-contact-nudge">
      <span>Curious about <strong style="color:var(--ink)">${esc(p.name)}</strong> or want to trade notes?</span>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <a href="${esc(owner.x)}" class="btn btn-sm btn-line">DM @${esc(owner.handle)} on X ↗</a>
        <a href="${esc(owner.linkedin)}" class="btn btn-sm btn-line" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
        <a href="../../#contact" class="btn btn-sm btn-emerald-outline">Contact →</a>
      </div>
    </div>

    <nav class="brief-nav" aria-label="Other products">
      <a href="../${esc(prev.slug)}/" class="btn btn-sm btn-line">← ${esc(prev.name)}</a>
      <a href="../${esc(next.slug)}/" class="btn btn-sm btn-line">${esc(next.name)} →</a>
    </nav>
  </main>
  ${footer("../../")}
  ${pageScript()}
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

  console.log(`Built ${products.length} briefs + index into ${DIST}`);
}

build();
