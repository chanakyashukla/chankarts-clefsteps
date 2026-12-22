/**
 * publish-to-chankarts-site.mjs — repeatable ClefSteps → ChankArts website release.
 *
 * Source of truth : this repository (chanakyashukla/chankarts-clefsteps)
 * Publication     : chanakyashukla/chankarts-site → /clefsteps/ (served at
 *                   https://chankarts.com/clefsteps/ by the site's Cloudflare Pages)
 *
 * Usage:
 *   node scripts/publish-to-chankarts-site.mjs            # test + build + publish + validate
 *   node scripts/publish-to-chankarts-site.mjs --skip-tests
 *   CHANKARTS_SITE_DIR=/path/to/chankarts-site node scripts/publish-to-chankarts-site.mjs
 *
 * The script never touches anything in the website repository except the
 * `clefsteps/` directory. Commit and push that repository to deploy.
 */

import { execSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const skipTests = process.argv.includes('--skip-tests');
const siteDir = resolve(
  process.env.CHANKARTS_SITE_DIR ?? join(root, '..', 'chankarts-site'),
);
const publishDir = join(siteDir, 'clefsteps');

/** Development-only files that must never reach the production directory. */
const EXCLUDED = ['qa-report-seed.html', 'mobile-preview.html'];

function run(command, label) {
  console.log(`\n▸ ${label}\n  $ ${command}`);
  execSync(command, { cwd: root, stdio: 'inherit' });
}

function fail(message) {
  console.error(`\n✖ VALIDATION FAILED: ${message}`);
  process.exit(1);
}

function listFiles(dir, prefix = '') {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    return statSync(full).isDirectory()
      ? listFiles(full, `${prefix}${entry}/`)
      : [`${prefix}${entry}`];
  });
}

// ---------------------------------------------------------------- 1. verify
if (!existsSync(siteDir)) {
  fail(
    `Website repository not found at ${siteDir}. Clone it first:\n` +
      '  gh repo clone chanakyashukla/chankarts-site',
  );
}
if (!existsSync(join(siteDir, 'index.html'))) {
  fail(`${siteDir} does not look like the ChankArts website (no index.html).`);
}

// ---------------------------------------------------------------- 2. build
if (!skipTests) {
  run('npx tsc --noEmit', 'TypeScript check');
  run('npx vitest run', 'Automated test suite (61 tests)');
}
run('npx vite build', 'Production build');

const distDir = join(root, 'dist');
if (!existsSync(join(distDir, 'index.html'))) {
  fail('Build produced no dist/index.html.');
}

// ---------------------------------------------------------------- 3. publish
console.log(`\n▸ Publishing dist/ → ${publishDir}`);
rmSync(publishDir, { recursive: true, force: true });
mkdirSync(publishDir, { recursive: true });
cpSync(distDir, publishDir, { recursive: true });
for (const file of EXCLUDED) {
  rmSync(join(publishDir, file), { force: true });
}

// ---------------------------------------------------------------- 4. validate
console.log('\n▸ Validating published output');
const files = listFiles(publishDir);
const required = ['index.html', 'favicon.svg', 'manifest.webmanifest'];
for (const file of required) {
  if (!files.includes(file)) fail(`missing required file: ${file}`);
}
if (!files.some((f) => /^assets\/.*\.js$/.test(f))) fail('no JavaScript bundle in assets/.');
if (!files.some((f) => /^assets\/.*\.css$/.test(f))) fail('no stylesheet in assets/.');
for (const file of EXCLUDED) {
  if (files.includes(file)) fail(`development fixture leaked into production: ${file}`);
}

const html = readdirSync(publishDir).includes('index.html')
  ? (await import('node:fs')).readFileSync(join(publishDir, 'index.html'), 'utf8')
  : '';
if (!html.includes('<link rel="canonical" href="https://chankarts.com/clefsteps/"')) {
  fail('index.html is missing the canonical URL https://chankarts.com/clefsteps/');
}
if (!html.includes('<title>ClefSteps · Sight Reading Practice</title>')) {
  fail('index.html title must remain "ClefSteps · Sight Reading Practice"');
}
if (/(?:src|href)="\/(?!\/)/.test(html)) {
  fail('index.html contains root-absolute asset paths — they must stay relative for /clefsteps/.');
}

const manifest = (await import('node:fs')).readFileSync(
  join(publishDir, 'manifest.webmanifest'),
  'utf8',
);
if (!manifest.includes('"start_url": "./"')) {
  fail('manifest.webmanifest start_url must remain relative ("./").');
}

const totalSize = files.reduce((sum, f) => sum + statSync(join(publishDir, f)).size, 0);

// Deployment marker for auditing what was published when.
writeFileSync(
  join(publishDir, 'deploy-info.json'),
  `${JSON.stringify(
    {
      product: 'ClefSteps — Sight Reading Practice',
      publishedAt: new Date().toISOString(),
      sourceRepository: 'https://github.com/chanakyashukla/chankarts-clefsteps',
      fileCount: files.length,
      totalSizeBytes: totalSize,
    },
    null,
    2,
  )}\n`,
);

console.log(`  files: ${files.length}  (${(totalSize / 1024).toFixed(1)} KB)`);
for (const file of files.sort()) console.log(`    ${file}`);

console.log(`
✔ Published ClefSteps to ${publishDir}

Next steps (deployment):
  1. cd ${siteDir}
  2. git add clefsteps && git commit -m "Update ClefSteps production build" && git push
  3. The site's Cloudflare Pages integration deploys https://chankarts.com/clefsteps/ automatically.
`);
