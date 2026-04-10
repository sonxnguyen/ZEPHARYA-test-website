import puppeteer from 'puppeteer';

const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.goto('http://localhost:3000', { waitUntil: 'networkidle2', timeout: 30000 });
await page.evaluate(() => {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
  document.querySelectorAll('.fade-up').forEach(el => { el.style.opacity='1'; el.style.transform='translateY(0)'; });
});
await new Promise(r => setTimeout(r, 6000));

// Hero (above fold)
await page.screenshot({ path: 'temporary screenshots/section-hero.png', clip: { x:0, y:0, width:1440, height:900 } });

// Products section
const prod = await page.$('#products');
await prod.screenshot({ path: 'temporary screenshots/section-products.png' });

// Collections section
const coll = await page.$('#collections');
await coll.screenshot({ path: 'temporary screenshots/section-collections.png' });

// Brand story section
const story = await page.$('#story');
await story.screenshot({ path: 'temporary screenshots/section-story.png' });

await browser.close();
console.log('Section screenshots saved.');
