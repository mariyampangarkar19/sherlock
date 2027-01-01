// Sherlock's reasoning: run the clue book and the domain checks over a
// message, then turn the clues into a verdict.

import { CHAT_LINKS, FREE_MAIL, RISKY_TLDS, SHORTENERS, findLookAlike, tldOf } from './domains'
import { extractEvidence, type Evidence } from './extract'
import { RULES, type Severity } from './rules'

export type Channel = 'email' | 'linkedin' | 'whatsapp' | 'telegram' | 'sms' | 'jobboard' | 'other'
export type Market = 'uae' | 'india' | 'eu' | 'other'

export interface CaseFile {
  message: string
  channel?: Channel
  market?: Market
  /** The company the message claims to be from, if the person typed it. */
  company?: string
  /** Sender email or phone, if the person typed it separately. */
  sender?: string
  /** The person reached out first (applied, or messaged them). */
  theyApplied?: boolean
}

export interface Clue {
  id: string
  severity: Severity
  title: string
  why: string
  /** The words in the message that triggered the clue, when there are any. */
  quote?: string
}

export type Verdict = 'scam' | 'likely-scam' | 'unclear' | 'looks-real' | 'not-enough'

export interface Finding {
  verdict: Verdict
  confidence: 'high' | 'medium' | 'low'
  summary: string
  clues: Clue[]
  evidence: Evidence
  counts: Record<Severity, number>
}

const QUOTE_PAD = 40

function quoteAround(text: string, index: number, length: number): string {
  const start = Math.max(0, index - QUOTE_PAD)
  const end = Math.min(text.length, index + length + QUOTE_PAD)
  const body = text.slice(start, end).replace(/\s+/g, ' ').trim()
  return `${start > 0 ? '…' : ''}${body}${end < text.length ? '…' : ''}`
}

/** Checks `unless` patterns against the sentence that holds the hit. */
function excused(text: string, index: number, length: number, unless?: RegExp[]): boolean {
  if (!unless) return false
  const before = text.slice(0, index)
  const start = Math.max(before.lastIndexOf('.'), before.lastIndexOf('!'), before.lastIndexOf('?'), before.lastIndexOf('\n')) + 1
  const rest = text.slice(index + length)
  const stop = rest.search(/[.!?\n]/)
  const sentence = text.slice(start, stop === -1 ? text.length : index + length + stop)
  return unless.some((u) => u.test(sentence))
}

function ruleClues(text: string): Clue[] {
  const clues: Clue[] = []
  for (const rule of RULES) {
    const hit = rule.patterns
      .flatMap((p) => [...text.matchAll(new RegExp(p.source, p.flags.includes('g') ? p.flags : `${p.flags}g`))])
      .find((m) => !excused(text, m.index, m[0].length, rule.unless))
    if (hit) {
      clues.push({
        id: rule.id,
        severity: rule.severity,
        title: rule.title,
        why: rule.why,
        quote: quoteAround(text, hit.index, hit[0].length),
      })
    }
  }
  return clues
}

function companyWords(company: string): string[] {
  return company
    .toLowerCase()
    .replace(/\b(?:llc|l\.l\.c|fze|fzco|fz-llc|dmcc|ltd|limited|pvt|private|inc|gmbh|bv|plc|group|technologies|solutions|the)\b/g, ' ')
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3)
}

function domainClues(evidence: Evidence, file: CaseFile): Clue[] {
  const clues: Clue[] = []
  const senderDomains = [
    ...evidence.emails.map((e) => e.split('@')[1]),
    ...(file.sender?.includes('@') ? [file.sender.split('@')[1].toLowerCase().trim()] : []),
  ]
  const company = file.company?.trim()

  const freeSender = senderDomains.find((d) => FREE_MAIL.has(d))
  if (freeSender) {
    clues.push({
      id: 'free-mail',
      severity: company ? 'strong' : 'weak',
      title: `Uses a free ${freeSender} address`,
      why: company
        ? `A company like ${company} recruits from its own email domain. A free webmail address for an "official" offer is a strong warning sign.`
        : 'Established companies recruit from their own email domain. Small agencies sometimes use webmail, so check who they really are.',
    })
  }

  for (const host of evidence.domains) {
    const look = findLookAlike(host)
    if (look) {
      clues.push({
        id: 'look-alike',
        severity: 'strong',
        title: `${host} imitates ${look.brand}`,
        why: `${look.brand[0].toUpperCase()}${look.brand.slice(1)} uses ${look.officialDomains.join(', ')}. A domain that borrows the name but isn’t one of these is a classic impersonation trick.`,
      })
    }
    if (RISKY_TLDS.has(tldOf(host))) {
      clues.push({
        id: `risky-tld-${host}`,
        severity: 'weak',
        title: `Cheap throwaway domain (${host})`,
        why: `.${tldOf(host)} domains cost almost nothing and are popular for short-lived scam sites. Real employers rarely recruit from them.`,
      })
    }
    if (SHORTENERS.has(host)) {
      clues.push({
        id: `shortener-${host}`,
        severity: 'weak',
        title: `Hidden link (${host})`,
        why: 'Short links hide where they really go. Don’t open it; find the company’s careers page yourself.',
      })
    }
    if (CHAT_LINKS.has(host) && !clues.some((c) => c.id === 'move-to-chat')) {
      clues.push({
        id: 'move-to-chat',
        severity: 'strong',
        title: 'Moves you to WhatsApp or Telegram',
        why: 'Real recruiters use company email and video calls. Pushing you to a chat app keeps the conversation away from platforms that can flag them.',
        quote: host,
      })
    }
  }

  if (company) {
    const words = companyWords(company)
    const corporate = senderDomains.filter((d) => !FREE_MAIL.has(d))
    if (words.length && corporate.length) {
      const matches = corporate.some((d) => words.some((w) => d.replace(/[^a-z0-9]/g, '').includes(w)))
      clues.push(
        matches
          ? {
              id: 'domain-matches',
              severity: 'green',
              title: 'Sender’s email domain matches the company name',
              why: `Good sign, but check it letter by letter against the website you find yourself for ${company}, not the one in the message.`,
            }
          : {
              id: 'domain-mismatch',
              severity: 'strong',
              title: 'Sender’s email domain doesn’t match the company',
              why: `The message says it is from ${company}, but the email comes from ${corporate.join(', ')}. Agencies can explain this; anyone else can’t.`,
            },
      )
    }
  }

  return clues
}

function channelClues(file: CaseFile, evidence: Evidence): Clue[] {
  const clues: Clue[] = []
  const chat = file.channel === 'whatsapp' || file.channel === 'telegram' || file.channel === 'sms'
  if (chat && !file.theyApplied) {
    clues.push({
      id: 'cold-chat',
      severity: 'strong',
      title: `Unexpected ${file.channel === 'sms' ? 'text message' : file.channel === 'telegram' ? 'Telegram message' : 'WhatsApp message'}`,
      why: 'Consumer protection agencies warn that real employers don’t recruit by unexpected texts or chat messages.',
    })
  }
  if (file.theyApplied) {
    clues.push({
      id: 'applied',
      severity: 'green',
      title: 'You applied first',
      why: 'A reply to an application you sent is far less likely to be a scam than a cold message. Still check that the reply comes from the company’s real domain.',
    })
  }
  const foreign = evidence.phones.filter((p) => !/^(?:\+|00)(?:971|91)/.test(p.replace(/\s/g, '')))
  if (chat && foreign.length && file.market && file.market !== 'other' && file.market !== 'eu') {
    clues.push({
      id: 'foreign-number',
      severity: 'weak',
      title: 'Foreign phone number for a local job',
      why: `A number like ${foreign[0]} for a ${file.market === 'uae' ? 'UAE' : 'India'} job is worth questioning. Scam groups often use overseas numbers.`,
    })
  }
  return clues
}

const SEVERITY_ORDER: Severity[] = ['critical', 'strong', 'weak', 'green']

/** Longer pastes are cut here: enough for any offer letter, and it keeps
 * every check fast on a phone. */
export const MAX_CHARS = 20_000

export function investigate(file: CaseFile): Finding {
  const text = [file.message.slice(0, MAX_CHARS), (file.sender ?? '').slice(0, 200)].join('\n')
  const evidence = extractEvidence(text)

  // Keep the first clue per id.
  const seen = new Set<string>()
  const clues = [...ruleClues(text), ...domainClues(evidence, file), ...channelClues(file, evidence)]
    .filter((c) => (seen.has(c.id) ? false : (seen.add(c.id), true)))
    .sort((a, b) => SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity))

  const counts: Record<Severity, number> = { critical: 0, strong: 0, weak: 0, green: 0 }
  for (const c of clues) counts[c.severity]++

  const words = file.message.trim().split(/\s+/).filter(Boolean).length
  const { verdict, confidence, summary } = decide(counts, words)
  return { verdict, confidence, summary, clues, evidence, counts }
}

export function decide(
  counts: Record<Severity, number>,
  words: number,
): Pick<Finding, 'verdict' | 'confidence' | 'summary'> {
  const { critical, strong, weak, green } = counts
  if (critical > 0) {
    return {
      verdict: 'scam',
      confidence: critical > 1 || strong > 0 ? 'high' : 'medium',
      summary:
        'This has at least one sign that real employers never show. Treat it as a scam: don’t reply, pay, or share anything.',
    }
  }
  if (strong >= 2 || (strong === 1 && weak >= 2)) {
    return {
      verdict: 'likely-scam',
      confidence: strong >= 3 ? 'high' : 'medium',
      summary: 'Several warning signs line up. Assume it’s a scam unless the checks below prove otherwise.',
    }
  }
  if (words < 12 && strong + weak + green === 0) {
    return {
      verdict: 'not-enough',
      confidence: 'low',
      summary: 'There isn’t enough here to judge. Paste the whole message, including the sender’s email or number.',
    }
  }
  if (strong === 1 || weak >= 2 || (green === 0 && weak >= 1)) {
    return {
      verdict: 'unclear',
      confidence: 'low',
      summary: 'Something is off, but it could still be real. Run the checks below before you share anything.',
    }
  }
  return {
    verdict: 'looks-real',
    confidence: green >= 2 && weak === 0 ? 'medium' : 'low',
    summary:
      'No warning signs found. That’s a good start, not proof: scammers copy real companies, so still check the company’s own careers page.',
  }
}
