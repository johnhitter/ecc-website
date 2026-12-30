'use client'

import { useState } from 'react'
import { landingCopy, type SiteLocale } from './landing-copy'

export type WorkflowStep = {
  name: string
  command: string
  state: string
  example: string
  output: string
  result: string
}

type WorkflowDemoProps = {
  steps: WorkflowStep[]
  locale: SiteLocale
}

type CopyCommandProps = {
  command: string
  locale: SiteLocale
}

type ResourceKind = 'agent' | 'skill'
type ResourceFilter = 'all' | ResourceKind

type ExplorerResource = {
  name: string
  kind: ResourceKind
  description: Record<SiteLocale, string>
  keywords: string
  href: string
}

const explorerResources = [
  {
    name: 'planner',
    kind: 'agent',
    description: {
      bn: 'জটিল কাজকে ধাপে ভাগ করে বাস্তবায়নের পরিকল্পনা করে।',
      en: 'Breaks complex work into steps and creates an implementation plan.',
    },
    keywords: 'planning plan',
    href: 'https://github.com/johnhitter/ecc-website/blob/main/agents/planner.md',
  },
  {
    name: 'architect',
    kind: 'agent',
    description: {
      bn: 'সিস্টেম ডিজাইন, স্কেলযোগ্যতা ও প্রযুক্তিগত সিদ্ধান্তে সাহায্য করে।',
      en: 'Guides system design, scalability, and technical decisions.',
    },
    keywords: 'architecture design',
    href: 'https://github.com/johnhitter/ecc-website/blob/main/agents/architect.md',
  },
  {
    name: 'security-reviewer',
    kind: 'agent',
    description: {
      bn: 'কোডে নিরাপত্তা ঝুঁকি ও প্রচলিত দুর্বলতা খুঁজে দেখে।',
      en: 'Finds security risks and common vulnerabilities in code.',
    },
    keywords: 'security vulnerability OWASP',
    href: 'https://github.com/johnhitter/ecc-website/blob/main/agents/security-reviewer.md',
  },
  {
    name: 'tdd-guide',
    kind: 'agent',
    description: {
      bn: 'আগে টেস্ট, পরে বাস্তবায়ন—এই red-green-refactor ধারা চালায়।',
      en: 'Guides the test-first red-green-refactor cycle.',
    },
    keywords: 'test testing TDD red green',
    href: 'https://github.com/johnhitter/ecc-website/blob/main/agents/tdd-guide.md',
  },
  {
    name: 'build-error-resolver',
    kind: 'agent',
    description: {
      bn: 'বিল্ড ও TypeScript ত্রুটির ছোট ও সুনির্দিষ্ট সমাধান করে।',
      en: 'Resolves build and TypeScript errors with focused changes.',
    },
    keywords: 'build error typescript',
    href: 'https://github.com/johnhitter/ecc-website/blob/main/agents/build-error-resolver.md',
  },
  {
    name: 'code-reviewer',
    kind: 'agent',
    description: {
      bn: 'কোডের গুণমান, রক্ষণযোগ্যতা ও regression পর্যালোচনা করে।',
      en: 'Reviews code quality, maintainability, and regressions.',
    },
    keywords: 'review code quality regression',
    href: 'https://github.com/johnhitter/ecc-website/blob/main/agents/code-reviewer.md',
  },
  {
    name: 'e2e-runner',
    kind: 'agent',
    description: {
      bn: 'ব্যবহারকারীর সম্পূর্ণ end-to-end কার্যপথ পরীক্ষা করে।',
      en: 'Tests complete end-to-end user journeys.',
    },
    keywords: 'test testing e2e browser',
    href: 'https://github.com/johnhitter/ecc-website/blob/main/agents/e2e-runner.md',
  },
  {
    name: 'doc-updater',
    kind: 'agent',
    description: {
      bn: 'README, নির্দেশিকা ও codemap-কে কোডের সঙ্গে সামঞ্জস্যপূর্ণ রাখে।',
      en: 'Keeps READMEs, guides, and codemaps aligned with the code.',
    },
    keywords: 'docs documentation codemap',
    href: 'https://github.com/johnhitter/ecc-website/blob/main/agents/doc-updater.md',
  },
  {
    name: 'frontend-patterns',
    kind: 'skill',
    description: {
      bn: 'React ও Next.js-এর UI, state এবং performance-এর প্যাটার্ন দেখায়।',
      en: 'Provides patterns for React and Next.js UI, state, and performance.',
    },
    keywords: 'frontend react next.js ui',
    href: 'https://github.com/johnhitter/ecc-website/blob/main/skills/frontend-patterns/SKILL.md',
  },
  {
    name: 'git-workflow',
    kind: 'skill',
    description: {
      bn: 'Branch, commit, merge ও সহযোগিতামূলক Git workflow শেখায়।',
      en: 'Guides branches, commits, merges, and collaborative Git workflows.',
    },
    keywords: 'git branch commit merge',
    href: 'https://github.com/johnhitter/ecc-website/blob/main/skills/git-workflow/SKILL.md',
  },
] satisfies ExplorerResource[]

const explorerFilters: ResourceFilter[] = ['all', 'agent', 'skill']

const installCommands = [
  { number: '01', prompt: '$', command: 'npx ecc-universal@2.2.3 setup' },
  { number: '02', prompt: '❯', command: '/plan' },
]

function CopyCommand({ command, locale }: CopyCommandProps) {
  const [feedback, setFeedback] = useState<'copied' | 'failed' | null>(null)
  const labels = landingCopy[locale].controls

  async function handleCopy() {
    setFeedback(null)
    try {
      await navigator.clipboard.writeText(command)
      setFeedback('copied')
    } catch {
      setFeedback('failed')
    }
  }

  const feedbackMessage = feedback === 'copied'
    ? labels.copied
    : feedback === 'failed'
      ? labels.copyFailed
      : ''

  return (
    <span className="copy-control">
      <button
        className="copy-button"
        type="button"
        aria-label={`${labels.copyCommand}: ${command}`}
        onClick={handleCopy}
      >
        {labels.copyButton}
      </button>
      <span
        className="copy-feedback"
        data-status={feedback ?? undefined}
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {feedbackMessage}
      </span>
    </span>
  )
}

export function InstallCommands({ locale }: { locale: SiteLocale }) {
  const copy = landingCopy[locale]

  return (
    <div className="install-terminal">
      <div className="install-terminal-head"><span><i /> {copy.install.terminal}</span><span>{copy.install.platform}</span></div>
      {installCommands.map((item, index) => (
        <div key={item.number}>
          {index > 0 && <div className="install-rule" />}
          <p className="install-step"><span>{item.number}</span> {copy.install.steps[index]}</p>
          <div className="install-command-row">
            <code className="install-command"><span aria-hidden="true">{item.prompt}</span>{item.command}{index === 1 ? ` — ${copy.install.exampleTask}` : ''}</code>
            <CopyCommand
              command={index === 1 ? `${item.command} — ${copy.install.exampleTask}` : item.command}
              locale={locale}
            />
          </div>
        </div>
      ))}
      <p className="install-footnote">{copy.install.footnote}</p>
    </div>
  )
}

export function ResourceExplorer({ locale }: { locale: SiteLocale }) {
  const [query, setQuery] = useState('')
  const [selectedFilter, setSelectedFilter] = useState<ResourceFilter>('all')
  const labels = landingCopy[locale].explorer
  const controls = landingCopy[locale].controls
  const normalizedQuery = query.trim().normalize('NFC').toLowerCase()
  const filteredResources = explorerResources.filter((resource) => {
    const matchesFilter = selectedFilter === 'all' || resource.kind === selectedFilter
    const categoryAlias = resource.kind === 'agent' ? 'agent agents এজেন্ট' : 'skill skills স্কিল'
    const searchableText = `${resource.name} ${resource.description.bn} ${resource.description.en} ${resource.keywords} ${categoryAlias}`
      .normalize('NFC')
      .toLowerCase()

    return matchesFilter && searchableText.includes(normalizedQuery)
  })

  return (
    <div className="resource-explorer">
      <div className="resource-controls">
        <label className="explorer-search">
          <span>{labels.searchLabel}</span>
          <input
            type="search"
            placeholder={labels.searchPlaceholder}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div className="resource-filters" role="group" aria-label={labels.filterLabel}>
          {explorerFilters.map((filter) => (
            <button
              className="resource-filter-button"
              key={filter}
              type="button"
              aria-pressed={selectedFilter === filter}
              onClick={() => setSelectedFilter(filter)}
            >
              {labels.filters[filter]}
            </button>
          ))}
        </div>
      </div>
      <p className="resource-count" role="status" aria-live="polite">
        {new Intl.NumberFormat(locale === 'bn' ? 'bn-BD' : 'en-US').format(filteredResources.length)}{' '}
        {filteredResources.length === 1 ? labels.resultSingular : labels.resultPlural}
      </p>
      {filteredResources.length === 0 ? (
        <p className="resource-empty">{labels.empty}</p>
      ) : (
        <ul className="resource-list">
          {filteredResources.map((resource, index) => (
            <li className="resource-item" key={resource.name}>
              <div className="resource-item-copy">
                <div className="resource-meta">
                  <span className={`resource-kind resource-kind-${resource.kind}`}>
                    {labels.filters[resource.kind]}
                  </span>
                  <span className="resource-index">{String(index + 1).padStart(2, '0')}</span>
                </div>
                <h3>{resource.name}</h3>
                <p>{resource.description[locale]}</p>
              </div>
              <a
                href={resource.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${resource.name} ${controls.source}`}
              >
                {controls.source} <span aria-hidden="true">↗</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function WorkflowDemo({ steps, locale }: WorkflowDemoProps) {
  const [selectedStepIndex, setSelectedStepIndex] = useState(0)
  const selectedStep = steps[selectedStepIndex]
  const labels = landingCopy[locale].controls

  if (!selectedStep) {
    return null
  }

  return (
    <div className="workbench" role="region" aria-label={labels.workflowRegion}>
      <div className="workbench-top">
        <div className="window-controls" aria-hidden="true"><i /><i /><i /></div>
        <span className="window-title">ecc / engineering-loop</span>
        <span className="live-status"><i /> {labels.liveStatus}</span>
      </div>
      <div className="workbench-body">
        <div className="terminal-intro">
          <span className="terminal-kicker">{labels.terminalIntro}</span>
          <span className="terminal-session">session_048 <span>·</span> feature/auth-flow</span>
        </div>
        <ol className="workflow-list" aria-label={labels.workflowSteps}>
          {steps.map((step, index) => (
            <li className="workflow-step" key={step.name}>
              <button
                className="workflow-step-button"
                type="button"
                aria-pressed={selectedStepIndex === index}
                aria-controls="workflow-example"
                onClick={() => setSelectedStepIndex(index)}
              >
                <span className={`step-index ${selectedStepIndex === index ? 'step-index-current' : ''}`}>
                  {`0${index + 1}`}
                </span>
                <span className="step-copy"><strong>{step.name}</strong><small>{step.state}</small></span>
                <code>{step.command}</code>
              </button>
            </li>
          ))}
        </ol>
        <div className="workflow-output" id="workflow-example" aria-live="polite" aria-atomic="true">
          <div className="workflow-example">
            <p className="workflow-example-title">{selectedStep.name} <span>· {labels.example}</span></p>
            <p className="workflow-example-command">{selectedStep.example}</p>
            <pre><code>{selectedStep.output}</code></pre>
          </div>
          <div className="terminal-result">
            <span className="result-check" aria-hidden="true">✓</span>
            <span><strong>{selectedStep.result}</strong></span>
          </div>
        </div>
        <div className="terminal-prompt"><span>❯</span> {labels.terminalPrompt}<span className="prompt-cursor" /></div>
      </div>
      <div className="workbench-foot">
        <span><b>{`0${selectedStepIndex + 1}`}</b> / {selectedStep.name}</span>
        <span className="foot-divider" />
        <span>{selectedStep.command}</span>
      </div>
      <span className="workbench-sticker" aria-hidden="true">{labels.stickerFirst}<br />{labels.stickerSecond}<br />{labels.stickerThird}<span>✳</span></span>
    </div>
  )
}
