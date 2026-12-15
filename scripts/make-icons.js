// يولّد build/icon.png و build/icon.ico من mobile/playstore-icon-512.png (لبناء نسخة ويندوز).
// يحتاج: npm i --no-save sharp png-to-ico   (يُنفَّذ تلقائياً في workflow)
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
(async () => {
  const sharp = require('sharp'), pngToIco = require('png-to-ico');
  const src = path.join(root, 'mobile', 'playstore-icon-512.png');
  const png = await sharp(src).resize(256, 256).png().toBuffer();
  fs.writeFileSync(path.join(root, 'build', 'icon.png'), png);
  fs.writeFileSync(path.join(root, 'build', 'icon.ico'), await (pngToIco.default || pngToIco)(png));
  console.log('icons ok');
})().catch(e => { console.error(e); process.exit(1); });
