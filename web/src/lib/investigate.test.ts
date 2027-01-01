import { describe, expect, it } from 'vitest'
import { advise } from './advice'
import { findLookAlike } from './domains'
import { EXAMPLES } from './examples'
import { extractEvidence } from './extract'
import { investigate } from './investigate'

const example = (id: string) => EXAMPLES.find((e) => e.id === id)!.file
const ids = (message: string, extra = {}) => investigate({ message, ...extra }).clues.map((c) => c.id)

describe('demo cases', () => {
  it('calls the WhatsApp task pitch a scam', () => {
    const f = investigate(example('task'))
    expect(f.verdict).toBe('scam')
    expect(f.confidence).toBe('high')
    const found = f.clues.map((c) => c.id)
    expect(found).toEqual(expect.arrayContaining(['task-scam', 'bank-mule', 'reply-keyword', 'too-good', 'move-to-chat', 'cold-chat']))
  })

  it('calls the fee offer letter a scam', () => {
    const f = investigate(example('fee'))
    expect(f.verdict).toBe('scam')
    const found = f.clues.map((c) => c.id)
    expect(found).toEqual(expect.arrayContaining(['pay-to-work', 'no-interview', 'secrets', 'free-mail', 'generic-greeting']))
  })

  it('lets the real recruiter reply through', () => {
    const f = investigate(example('real'))
    expect(f.verdict).toBe('looks-real')
    expect(f.counts.critical + f.counts.strong).toBe(0)
    expect(f.clues.map((c) => c.id)).toEqual(expect.arrayContaining(['applied', 'video-interview', 'ats-link', 'domain-matches']))
  })
})

describe('rules', () => {
  it('does not punish an employer that pays the visa fees', () => {
    expect(ids('We will cover your visa fees and medical as part of the relocation package.')).not.toContain('pay-to-work')
    expect(ids('Please note we never ask candidates to pay any registration fee.')).not.toContain('pay-to-work')
  })

  it('still flags a fee later in the same message', () => {
    expect(ids('We never ask for much. Just pay the processing fee of AED 300 before joining.')).toContain('pay-to-work')
  })

  it('ignores a safety notice about OTPs', () => {
    expect(ids('Note: our HR team will never ask you to share an OTP or password.')).not.toContain('secrets')
    expect(ids('Please share the 6-digit code you receive on WhatsApp.')).toContain('secrets')
  })

  it('flags crypto payouts', () => {
    expect(ids('Salary is paid weekly in USDT to your wallet.')).toContain('crypto-pay')
  })

  it('treats plain "urgent" as a weak clue only', () => {
    const f = investigate({ message: 'We are urgently hiring a backend engineer, apply on our careers page.' })
    expect(f.clues.find((c) => c.id === 'urgent-words')?.severity).toBe('weak')
    expect(f.verdict).not.toBe('likely-scam')
  })

  it('asks for more when there is almost nothing to go on', () => {
    expect(investigate({ message: 'hi are you open to work' }).verdict).toBe('not-enough')
  })
})

describe('domains', () => {
  it('spots look-alikes of known employers', () => {
    expect(findLookAlike('amazon-hr-careers.com')?.brand).toBe('amazon')
    expect(findLookAlike('rnicrosoft.com')?.brand).toBe('microsoft')
    expect(findLookAlike('infosyss.com')?.brand).toBe('infosys')
  })

  it('leaves the real domains alone', () => {
    expect(findLookAlike('amazon.jobs')).toBeNull()
    expect(findLookAlike('careers.microsoft.com')).toBeNull()
    expect(findLookAlike('metamask.io')).toBeNull()
    expect(findLookAlike('pineapple.com')).toBeNull()
  })

  it('flags a sender domain that does not match the company', () => {
    expect(ids('Offer attached.', { company: 'Northwind Analytics', sender: 'hr@globaltalent-hub.net' })).toContain('domain-mismatch')
  })
})

describe('extract', () => {
  it('pulls emails, domains, phones and money', () => {
    const e = extractEvidence('Write to hr@acme-jobs.top or WhatsApp +44 7700 900123, visit bit.ly/abc. Pay AED 500 per day.')
    expect(e.emails).toEqual(['hr@acme-jobs.top'])
    expect(e.domains).toEqual(expect.arrayContaining(['bit.ly', 'acme-jobs.top']))
    expect(e.phones).toEqual(['+44 7700 900123'])
    expect(e.money[0]).toMatch(/AED 500/)
  })
})

describe('advice', () => {
  it('gives UAE report channels and no safe reply for a scam', () => {
    const file = example('task')
    const a = advise(file, investigate(file))
    expect(a.safeReply).toBeUndefined()
    expect(a.report.map((r) => r.text).join(' ')).toMatch(/Dubai Police/)
    expect(a.safeToShare).toMatch(/Nothing/)
  })

  it('offers a safe reply when unclear', () => {
    const file = { message: 'Hi, we found your profile and have a remote role for you. Let us know.', market: 'eu' as const }
    const f = investigate(file)
    expect(f.verdict).toBe('unclear')
    expect(advise(file, f).safeReply).toMatch(/video call/)
  })
})

describe('verify steps', () => {
  it('checks the sender domain, not the ATS or chat link', () => {
    const real = example('real')
    const steps = advise(real, investigate(real)).verify.map((s) => s.text).join(' ')
    expect(steps).toMatch(/northwindanalytics\.com was registered/)
    expect(steps).not.toMatch(/greenhouse\.io was registered/)
    const task = example('task')
    expect(advise(task, investigate(task)).verify.map((s) => s.text).join(' ')).not.toMatch(/t\.me was registered/)
  })
})

describe('safety', () => {
  it('stays fast on hostile input', () => {
    const inputs = ['x.'.repeat(10000), '+9'.repeat(5000) + '1'.repeat(5000), 'a@'.repeat(10000), '1,'.repeat(10000), 'pay the fee '.repeat(2000)]
    for (const message of inputs) {
      const t = performance.now()
      investigate({ message })
      expect(performance.now() - t).toBeLessThan(300)
    }
  })

  it('caps very long pastes', () => {
    const f = investigate({ message: 'hello '.repeat(10000) + ' pay the registration fee now' })
    expect(f.clues.map((c) => c.id)).not.toContain('pay-to-work')
  })
})
