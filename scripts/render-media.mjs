import fs from "node:fs";
import path from "node:path";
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
  ember: { solid: "#f97316", soft: "#fdba74", glow: "rgba(249,115,22,0.34)" },
  cobalt: { solid: "#3b82f6", soft: "#93c5fd", glow: "rgba(59,130,246,0.34)" },
  gold: { solid: "#fbbf24", soft: "#fde68a", glow: "rgba(251,191,36,0.30)" },
  emerald: { solid: "#10b981", soft: "#6ee7b7", glow: "rgba(16,185,129,0.32)" },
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
      <span>TypeScript · Python · Rust · Java · Docker</span>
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

function deckHtml() {
  const cover = `
    <section class="slide cover">
      <div class="top-row">
        <span class="pill">● ${products.length} SHIPPED PRODUCTS</span>
        <span class="mono muted">${esc(owner.siteUrl.replace("https://", ""))}</span>
      </div>
      <div class="cover-main">
        <div class="eyebrow">${esc(owner.name)} · ${esc(owner.location)}</div>
        <h1>${esc(owner.tagline)}</h1>
        <p class="lead">${esc(owner.bio)}</p>
        <div class="cover-grid">
          ${products
            .map((p, i) => {
              const target = p.liveUrl || `${owner.siteUrl}/p/${p.slug}/`;
              const cls = i === 0 ? "mini-tile mini-tile-hero" : "mini-tile";
              return `
            <a class="${cls}" href="${esc(target)}">
              <strong>${esc(p.name)}</strong>
              <span class="mono">${esc(p.badge)}</span>
            </a>`;
            })
            .join("")}
        </div>
      </div>
      <div class="slide-foot">
        <a href="${esc(owner.siteUrl)}">Interactive Portfolio: ${esc(owner.siteUrl)}</a>
        <a href="${esc(owner.github)}">github.com/${esc(owner.handle)}</a>
      </div>
    </section>`;

  const slides = products
    .map((p, idx) => {
      const a = ACCENT[p.accent] ?? ACCENT.cobalt;
      const briefUrl = `${owner.siteUrl}/p/${p.slug}/`;
      const primaryUrl = p.liveUrl || briefUrl;
      const primaryLabel = p.liveUrl
        ? `${p.liveUrl.replace("https://", "")} ↗`
        : `Brief: /p/${p.slug}/ ↗`;
      const footLeft = p.liveUrl
        ? `<a href="${esc(p.liveUrl)}" style="color:${a.soft};font-weight:700">Live: ${esc(p.liveUrl)}</a>`
        : `<a href="${esc(briefUrl)}" style="color:${a.soft};font-weight:700">Brief: ${esc(briefUrl)}</a>`;
      const footRight = p.repoUrl
        ? `<a href="${esc(p.repoUrl)}">Code: ${esc(p.repoUrl.replace("https://", ""))}</a>`
        : `<span class="muted">${esc(p.repoNote || "Private repo")}</span>`;

      const visual = p.screenshot
        ? `<div class="shot"><img src="${imgDataUri(p.screenshot)}"/></div>`
        : `<div class="code-panel">
            <div class="mono" style="color:${a.soft};font-weight:700;margin-bottom:10px">${esc(p.badge)}</div>
            ${p.architecture.map((line) => `<div style="margin-bottom:8px;color:#cbd5e1">› ${esc(line)}</div>`).join("")}
          </div>`;
      const metricsStrip = p.metrics?.length
        ? `<div class="metrics-row">${p.metrics
            .map((m) => `<div class="m-cell"><strong>${esc(m.value)}</strong><span class="mono">${esc(m.label)}</span></div>`)
            .join("")}</div>`
        : "";

      return `
      <section class="slide" style="--accent:${a.solid}">
        <div class="top-row">
          <span class="pill" style="color:${a.soft};border-color:${a.solid}">${String(idx + 1).padStart(2, "0")} / ${String(products.length).padStart(2, "0")} · ${esc(p.badge)}</span>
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
            ${p.features.map((f) => `<div class="item"><strong>${esc(f.title)}</strong><span>${esc(f.body)}</span></div>`).join("")}
          </div>
          <div class="box">
            <div class="eyebrow">Under the hood</div>
            <p class="prob">${esc(p.problem)}</p>
            ${p.architecture.map((line) => `<div class="arch">› ${esc(line)}</div>`).join("")}
          </div>
        </div>
        <div class="slide-foot">
          ${footLeft}
          ${footRight}
        </div>
      </section>`;
    })
    .join("");

  return `<!doctype html><html><head><meta charset="utf-8"/>
  <style>
    @page { size: 1080px 1350px; margin: 0; }
    * { box-sizing: border-box; }
    html, body {
      margin: 0; padding: 0; height: auto; overflow: visible;
      background: #07090e; color: #f3f5f9;
      font-family: "DejaVu Sans", system-ui, -apple-system, sans-serif;
    }
    h1, h2, .mini-tile strong { font-family: "DejaVu Sans", system-ui, sans-serif; }
    a { color: inherit; text-decoration: none; }
    .mono { font-family: "DejaVu Sans Mono", ui-monospace, monospace; }
    .muted { color: #9ca6ba; }
    /* Opaque fills only (no CSS radial-gradient / rgba transparency groups) so Safari, Preview, and WhatsApp viewers always render every slide cleanly. */
    .slide {
      width: 1080px; height: 1350px; padding: 48px 54px;
      page-break-after: always; break-after: page;
      display: flex; flex-direction: column; justify-content: space-between;
      background: #07090e;
      border-top: 6px solid var(--accent, #f97316);
    }
    .slide:last-child { page-break-after: auto; break-after: auto; }
    .top-row { display: flex; justify-content: space-between; align-items: center; font-size: 16px; }
    .pill {
      font-family: "DejaVu Sans Mono", ui-monospace, monospace; font-size: 14.5px; font-weight: 700;
      letter-spacing: 1.4px; text-transform: uppercase;
      padding: 8px 16px; border-radius: 999px;
      background: #10141e; border: 1.5px solid #263044; color: #34d399;
    }
    .link-pill {
      font-size: 14.5px; font-weight: 700; color: #f3f5f9;
      padding: 8px 16px; border-radius: 999px; background: #181f2e;
      border: 1.5px solid #2a344a;
    }
    .eyebrow {
      font-family: "DejaVu Sans Mono", ui-monospace, monospace; font-size: 13.5px; font-weight: 700;
      letter-spacing: 1.8px; text-transform: uppercase; color: #9ca6ba; margin-bottom: 8px;
    }
    .cover-main h1 { margin: 8px 0 0; font-size: 76px; line-height: 1.02; letter-spacing: -0.03em; }
    .lead { margin: 18px 0 0; font-size: 22px; line-height: 1.4; color: #a7b1c4; max-width: 900px; }
    .cover-grid { margin-top: 28px; display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    .mini-tile {
      padding: 16px 20px; border-radius: 16px;
      background: #10141e; border: 1.5px solid #263044;
      display: flex; flex-direction: column; gap: 4px;
    }
    .mini-tile-hero {
      grid-column: span 2;
      background: #1c130d;
      border-color: #f97316;
      padding: 20px 22px;
    }
    .mini-tile-hero strong { color: #fdba74; font-size: 26px; }
    .mini-tile strong { font-size: 22px; }
    .mini-tile span { font-size: 13.5px; color: #9ca6ba; }
    .head-block h2 { margin: 0; font-size: 56px; line-height: 1.02; letter-spacing: -0.03em; }
    .sub { margin: 10px 0 0; font-size: 21px; line-height: 1.35; color: #a7b1c4; }
    .tags { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 14px; }
    .tag {
      font-family: "DejaVu Sans Mono", ui-monospace, monospace; font-size: 13.5px; font-weight: 700;
      padding: 6px 13px; border-radius: 999px; background: #181f2e;
      border: 1.5px solid #2a344a; color: #f3f5f9;
    }
    .shot {
      height: 350px; border-radius: 18px; overflow: hidden;
      border: 1.5px solid #2a344a; background: #0a0d14;
    }
    .shot img { width: 100%; height: 100%; object-fit: cover; object-position: center 24%; }
    .code-panel {
      height: 290px; border-radius: 18px; padding: 24px 26px;
      border: 1.5px solid #2a344a; background: #0d121d;
      font-size: 16.5px; line-height: 1.46; display: flex; flex-direction: column; justify-content: center;
    }
    .metrics-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
    .m-cell {
      padding: 12px 16px; border-radius: 14px; background: #10141e;
      border: 1.5px solid #263044; display: flex; flex-direction: column; gap: 3px;
    }
    .m-cell strong { font-size: 22px; color: #f3f5f9; }
    .m-cell span { font-size: 12px; color: #9ca6ba; }
    .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
    .box {
      padding: 18px 20px; border-radius: 16px; background: #10141e;
      border: 1.5px solid #263044;
    }
    .item { margin-top: 9px; }
    .item strong { display: block; font-size: 15.5px; color: #f3f5f9; }
    .item span { font-size: 13px; line-height: 1.36; color: #a7b1c4; }
    .prob { margin: 0 0 9px; font-size: 14px; line-height: 1.38; color: #f3f5f9; }
    .arch { margin-top: 6px; font-size: 13px; line-height: 1.36; color: #a7b1c4; }
    .slide-foot {
      display: flex; justify-content: space-between; align-items: center;
      border-top: 1.5px dashed #2a344a; padding-top: 16px;
      font-family: "DejaVu Sans Mono", ui-monospace, monospace; font-size: 14.5px; color: #9ca6ba;
    }
  </style></head><body>${cover}${slides}</body></html>`;
}

async function main() {
  const ogDir = path.join(ROOT, "assets/og");
  fs.mkdirSync(ogDir, { recursive: true });
  const browser = await chromium.launch({ args: ["--no-sandbox"] });

  // Optimize flagship shots to fast web sizes (< 220 KB)
  for (const name of ["alphadesk.jpg", "souvenir.jpg", "hexfield.jpg", "pantry.jpg"]) {
    const file = path.join(ROOT, "assets/shots", name);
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
    const kb = Math.round(fs.statSync(outPath).size / 1024);
    console.log(`OG ${outName}: ${kb} KB`);
  };

  await renderOg(homeOgHtml(), "home.png");
  for (const p of products) {
    await renderOg(productOgHtml(p), `${p.slug}.png`);
  }
  await ogCtx.close();

  // Render clickable 4:5 vertical mobile PDF deck for WhatsApp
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
