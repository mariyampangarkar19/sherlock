// Domain checks: free webmail, link shorteners and chat links, cheap
// throwaway TLDs, and look-alikes of well-known employers.

export const FREE_MAIL = new Set([
  'gmail.com', 'googlemail.com', 'yahoo.com', 'yahoo.in', 'yahoo.co.in', 'outlook.com',
  'hotmail.com', 'live.com', 'msn.com', 'aol.com', 'icloud.com', 'me.com', 'proton.me',
  'protonmail.com', 'gmx.com', 'gmx.de', 'mail.com', 'yandex.com', 'zoho.com', 'rediffmail.com',
  'tutanota.com', 'mail.ru',
])

export const SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 'goo.gl', 'cutt.ly', 'rb.gy', 'is.gd', 't.ly', 'shorturl.at',
  'ow.ly', 'rebrand.ly', 'tiny.cc',
])

/** Links that move the chat off the job platform. */
export const CHAT_LINKS = new Set(['t.me', 'telegram.me', 'wa.me', 'chat.whatsapp.com', 'signal.me'])

export const RISKY_TLDS = new Set([
  'xyz', 'top', 'icu', 'online', 'site', 'shop', 'live', 'buzz', 'click', 'work', 'rest',
  'cfd', 'sbs', 'monster', 'cyou', 'quest', 'bond',
])

/**
 * Employers that scammers often pretend to be, with the domains they
 * really use. Not a full list; extend it as new impersonations show up.
 */
export const KNOWN_EMPLOYERS: Record<string, string[]> = {
  amazon: ['amazon.com', 'amazon.jobs', 'amazon.ae', 'amazon.in'],
  google: ['google.com'],
  microsoft: ['microsoft.com'],
  meta: ['meta.com', 'fb.com', 'metacareers.com'],
  apple: ['apple.com'],
  emirates: ['emirates.com', 'emiratesgroupcareers.com'],
  etihad: ['etihad.com', 'etihad.ae'],
  adnoc: ['adnoc.ae'],
  emaar: ['emaar.ae', 'emaar.com'],
  dewa: ['dewa.gov.ae'],
  careem: ['careem.com'],
  noon: ['noon.com'],
  tcs: ['tcs.com'],
  infosys: ['infosys.com'],
  wipro: ['wipro.com'],
  accenture: ['accenture.com'],
  deloitte: ['deloitte.com'],
  pwc: ['pwc.com'],
  kpmg: ['kpmg.com'],
  ey: ['ey.com'],
  flipkart: ['flipkart.com'],
  hsbc: ['hsbc.com', 'hsbc.ae'],
}

/** Edit distance, for spotting "arnazon" or "microsofft". */
export function editDistance(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) dp[0][j] = j
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      )
    }
  }
  return dp[a.length][b.length]
}

/** True when `host` is `official` or one of its subdomains. */
function isOnDomain(host: string, official: string): boolean {
  return host === official || host.endsWith(`.${official}`)
}

export interface LookAlike {
  host: string
  brand: string
  officialDomains: string[]
}

/**
 * Finds hosts that borrow a known employer's name (or a near-miss spelling
 * of it) but are not on that employer's real domain, such as
 * "amazon-careers-hr.com" or "rnicrosoft.com".
 */
export function findLookAlike(host: string): LookAlike | null {
  const labels = host.split('.')
  const name = labels.slice(0, -1).join('.')
  const words = name.split(/[.-]/).filter(Boolean)
  for (const [brand, officials] of Object.entries(KNOWN_EMPLOYERS)) {
    if (officials.some((o) => isOnDomain(host, o))) return null
    const borrows = words.some(
      (w) =>
        w === brand ||
        (brand.length >= 5 && w.startsWith(brand)) ||
        (brand.length >= 5 && w.length >= brand.length - 1 && editDistance(w, brand) === 1) ||
        // "rn" drawn to look like "m": rnicrosoft, arnazon
        (brand.includes('m') && w === brand.replaceAll('m', 'rn')),
    )
    if (borrows) return { host, brand, officialDomains: officials }
  }
  return null
}

export function tldOf(host: string): string {
  return host.split('.').pop() ?? ''
}
