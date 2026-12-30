'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const repoRoot = path.resolve(__dirname, '..');
const websiteRoot = path.join(repoRoot, 'website');
const pageSource = fs.readFileSync(path.join(websiteRoot, 'app', 'page.tsx'), 'utf8');
const proxySource = fs.readFileSync(path.join(websiteRoot, 'proxy.ts'), 'utf8');

function test(name, fn) {
  try {
    fn();
    console.log(`  ✓ ${name}`);
    return true;
  } catch (error) {
    console.error(`  ✗ ${name}\n    ${error.message}`);
    return false;
  }
}

console.log('\n=== Testing Bengali landing page ===\n');

let failed = 0;

failed += Number(!test('preserves the Bengali hero and primary actions', () => {
  assert.match(pageSource, /<h1 id="hero-title">কোড লেখে এজেন্ট।<br\s*\/><em>সিস্টেমটা ECC।<\/em><\/h1>/);
  assert.match(pageSource, /<a className="button button-primary" href="#install">ইনস্টল শুরু করুন/);
  assert.match(pageSource, /<a className="text-link" href="https:\/\/github\.com\/affaan-m\/ECC">GitHub-এ দেখুন/);
}));

failed += Number(!test('keeps the Bengali section navigation connected to visible sections', () => {
  const navigation = pageSource.match(
    /<nav className="main-nav" aria-label="প্রধান নেভিগেশন">([\s\S]*?)<\/nav>/,
  );
  assert.ok(navigation, 'Expected the Bengali main navigation');

  for (const [label, target] of [
    ['কীভাবে কাজ করে', 'workflow'],
    ['টুলকিট', 'toolkit'],
    ['ইনস্টল', 'install'],
  ]) {
    assert.ok(
      navigation[1].includes(`<a href="#${target}">${label}</a>`),
      `Expected the ${label} navigation link to target #${target}`,
    );
    assert.match(
      pageSource,
      new RegExp(`<section\\b[^>]*\\bid="${target}"[^>]*>`),
      `Expected a section with id="${target}"`,
    );
  }
}));

failed += Number(!test('uses page landmarks and exposes the installation guide', () => {
  assert.match(pageSource, /<header className="site-header">/);
  assert.match(pageSource, /<main>/);
  assert.match(pageSource, /<footer className="site-footer">/);
  assert.match(
    pageSource,
    /<a className="install-doc-link" href="https:\/\/github\.com\/affaan-m\/ECC#install-ecc">পুরো setup guide/,
  );
}));

failed += Number(!test('sets HSTS only in production', () => {
  assert.equal(
    (proxySource.match(/Strict-Transport-Security/g) || []).length,
    1,
    'Expected exactly one HSTS header assignment',
  );
  assert.match(
    proxySource,
    /if \(process\.env\.NODE_ENV === 'production'\)\s*\{\s*response\.headers\.set\('Strict-Transport-Security', 'max-age=31536000'\)\s*\}/,
  );
}));

console.log(`\nPassed: ${4 - failed}`);
console.log(`Failed: ${failed}`);
process.exit(failed > 0 ? 1 : 0);
