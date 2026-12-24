/**
 * Runs after `expo export -p web` (see "build" in package.json) and finishes dist/:
 * - gives files plain names, which Cloudflare serves without a redirect;
 * - loads the fonts alongside the code instead of after it;
 * - fills in the list of files the service worker keeps for offline use;
 * - gives every calculator its own page file, so a shared link shows that calculator's name.
 */
const crypto = require('crypto');
const fs = require('fs');
const Module = require('module');
const path = require('path');
const ts = require('typescript');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const SITE = 'https://caldoc.kunleoladele.com';
/** The weights loaded in app/_layout.tsx. */
const FONTS = ['400Regular', '500Medium', '600SemiBold', '700Bold'];

/** Loads the app's own calculator list: TypeScript files, with the @/ alias from tsconfig.json. */
function loadCalculators() {
  const resolve = Module._resolveFilename;
  Module._resolveFilename = function (request, ...rest) {
    return resolve.call(this, request.startsWith('@/') ? path.join(ROOT, request.slice(2)) : request, ...rest);
  };
  Module._extensions['.ts'] = (module, filename) => {
    const { outputText } = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
    });
    module._compile(outputText, filename);
  };
  return Object.values(require('../calculators').CALCULATORS);
}

/** Every file under a folder of dist/, as addresses such as /assets/x.ttf. */
const listFiles = folder =>
  fs
    .readdirSync(path.join(DIST, folder), { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => `/${path.relative(DIST, path.join(entry.parentPath, entry.name)).split(path.sep).join('/')}`)
    .sort();

const escape = text => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Replaces exactly one thing, and stops the build if it isn't there. */
function replaceOnce(text, pattern, replacement) {
  if (!pattern.test(text)) throw new Error(`Web build: ${pattern} not found`);
  return text.replace(pattern, () => replacement);
}

/**
 * Cloudflare answers addresses containing @ or [ ] with a redirect, a wasted round trip for every
 * font and screen, so those files get plain names, here and wherever the code mentions them.
 */
function simplifyNames() {
  const renames = [...listFiles('assets').filter(file => file.endsWith('.ttf')), ...listFiles('_expo/static')]
    .map(file => [file, file.endsWith('.ttf') ? `/assets/${path.basename(file)}` : file.replace(/[[\]]/g, '')])
    .filter(([from, to]) => from !== to);
  if (new Set(renames.map(([, to]) => to)).size !== renames.length) throw new Error('Web build: two files share a name');
  for (const [from, to] of renames) fs.renameSync(path.join(DIST, from), path.join(DIST, to));
  const used = new Set();
  for (const file of ['/index.html', ...listFiles('_expo/static')]) {
    let text = fs.readFileSync(path.join(DIST, file), 'utf8');
    for (const [from, to] of renames) {
      if (!text.includes(from)) continue;
      text = text.replaceAll(from, to);
      used.add(from);
    }
    fs.writeFileSync(path.join(DIST, file), text);
  }
  const unused = renames.filter(([from]) => !used.has(from)).map(([from]) => from);
  if (unused.length > 0) throw new Error(`Web build: nothing refers to ${unused.join(', ')}`);
}
simplifyNames();

const fonts = FONTS.map(weight => {
  const matches = listFiles('assets').filter(file => file.includes(`/DMSans_${weight}.`));
  if (matches.length !== 1) throw new Error(`Web build: expected one font file for ${weight}, found ${matches.length}`);
  return matches[0];
});
const code = listFiles('_expo/static').filter(file => /\.(js|css)$/.test(file));

const indexPath = path.join(DIST, 'index.html');
let index = fs.readFileSync(indexPath, 'utf8');
index = replaceOnce(
  index,
  /<\/head>/,
  `${fonts.map(file => `<link rel="preload" href="${file}" as="font" type="font/ttf" crossorigin />`).join('\n')}</head>`,
);
index = replaceOnce(
  index,
  /<\/body>/,
  `<script>if ('serviceWorker' in navigator) addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });</script>\n</body>`,
);
fs.writeFileSync(indexPath, index);

const files = ['/', ...code, ...fonts, '/favicon.ico', '/manifest.webmanifest', '/icons/icon-192.png'];
const workerPath = path.join(DIST, 'sw.js');
let worker = fs.readFileSync(workerPath, 'utf8');
const version = crypto.createHash('sha256').update(index).update(worker).update(files.join()).digest('hex').slice(0, 12);
worker = replaceOnce(worker, /'__VERSION__'/, JSON.stringify(version));
worker = replaceOnce(worker, /\['__FILES__'\]/, JSON.stringify(files));
fs.writeFileSync(workerPath, worker);

const calculators = loadCalculators();
fs.mkdirSync(path.join(DIST, 'calculator'), { recursive: true });
for (const { id, name, description } of calculators) {
  const title = escape(`${name} | CalDoc`);
  const url = `${SITE}/calculator/${id}`;
  let page = replaceOnce(index, /<title>.*?<\/title>/, `<title>${title}</title>`);
  page = replaceOnce(
    page,
    /<!-- page-meta[\s\S]*?<!-- \/page-meta -->/,
    [
      `<meta name="description" content="${escape(description)}" />`,
      `<link rel="canonical" href="${url}" />`,
      `<meta property="og:title" content="${title}" />`,
      `<meta property="og:description" content="${escape(description)}" />`,
      `<meta property="og:url" content="${url}" />`,
    ].join('\n    '),
  );
  fs.writeFileSync(path.join(DIST, 'calculator', `${id}.html`), page);
}

console.log(`Web build: ${files.length} files kept for offline use, ${calculators.length} calculator pages.`);
