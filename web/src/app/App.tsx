import { useMemo, useRef, useState } from 'react'
import { CaseForm } from '../components/CaseForm'
import { FieldGuide } from '../components/FieldGuide'
import { Report } from '../components/Report'
import { Lens } from '../components/Lens'
import { advise } from '../lib/advice'
import { investigate, type CaseFile } from '../lib/investigate'

const EMPTY: CaseFile = { message: '', channel: 'other', market: 'uae', company: '', sender: '', theyApplied: false }

export function App() {
  const [file, setFile] = useState<CaseFile>(EMPTY)
  const [submitted, setSubmitted] = useState<CaseFile | null>(null)
  const reportRef = useRef<HTMLDivElement>(null)

  const result = useMemo(() => {
    if (!submitted) return null
    const finding = investigate(submitted)
    return { finding, advice: advise(submitted, finding) }
  }, [submitted])

  function run(next: CaseFile) {
    setSubmitted({ ...next })
    requestAnimationFrame(() => reportRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
      <header className="flex flex-col items-center pt-12 pb-8 text-center sm:pt-16">
        <Lens className="h-16 w-16 text-brass" />
        <h1 className="mt-4 text-5xl font-semibold tracking-tight sm:text-6xl">Sherlock</h1>
        <p className="mt-3 max-w-xl text-lg text-paper/80 sm:text-xl">
          Got a job offer or recruiter message that feels a little off? Paste it in and let’s look at the clues together.
        </p>
        <p className="mt-4 font-mono text-xs tracking-wide text-brass/90 uppercase">
          Runs in your browser · Nothing you paste leaves this page
        </p>
      </header>

      <CaseForm
        file={file}
        onChange={setFile}
        onSubmit={() => run(file)}
        onExample={(ex) => {
          const next = { ...EMPTY, ...ex }
          setFile(next)
          run(next)
        }}
        onClear={() => {
          setFile(EMPTY)
          setSubmitted(null)
        }}
      />

      <div ref={reportRef} className="scroll-mt-6">
        {result && submitted && <Report key={JSON.stringify(submitted)} file={submitted} {...result} />}
      </div>

      <FieldGuide />

      <footer className="mt-16 border-t border-paper/10 pt-6 text-center font-mono text-xs leading-relaxed text-paper/50">
        Sherlock gives a second opinion, not a guarantee. When in doubt, verify with the company directly.
        <br />
        <a className="underline decoration-brass/50 underline-offset-4 hover:text-brass" href="https://github.com/mariyampangarkar19/sherlock">
          Source on GitHub
        </a>
      </footer>
    </div>
  )
}
