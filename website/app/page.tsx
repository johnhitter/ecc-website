const workflowSteps = [
  { name: 'পরিকল্পনা', command: '/plan', state: 'কাজ শুরুর আগে' },
  { name: 'টেস্ট', command: '/tdd', state: 'আচরণ যাচাই' },
  { name: 'রিভিউ', command: '/code-review', state: 'নতুন প্রসঙ্গে' },
  { name: 'যাচাই', command: 'build + test', state: 'নিরাপদে ship' },
]

const toolkitNumbers = [
  { number: '72', label: 'বিশেষজ্ঞ এজেন্ট' },
  { number: '329', label: 'পুনর্ব্যবহারযোগ্য skill' },
  { number: '99', label: 'command shim' },
]

export const dynamic = 'force-dynamic'

export default function Home() {
  return (
    <>
      <header className="site-header">
        <a className="brand" href="#" aria-label="ECC হোম">
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
          <span>everything<br />claude code</span>
        </a>
        <nav className="main-nav" aria-label="প্রধান নেভিগেশন">
          <a href="#workflow">কীভাবে কাজ করে</a>
          <a href="#toolkit">টুলকিট</a>
          <a href="#install">ইনস্টল</a>
        </nav>
        <a className="header-cta" href="#install">শুরু করুন <span aria-hidden="true">↗</span></a>
      </header>

      <main>
        <section className="hero section-shell" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> Claude Code-এর জন্য open source</p>
            <h1 id="hero-title">কোড লেখে এজেন্ট।<br /><em>সিস্টেমটা ECC।</em></h1>
            <p className="hero-description">
              ভালো ইঞ্জিনিয়ারিং শুধু কোড নয়—পরিকল্পনা, টেস্ট, রিভিউ আর শেখার
              ধারাবাহিকতা। ECC সেই পুরো workflow-টাই আপনার এজেন্টকে দেয়।
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#install">ইনস্টল শুরু করুন <span aria-hidden="true">↗</span></a>
              <a className="text-link" href="https://github.com/affaan-m/ECC">GitHub-এ দেখুন <span aria-hidden="true">↗</span></a>
            </div>
            <p className="hero-note"><span aria-hidden="true">✳</span> MIT লাইসেন্স · ওপেন সোর্স · নিজের মডেল বেছে নিন</p>
          </div>

          <div className="workbench" aria-label="ECC engineering workflow-এর প্রিভিউ">
            <div className="workbench-top">
              <div className="window-controls" aria-hidden="true"><i /><i /><i /></div>
              <span className="window-title">ecc / engineering-loop</span>
              <span className="live-status"><i /> LIVE</span>
            </div>
            <div className="workbench-body">
              <div className="terminal-intro">
                <span className="terminal-kicker">একটি ভালো সেশন, শুরু থেকে</span>
                <span className="terminal-session">session_048 <span>·</span> feature/auth-flow</span>
              </div>
              <ol className="workflow-list">
                {workflowSteps.map((step, index) => (
                  <li className="workflow-step" key={step.name}>
                    <span className={`step-index ${index === workflowSteps.length - 1 ? 'step-index-current' : ''}`}>
                      {index === workflowSteps.length - 1 ? '↗' : `0${index + 1}`}
                    </span>
                    <span className="step-copy"><strong>{step.name}</strong><small>{step.state}</small></span>
                    <code>{step.command}</code>
                  </li>
                ))}
              </ol>
              <div className="terminal-result">
                <span className="result-check" aria-hidden="true">✓</span>
                <span><strong>সবুজ build.</strong> Review complete.</span>
                <span className="result-time">00:42</span>
              </div>
              <div className="terminal-prompt"><span>❯</span> স্মৃতিতে রাখুন, পরের সেশনেও লাগবে<span className="prompt-cursor" /></div>
            </div>
            <div className="workbench-foot">
              <span><b>01</b> / পরিকল্পনা</span><span className="foot-divider" />
              <span><b>02</b> / যাচাই</span><span className="foot-divider" />
              <span><b>03</b> / উন্নতি</span>
            </div>
            <span className="workbench-sticker" aria-hidden="true">THINK<br />THEN<br />SHIP<span>✳</span></span>
          </div>
        </section>

        <section className="metrics-strip" id="toolkit" aria-label="ECC toolkit-এর পরিসংখ্যান">
          <div className="metrics-inner">
            <p className="metrics-intro">একবার সেটআপ।<br /><strong>প্রতিটি সেশনে কাজে লাগে।</strong></p>
            {toolkitNumbers.map((item) => (
              <div className="metric" key={item.label}>
                <span className="metric-number">{item.number}</span>
                <span className="metric-label">{item.label}</span>
              </div>
            ))}
            <div className="metrics-endmark" aria-hidden="true">ECC<span>↗</span></div>
          </div>
        </section>

        <section className="workflow-section section-shell" id="workflow" aria-labelledby="workflow-title">
          <div className="section-heading">
            <p className="eyebrow">একটা ভালো অভ্যাস, প্রতিটি সেশনে</p>
            <h2 id="workflow-title">শুধু এজেন্ট নয়।<br /><em>কাজের একটা পদ্ধতি।</em></h2>
            <p>আপনার এজেন্টকে প্রতিবার শূন্য থেকে বলার দরকার নেই—ECC প্রক্রিয়াটাকে পুনর্ব্যবহারযোগ্য করে।</p>
          </div>
          <div className="process-board">
            <article className="process-feature">
              <span className="process-number">01 — THINK</span>
              <h3>আগে বুঝি,<br />তারপর বদলাই।</h3>
              <p>Planner আর architect কাজটাকে ভাঙে, ঝুঁকি খুঁজে, কোডের আগে দিক ঠিক করে।</p>
              <span className="process-command">/plan <span>↗</span></span>
              <div className="plan-sketch" aria-hidden="true">
                <span className="sketch-node sketch-main">সমস্যা</span>
                <span className="sketch-line sketch-line-a" /><span className="sketch-line sketch-line-b" />
                <span className="sketch-node sketch-side-a">পরিকল্পনা</span>
                <span className="sketch-node sketch-side-b">সীমা</span>
                <span className="sketch-node sketch-bottom">কাজের তালিকা</span>
                <span className="sketch-line sketch-line-c" /><span className="sketch-line sketch-line-d" />
              </div>
            </article>
            <div className="process-stack">
              <article className="process-row">
                <span className="row-icon row-icon-orange" aria-hidden="true">↻</span>
                <div><span className="process-number">02 — BUILD</span><h3>টেস্ট আগে, কোড পরে।</h3><p>TDD workflow-তে ছোট পরিবর্তন, দ্রুত feedback।</p></div>
                <span className="row-arrow" aria-hidden="true">↗</span>
              </article>
              <article className="process-row">
                <span className="row-icon row-icon-lime" aria-hidden="true">⌕</span>
                <div><span className="process-number">03 — REVIEW</span><h3>নতুন চোখে আবার দেখি।</h3><p>Security, quality আর regression—আলাদা review pass।</p></div>
                <span className="row-arrow" aria-hidden="true">↗</span>
              </article>
              <article className="process-row">
                <span className="row-icon row-icon-ink" aria-hidden="true">↗</span>
                <div><span className="process-number">04 — REMEMBER</span><h3>ভালো কাজটা থেকে যায়।</h3><p>Memory আর skill-এ ধরে রাখুন; পরের কাজটা আরও দ্রুত হোক।</p></div>
                <span className="row-arrow" aria-hidden="true">↗</span>
              </article>
            </div>
          </div>
        </section>

        <section className="install-section" id="install" aria-labelledby="install-title">
          <div className="install-inner section-shell">
            <div className="install-copy">
              <p className="eyebrow"><span className="eyebrow-dot" /> শুরু করতে এক মিনিট</p>
              <h2 id="install-title">আপনার এজেন্টকে<br /><em>নতুনভাবে কাজে লাগান।</em></h2>
              <p>Claude Code-এ ECC যোগ করুন, তারপর আপনার স্বাভাবিক workflow-তেই কাজ চালিয়ে যান।</p>
              <a className="install-doc-link" href="https://github.com/affaan-m/ECC#install-ecc">পুরো setup guide <span aria-hidden="true">↗</span></a>
            </div>
            <div className="install-terminal">
              <div className="install-terminal-head"><span><i /> TERMINAL</span><span>macOS / Linux</span></div>
              <p className="install-step"><span>01</span> guided setup চালান</p>
              <code className="install-command"><span>$</span> npx ecc-universal@2.2.3 setup</code>
              <div className="install-rule" />
              <p className="install-step"><span>02</span> এজেন্টকে কাজ দিন</p>
              <code className="install-command"><span>❯</span> /plan — add a secure login flow</code>
              <p className="install-footnote">এটাই। বাকি workflow আপনার agent-এর সঙ্গে।</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#" aria-label="ECC হোম">
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
          <span>everything<br />claude code</span>
        </a>
        <p>এজেন্টের জন্য ভালো কাজের সিস্টেম। <span>MIT licensed · Open source</span></p>
        <a className="footer-github" href="https://github.com/affaan-m/ECC">GitHub <span aria-hidden="true">↗</span></a>
      </footer>
    </>
  )
}
