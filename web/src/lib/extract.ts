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

const EMAIL = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi
const URL = /\b(?:https?:\/\/|www\.)[^\s<>"')]+/gi
// Bare domains such as "careers-acme.xyz" or "t.me/hr_team" that are not part
// of an email address.
const BARE_DOMAIN =
  /(?<![@\w.-])(?:[a-z0-9-]+\.)+(?:com|net|org|ae|in|io|co|xyz|top|icu|online|site|shop|live|buzz|click|work|info|biz|me|ly|gl|app|dev|ai|uk|de|nl|ie|lu|eu)\b(?:\/[^\s<>"')]*)?/gi
const PHONE = /(?:\+|00)\d[\d\s-]{7,16}\d/g
const MONEY =
  /(?:(?:AED|USD|INR|EUR|Rs\.?|₹|\$|€|USDT)\s?\d[\d,]*(?:\.\d+)?(?:\s?(?:k|K|lakh|LPA))?|\d[\d,]*(?:\.\d+)?\s?(?:AED|USD|INR|EUR|dirhams?|rupees|USDT|LPA))(?:\s?(?:\/|per|a)\s?(?:day|hour|hr|task|week|month))?/gi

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
    ...(withoutEmails.replace(URL, ' ').match(BARE_DOMAIN) ?? []),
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
