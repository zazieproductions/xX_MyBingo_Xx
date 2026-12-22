/**
 * Scaffolding tests: README, technical docs, and GitHub files must stay in
 * place and keep their required sections (including the clickable GitHub
 * Pages link the README promises).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');
const exists = (rel) => existsSync(resolve(ROOT, rel));

const PAGES_URL = 'https://zazieproductions.github.io/xX_MyBingo_Xx/';

// --------------------------------------------------------------- README ----

const readme = read('README.md');

test('README links to the GitHub Pages deployment', () => {
  assert.ok(readme.includes(PAGES_URL), `README must link to ${PAGES_URL}`);
  // The link must be clickable: a markdown link or an image-button link.
  assert.ok(/\[[^\]]+\]\(\s*https:\/\/zazieproductions\.github\.io\/xX_MyBingo_Xx\/\s*\)/.test(readme)
    || readme.includes(`](${PAGES_URL})`),
    'Pages URL must be a clickable markdown link');
});

test('README carries shield badges', () => {
  const badges = readme.match(/!\[[^\]]*\]\(https:\/\/img\.shields\.io\/[^)]+\)/g) || [];
  assert.ok(badges.length >= 4, `expected at least 4 shields.io badges, found ${badges.length}`);
  assert.ok(readme.includes('img.shields.io/github/actions/workflow/status/'),
    'README should include a CI status badge');
});

const README_SECTIONS = [
  ['About', /## .*\bAbout\b/],
  ['Play & Instructions', /## .*\b(Play|Instructions)\b/],
  ['Features', /## .*\bFeatures\b/],
  ['Development', /## .*\bDevelopment\b/],
  ['Deployment', /## .*\bDeployment\b/],
  ['Security & Privacy', /## .*\bSecurity\b/],
  ['Testing', /## .*\bTesting\b/],
  ['Licensing', /## .*\bLicens(e|ing)\b/],
];

test('README keeps all required sections', () => {
  for (const [name, re] of README_SECTIONS) {
    assert.match(readme, new RegExp(re.source, 'm'), `README missing section: ${name}`);
  }
});

// ----------------------------------------------------------------- docs ----

const DOCS = ['docs/ARCHITECTURE.md', 'docs/DEVELOPMENT.md', 'docs/SECURITY.md'];

test('technical docs exist with real content', () => {
  for (const doc of DOCS) {
    assert.ok(exists(doc), `missing ${doc}`);
    const text = read(doc);
    assert.ok(text.split('\n').length > 40, `${doc} looks too thin to be documentation`);
    assert.match(text, /^# .+/m, `${doc} needs a top-level heading`);
  }
});

test('docs cross-reference each other', () => {
  const arch = read('docs/ARCHITECTURE.md');
  const dev = read('docs/DEVELOPMENT.md');
  const sec = read('docs/SECURITY.md');
  assert.ok(arch.includes('DEVELOPMENT.md') && arch.includes('SECURITY.md'));
  assert.ok(dev.includes('ARCHITECTURE.md') && dev.includes('SECURITY.md'));
  assert.ok(sec.includes('ARCHITECTURE.md'));
});

// ------------------------------------------- community health files ----

test('community health files exist', () => {
  for (const f of ['LICENSE', 'CONTRIBUTING.md', 'SECURITY.md', 'CODE_OF_CONDUCT.md']) {
    assert.ok(exists(f), `missing ${f}`);
  }
  assert.match(read('LICENSE'), /MIT License/, 'LICENSE must be MIT');
  assert.match(read('SECURITY.md'), /advisories\/new/, 'SECURITY.md must point at private reporting');
  assert.match(read('CODE_OF_CONDUCT.md'), /Contributor Covenant/);
  assert.match(read('CONTRIBUTING.md'), /npm test/);
});

// -------------------------------------------------- .github scaffolding ----

const GITHUB = [
  '.github/workflows/ci.yml',
  '.github/workflows/pages.yml',
  '.github/PULL_REQUEST_TEMPLATE.md',
  '.github/ISSUE_TEMPLATE/bug_report.yml',
  '.github/ISSUE_TEMPLATE/feature_request.yml',
  '.github/ISSUE_TEMPLATE/config.yml',
];

test('GitHub scaffolding files exist', () => {
  for (const f of GITHUB) assert.ok(exists(f), `missing ${f}`);
});

test('CI workflow runs the test suite', () => {
  const ci = read('.github/workflows/ci.yml');
  assert.match(ci, /npm test/, 'CI must run npm test');
  assert.match(ci, /pull_request/, 'CI must run on pull requests');
  assert.match(ci, /actions\/checkout@v4/);
});

test('Pages workflow deploys the static root', () => {
  const pages = read('.github/workflows/pages.yml');
  assert.match(pages, /actions\/upload-pages-artifact@v3/);
  assert.match(pages, /actions\/deploy-pages@v4/);
  assert.match(pages, /pages:\s*write/, 'Pages workflow needs pages:write permission');
  assert.match(pages, /id-token:\s*write/, 'Pages workflow needs id-token:write for OIDC');
  assert.match(pages, /branches:\s*\[\s*main\s*\]/, 'deploy should trigger on main');
});

test('issue forms are valid-looking YAML forms', () => {
  for (const f of ['.github/ISSUE_TEMPLATE/bug_report.yml', '.github/ISSUE_TEMPLATE/feature_request.yml']) {
    const text = read(f);
    assert.match(text, /^name: /m, `${f} needs a name`);
    assert.match(text, /^body:/m, `${f} needs a body`);
  }
  const config = read('.github/ISSUE_TEMPLATE/config.yml');
  assert.match(config, /blank_issues_enabled:\s*false/, 'blank issues should be disabled');
  assert.ok(config.includes(PAGES_URL), 'config should link the live Pages site');
});

// -------------------------------------------------------- package.json ----

test('package.json wires up zero-dependency scripts', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.private, true);
  assert.equal(pkg.license, 'MIT');
  assert.ok(pkg.scripts?.test?.includes('node --test'), 'test script must use node:test');
  assert.equal(pkg.homepage, PAGES_URL);
  assert.equal(Object.keys(pkg.dependencies ?? {}).length, 0,
    'the site must stay dependency-free at runtime');
  assert.equal(Object.keys(pkg.devDependencies ?? {}).length, 0,
    'even dev dependencies stay empty');
});
