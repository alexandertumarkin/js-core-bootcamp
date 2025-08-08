#!/usr/bin/env node
/**
 * Пример fetch-скрипта с ретраями и таймаутом
 * Пример: node scripts/fetch-posts.js --q=test --limit=10
 */
import { setTimeout as delay } from 'node:timers/promises';

const args = Object.fromEntries(process.argv.slice(2).map(p => {
  const [k, v] = p.split('=');
  return [k.replace(/^--/, ''), v ?? true];
}));

const Q      = String(args.q ?? '');
const LIMIT  = Number(args.limit ?? 10);
const RETRIES = Number(args.retries ?? 2);
const TIMEOUT = Number(args.timeout ?? 8000);

async function withTimeout(promise, ms) {
  let t;
  const timeout = new Promise((_, rej) => { t = setTimeout(() => rej(new Error('Timeout')), ms); });
  const result = await Promise.race([promise, timeout]);
  clearTimeout(t);
  return result;
}

async function withRetries(fn, retries, delayMs = 500) {
  let lastErr;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (i < retries) await delay(delayMs);
    }
  }
  throw lastErr;
}

async function main() {
  const url = 'https://jsonplaceholder.typicode.com/posts';
  const fetcher = () => withTimeout(fetch(url), TIMEOUT).then(r => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  });

  const posts = await withRetries(fetcher, RETRIES);
  const filtered = posts
    .filter(p => (Q ? String(p.title).includes(Q) || String(p.body).includes(Q) : true))
    .slice(0, LIMIT);

  console.log(JSON.stringify(filtered, null, 2));
}

main().catch(e => {
  console.error('✖ Error:', e.message);
  process.exit(1);
});
