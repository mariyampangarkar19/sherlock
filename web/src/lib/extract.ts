// Pulls the raw evidence out of a pasted message: email addresses, links,
// phone numbers and money amounts. Pure functions, no network.

export interface Evidence {
  emails: string[]
  /** Host names from links and bare domains, lower-case, without "www." */
  domains: string[]
  urls: string[]
  phones: string[]
  money: string[]
}

// Starts only at a word boundary so a long run without "@" stays linear.
const EMAIL = /(?<![a-z0-9._%+-])[a-z0-9._%+-]{1,64}@[a-z0-9.-]{1,253}\.[a-z]{2,}/gi
const URL = /\b(?:https?:\/\/|www\.)[^\s<>"')]+/gi
// Bare domains such as "careers-acme.xyz" or "t.me/hr_team". Matched per
// whitespace-separated token (anchored) rather than across the whole text,
// so a long run like "x.x.x.x…" can't make the regex backtrack for seconds.
const BARE_DOMAIN_TOKEN =
  /^(?:[a-z0-9-]{1,63}\.){1,6}(?:com|net|org|ae|in|io|co|xyz|top|icu|online|site|shop|live|buzz|click|work|info|biz|me|ly|gl|app|dev|ai|uk|de|nl|ie|lu|eu)(?:\/\S*)?$/i
const PHONE = /(?<![\d+])(?:\+|00)\d[\d\s-]{7,16}\d/g
// The lookbehinds make each number start only once, which keeps long digit
// runs linear.
const MONEY =
  /(?:(?:AED|USD|INR|EUR|Rs\.?|₹|\$|€|USDT)\s?\d[\d,]*(?:\.\d+)?(?:\s?(?:k|K|lakh|LPA))?|(?<![\d,.])\d[\d,]*(?:\.\d+)?\s?(?:AED|USD|INR|EUR|dirhams?|rupees|USDT|LPA))(?:\s?(?:\/|per|a)\s?(?:day|hour|hr|task|week|month))?/gi

function unique(values: string[]): string[] {
  return [...new Set(values)]
}

export function hostOf(raw: string): string | null {
  const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
  try {
    return new globalThis.URL(withScheme).hostname.toLowerCase().replace(/^www\./, '')
  } catch {
    return null
  }
}

export function extractEvidence(text: string): Evidence {
  const emails = unique((text.match(EMAIL) ?? []).map((e) => e.toLowerCase()))
  const withoutEmails = text.replace(EMAIL, ' ')
  const urls = unique([
    ...(withoutEmails.match(URL) ?? []),
    ...withoutEmails
      .replace(URL, ' ')
      .split(/[\s<>"'()[\]]+/)
      .map((t) => t.replace(/^[^a-z0-9]+|[.,;:!?]+$/gi, ''))
      .filter((t) => t.length <= 300 && BARE_DOMAIN_TOKEN.test(t)),
  ].map((u) => u.replace(/[.,;:!?]+$/, '')))

  const domains = unique(
    [...urls.map(hostOf), ...emails.map((e) => e.split('@')[1])].filter(
      (d): d is string => Boolean(d),
    ),
  )

  const phones = unique((text.match(PHONE) ?? []).map((p) => p.replace(/[\s-]+/g, ' ').trim()))
  const money = unique((text.match(MONEY) ?? []).map((m) => m.trim()))

  return { emails, domains, urls, phones, money }
}
