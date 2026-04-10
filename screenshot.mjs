import puppeteer from 'puppeteer';
import { existsSync, readdirSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const dir = join(__dirname, 'temporary screenshots');

const url   = process.argv[2] || 'http://localhost:3000';
const label = process.argv[3] || '';

// Auto-increment: find highest existing screenshot-N
const existing = existsSync(dir)
  ? readdirSync(dir).map(f => parseInt(f.match(/^screenshot-(\d+)/)?.[1] ?? 0)).filter(Boolean)
  : [];
const n = existing.length ? Math.max(...existing) + 1 : 1;

const filename = label ? `screenshot-${n}-${label}.png` : `screenshot-${n}.png`;
const outPath  = join(dir, filename);

const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
const page    = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
// Force all scroll-reveal elements visible (they start at opacity:0)
await page.evaluate(() => {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
  document.querySelectorAll('.fade-up').forEach(el => {
    el.style.opacity = '1';
    el.style.transform = 'translateY(0)';
  });
});
// Wait for redirected images (e.g. picsum) to fully load
await page.evaluate(() => new Promise(resolve => {
  const imgs = [...document.images].filter(i => !i.complete);
  if (!imgs.length) return resolve();
  let count = imgs.length;
  imgs.forEach(i => { i.onload = i.onerror = () => { if (!--count) resolve(); }; });
}));
await new Promise(r => setTimeout(r, 4000));
await page.screenshot({ path: outPath, fullPage: true });
await browser.close();

console.log(`Saved → temporary screenshots/${filename}`);
