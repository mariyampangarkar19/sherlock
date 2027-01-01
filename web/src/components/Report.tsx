import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Advice, Step } from '../lib/advice'
import type { CaseFile, Clue, Finding, Verdict } from '../lib/investigate'
import type { Severity } from '../lib/rules'

const VERDICT: Record<Verdict, { label: string; color: string }> = {
  scam: { label: 'Scam', color: 'text-scam' },
  'likely-scam': { label: 'Likely scam', color: 'text-likely' },
  unclear: { label: 'Verify first', color: 'text-unclear' },
  'looks-real': { label: 'Looks real', color: 'text-real' },
  'not-enough': { label: 'Need more clues', color: 'text-faded' },
}

const SEVERITY: Record<Severity, { label: string; chip: string }> = {
  critical: { label: 'Deal-breaker', chip: 'bg-scam text-paper' },
  strong: { label: 'Strong clue', chip: 'bg-likely text-paper' },
  weak: { label: 'Small clue', chip: 'bg-unclear/20 text-ink' },
  green: { label: 'Good sign', chip: 'bg-real text-paper' },
}

function Card({ title, children, delay = 0 }: { title: string; children: ReactNode; delay?: number }) {
  return (
    <section className="paper reveal rounded-xl p-5 sm:p-6" style={{ animationDelay: `${delay}ms` }}>
      <h3 className="mb-3 font-mono text-xs font-semibold tracking-widest text-faded uppercase">{title}</h3>
      {children}
    </section>
  )
}

function StepList({ steps }: { steps: Step[] }) {
  return (
    <ul className="space-y-2.5">
      {steps.map((s) => (
        <li key={s.text} className="flex gap-2.5 text-[15px] leading-snug">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brass-deep" />
          <span>
            {s.text}{' '}
            {s.href && (
              <a className="font-mono text-xs whitespace-nowrap text-brass-deep underline underline-offset-2" href={s.href} target="_blank" rel="noreferrer noopener">
                open ↗
              </a>
            )}
          </span>
        </li>
      ))}
    </ul>
  )
}

function ClueItem({ clue }: { clue: Clue }) {
  const s = SEVERITY[clue.severity]
  return (
    <li className="border-b border-line pb-3 last:border-0 last:pb-0">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider uppercase ${s.chip}`}>{s.label}</span>
        <span className="font-semibold">{clue.title}</span>
      </div>
      {clue.quote && <blockquote className="mt-1.5 border-l-2 border-brass pl-3 font-mono text-xs text-faded">“{clue.quote}”</blockquote>}
      <p className="mt-1.5 text-sm leading-relaxed text-ink/80">{clue.why}</p>
    </li>
  )
}

function summaryText(file: CaseFile, finding: Finding, label: string): string {
  const red = finding.clues.filter((c) => c.severity !== 'green').map((c) => `- ${c.title}`)
  return [
    `Sherlock says: ${label}${file.company ? ` (${file.company})` : ''}`,
    finding.summary,
    ...(red.length ? ['Red flags:', ...red] : []),
    'Check yours: https://sherlock-job-scam-checker.netlify.app',
  ].join('\n')
}

function CopyButton({ text, idle, done }: { text: string; idle: string; done: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      className="font-mono text-xs tracking-wider text-brass-deep uppercase underline underline-offset-2"
      onClick={() => {
        void navigator.clipboard?.writeText(text).then(() => setCopied(true))
      }}
    >
      {copied ? done : idle}
    </button>
  )
}

function SafeReply({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <div>
      <pre className="field p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap">{text}</pre>
      <button
        type="button"
        className="mt-2 font-mono text-xs tracking-wider text-brass-deep uppercase underline underline-offset-2"
        onClick={() => {
          void navigator.clipboard?.writeText(text).then(() => setCopied(true))
        }}
      >
        {copied ? 'Copied' : 'Copy reply'}
      </button>
    </div>
  )
}

interface Props {
  file: CaseFile
  finding: Finding
  advice: Advice
}

export function Report({ file, finding, advice }: Props) {
  const v = VERDICT[finding.verdict]
  const headingRef = useRef<HTMLHeadingElement>(null)
  // Move focus to the verdict so keyboard and screen-reader users land on
  // the answer, not back at the top of the form.
  useEffect(() => headingRef.current?.focus({ preventScroll: true }), [])
  const red = finding.clues.filter((c) => c.severity !== 'green')
  const green = finding.clues.filter((c) => c.severity === 'green')

  return (
    <div className="mt-10 space-y-5">
      <section className="paper reveal relative overflow-hidden rounded-xl p-6 sm:p-8" aria-live="polite">
        <h2 ref={headingRef} tabIndex={-1} className="sr-only">
          Sherlock’s verdict: {v.label}
        </h2>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className={`stamp shrink-0 self-start rounded-md px-5 py-3 text-center font-mono text-2xl font-semibold uppercase sm:text-3xl ${v.color}`}>
            {v.label}
          </div>
          <div>
            <p className="font-mono text-[11px] tracking-widest text-faded uppercase">
              Sherlock’s verdict{file.company ? ` · ${file.company}` : ''} · confidence {finding.confidence}
            </p>
            <p className="mt-2 text-xl leading-snug">{finding.summary}</p>
            <p className="mt-3 font-mono text-xs text-faded">
              {finding.counts.critical} deal-breaker · {finding.counts.strong} strong · {finding.counts.weak} small · {finding.counts.green} good sign
            </p>
            <div className="mt-3">
              <CopyButton text={summaryText(file, finding, v.label)} idle="Copy verdict to warn a friend" done="Copied" />
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="space-y-5 lg:col-span-3">
          <Card title="Clues found" delay={80}>
            {red.length === 0 && green.length === 0 ? (
              <p className="text-sm text-faded">No clues either way in what you pasted.</p>
            ) : (
              <ul className="space-y-3">
                {[...red, ...green].map((c) => (
                  <ClueItem key={c.id} clue={c} />
                ))}
              </ul>
            )}
          </Card>
          <Card title="Check it yourself" delay={160}>
            <p className="mb-3 text-sm text-faded">Use links you find yourself, never the ones in the message.</p>
            <StepList steps={advice.verify} />
          </Card>
        </div>
        <div className="space-y-5 lg:col-span-2">
          <Card title="What to do now" delay={120}>
            <StepList steps={advice.doNow} />
          </Card>
          {advice.safeReply && (
            <Card title="A safe reply" delay={180}>
              <SafeReply text={advice.safeReply} />
            </Card>
          )}
          <Card title="What’s safe to share" delay={220}>
            <p className="text-[15px] leading-snug">{advice.safeToShare}</p>
          </Card>
          <Card title={finding.verdict === 'scam' || finding.verdict === 'likely-scam' ? 'Where to report' : 'If it turns out to be a scam'} delay={260}>
            <StepList steps={advice.report} />
          </Card>
        </div>
      </div>
    </div>
  )
}
