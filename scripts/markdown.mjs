export function esc(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/`([^`]+)`/g, "$1")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function stripInlineSyntax(text) {
  return text
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1");
}

function parseScalar(raw) {
  const v = raw.trim();
  if (v.startsWith("[") && v.endsWith("]")) {
    const inner = v.slice(1, -1).trim();
    if (!inner) return [];
    const items = [];
    let cur = "";
    let quote = null;
    for (let i = 0; i < inner.length; i++) {
      const ch = inner[i];
      if (quote) {
        if (ch === "\\" && i + 1 < inner.length) {
          cur += inner[++i];
        } else if (ch === quote) {
          quote = null;
        } else {
          cur += ch;
        }
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === ",") {
        items.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    if (cur.trim()) items.push(cur.trim());
    return items;
  }
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    return v.slice(1, -1).replace(/\\"/g, '"').replace(/\\'/g, "'");
  }
  if (/^-?\d+$/.test(v)) return Number(v);
  return v;
}

export function parseFrontmatter(raw) {
  const text = raw.replace(/\r\n/g, "\n");
  if (!text.startsWith("---\n")) {
    return { meta: {}, body: text };
  }
  const end = text.indexOf("\n---\n", 4);
  if (end === -1) {
    return { meta: {}, body: text };
  }
  const header = text.slice(4, end);
  const body = text.slice(end + 5).trim();
  const meta = {};
  for (const line of header.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const colon = trimmed.indexOf(":");
    if (colon === -1) continue;
    const key = trimmed.slice(0, colon).trim();
    const val = trimmed.slice(colon + 1);
    meta[key] = parseScalar(val);
  }
  return { meta, body };
}

function renderInline(raw) {
  const slots = [];
  const hold = (html) => {
    const idx = slots.length;
    slots.push(html);
    return `\u0000${idx}\u0000`;
  };

  // Extract inline code first so formatting markers inside code stay untouched.
  let text = raw.replace(/`([^`\n]+)`/g, (_, code) => hold(`<code>${esc(code)}</code>`));

  // Extract links before escaping so URLs keep query params clean.
  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
    const safeHref = /^(https?:\/\/|\/|\.\.?\/|#)/.test(href) ? href : "#";
    const isExternal = /^https?:\/\//.test(safeHref);
    const attrs = isExternal ? ` target="_blank" rel="noopener noreferrer"` : "";
    const renderedLabel = renderInlineSimple(label);
    return hold(`<a href="${esc(safeHref)}"${attrs}>${renderedLabel}</a>`);
  });

  text = renderInlineSimple(text);
  return text.replace(/\u0000(\d+)\u0000/g, (_, idx) => slots[Number(idx)]);
}

function renderInlineSimple(raw) {
  let text = esc(raw);
  text = text.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
  text = text.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, "$1<em>$2</em>");
  return text;
}

function isTableSeparator(line) {
  return /^\|?(\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?$/.test(line.trim());
}

function splitTableRow(line) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());
}

export function renderMarkdown(markdown) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const out = [];
  const toc = [];
  const usedIds = new Map();
  let i = 0;

  const uniqueId = (base) => {
    const slug = base || "section";
    const count = usedIds.get(slug) || 0;
    usedIds.set(slug, count + 1);
    return count === 0 ? slug : `${slug}-${count + 1}`;
  };

  const isBlockStart = (idx) => {
    if (idx >= lines.length) return true;
    const l = lines[idx];
    const t = l.trim();
    if (!t) return true;
    if (/^```/.test(t)) return true;
    if (/^#{2,3}\s+/.test(t)) return true;
    if (/^---+$/.test(t)) return true;
    if (/^>\s?/.test(t)) return true;
    if (/^[-*]\s+/.test(t)) return true;
    if (/^\d+\.\s+/.test(t)) return true;
    if (t.includes("|") && idx + 1 < lines.length && isTableSeparator(lines[idx + 1])) return true;
    return false;
  };

  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim();
      i++;
      const codeLines = [];
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      const isDiagram = !lang || lang === "text" || lang === "ascii" || lang === "diagram" || lang === "topology";
      const label = isDiagram ? (lang === "topology" ? "TOPOLOGY" : "SYSTEM DIAGRAM") : lang.toUpperCase();
      const rightTag = isDiagram ? "ASCII // 1.0" : lang.toUpperCase();
      out.push(
        `<div class="code-frame"><div class="code-head"><div class="code-dots" aria-hidden="true"><span></span><span></span><span></span></div><span class="code-title">${esc(label)}</span><span class="code-tag">${esc(rightTag)}</span></div><pre class="code-block"><code>${esc(codeLines.join("\n"))}</code></pre></div>`,
      );
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(trimmed)) {
      out.push(`<hr class="prose-rule" />`);
      i++;
      continue;
    }

    // Headings (H2, H3)
    const headingMatch = trimmed.match(/^(#{2,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const rawText = headingMatch[2].trim();
      const plainText = stripInlineSyntax(rawText);
      const id = uniqueId(slugify(plainText));
      if (level === 2) {
        toc.push({ level, id, text: plainText });
      }
      out.push(
        `<h${level} id="${esc(id)}" class="display prose-h${level}">${renderInline(rawText)}<a class="heading-anchor" href="#${esc(id)}" aria-label="Link to ${esc(plainText)}">#</a></h${level}>`,
      );
      i++;
      continue;
    }

    // Blockquote
    if (/^>\s?/.test(trimmed)) {
      const qLines = [];
      while (i < lines.length && /^>\s?/.test(lines[i].trim())) {
        qLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      const paragraphs = qLines
        .join("\n")
        .split(/\n{2,}/)
        .map((p) => `<p>${renderInline(p.replace(/\n/g, " "))}</p>`)
        .join("");
      out.push(`<blockquote class="prose-quote">${paragraphs}</blockquote>`);
      continue;
    }

    // Table
    if (trimmed.includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = splitTableRow(lines[i]);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().includes("|") && lines[i].trim()) {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      const thead = `<thead><tr>${headers.map((h) => `<th>${renderInline(h)}</th>`).join("")}</tr></thead>`;
      const tbody = `<tbody>${rows
        .map((r) => `<tr>${headers.map((_, ci) => `<td>${renderInline(r[ci] ?? "")}</td>`).join("")}</tr>`)
        .join("")}</tbody>`;
      out.push(`<div class="table-wrap"><table class="prose-table">${thead}${tbody}</table></div>`);
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i++;
      }
      out.push(
        `<ul class="prose-list">${items.map((it) => `<li>${renderInline(it)}</li>`).join("")}</ul>`,
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      out.push(
        `<ol class="prose-list prose-ol">${items.map((it) => `<li>${renderInline(it)}</li>`).join("")}</ol>`,
      );
      continue;
    }

    // Paragraph
    const pLines = [trimmed];
    i++;
    while (!isBlockStart(i)) {
      pLines.push(lines[i].trim());
      i++;
    }
    out.push(`<p>${renderInline(pLines.join(" "))}</p>`);
  }

  const plainWords = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*`[\]()_-]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const readingMins = Math.max(1, Math.round(plainWords / 220));

  const mentionedSlugs = [];
  for (const m of markdown.matchAll(/\(\.\.\/\.\.\/p\/([a-z0-9-]+)\/\)/g)) {
    if (!mentionedSlugs.includes(m[1])) mentionedSlugs.push(m[1]);
  }

  return {
    html: out.join("\n"),
    toc,
    wordCount: plainWords,
    readingMins,
    mentionedSlugs,
  };
}

export function parseBrainMap(raw) {
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  const accents = ["ember", "cobalt", "emerald", "gold"];
  const tagMap = { written: "written", next: "next", idea: "idea", "?": "prompt" };
  const pillars = [];
  let cur = null;
  let nIdx = 0;

  for (const line of lines) {
    const trimmed = line.trim();
    const h2 = trimmed.match(/^##\s+(?:\d+\.\s+)?(.+)$/);
    if (h2) {
      const title = h2[1].trim();
      cur = {
        id: slugify(title) || `pillar-${pillars.length + 1}`,
        title,
        accent: accents[pillars.length % accents.length],
        expanded: pillars.length < 4,
        nodes: [],
      };
      pillars.push(cur);
      continue;
    }
    if (!cur) continue;
    const item = trimmed.match(/^[-*]\s+`?\[([^\]]+)\]`?\s+\*\*([^*]+)\*\*(?:\s+[—–-]\s+(.+))?$/);
    if (item) {
      const status = tagMap[item[1].trim().toLowerCase()] || "idea";
      const title = item[2].trim();
      const note = (item[3] || "").trim();
      const fileMatch = note.match(/`(?:\d+-)?([a-z0-9-]+)\.md`/);
      cur.nodes.push({
        id: `n-${++nIdx}`,
        status,
        title,
        note,
        essaySlug: fileMatch ? fileMatch[1] : null,
      });
    }
  }
  return pillars;
}
