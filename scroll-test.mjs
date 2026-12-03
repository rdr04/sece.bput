import { chromium } from 'playwright';

const URL = process.argv[2] || 'http://localhost:4173';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(URL, { waitUntil: 'networkidle' });

await page.evaluate(() => {
  window.__m = { frames: [], long: 0, cls: 0 };
  let last = performance.now();
  const loop = (t) => { window.__m.frames.push(t - last); last = t; requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  new PerformanceObserver(l => l.getEntries().forEach(() => window.__m.long++)).observe({ type: 'longtask', buffered: true });
  new PerformanceObserver(l => l.getEntries().forEach(e => { if (!e.hadRecentInput) window.__m.cls += e.value; })).observe({ type: 'layout-shift', buffered: true });
});

const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
for (let y = 0; y < total; y += 100) {
  await page.mouse.wheel(0, 100);
  await page.waitForTimeout(16);
}
await page.waitForTimeout(500);

const m = await page.evaluate(() => window.__m);
const f = m.frames.slice(5);
const avg = f.reduce((a, b) => a + b, 0) / f.length;
const sorted = [...f].sort((a, b) => a - b);
console.table({
  avgFps: +(1000 / avg).toFixed(1),
  p95FrameMs: +sorted[Math.floor(f.length * 0.95)].toFixed(1),
  worstFrameMs: +Math.max(...f).toFixed(1),
  pctOver33ms: +((f.filter(x => x > 33).length / f.length) * 100).toFixed(1),
  longTasks: m.long,
  cls: +m.cls.toFixed(3),
});
await browser.close();