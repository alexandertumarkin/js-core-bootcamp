#!/usr/bin/env node
/**
 * Генератор фикстур: создаёт users/orders и сохраняет в fixtures/*.json
 * Пример: node scripts/generate-fixtures.js --count=100 --seed=42 --out=fixtures/users.json
 */
import fs from 'node:fs';
import path from 'node:path';

const args = Object.fromEntries(process.argv.slice(2).map(p => {
  const [k, v] = p.split('=');
  return [k.replace(/^--/, ''), v ?? true];
}));

const COUNT = Number(args.count ?? 10);
const SEED  = Number(args.seed ?? 42);
const OUT   = String(args.out ?? 'fixtures/users.json');

// детерминированный PRNG (xorshift32-подобный)
function makePrng(seed) {
  let x = seed >>> 0 || 1;
  return () => {
    x ^= x << 13; x >>>= 0;
    x ^= x >> 17; x >>>= 0;
    x ^= x << 5;  x >>>= 0;
    return (x >>> 0) / 2**32;
  };
}

const rnd = makePrng(SEED);

function randomInt(min, max) {
  return Math.floor(rnd() * (max - min + 1)) + min;
}

function randomItem(arr) {
  return arr[randomInt(0, arr.length - 1)];
}

function makeUser(id) {
  const names = ['Alex', 'Maria', 'John', 'Yuki', 'Ibrahim', 'Sara', 'Liu', 'Mateo'];
  const domains = ['example.com', 'mail.test', 'dev.local'];
  const name = randomItem(names);
  const user = {
    id,
    name,
    email: `${name.toLowerCase()}${randomInt(1, 999)}@${randomItem(domains)}`,
    createdAt: new Date(Date.now() - randomInt(0, 30) * 864e5).toISOString()
  };
  return user;
}

const data = Array.from({ length: COUNT }, (_, i) => makeUser(i + 1));

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(data, null, 2), 'utf-8');
console.log(`✔ Wrote ${COUNT} users to ${OUT} (seed=${SEED})`);
