// المصدر الوحيد للبرنامج هو index.html في جذر المستودع.
// هذا السكربت ينسخه إلى build/app.html (ويندوز) و mobile/www/index.html (أندرويد).
//   node scripts/sync-html.js          ينسخ
//   node scripts/sync-html.js --check  يفشل إن كانت النسخ مختلفة (للاستخدام في CI)
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'index.html'));
const targets = ['build/app.html', 'mobile/www/index.html'];
let bad = 0;
for (const t of targets) {
  const f = path.join(root, t);
  const same = fs.existsSync(f) && Buffer.compare(fs.readFileSync(f), src) === 0;
  if (process.argv.includes('--check')) { if (!same) { console.error('غير متزامن: ' + t); bad++; } }
  else { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, src); console.log('تم: ' + t); }
}
process.exit(bad ? 1 : 0);
