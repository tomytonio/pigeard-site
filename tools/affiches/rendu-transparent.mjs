// Rend un visuel HTML sur fond transparent en PNG + WebP (pages du site).
// Usage : node rendu-transparent.mjs <fichier.html> <sortie-sans-extension> <largeur> <hauteur> [densité] [sélecteur]
//   ex. : node rendu-transparent.mjs carte-fidelite-pass.html ../../assets/photos/carte-fidelite/carte-fidelite-pass 440 700 2 .pass
// Avec un sélecteur, seule cette zone est capturée (bords transparents rognés).
// Le HTML doit laisser html/body en « background:transparent ». Densité 2 par défaut (écrans Retina).
// PNG (repli universel, transparence) et WebP (qualité 88, encodé par Chromium via canvas).
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';

const [, , htmlPath, sortie, largeur, hauteur, densite = '2', selecteur] = process.argv;
if (!htmlPath || !sortie || !largeur || !hauteur) {
  console.error('Usage : node rendu-transparent.mjs <fichier.html> <sortie-sans-extension> <largeur> <hauteur> [densité]');
  process.exit(1);
}
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: +largeur, height: +hauteur }, deviceScaleFactor: +densite });
await page.goto(pathToFileURL(resolve(htmlPath)).href);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
const cible = selecteur ? page.locator(selecteur).first() : page;
const png = await cible.screenshot({ type: 'png', omitBackground: true });
writeFileSync(resolve(sortie + '.png'), png);
const webpBase64 = await page.evaluate(async (src) => {
  const img = new Image(); img.src = src; await img.decode();
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
  c.getContext('2d').drawImage(img, 0, 0);
  return c.toDataURL('image/webp', 0.88).split(',')[1];
}, 'data:image/png;base64,' + png.toString('base64'));
writeFileSync(resolve(sortie + '.webp'), Buffer.from(webpBase64, 'base64'));
await browser.close();
console.log('Écrits :', resolve(sortie + '.png'), resolve(sortie + '.webp'));
