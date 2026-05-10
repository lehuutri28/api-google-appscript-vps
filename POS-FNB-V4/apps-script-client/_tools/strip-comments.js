#!/usr/bin/env node
/**
 * strip-comments.js — Xoá comment khỏi .js + .html trước khi clasp push.
 *
 * Mục tiêu: khách clone Apps Script không thấy comment tiếng Việt
 * leak business logic (vd "// gọi backend Sepay verify").
 *
 * Cách dùng:
 *   node _tools/strip-comments.js anh-tuan
 *   → đọc anh-tuan/src/*.js + anh-tuan/html/*.html
 *   → ghi output vào anh-tuan/_dist/ (gitignore)
 *   → clasp push từ _dist/
 *
 * KHÔNG chạy trên thư mục source — chỉ build sang _dist/.
 *
 * Strip:
 *  - Block comments /* ... * /  (bao gồm JSDoc)
 *  - Line comments //
 *  - HTML comments <!-- ... -->  (chỉ trong file .html, KHÔNG trong <script>)
 *
 * Giữ:
 *  - Chuỗi string có '//' hoặc '/*' bên trong (vd URL https://...)
 *  - Regex literals
 *  - Shebang #!
 */

const fs = require('fs');
const path = require('path');

const customer = process.argv[2];
if (!customer) {
  console.error('Usage: node strip-comments.js <customer-folder>');
  process.exit(1);
}

const ROOT = path.resolve(__dirname, '..', customer);
const DIST = path.resolve(__dirname, '..', customer, '_dist');

if (!fs.existsSync(ROOT)) {
  console.error(`Customer folder not found: ${ROOT}`);
  process.exit(1);
}

// Clean dist
if (fs.existsSync(DIST)) fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

/**
 * Strip JS comments — state machine để tránh xoá nhầm trong string/regex.
 */
function stripJsComments(src) {
  let out = '';
  let i = 0;
  const n = src.length;
  let inSingle = false;   // 'string'
  let inDouble = false;   // "string"
  let inTemplate = false; // `template`
  let inRegex = false;
  let templateDepth = 0;

  while (i < n) {
    const ch = src[i];
    const next = src[i + 1];

    if (!inSingle && !inDouble && !inTemplate && !inRegex) {
      // Block comment
      if (ch === '/' && next === '*') {
        i += 2;
        while (i < n && !(src[i] === '*' && src[i + 1] === '/')) i++;
        i += 2;
        continue;
      }
      // Line comment
      if (ch === '/' && next === '/') {
        i += 2;
        while (i < n && src[i] !== '\n') i++;
        continue;
      }
      // String entry
      if (ch === "'") { inSingle = true; out += ch; i++; continue; }
      if (ch === '"') { inDouble = true; out += ch; i++; continue; }
      if (ch === '`') { inTemplate = true; out += ch; i++; continue; }
      // Regex literal — heuristic: '/' sau token operator/keyword/start
      if (ch === '/' && _looksLikeRegexStart(out)) {
        inRegex = true;
        out += ch;
        i++;
        continue;
      }
    } else if (inSingle) {
      if (ch === '\\') { out += ch + (src[i + 1] || ''); i += 2; continue; }
      if (ch === "'") inSingle = false;
    } else if (inDouble) {
      if (ch === '\\') { out += ch + (src[i + 1] || ''); i += 2; continue; }
      if (ch === '"') inDouble = false;
    } else if (inTemplate) {
      if (ch === '\\') { out += ch + (src[i + 1] || ''); i += 2; continue; }
      if (ch === '`') inTemplate = false;
    } else if (inRegex) {
      if (ch === '\\') { out += ch + (src[i + 1] || ''); i += 2; continue; }
      if (ch === '/') inRegex = false;
    }

    out += ch;
    i++;
  }
  // Collapse 3+ blank lines → 1
  return out.replace(/\n{3,}/g, '\n\n');
}

function _looksLikeRegexStart(prevOut) {
  // Lấy ký tự non-whitespace cuối
  for (let i = prevOut.length - 1; i >= 0; i--) {
    const c = prevOut[i];
    if (/\s/.test(c)) continue;
    // Sau các operator/punct → có thể là regex
    return /[=({,;:!&|?+\-*<>%^~[]/.test(c) || prevOut.slice(i - 5, i + 1).match(/return$/) != null;
  }
  return true;
}

/**
 * Strip HTML comments — chỉ ngoài <script>.
 */
function stripHtmlComments(src) {
  let out = '';
  let i = 0;
  const n = src.length;
  while (i < n) {
    // <script>...</script> — keep nội dung nhưng strip JS comments bên trong
    const lower = src.slice(i, i + 8).toLowerCase();
    if (lower === '<script>' || lower.startsWith('<script ')) {
      const close = src.indexOf('</script>', i);
      if (close === -1) { out += src.slice(i); break; }
      const tagEnd = src.indexOf('>', i) + 1;
      const head = src.slice(i, tagEnd);
      const body = src.slice(tagEnd, close);
      out += head + stripJsComments(body) + '</script>';
      i = close + '</script>'.length;
      continue;
    }
    // <!-- ... -->
    if (src[i] === '<' && src.slice(i, i + 4) === '<!--') {
      const end = src.indexOf('-->', i + 4);
      if (end === -1) break;
      i = end + 3;
      continue;
    }
    out += src[i];
    i++;
  }
  return out.replace(/\n{3,}/g, '\n\n');
}

function processFile(srcPath, outPath) {
  const ext = path.extname(srcPath).toLowerCase();
  const src = fs.readFileSync(srcPath, 'utf8');
  let out;
  if (ext === '.js' || ext === '.gs') out = stripJsComments(src);
  else if (ext === '.html') out = stripHtmlComments(src);
  else out = src;
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, out, 'utf8');
}

function walk(dir, base) {
  const items = fs.readdirSync(dir, { withFileTypes: true });
  for (const it of items) {
    if (it.name === '_dist' || it.name === 'node_modules' || it.name.startsWith('.')) continue;
    const full = path.join(dir, it.name);
    const rel = path.relative(base, full);
    const out = path.join(DIST, rel);
    if (it.isDirectory()) walk(full, base);
    else processFile(full, out);
  }
}

// Copy appsscript.json + .clasp.json (clasp cần)
walk(ROOT, ROOT);

// .claspignore: ignore _dist trong source root nhưng dist mới là cwd push
const claspIgnore = path.join(DIST, '.claspignore');
if (!fs.existsSync(claspIgnore)) {
  fs.writeFileSync(claspIgnore, '_dist/**\nnode_modules/**\n_tools/**\n', 'utf8');
}

const stat = (() => {
  let count = 0;
  (function recur(d) {
    fs.readdirSync(d, { withFileTypes: true }).forEach(it => {
      if (it.isDirectory()) recur(path.join(d, it.name));
      else count++;
    });
  })(DIST);
  return count;
})();

console.log(`✅ Stripped ${stat} files → ${path.relative(process.cwd(), DIST)}`);
console.log(`Push: cd ${customer}/_dist && clasp push -f`);
