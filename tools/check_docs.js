const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const sharp = require('sharp');
const root = path.resolve(__dirname, '..');
const files = ['README.md', 'docs/INSTALL.md', 'docs/GALLERY.md', 'docs/DEVELOPMENT.md'];
const slug = value => value.toLowerCase().replace(/[`*_]/g, '').replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s/g, '-');
let links = 0;
for (const file of files) {
  const text = fs.readFileSync(path.join(root, file), 'utf8');
  assert(!/[ \t]+$/m.test(text), file + ': trailing whitespace');
  for (const image of text.matchAll(/<img\b[^>]+>/g)) assert(/alt="[^"]+"/.test(image[0]), file + ': image has no alt text');
  const refs = [...text.matchAll(/\]\(([^)]+)\)/g), ...text.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1]);
  for (let ref of refs) {
    const prefix = 'https://github.com/SKIZZOO/OmniSpectrum-Pro/raw/refs/heads/main/';
    let base = path.dirname(path.join(root, file));
    if (ref.startsWith(prefix)) { ref = ref.slice(prefix.length); base = root; }
    else if (/^(?:https?:|mailto:)/.test(ref)) continue;
    const [pathname, anchor] = ref.split('#');
    const target = pathname ? path.resolve(base, decodeURIComponent(pathname.split('?')[0])) : path.join(root, file);
    assert(fs.existsSync(target), `${file}: missing target ${ref}`);
    if (anchor && target.endsWith('.md')) {
      const contents = fs.readFileSync(target, 'utf8');
      const headings = [...contents.matchAll(/^#{1,6} (.+)$/gm)].map(m => slug(m[1]));
      assert(headings.includes(decodeURIComponent(anchor)), `${file}: missing anchor ${ref}`);
    }
    links++;
  }
}
// Names and mode lists should describe the actual shipped metadata.
const gallery = fs.readFileSync(path.join(root, 'docs/GALLERY.md'), 'utf8');
for (const name of require('../effects.json')) {
  assert(gallery.includes('## ' + name), 'Studio missing from gallery: ' + name);
  const html = fs.readFileSync(path.join(root, name + '.html'), 'utf8');
  const mode = html.match(/<meta property="(?:scene|themePreset|visMode|styleMode)"[^>]*values="([^"]+)"/);
  if (mode) for (const value of mode[1].split(',')) assert(gallery.includes(value), name + ': undocumented mode ' + value);
}
(async () => {
  const media = path.join(root, 'docs/media');
  for (const filename of fs.readdirSync(media)) {
    const file = path.join(media, filename);
    const meta = await sharp(file, { animated: true }).metadata();
    assert(meta.width > 0 && meta.height > 0, 'Invalid media: ' + filename);
    assert(fs.statSync(file).size < 5 * 1024 * 1024, 'Oversized documentation image: ' + filename);
    if (filename.endsWith('.gif')) {
      assert.equal(meta.pages, 48, filename + ': frame count');
      assert.equal(meta.pageHeight, 338, filename + ': page height');
      assert.equal(meta.loop, 0, filename + ': loop');
      const first = await sharp(file, { page: 0, pages: 1 }).raw().toBuffer();
      const later = await sharp(file, { page: 16, pages: 1 }).raw().toBuffer();
      const hash = b => crypto.createHash('sha256').update(b).digest('hex');
      assert.notEqual(hash(first), hash(later), filename + ': animation does not change');
    }
  }
  console.log(`DOCS PASS: ${files.length} guides, ${links} local/download links and anchors, ${require('../effects.json').length} studio mode lists, ${fs.readdirSync(media).length} media assets.`);
})().catch(error => { console.error(error); process.exitCode = 1; });
