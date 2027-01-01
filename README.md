# Sherlock

**Is this job offer real?** Paste a recruiter message, email or offer letter and Sherlock looks for the clues: what points to a scam, what points to a real hiring process, and what to do next.

Job scams are rising fast: fake recruiters on WhatsApp and Telegram, "remote project" task scams, offer letters that ask for a fee, and look-alike domains of well-known employers. Sherlock gives you a quick, calm second opinion before you reply, pay or share anything.

**Live:** https://sherlock-job-scam-checker.netlify.app

## What it does

- **Reads the clues.** Around 20 rules cover the common scam types: pay-to-work fees, task and "optimisation" scams, money-mule bank requests, cheque refunds, OTP and ID requests, chat-only interviews, crypto pay, too-good pay, pressure tactics and more.
- **Checks the sender.** Free webmail used for an "official" offer, a sender domain that doesn't match the company, throwaway domains (.xyz, .top…), hidden short links, and look-alikes of well-known employers (`amazon-hr-careers.com`, `rnicrosoft.com`).
- **Gives a verdict.** *Scam*, *Likely scam*, *Verify first*, *Looks real* or *Need more clues*, with every clue quoted from the message and explained in plain words.
- **Tells you what to do.** Next steps, links to check the company yourself, a polite reply that asks for proof without giving anything away, what's safe to share, and where to report in the UAE, India and Europe.
- **Stays private.** Everything runs in your browser. Nothing you paste is sent anywhere.

## How it decides

| Clue type | Examples | Effect |
|---|---|---|
| Deal-breaker | asks for a fee, paid "rating" tasks, open a bank account for them, OTP or ID scans before an offer, hired with no interview, crypto pay | any one → **Scam** |
| Strong clue | reply "CONFIRM", AED 400/day for an hour, vague "remote project role", moved to Telegram, look-alike or mismatched domain, cold WhatsApp | two or more → **Likely scam** |
| Small clue | "Dear candidate", "urgent", cheap domain, short link | adds up |
| Good sign | you applied first, interview on Teams/Zoom/HireVue, ATS link, sender domain matches the company | supports **Looks real** |

A labelled set of 24 scam and genuine messages runs with the tests and reports precision and recall (see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#measuring-it)).

Rules know the difference between "pay the visa fee" and "we cover your visa fees", or "share the OTP" and "we will never ask for your OTP".

## Stack

Vite, React 19, TypeScript, Tailwind CSS v4, Vitest. Browser-only, no backend, no API keys. Hosted on Netlify (builds from `netlify.toml`); a GitHub Pages workflow is included as a backup.

## Run it locally

```bash
cd web
npm install
npm run dev      # http://localhost:5173
npm test         # engine tests
npm run build    # production build in web/dist
```

## Project layout

```
web/src/lib/        the detective (pure functions, fully tested)
  extract.ts        pulls emails, links, phones and money out of a message
  rules.ts          the clue book: every red flag and good sign as data
  domains.ts        free mail, short links, risky TLDs, employer look-alikes
  investigate.ts    runs the checks and reaches a verdict
  advice.ts         next steps, verification links, safe reply, where to report
  examples.ts       three made-up demo cases
web/src/components/ the page: case form, report, field guide
docs/               architecture and roadmap
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how the pieces fit and what comes next, and [docs/REVIEW-2027-01.md](docs/REVIEW-2027-01.md) for the latest security, product and engineering review.

## Disclaimer

Sherlock gives a second opinion, not a guarantee. A clean result doesn't prove an offer is real, so always verify with the company through channels you find yourself.

## License

MIT
