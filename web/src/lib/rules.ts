// The clue book: phrases and patterns that point to a scam, or to a real
// hiring process. Each rule is plain data so it is easy to read, test and
// extend.
//
// Severity:
//   critical  one is enough for a SCAM verdict
//   strong    two or more make it LIKELY SCAM
//   weak      worth knowing, not proof on its own
//   green     signs of a real hiring process

export type Severity = 'critical' | 'strong' | 'weak' | 'green'

export interface Rule {
  id: string
  severity: Severity
  title: string
  /** Why this matters, in one or two plain sentences. */
  why: string
  patterns: RegExp[]
  /**
   * If one of these matches near the hit, the hit is ignored. Stops
   * "we cover your visa fees" or "we will never ask for your OTP" from
   * counting against a real employer.
   */
  unless?: RegExp[]
}

const EMPLOYER_PAYS =
  /\b(?:we|company|employer|they|sponsor)\b.{0,25}\b(?:pay|pays|cover|covers|bear|bears|sponsor|sponsors|provide|provides|reimburse)\b|\bno (?:fees?|charges?|cost|deposit)\b|\bnever\b|\bfree of (?:charge|cost)\b|\bcovered by\b|\bat no cost\b|\bpaid by (?:the )?(?:company|employer)\b/i
/** ID documents are normal once an offer is signed, through an official portal. */
const AFTER_OFFER = /\b(?:signed|accepted) (?:the |your )?offer\b|\bonboarding portal\b|\bhr portal\b/i
const SAFETY_NOTICE = /\b(?:never|will not|won't|do not|don't|dont|not)\b.{0,30}\b(?:ask|share|request|give)/i

export const RULES: Rule[] = [
  // ---------- critical ----------
  {
    id: 'pay-to-work',
    severity: 'critical',
    title: 'Asks you to pay',
    why: 'Real employers and licensed agencies never charge you to get a job. In the UAE, charging candidates recruitment fees is not allowed.',
    patterns: [
      /\b(?:registration|joining|processing|onboarding|training|security|refundable|visa|verification|application|admin(?:istration)?|documentation)\s+(?:fee|fees|charges?|deposit|amount|cost)\b/i,
      /\b(?:pay|deposit|transfer|send)\b.{0,40}\b(?:fee|deposit|amount|charges?)\b/i,
      /\bfee\b.{0,30}\b(?:refund(?:able|ed)?|before\s+(?:joining|start))/i,
      /\b(?:buy|purchase)\b.{0,40}\b(?:equipment|laptop|starter kit|software)\b.{0,40}\b(?:vendor|supplier|reimburse)/i,
    ],
    unless: [EMPLOYER_PAYS],
  },
  {
    id: 'task-scam',
    severity: 'critical',
    title: 'Paid "tasks" like rating, liking or boosting',
    why: 'This is the classic task scam: small payouts at first, then you are asked to top up your own money to unlock bigger tasks, and it never comes back.',
    patterns: [
      /\b(?:like|rate|rating|review|boost|optimi[sz]e|optimi[sz]ation|click)\w*\b.{0,40}\b(?:products?|videos?|apps?|hotels?|orders?|merchants?|data)\b.{0,40}\b(?:earn|commission|paid|pay)/i,
      /\b(?:earn|commission)\b.{0,40}\b(?:per|each|every)\s+(?:task|like|review|rating|order)\b/i,
      /\b(?:top[\s-]?up|recharge|reset)\b.{0,30}\b(?:account|balance|tasks?|level)\b/i,
      /\b(?:negative balance|unlock (?:the )?(?:next|higher) level|combo task|lucky order)\b/i,
    ],
  },
  {
    id: 'bank-mule',
    severity: 'critical',
    title: 'Wants bank access or to move money through you',
    why: 'Opening an account for a "recruiter", sharing bank details early, or receiving and forwarding money is how people get used as money mules. MOHRE lists all of these as red flags.',
    patterns: [
      /\b(?:open|create|set up)\b.{0,30}\b(?:bank|savings|current)\s+account\b/i,
      /\b(?:bank|account|card)\s+(?:details|number|login|pin|statement)\b.{0,40}\b(?:send|share|provide)/i,
      /\b(?:send|share|provide)\b.{0,40}\b(?:bank|card)\s+(?:details|number|login|pin)\b/i,
      /\b(?:receive|accept)\b.{0,30}\b(?:payments?|funds|money|transfers?)\b.{0,40}\b(?:your|personal)\s+account\b/i,
      /\b(?:forward|transfer|send)\b.{0,30}\b(?:the )?(?:funds|money|balance)\b.{0,30}\b(?:to|onward)\b/i,
      /\bUAE bank account\b/i,
    ],
  },
  {
    id: 'cheque-refund',
    severity: 'critical',
    title: 'Sends money first and wants some back',
    why: 'A cheque or transfer that arrives before you start, followed by "send back the extra" or "pay the vendor", bounces later and leaves you out of pocket.',
    patterns: [
      /\b(?:cheque|check|payment)\b.{0,60}\b(?:send|refund|return)\b.{0,20}\b(?:back|difference|extra|excess)\b/i,
      /\b(?:deposit|cash)\b.{0,10}\b(?:the )?(?:cheque|check)\b/i,
    ],
  },
  {
    id: 'secrets',
    severity: 'critical',
    title: 'Asks for codes, passwords or ID scans too early',
    why: 'OTPs and passwords are never part of hiring. Passport, Emirates ID, Aadhaar or PAN copies belong after a signed offer, through an official portal.',
    patterns: [
      /\b(?:send|share|give|tell|provide|forward)\b.{0,40}\b(?:otp|one[\s-]time (?:password|code)|verification code|\d[\s-]digit code|password|uae ?pass)\b/i,
      /\b(?:otp|verification code)\b.{0,30}\b(?:you (?:will )?receive|sent to your)\b/i,
      /\b(?:send|share|upload|provide)\b.{0,40}\b(?:passport|emirates id|aadhaar|aadhar|pan card|national id)\b/i,
    ],
    unless: [SAFETY_NOTICE, AFTER_OFFER],
  },
  {
    id: 'no-interview',
    severity: 'critical',
    title: 'Hired with no real interview',
    why: 'Real companies speak to you before offering a job. "You are selected" with no interview, or an interview held only by text chat, is a scam pattern.',
    patterns: [
      /\b(?:selected|shortlisted|hired|approved)\b.{0,40}\b(?:without|no)\s+(?:an?\s+)?interview\b/i,
      /\bno interview (?:needed|required)\b/i,
      /\binterview\b.{0,40}\b(?:on|via|through|over)\s+(?:telegram|whatsapp|signal|google chat|text|chat)\b/i,
    ],
  },
  {
    id: 'crypto-pay',
    severity: 'critical',
    title: 'Pays or charges in crypto',
    why: 'Normal salaries are paid by bank transfer through payroll. Crypto (USDT, Bitcoin) payments or deposits are a hallmark of task and investment scams.',
    patterns: [/\b(?:usdt|tether|bitcoin|btc|crypto(?:currency)? wallet|trc[\s-]?20|binance)\b/i],
  },

  // ---------- strong ----------
  {
    id: 'reply-keyword',
    severity: 'strong',
    title: 'Asks you to reply with a keyword',
    why: 'Messages that ask you to reply YES, CONFIRM or INTERESTED are checking that your number is live so they can work on you.',
    // Case-sensitive on purpose: scam scripts shout the keyword ("reply
    // CONFIRM"), while a real recruiter's "reply to let me know if 3pm is ok"
    // should not count.
    patterns: [/\b[Rr]eply\b.{0,20}["“']?\b(?:YES|CONFIRM|INTERESTED)\b/, /\b(?:[Tt]ype|[Ss]end)\s+["“']?(?:CONFIRM|YES|INTERESTED)\b/],
  },
  {
    id: 'too-good',
    severity: 'strong',
    title: 'Pay is too good for the effort',
    why: 'Big daily pay for an hour or two of simple online work, with no experience needed, is how these scams hook people.',
    patterns: [
      /\b(?:earn|make|get|salary|income|pay)\b.{0,30}\d[\d,]*.{0,15}\b(?:per|a|\/)\s?(?:day|daily|hour)\b/i,
      /\b(?:1|one|2|two|30\s*min(?:utes)?)\b.{0,15}\b(?:hours?|minutes?)\b.{0,20}\b(?:a|per)\s+day\b/i,
      /\bno (?:experience|skills?|qualification)s? (?:needed|required)\b/i,
      /\b(?:part[\s-]?time|flexible)\b.{0,40}\b(?:daily|weekly) (?:pay|income|salary)\b/i,
    ],
  },
  {
    id: 'vague-role',
    severity: 'strong',
    title: 'Vague job with no real duties',
    why: 'Titles like "online assessor", "remote project role" or "data optimizer", with no clear tasks, are common in recruitment scams.',
    patterns: [
      /\b(?:online|remote|digital)\s+(?:assessor|evaluator|reviewer|optimizer|optimi[sz]ation (?:specialist|assistant))\b/i,
      /\bremote project (?:role|position|opportunity)\b/i,
      /\b(?:data|app|product) optimi[sz](?:er|ation)\b/i,
      /\b(?:simple|easy) (?:online )?tasks?\b/i,
    ],
  },
  {
    id: 'move-to-chat',
    severity: 'strong',
    title: 'Moves you to WhatsApp or Telegram',
    why: 'Real recruiters use company email and video calls. Pushing you to a chat app keeps the conversation away from platforms that can flag them.',
    patterns: [
      /\b(?:contact|message|add|text|reach|join|continue)\b.{0,30}\b(?:on|via|through|at)\s+(?:whatsapp|telegram|signal)\b/i,
      /\b(?:whatsapp|telegram)\s+(?:me|us|hr|group|channel)\b/i,
    ],
  },
  {
    id: 'urgency',
    severity: 'strong',
    title: 'Pressure to act fast or keep quiet',
    why: 'Short deadlines and secrecy stop you from checking with anyone. Real offers give you time.',
    patterns: [
      // Tight deadlines only: "within 2 hours", not "complete the test within 72 hours".
      /\b(?:within|in the next)\s+(?:[1-9]|1\d|2[0-4])\s*(?:hours?|hrs?)\b|\b(?:within|in the next)\s+\d+\s*(?:minutes?|mins?)\b/i,
      /\b(?:limited|few) (?:slots?|seats?|positions?)\b.{0,20}\b(?:left|remaining|available)\b/i,
      /\b(?:act now|today only|last chance)\b/i,
      /\b(?:do not|don't|dont)\s+(?:tell|share this with|inform)\b/i,
      /\b(?:keep this|strictly) confidential\b/i,
    ],
  },
  {
    id: 'unsolicited',
    severity: 'strong',
    title: 'Picked from a resume you never sent',
    why: 'Being "selected" or "shortlisted" straight from a profile or portal, before anyone has spoken to you, is how mass scam messages open.',
    patterns: [
      /\byour (?:profile|resume|cv|number) (?:was|has been) (?:selected|shortlisted|recommended|chosen)\b/i,
      /\b(?:found|got|saw) your (?:profile|resume|cv|number)\b.{0,60}\b(?:selected|shortlisted|chosen)\b/i,
    ],
    unless: [/\b(?:next round|interview|screening call|hiring manager)\b/i],
  },

  // ---------- weak ----------
  {
    id: 'generic-greeting',
    severity: 'weak',
    title: 'Generic greeting',
    why: '"Dear candidate" or "Dear applicant" suggests the same message went to thousands of people.',
    patterns: [/\bdear\s+(?:candidate|applicant|job seeker|sir\/madam|sir or madam|friend|user)\b/i],
  },
  {
    id: 'cold-approach',
    severity: 'weak',
    title: 'They found you, not the other way round',
    why: 'Real recruiters do reach out on LinkedIn, so this alone is fine. Just check that the person really works where they say and the role is on the company’s own site.',
    patterns: [/\b(?:we|i) (?:found|got|came across|saw|noticed) your (?:profile|resume|cv|number|contact)\b/i],
  },
  {
    id: 'urgent-words',
    severity: 'weak',
    title: 'Rushes you',
    why: 'Words like "urgent" or "immediately" are common in real postings too, but scammers lean on them to stop you thinking.',
    patterns: [/\b(?:urgent(?:ly)?|immediately|asap)\b/i],
  },
  {
    id: 'kindly',
    severity: 'weak',
    title: 'Scripted, pushy wording',
    why: 'Phrases like "kindly revert", "do the needful" or "100% genuine" show up a lot in scripted scam messages. Many real recruiters use them too, so this is a small clue only.',
    patterns: [/\b(?:kindly revert|do the needful|100% (?:genuine|legit|real|guaranteed)|guaranteed (?:job|income|placement))\b/i],
  },

  // ---------- green ----------
  {
    id: 'video-interview',
    severity: 'green',
    title: 'Real interview on a known platform',
    why: 'A scheduled interview with a named person on Zoom, Teams, Google Meet or HireVue is how real companies hire.',
    patterns: [/\b(?:zoom|microsoft teams|ms teams|google meet|hirevue|codility|hackerrank|codesignal)\b/i, /\b(?:technical|panel|hiring manager|final|first[\s-]round)\s+interview\b/i],
  },
  {
    id: 'ats-link',
    severity: 'green',
    title: 'Applies through a real hiring system',
    why: 'Links to Greenhouse, Lever, Workday, Workable, SmartRecruiters or Ashby mean the role sits in a real applicant tracking system. Still check that the link is the company’s own.',
    patterns: [/\b(?:greenhouse\.io|lever\.co|myworkdayjobs\.com|workable\.com|smartrecruiters\.com|ashbyhq\.com|successfactors|taleo\.net|icims\.com)\b/i],
  },
  {
    id: 'mohre-offer',
    severity: 'green',
    title: 'Mentions the official UAE offer process',
    why: 'Mainland UAE offers carry a MOHRE offer serial number you can check on the MOHRE website or app. Verify the number yourself.',
    patterns: [/\b(?:mohre|ministry of human resources)\b.{0,60}\b(?:offer|serial|transaction|contract)\b/i],
  },
]
