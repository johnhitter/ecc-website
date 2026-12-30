'use client'

import { useEffect, useSyncExternalStore } from 'react'
import { landingCopy, type SiteLocale, type SiteTheme } from './landing-copy'
import {
  InstallCommands,
  ResourceExplorer,
  WorkflowDemo,
} from './InteractiveLandingControls'

const LANGUAGE_STORAGE_KEY = 'ecc-landing-language'
const THEME_STORAGE_KEY = 'ecc-landing-theme'

type PreferencesSnapshot = {
  locale: SiteLocale
  theme: SiteTheme
  storageUnavailable: boolean
}

const DEFAULT_PREFERENCES: PreferencesSnapshot = {
  locale: 'bn',
  theme: 'light',
  storageUnavailable: false,
}

let preferencesSnapshot: PreferencesSnapshot | null = null
const preferenceListeners = new Set<() => void>()

function getPreferencesSnapshot(): PreferencesSnapshot {
  if (preferencesSnapshot) {
    return preferencesSnapshot
  }

  try {
    const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY)
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY)
    preferencesSnapshot = {
      locale: savedLanguage === 'bn' || savedLanguage === 'en' ? savedLanguage : 'bn',
      theme: savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : 'light',
      storageUnavailable: false,
    }
  } catch {
    preferencesSnapshot = { ...DEFAULT_PREFERENCES, storageUnavailable: true }
  }

  return preferencesSnapshot
}

function getServerPreferencesSnapshot() {
  return DEFAULT_PREFERENCES
}

function subscribeToPreferences(listener: () => void) {
  preferenceListeners.add(listener)
  window.addEventListener('storage', handlePreferenceStorage)
  return () => {
    preferenceListeners.delete(listener)
    if (preferenceListeners.size === 0) {
      window.removeEventListener('storage', handlePreferenceStorage)
    }
  }
}

function handlePreferenceStorage(event: StorageEvent) {
  if (event.key !== null && event.key !== LANGUAGE_STORAGE_KEY && event.key !== THEME_STORAGE_KEY) {
    return
  }

  preferencesSnapshot = null
  preferenceListeners.forEach((listener) => listener())
}

function updatePreferences(updates: Partial<PreferencesSnapshot>) {
  preferencesSnapshot = { ...getPreferencesSnapshot(), ...updates }
  preferenceListeners.forEach((listener) => listener())
}

function savePreference(key: string, value: string, updates: Partial<PreferencesSnapshot>) {
  try {
    localStorage.setItem(key, value)
    updatePreferences({ ...updates, storageUnavailable: false })
  } catch {
    updatePreferences({ ...updates, storageUnavailable: true })
  }
}

export default function LandingPage() {
  const { locale, theme, storageUnavailable } = useSyncExternalStore(
    subscribeToPreferences,
    getPreferencesSnapshot,
    getServerPreferencesSnapshot,
  )
  const copy = landingCopy[locale]

  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dataset.theme = theme
    document.title = copy.metadata.title
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (description) {
      description.content = copy.metadata.description
    }
  }, [copy.metadata.description, copy.metadata.title, locale, theme])

  function selectLocale(nextLocale: SiteLocale) {
    savePreference(LANGUAGE_STORAGE_KEY, nextLocale, { locale: nextLocale })
  }

  function toggleTheme() {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    savePreference(THEME_STORAGE_KEY, nextTheme, { theme: nextTheme })
  }

  return (
    <>
      <header className="site-header">
        <a className="brand" href="#">
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
          <span>everything<br />claude code</span>
        </a>
        <nav className="main-nav" aria-label={copy.navigation.label}>
          {copy.navigation.links.map((link) => (
            <a href={link.href} key={link.href}>{link.label}</a>
          ))}
        </nav>
        <div className="header-controls">
          <div className="language-toggle" role="group" aria-label={copy.preferences.languageLabel}>
            <button
              type="button"
              aria-pressed={locale === 'bn'}
              onClick={() => selectLocale('bn')}
            >
              <span lang="bn">বাংলা</span>
            </button>
            <button
              type="button"
              aria-pressed={locale === 'en'}
              onClick={() => selectLocale('en')}
            >
              <span lang="en">EN</span>
            </button>
          </div>
          <button
            className="theme-toggle"
            type="button"
            aria-label={copy.preferences.themeToggle}
            aria-pressed={theme === 'dark'}
            onClick={toggleTheme}
          >
            <span aria-hidden="true">{theme === 'dark' ? '☾' : '☼'}</span>
            <span>{copy.preferences.themePrefix} {theme === 'dark' ? copy.preferences.dark : copy.preferences.light}</span>
          </button>
          <a className="header-cta" href="#install">{copy.navigation.cta} <span aria-hidden="true">↗</span></a>
        </div>
        <p className="preference-status" role="status" aria-live="polite">
          {storageUnavailable ? copy.preferences.storageError : ''}
        </p>
      </header>

      <main>
        <section className="hero section-shell" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> {copy.hero.eyebrow}</p>
            <h1 id="hero-title">{copy.hero.titleFirst}<br /><em>{copy.hero.titleEmphasis}</em></h1>
            <p className="hero-description">{copy.hero.description}</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#install">{copy.hero.installAction} <span aria-hidden="true">↗</span></a>
              <a className="text-link" href="https://github.com/johnhitter/ecc-website">{copy.hero.githubAction} <span aria-hidden="true">↗</span></a>
            </div>
            <p className="hero-note"><span aria-hidden="true">✳</span> {copy.hero.note}</p>
          </div>
          <WorkflowDemo steps={copy.hero.steps} locale={locale} />
        </section>

        <section className="metrics-strip" id="toolkit" aria-label={copy.metrics.ariaLabel}>
          <div className="metrics-inner">
            <p className="metrics-intro">{copy.metrics.intro}<br /><strong>{copy.metrics.emphasis}</strong></p>
            {copy.metrics.numbers.map((item) => (
              <div className="metric" key={item.number}>
                <span className="metric-number">{item.number}</span>
                <span className="metric-label">{item.label}</span>
              </div>
            ))}
            <div className="metrics-endmark" aria-hidden="true">ECC<span>↗</span></div>
          </div>
        </section>

        <section className="workflow-section section-shell" id="workflow" aria-labelledby="workflow-title">
          <div className="section-heading">
            <p className="eyebrow">{copy.process.eyebrow}</p>
            <h2 id="workflow-title">{copy.process.titleFirst}<br /><em>{copy.process.titleEmphasis}</em></h2>
            <p>{copy.process.description}</p>
          </div>
          <div className="process-board">
            <article className="process-feature">
              <span className="process-number">{copy.process.feature.number}</span>
              <h3>{copy.process.feature.titleFirst}<br />{copy.process.feature.titleSecond}</h3>
              <p>{copy.process.feature.description}</p>
              <span className="process-command">{copy.process.feature.command} <span>↗</span></span>
              <div className="plan-sketch" aria-hidden="true">
                <span className="sketch-node sketch-main">{copy.process.feature.sketchMain}</span>
                <span className="sketch-line sketch-line-a" /><span className="sketch-line sketch-line-b" />
                <span className="sketch-node sketch-side-a">{copy.process.feature.sketchSideA}</span>
                <span className="sketch-node sketch-side-b">{copy.process.feature.sketchSideB}</span>
                <span className="sketch-node sketch-bottom">{copy.process.feature.sketchBottom}</span>
                <span className="sketch-line sketch-line-c" /><span className="sketch-line sketch-line-d" />
              </div>
            </article>
            <div className="process-stack">
              {copy.process.rows.map((row, index) => (
                <article className="process-row" key={row.number}>
                  <span className={`row-icon ${index === 0 ? 'row-icon-orange' : index === 1 ? 'row-icon-lime' : 'row-icon-ink'}`} aria-hidden="true">
                    {index === 0 ? '↻' : index === 1 ? '⌕' : '↗'}
                  </span>
                  <div><span className="process-number">{row.number}</span><h3>{row.title}</h3><p>{row.description}</p></div>
                  <span className="row-arrow" aria-hidden="true">↗</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="resource-section" id="explorer" aria-labelledby="explorer-title">
          <div className="section-shell">
            <div className="resource-heading">
              <div>
                <p className="eyebrow">{copy.explorer.eyebrow}</p>
                <h2 id="explorer-title">{copy.explorer.titleFirst}<br /><em>{copy.explorer.titleEmphasis}</em></h2>
              </div>
              <p>{copy.explorer.description}</p>
            </div>
            <ResourceExplorer locale={locale} />
          </div>
        </section>

        <section className="faq-section section-shell" id="faq" aria-labelledby="faq-title">
          <div className="section-heading">
            <p className="eyebrow">{copy.faq.eyebrow}</p>
            <h2 id="faq-title">{copy.faq.titleFirst}<br /><em>{copy.faq.titleEmphasis}</em></h2>
          </div>
          <div className="faq-list">
            {copy.faq.entries.map((entry) => (
              <details className="faq-item" key={entry.id}>
                <summary>{entry.question}</summary>
                <p>{entry.answer}{'command' in entry && entry.command ? <> <code>{entry.command}</code> </> : null}{'after' in entry ? entry.after : null}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="install-section" id="install" aria-labelledby="install-title">
          <div className="install-inner section-shell">
            <div className="install-copy">
              <p className="eyebrow"><span className="eyebrow-dot" /> {copy.install.eyebrow}</p>
              <h2 id="install-title">{copy.install.titleFirst}<br /><em>{copy.install.titleEmphasis}</em></h2>
              <p>{copy.install.description}</p>
              <a className="install-doc-link" href={copy.install.guideHref}>{copy.install.guide} <span aria-hidden="true">↗</span></a>
            </div>
            <InstallCommands locale={locale} />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#">
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
          <span>everything<br />claude code</span>
        </a>
        <p>{copy.footer.tagline} <span>{copy.footer.license}</span></p>
        <a className="footer-github" href="https://github.com/johnhitter/ecc-website">{copy.footer.github} <span aria-hidden="true">↗</span></a>
      </footer>
    </>
  )
}
