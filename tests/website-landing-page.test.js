'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const repoRoot = path.resolve(__dirname, '..');
const websiteRoot = path.join(repoRoot, 'website');
const read = (relativePath) => fs.readFileSync(path.join(websiteRoot, relativePath), 'utf8');
const pageSource = read('app/page.tsx');
const landingPageSource = read('app/LandingPage.tsx');
const controlsSource = read('app/InteractiveLandingControls.tsx');
const landingCopySource = read('app/landing-copy.ts');
const stylesSource = read('app/globals.css');
const layoutSource = read('app/layout.tsx');
const ogImageSource = (() => {
  try {
    return read('app/opengraph-image.tsx');
  } catch (error) {
    if (error.code === 'ENOENT') return '';
    throw error;
  }
})();
const proxySource = read('proxy.ts');
const allPageSource = [
  pageSource,
  landingPageSource,
  controlsSource,
  landingCopySource,
  ogImageSource,
].join('\n');

function extractObjectBlock(source, startIndex) {
  const openingBrace = source.indexOf('{', startIndex);
  let depth = 0;
  let quote = null;
  let escaped = false;

  for (let index = openingBrace; index < source.length; index += 1) {
    const character = source[index];
    if (quote) {
      if (escaped) escaped = false;
      else if (character === '\\') escaped = true;
      else if (character === quote) quote = null;
      continue;
    }

    if (character === "'" || character === '"' || character === '`') quote = character;
    else if (character === '{') depth += 1;
    else if (character === '}' && --depth === 0) return source.slice(openingBrace, index + 1);
  }

  return '';
}

function getLocaleBlock(locale) {
  const start = landingCopySource.indexOf(`${locale}:`);
  assert.notEqual(start, -1, `Expected ${locale} locale copy`);
  return extractObjectBlock(landingCopySource, start);
}

function test(name, callback) {
  try {
    callback();
    console.log(`  ✓ ${name}`);
    return true;
  } catch (error) {
    console.error(`  ✗ ${name}\n    ${error.message}`);
    return false;
  }
}

console.log('\n=== Testing bilingual ECC landing page ===\n');
let failed = 0;
const run = (name, callback) => { failed += Number(!test(name, callback)); };

run('keeps the page dynamic and renders the responsive landing page', () => {
  assert.match(pageSource, /export const dynamic = 'force-dynamic'/);
  assert.match(pageSource, /return <LandingPage \/>/);
  assert.match(landingPageSource, /<header className="site-header">/);
  assert.match(landingPageSource, /<main>/);
  assert.match(landingPageSource, /<footer className="site-footer">/);
  assert.equal((landingPageSource.match(/<a className="brand(?: footer-brand)?"[^>]*>/g) || []).length, 2);
});

run('provides Bengali and English copy for every main landing section', () => {
  for (const locale of ['bn', 'en']) {
    const copy = getLocaleBlock(locale);
    for (const section of ['metadata', 'navigation', 'preferences', 'hero', 'metrics', 'process', 'explorer', 'faq', 'install', 'footer', 'controls']) {
      assert.match(copy, new RegExp(`\\b${section}\\s*:`), `${locale} copy is missing ${section}`);
    }
  }
  assert.match(landingPageSource, /copy\.hero\.titleFirst/);
  assert.match(landingPageSource, /copy\.metrics\.numbers\.map/);
  assert.match(landingPageSource, /copy\.process\.rows\.map/);
  assert.match(landingPageSource, /<ResourceExplorer locale=\{locale\}/);
  assert.match(landingPageSource, /copy\.faq\.entries\.map/);
  assert.match(landingPageSource, /<InstallCommands locale=\{locale\}/);
  assert.match(landingPageSource, /copy\.footer\.tagline/);
  assert.match(landingCopySource, /কোড লেখে এজেন্ট/);
  assert.match(landingCopySource, /Agents write code/);
  assert.match(landingCopySource, /number: '02 — তৈরি'/);
  assert.match(landingCopySource, /number: '03 — পর্যালোচনা'/);
  assert.match(landingCopySource, /number: '04 — মনে রাখুন'/);
});

run('offers keyboard-operable Bengali and English buttons with selected state', () => {
  assert.match(landingPageSource, /role="group" aria-label=\{copy\.preferences\.languageLabel\}/);
  assert.match(landingPageSource, /<button\s+type="button"\s+aria-pressed=\{locale === 'bn'\}/);
  assert.match(landingPageSource, /<button\s+type="button"\s+aria-pressed=\{locale === 'en'\}/);
  assert.match(landingPageSource, /onClick=\{\(\) => selectLocale\('bn'\)\}/);
  assert.match(landingPageSource, /onClick=\{\(\) => selectLocale\('en'\)\}/);
  assert.match(landingPageSource, /বাংলা/);
  assert.match(landingPageSource, />EN</);
  assert.match(landingCopySource, /Choose Bengali or English/);
});

run('provides an accessible theme toggle that persists validated preferences', () => {
  assert.match(landingPageSource, /className="theme-toggle"/);
  assert.match(landingPageSource, /aria-label=\{copy\.preferences\.themeToggle\}/);
  assert.match(landingPageSource, /aria-pressed=\{theme === 'dark'\}/);
  assert.match(landingPageSource, /onClick=\{toggleTheme\}/);
  assert.match(landingPageSource, /localStorage\.getItem\s*\(/);
  assert.match(landingPageSource, /localStorage\.setItem\s*\(/);
  assert.match(landingPageSource, /savedTheme === 'light' \|\| savedTheme === 'dark'/);
  assert.match(landingPageSource, /document\.documentElement\.dataset\.theme = theme/);
  assert.match(landingPageSource, /document\.documentElement\.lang = locale/);
  assert.match(landingPageSource, /storageUnavailable \? copy\.preferences\.storageError/);
  assert.match(landingPageSource, /catch \{/);
  assert.match(landingPageSource, /window\.addEventListener\('storage', handlePreferenceStorage\)/);
  assert.match(landingPageSource, /preferencesSnapshot = null/);
});

run('updates localized metadata and offers accessible section navigation', () => {
  assert.match(landingPageSource, /document\.title = copy\.metadata\.title/);
  assert.match(landingPageSource, /description\.content = copy\.metadata\.description/);
  assert.match(landingPageSource, /<nav className="main-nav" aria-label=\{copy\.navigation\.label\}>/);
  assert.match(landingPageSource, /copy\.navigation\.links\.map/);
  for (const target of ['workflow', 'toolkit', 'explorer', 'faq', 'install']) {
    assert.match(landingCopySource, new RegExp(`href: '#${target}'`));
    assert.match(landingPageSource, new RegExp(`<section\\b[^>]*\\bid="${target}"`));
  }
});

run('keeps four selectable workflow examples and outputs in both locales', () => {
  assert.match(landingPageSource, /<WorkflowDemo steps=\{copy\.hero\.steps\} locale=\{locale\}/);
  for (const locale of ['bn', 'en']) {
    const workflow = getLocaleBlock(locale).match(/steps:\s*\[([\s\S]*?)\n\s*\],/);
    assert.ok(workflow, `Expected ${locale} workflow steps`);
    assert.equal((workflow[1].match(/\{\s*name:/g) || []).length, 4);
    for (const field of ['example', 'output', 'result']) {
      assert.equal((workflow[1].match(new RegExp(`\\b${field}:`, 'g')) || []).length, 4);
    }
  }
  assert.match(controlsSource, /onClick=\{\(\) => setSelectedStepIndex\(index\)\}/);
  assert.match(controlsSource, /aria-pressed=\{selectedStepIndex === index\}/);
  assert.match(controlsSource, /aria-live="polite"/);
  assert.match(controlsSource, /\{labels\.liveStatus\}/);
  assert.match(controlsSource, /<strong>\{selectedStep\.result\}<\/strong>/);
  assert.match(landingCopySource, /node --test auth-flow\.test\.js/);
});

run('provides keyboard-accessible copy controls with localized feedback for both commands', () => {
  const commands = controlsSource.match(/const installCommands = \[([\s\S]*?)\n\]/);
  assert.ok(commands);
  assert.equal((commands[1].match(/\bcommand:/g) || []).length, 2);
  assert.match(controlsSource, /navigator\.clipboard\.writeText\(command\)/);
  assert.match(controlsSource, /<CopyCommand[\s\S]{0,180}locale=\{locale\}/);
  assert.match(controlsSource, /aria-live="polite"/);
  assert.match(controlsSource, /aria-label=\{`\$\{labels\.copyCommand\}: \$\{command\}`\}/);
  assert.match(landingCopySource, /copied: 'Copied!'/);
  assert.match(landingCopySource, /copied: 'কপি হয়েছে!'/);
  assert.match(landingCopySource, /copyFailed:/);
  assert.match(landingCopySource, /exampleTask: 'নিরাপদ লগইন ফ্লো যোগ করুন'/);
  assert.match(landingCopySource, /exampleTask: 'add a secure login flow'/);
});

run('lists real agents and skills with searchable, accessible category filters', () => {
  for (const name of ['planner', 'architect', 'security-reviewer', 'tdd-guide', 'build-error-resolver', 'code-reviewer', 'e2e-runner', 'doc-updater', 'frontend-patterns', 'git-workflow']) {
    assert.ok(controlsSource.includes(`name: '${name}'`), `Missing explorer entry ${name}`);
  }
  assert.match(controlsSource, /normalize\('NFC'\)/);
  assert.match(controlsSource, /keywords: 'test testing TDD red green'/);
  assert.match(controlsSource, /keywords: 'test testing e2e browser'/);
  assert.match(controlsSource, /role="group" aria-label=\{labels\.filterLabel\}/);
  assert.match(controlsSource, /<label className="explorer-search">[\s\S]*?<span>\{labels\.searchLabel\}<\/span>/);
  assert.match(controlsSource, /type="search"/);
  assert.match(controlsSource, /aria-pressed=\{selectedFilter === filter\}/);
  assert.match(controlsSource, /resource\.description\[locale\]/);
  assert.match(controlsSource, /aria-label=\{`\$\{resource\.name\} \$\{controls\.source\}`\}/);
  assert.match(controlsSource, /filteredResources\.length === 0/);
  assert.match(landingCopySource, /কোনো এজেন্ট বা স্কিল পাওয়া যায়নি/);
  assert.match(landingCopySource, /No matches — no agents or skills were found/);
});

run('includes five native, expandable FAQ answers in both languages', () => {
  assert.match(landingPageSource, /copy\.faq\.entries\.map/);
  assert.match(landingPageSource, /<details className="faq-item"/);
  assert.match(landingPageSource, /<summary>\{entry\.question\}<\/summary>/);
  assert.match(landingPageSource, /\{entry\.answer\}/);
  assert.equal((landingCopySource.match(/question:/g) || []).length, 10);
  assert.match(landingCopySource, /ECC কী এবং এটি কী কাজে লাগে/);
  assert.match(landingCopySource, /What is ECC and what does it do/);
  assert.match(landingCopySource, /AI মডেল/);
  assert.match(landingCopySource, /separate AI model/);
  assert.match(landingCopySource, /GitHub Codespaces/);
});

run('defines dark theme tokens, smooth transitions, and reduced-motion behavior', () => {
  const darkTheme = stylesSource.match(/:root\[data-theme="dark"\]\s*\{([^}]*)\}/);
  assert.ok(darkTheme, 'Expected a dark theme token block');
  assert.ok((darkTheme[1].match(/--[\w-]+\s*:/g) || []).length >= 2);
  assert.match(stylesSource, /transition:\s*color 180ms ease, background-color 180ms ease/);
  assert.match(stylesSource, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(stylesSource, /transition-duration:\s*0\.01ms\s*!important/);
  assert.match(stylesSource, /:root\[data-theme="dark"\] \.button-primary:hover \{ background: #b5cd64; \}/);
});

run('keeps all preference controls visible on narrow screens', () => {
  assert.match(stylesSource, /@media \(max-width: 1020px\)\s*\{\s*\.main-nav \{ display: none; \}/);
  assert.match(stylesSource, /\.header-controls \{ margin-left: auto; \}/);
  assert.match(stylesSource, /@media \(max-width: 700px\)/);
});

run('preserves nonce-based CSP without inline scripts or unsafe-inline', () => {
  assert.match(proxySource, /script-src[^;]*'nonce-[^']+'/);
  assert.doesNotMatch(proxySource, /unsafe-inline/i);
  assert.doesNotMatch(allPageSource, /<script\b|dangerouslySetInnerHTML|document\.createElement\(\s*['"]script['"]\s*\)/i);
});

run('sets HSTS only for production responses', () => {
  assert.equal((proxySource.match(/Strict-Transport-Security/g) || []).length, 1);
  assert.match(proxySource, /if \(process\.env\.NODE_ENV === 'production'\)\s*\{\s*response\.headers\.set\('Strict-Transport-Security', 'max-age=31536000'\)\s*\}/);
});

run('keeps the server-rendered document language safe for hydration', () => {
  assert.match(layoutSource, /<html lang="bn"/);
  assert.match(landingPageSource, /useSyncExternalStore/);
  assert.match(landingPageSource, /getServerPreferencesSnapshot/);
});

run('defines searchable, canonical root metadata and social cards', () => {
  assert.match(layoutSource, /metadataBase:\s*new URL\('https:\/\/ecc\.tools'\)/);
  assert.match(layoutSource, /title:\s*['"`][^'"`]{30,60}['"`]/);
  assert.match(layoutSource, /description:/);
  assert.match(layoutSource, /keywords:\s*\[/);
  assert.match(layoutSource, /openGraph:\s*\{/);
  assert.match(layoutSource, /type:\s*'website'/);
  assert.match(layoutSource, /locale:\s*'bn_BD'/);
  assert.match(layoutSource, /alternateLocale:\s*\['en_US'\]/);
  assert.match(layoutSource, /twitter:\s*\{/);
  assert.match(layoutSource, /card:\s*'summary_large_image'/);
  assert.match(layoutSource, /url: '\/opengraph-image'/);
  assert.match(layoutSource, /images:\s*\['\/opengraph-image'\]/);
});

run('generates a bilingual 1200 by 630 branded Open Graph PNG', () => {
  assert.match(ogImageSource, /from 'next\/og'/);
  assert.match(ogImageSource, /export const size\s*=\s*\{\s*width:\s*1200,\s*height:\s*630/s);
  assert.match(ogImageSource, /export const contentType = 'image\/png'/);
  assert.match(ogImageSource, /export const alt\s*=/);
  assert.match(ogImageSource, /ImageResponse/);
  assert.match(ogImageSource, /বাংলা/);
  assert.match(ogImageSource, /Agents write code/);
  assert.match(ogImageSource, /everything/i);
  assert.match(ogImageSource, /claude code/i);
  assert.match(ogImageSource, /NotoSansBengali-Regular\.woff/);
  assert.match(ogImageSource, /NotoSansBengali-Bold\.woff/);
  assert.match(layoutSource, /alt: 'ECC — Bengali and English engineering workflows for Claude Code'/);
});

console.log(`\nPassed: ${16 - failed}`);
console.log(`Failed: ${failed}`);
process.exit(failed > 0 ? 1 : 0);
