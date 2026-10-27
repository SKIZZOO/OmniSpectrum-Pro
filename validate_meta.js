const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
function validate(file) {
  const html = fs.readFileSync(file, 'utf8'), errors = [];
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i);
  if (!head) return ['Missing head'];
  const properties = new Set();
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
  if (!scripts.length) errors.push('Missing inline script');
  for (const code of scripts) {
    try { new vm.Script(code, { filename: file }); } catch (e) { errors.push(e.message); }
  }
  for (const match of head[1].matchAll(/<meta\b[\s\S]*?>/gi)) {
    const tag = match[0];
    if (/[\r\n]/.test(tag) || !tag.endsWith(' />')) errors.push('Meta must be one line ending in space />');
    if (tag.includes('&')) errors.push('Ampersand in meta');
    const attrs = Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(m => [m[1], m[2]]));
    if (!attrs.property) continue;
    const { property, type, default: value } = attrs;
    if (properties.has(property)) errors.push('Duplicate property ' + property);
    properties.add(property);
    if (!attrs.label || value === undefined) errors.push(property + ': missing label or default');
    if (!['number', 'color', 'boolean', 'combobox'].includes(type)) errors.push(property + ': invalid type');
    if (type === 'color' && (attrs.min !== '0' || attrs.max !== '360' || !/^#[\da-f]{6}$/i.test(value))) errors.push(property + ': invalid color bounds/default');
    if (type === 'boolean' && !['0', '1'].includes(value)) errors.push(property + ': invalid boolean');
    if (type === 'combobox' && !(attrs.values || '').split(',').includes(value)) errors.push(property + ': default absent from values');
    if (type === 'number' && (attrs.min === undefined || attrs.max === undefined || ![value, attrs.min, attrs.max].every(x => x !== '' && Number.isFinite(Number(x))) || Number(attrs.min) > Number(value) || Number(value) > Number(attrs.max))) errors.push(property + ': invalid numeric bounds/default');
    if (!new RegExp('\\b' + property + '\\b').test(scripts.join('\n'))) errors.push(property + ': control has no script reference');
  }
  return errors;
}
if (require.main === module) {
  const files = process.argv.slice(2);
  if (!files.length) files.push(...require('./effects.json').map(n => path.join(__dirname, n + '.html')));
  let count = 0;
  for (const file of files) {
    const errors = validate(file); count += errors.length;
    console.log(path.basename(file) + ': ' + (errors.length ? errors.join('; ') : 'PASS'));
  }
  process.exitCode = count ? 1 : 0;
}
module.exports = { validate };
