// Adds a content security policy to every built page, so the browser only runs
// scripts that came with the site. Next puts some scripts in the page itself,
// and those are allowed one by one, by their hash.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const pages = readdirSync('out', { recursive: true }).filter((file) => file.endsWith('.html'));

for (const page of pages) {
  const path = `out/${page}`;
  const html = readFileSync(path, 'utf8');
  if (html.includes('Content-Security-Policy')) continue;

  const hashes = new Set();
  for (const [, attributes, code] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\ssrc=/.test(attributes)) continue;
    hashes.add(`'sha256-${createHash('sha256').update(code).digest('base64')}'`);
  }

  const policy = [
    "default-src 'none'",
    `script-src 'self' ${[...hashes].join(' ')}`,
    "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');
  const tags =
    `<meta http-equiv="Content-Security-Policy" content="${policy}"/>` +
    '<meta name="referrer" content="strict-origin-when-cross-origin"/>';

  const secured = html.replace('<meta charSet="utf-8"/>', (charset) => charset + tags);
  if (secured === html) throw new Error(`No charset tag in ${page}`);
  writeFileSync(path, secured);
}
console.log(`Security policy added to ${pages.length} pages`);
