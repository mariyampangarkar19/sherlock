// What to do next: steps for each verdict, where to verify and report in
// each market, links to check the company yourself, and a safe reply.

import { CHAT_LINKS, FREE_MAIL, SHORTENERS } from './domains'
import type { CaseFile, Finding, Market, Verdict } from './investigate'

export interface Step {
  text: string
  href?: string
}

export interface Advice {
  doNow: Step[]
  verify: Step[]
  report: Step[]
  /** A polite reply that asks for proof without giving anything away. */
  safeReply?: string
  safeToShare: string
}

const REPORT: Record<Market, Step[]> = {
  uae: [
    { text: 'Dubai Police eCrime portal', href: 'https://www.ecrime.ae' },
    { text: 'Abu Dhabi Police Aman service: call 8002626' },
    { text: 'MOHRE call centre: 600590000' },
  ],
  india: [
    { text: 'National Cyber Crime Reporting Portal', href: 'https://cybercrime.gov.in' },
    { text: 'Cyber fraud helpline: call 1930' },
  ],
  eu: [
    { text: 'Your national police online reporting service' },
    { text: 'Europol’s list of national reporting points', href: 'https://www.europol.europa.eu/report-a-crime/report-cybercrime-online' },
  ],
  other: [{ text: 'Your local police cybercrime unit or consumer protection agency' }],
}

const PLATFORM_REPORT: Step = {
  text: 'Report and block the sender on the platform it came from (LinkedIn, WhatsApp, Telegram, the job board).',
}

const PLATFORMS = [
  'linkedin.com', 'greenhouse.io', 'lever.co', 'myworkdayjobs.com', 'workable.com',
  'smartrecruiters.com', 'ashbyhq.com', 'google.com', 'zoom.us', 'microsoft.com', 'teams.microsoft.com',
]

function isPlatform(host: string): boolean {
  return (
    FREE_MAIL.has(host) ||
    SHORTENERS.has(host) ||
    CHAT_LINKS.has(host) ||
    PLATFORMS.some((p) => host === p || host.endsWith(`.${p}`))
  )
}

function google(q: string): string {
  return `https://www.google.com/search?q=${encodeURIComponent(q)}`
}

export function verifySteps(file: CaseFile, finding: Finding): Step[] {
  const steps: Step[] = []
  const company = file.company?.trim()
  // Prefer the sender's own email domain; skip platforms everyone uses.
  const senderDomains = [
    ...(file.sender?.includes('@') ? [file.sender.split('@')[1].toLowerCase().trim()] : []),
    ...finding.evidence.emails.map((e) => e.split('@')[1]),
  ]
  const domain =
    [...senderDomains, ...finding.evidence.domains].find((d) => !isPlatform(d)) ?? null

  if (company) {
    steps.push({
      text: `Find ${company}’s real careers page yourself (not from the message) and look for this exact role.`,
      href: google(`${company} careers`),
    })
    steps.push({ text: `Search for scam reports about ${company}.`, href: google(`"${company}" job offer scam`) })
    steps.push({
      text: `Check ${company} on LinkedIn: a real company page, real employees, and the recruiter listed there.`,
      href: `https://www.linkedin.com/search/results/companies/?keywords=${encodeURIComponent(company)}`,
    })
    steps.push({
      text: `Many big employers publish a "recruitment fraud" page listing the only domains they hire from.`,
      href: google(`${company} recruitment fraud warning`),
    })
  } else {
    steps.push({ text: 'Add the company name above for company-specific checks.' })
  }
  if (domain) {
    steps.push({
      text: `See when ${domain} was registered. A few weeks or months old is a bad sign for an "established" company.`,
      href: `https://who.is/whois/${encodeURIComponent(domain)}`,
    })
    steps.push({ text: `Search what others say about ${domain}.`, href: google(`"${domain}" scam`) })
  }
  const phone = finding.evidence.phones[0]
  if (phone) steps.push({ text: `Search the number ${phone}.`, href: google(`"${phone}"`) })

  if (file.market === 'uae') {
    steps.push({
      text: 'For a mainland UAE offer, ask for the MOHRE offer letter and check its serial number on the MOHRE website or app (free zones use their own portal).',
      href: 'https://www.mohre.gov.ae',
    })
  }
  if (file.market === 'india') {
    steps.push({
      text: 'Look the company up on the Ministry of Corporate Affairs register to check it really exists.',
      href: 'https://www.mca.gov.in',
    })
  }
  return steps
}

function doNow(verdict: Verdict): Step[] {
  switch (verdict) {
    case 'scam':
    case 'likely-scam':
      return [
        { text: 'Don’t reply, and don’t click any links in the message.' },
        { text: 'Don’t pay anything or send ID, bank details or codes.' },
        PLATFORM_REPORT,
        {
          text: 'Already sent money, bank details or ID? Call your bank now, change your passwords, and file a police report today.',
        },
      ]
    case 'unclear':
      return [
        { text: 'Hold off on sharing anything beyond your CV.' },
        { text: 'Ask for proof using the safe reply below, then run the checks.' },
        { text: 'If they dodge a video call or a company email, walk away.' },
      ]
    case 'looks-real':
      return [
        { text: 'It looks fine so far. Reply through the official channel (company email or the job portal).' },
        { text: 'Still confirm the role is on the company’s own careers page.' },
        { text: 'If money, bank details or crypto come up later, stop and check again here.' },
      ]
    case 'not-enough':
      return [{ text: 'Paste the full message, with the sender’s email address or phone number and any links.' }]
  }
}

const SAFE_REPLY = `Hi, thank you for reaching out. Before we go further, could you please share:
1. Your company email address and the company website,
2. The link to this role on your official careers page, and
3. A time for a short video call with the hiring manager?
Thanks, and I look forward to hearing from you.`

export function advise(file: CaseFile, finding: Finding): Advice {
  const market = file.market ?? 'other'
  const scammy = finding.verdict === 'scam' || finding.verdict === 'likely-scam'
  return {
    doNow: doNow(finding.verdict),
    verify: verifySteps(file, finding),
    report: scammy ? REPORT[market] : [PLATFORM_REPORT, ...REPORT[market]],
    safeReply: finding.verdict === 'unclear' ? SAFE_REPLY : undefined,
    safeToShare: scammy
      ? 'Nothing. Not even your CV.'
      : 'Your CV and LinkedIn are fine. Passport, Emirates ID, Aadhaar, bank details only after a signed offer, through an official HR portal. Codes and passwords never.',
  }
}
