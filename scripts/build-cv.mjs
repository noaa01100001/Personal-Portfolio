// Genera public/cv/CV_Ainhoa_Castillo_{es,en,fr}.pdf (A4) desde la ruta /?cv=<idioma>.
// Uso: npm run build:cv   (requiere Microsoft Edge o Chrome instalado)
import { createServer } from 'vite';
import { chromium } from 'playwright-core';
import fs from 'node:fs';

const PORT = 3111;
fs.mkdirSync('public/cv', { recursive: true });
const server = await createServer({ server: { port: PORT, host: '127.0.0.1' }, logLevel: 'error' });
await server.listen();

let browser;
for (const channel of ['msedge', 'chrome']) {
  try { browser = await chromium.launch({ channel }); break; } catch { /* siguiente */ }
}
if (!browser) { await server.close(); throw new Error('No se encontró Edge ni Chrome'); }

try {
  for (const lang of ['es', 'en', 'fr']) {
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${PORT}/?cv=${lang}`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#cv-doc');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => [...document.images].every((i) => i.complete));
    const out = `public/cv/CV_Ainhoa_Castillo_${lang}.pdf`;
    await page.pdf({ path: out, format: 'A4', printBackground: true, margin: { top: '13mm', right: '0', bottom: '13mm', left: '0' } });
    console.log('OK', out);
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
