const fs = require('node:fs');
const path = require('node:path');
const { validate } = require('../validate_meta');
const root = path.resolve(__dirname, '..');
const target = path.join(root, 'public', 'effects');
fs.mkdirSync(target, { recursive: true });
const retired = require('../retired-effects.json');
for (const name of retired) for (const ext of ['html', 'png']) {
  const file = path.join(target, name + '.' + ext);
  if (fs.existsSync(file)) {
    const archive = path.join(root, 'artifacts', 'retired-public');
    fs.mkdirSync(archive, { recursive: true });
    fs.copyFileSync(file, path.join(archive, name + '.' + ext));
    fs.unlinkSync(file);
  }
}
for (const name of require('../effects.json')) {
  const errors = validate(path.join(root, name + '.html'));
  if (errors.length) throw new Error(name + ': ' + errors.join('; '));
  for (const ext of ['html', 'png']) fs.copyFileSync(path.join(root, name + '.' + ext), path.join(target, name + '.' + ext));
  console.log('Synced ' + name);
}
