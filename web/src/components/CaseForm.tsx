import type { ReactNode } from 'react'
import { EXAMPLES } from '../lib/examples'
import { MAX_CHARS, type CaseFile, type Channel, type Market } from '../lib/investigate'

const CHANNELS: [Channel, string][] = [
  ['email', 'Email'],
  ['linkedin', 'LinkedIn'],
  ['whatsapp', 'WhatsApp'],
  ['telegram', 'Telegram'],
  ['sms', 'Text message'],
  ['jobboard', 'Job board'],
  ['other', 'Not sure / somewhere else'],
]

const MARKETS: [Market, string][] = [
  ['uae', 'UAE'],
  ['india', 'India'],
  ['eu', 'Europe'],
  ['other', 'Elsewhere / remote'],
]

interface Props {
  file: CaseFile
  onChange: (file: CaseFile) => void
  onSubmit: () => void
  onExample: (file: CaseFile) => void
  onClear: () => void
}

function Label({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <span className="mb-1 block font-mono text-[11px] font-semibold tracking-wider text-faded uppercase">
      {children}
      {hint && <span className="ml-1 font-normal normal-case tracking-normal">({hint})</span>}
    </span>
  )
}

export function CaseForm({ file, onChange, onSubmit, onExample, onClear }: Props) {
  const set = <K extends keyof CaseFile>(key: K, value: CaseFile[K]) => onChange({ ...file, [key]: value })
  const ready = file.message.trim().length > 0

  return (
    <section className="relative">
      <div className="paper-tab absolute -top-7 left-6 rounded-t-lg bg-paper-2 px-4 py-1.5 font-mono text-xs font-semibold tracking-widest text-ink uppercase">
        New case
      </div>
      <form
        className="paper rounded-xl rounded-tl-none p-5 sm:p-8"
        onSubmit={(e) => {
          e.preventDefault()
          if (ready) onSubmit()
        }}
      >
        <label className="block">
          <Label>The message</Label>
          <textarea
            className="field min-h-48 w-full resize-y p-3 font-mono text-sm leading-relaxed"
            placeholder="Paste the whole message, email or offer letter here, including the sender’s email or number and any links."
            value={file.message}
            onChange={(e) => set('message', e.target.value)}
          />
        </label>
        {file.message.length > MAX_CHARS && (
          <p className="mt-1 font-mono text-xs text-likely" role="status">
            That’s a long one. Only the first {MAX_CHARS.toLocaleString()} characters are checked, so paste the part with the offer and the sender.
          </p>
        )}

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block">
            <Label>Where it came from</Label>
            <select className="field w-full p-2 text-sm" value={file.channel} onChange={(e) => set('channel', e.target.value as Channel)}>
              {CHANNELS.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <Label>Job location</Label>
            <select className="field w-full p-2 text-sm" value={file.market} onChange={(e) => set('market', e.target.value as Market)}>
              {MARKETS.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <Label hint="optional">Company it claims</Label>
            <input className="field w-full p-2 text-sm" value={file.company} onChange={(e) => set('company', e.target.value)} placeholder="e.g. Northwind Analytics" />
          </label>
          <label className="block">
            <Label hint="optional">Sender email or number</Label>
            <input className="field w-full p-2 text-sm" value={file.sender} onChange={(e) => set('sender', e.target.value)} placeholder="e.g. hr@company.com" />
          </label>
        </div>

        <label className="mt-4 flex items-center gap-2 text-sm">
          <input type="checkbox" className="h-4 w-4 accent-brass-deep" checked={!!file.theyApplied} onChange={(e) => set('theyApplied', e.target.checked)} />
          I applied for this job first (this is a reply to me)
        </label>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={!ready}
            className="rounded-lg bg-ink px-6 py-3 font-mono text-sm font-semibold tracking-wider text-paper uppercase shadow-md transition hover:bg-brass-deep disabled:cursor-not-allowed disabled:opacity-40"
          >
            Investigate
          </button>
          <button type="button" onClick={onClear} className="px-3 py-3 font-mono text-xs tracking-wider text-faded uppercase hover:text-ink">
            Clear
          </button>
          <span className="ml-auto flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] tracking-wider text-faded uppercase">Try a sample:</span>
            {EXAMPLES.map((ex) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => onExample(ex.file)}
                className="rounded-full border border-ink/20 px-3 py-1 text-xs hover:border-brass-deep hover:bg-brass/15"
              >
                {ex.label}
              </button>
            ))}
          </span>
        </div>
      </form>
    </section>
  )
}
