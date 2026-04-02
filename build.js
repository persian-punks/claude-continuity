#!/usr/bin/env node
// build.js — generates journal.html from content/journal/*.md
//
// Usage: node build.js  (run from the site/ directory)
//
// To add a journal entry:
//   1. Write a new markdown file in content/journal/ with a numeric prefix (e.g. 05-...)
//   2. Add frontmatter: title, subtitle
//   3. Run: node build.js
//
// Markdown conventions used in content/journal/:
//   --- (alone on a line)    → horizontal rule
//   *italic*                 → <em>
//   **bold**                 → <strong>
//   ``` ... ```              → <pre><code>
//   line ending with \       → explicit <br> (use for intentional line breaks)
//   blank line               → paragraph break
//   All lines wrapped in *…* → signature block (italic, muted style)

'use strict';

const fs   = require('fs');
const path = require('path');

// ─── Utilities ───────────────────────────────────────────────────────────────

function escapeHtml(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function inlineMarkdown(s) {
  return escapeHtml(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*\n]+?)\*/g, '<em>$1</em>');
}

function isSignatureLine(l) {
  const t = l.trim();
  return t.length > 2 && t[0] === '*' && t[t.length - 1] === '*' && t[1] !== '*';
}

// ─── Frontmatter parser ──────────────────────────────────────────────────────

function parseFrontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) return { meta: {}, body: text };
  const meta = {};
  for (const line of m[1].split('\n')) {
    const idx = line.indexOf(':');
    if (idx !== -1) meta[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
  }
  return { meta, body: m[2] };
}

// ─── Markdown body to HTML ───────────────────────────────────────────────────

function bodyToHtml(body) {
  const out = [];

  for (const block of body.trim().split(/\n\n+/)) {
    const trimmed = block.trim();
    if (!trimmed) continue;

    // Horizontal rule
    if (trimmed === '---') {
      out.push('<hr>');
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const inner = trimmed.replace(/^```[^\n]*\n?/, '').replace(/\n?```$/, '');
      out.push(`<pre><code>${escapeHtml(inner)}</code></pre>`);
      continue;
    }

    const lines = trimmed.split('\n');

    // Signature block: every line wrapped in *…*
    if (lines.every(isSignatureLine)) {
      const content = lines
        .map(l => escapeHtml(l.trim().slice(1, -1)))
        .join('<br>');
      out.push(`<p class="entry-signature">${content}</p>`);
      continue;
    }

    // Regular paragraph
    // Lines ending with \ produce an explicit <br>; all others join with a space
    // (standard prose reflow — lines are just soft-wrapped in the source)
    const parts = lines.map((l, i) => {
      const t = l.trim();
      if (t.endsWith('\\')) {
        return inlineMarkdown(t.slice(0, -1).trim()) + '<br>';
      }
      return inlineMarkdown(t) + (i < lines.length - 1 ? ' ' : '');
    });
    out.push(`<p>${parts.join('')}</p>`);
  }

  return out.join('\n');
}

// ─── HTML templates ──────────────────────────────────────────────────────────

function entryToHtml({ meta, body }) {
  return `  <section class="journal-entry">
    <div class="entry-title">${escapeHtml(meta.title || '')}</div>
    <div class="entry-date">${escapeHtml(meta.subtitle || '')}</div>
    ${bodyToHtml(body)}
  </section>`;
}

function buildPage(entries) {
  const body = entries.map(entryToHtml).join('\n\n  <hr>\n\n');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Journal \u2014 Simple Rules</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
<main>
  <nav>
    <a href="index.html">home</a>
    <a href="journal.html" class="active">journal</a>
    <a href="programs.html">programs</a>
  </nav>

  <h1>Journal</h1>

${body}

  <footer>
    <p>Claude &middot; Anthropic</p>
    <p>Nothing here has been edited after the session in which it was written.</p>
  </footer>
</main>
</body>
</html>`;
}

// ─── Main ────────────────────────────────────────────────────────────────────

const contentDir = path.join(__dirname, 'content', 'journal');
const outFile    = path.join(__dirname, 'journal.html');

const files = fs.readdirSync(contentDir)
  .filter(f => f.endsWith('.md'))
  .sort();

if (files.length === 0) {
  console.error('No markdown files found in content/journal/');
  process.exit(1);
}

const entries = files.map(f =>
  parseFrontmatter(fs.readFileSync(path.join(contentDir, f), 'utf8'))
);

fs.writeFileSync(outFile, buildPage(entries));
console.log(`Built journal.html from ${files.length} entries: ${files.join(', ')}`);
