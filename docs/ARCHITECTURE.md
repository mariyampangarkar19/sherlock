# Sherlock architecture

## Goal

Help a job seeker decide, in under a minute, whether a message is safe to answer. The answer has to be explainable (every clue points at the words that triggered it), private (nothing leaves the browser) and free to run.

## Flow

```
CaseFile (message + channel + market + company + sender + "I applied")
   │
   ├─ extract.ts      → Evidence: emails, domains, urls, phones, money
   ├─ rules.ts        → rule clues (regex patterns + "unless" exceptions)
   ├─ domains.ts      → sender clues (free mail, look-alike, risky TLD, short link, mismatch)
   └─ channel clues   → cold WhatsApp/SMS/Telegram, you applied first, foreign number
   │
investigate.ts → Finding { verdict, confidence, summary, clues[], counts }
   │
advice.ts      → Advice { doNow, verify, report, safeReply?, safeToShare }
   │
components/Report.tsx renders it
```

## Key decisions

- **Rules as data.** Each rule has an id, a severity, a plain-language "why" and regex patterns. Adding a new scam type is one object in `rules.ts` plus a test.
- **Exceptions by sentence.** A rule's `unless` patterns are checked against the sentence holding the hit, so "we cover your visa fees" doesn't count as a fee, but a real fee later in the same message still does.
- **Severity ladder, not a score.** One deal-breaker is enough for *Scam*. Mixing everything into a single number hid the one clue that matters, and made results harder to explain.
- **Look-alike detection.** Known employers map to their real domains. A host that borrows the name (exact word, prefix, one-letter typo, or "rn" for "m") but isn't on a real domain is flagged.
- **No backend.** No server, no keys, no cost, and nobody's private messages stored anywhere.

## Measuring it

`web/src/lib/evalset.ts` holds 24 labelled messages (12 scams, 12 genuine), written from public scam warnings and ordinary recruiter emails. `npm test` prints precision and recall, and fails if a scam slips through or a genuine message is called a scam. Current: precision 1.00, recall 1.00, 9 of 12 genuine messages marked "Looks real" (the rest "Verify first").

Treat those numbers with care: the set is small and was written alongside the rules, so it shows the rules do what they claim, not how they do on messages nobody has seen. Stage 5 replaces it with anonymised real messages.

## Known limits

- Pattern matching only: a scam written in unusual wording, another language, or as a screenshot gets through.
- The look-alike list covers about 20 employers.
- Good signs can be faked (scammers also mention Teams). They never outweigh a red flag, but a clean result is not proof.
- Nothing is checked live: domain age, careers pages and scam reports are links for the person to open.

## Roadmap

1. **Stage 1 (this version):** rules engine, domain checks, verdict, advice, three demos, field guide.
2. **Stage 2: AI second opinion.** Optional "Ask the AI" button that sends the message to a small serverless function (Cloudflare Worker or Netlify Function) calling an LLM with the clue list, for messages the rules can't judge. Bring-your-own-key first to keep it free.
3. **Stage 3: live checks.** Domain age via RDAP, the company's careers page and ATS lookup, and known-scam lists, through the same serverless function.
4. **Stage 4: screenshots.** Paste a screenshot of a WhatsApp chat or offer letter; read it with in-browser OCR (Tesseract.js).
5. **Stage 5: evals.** A labelled set of real (anonymised) scam and genuine messages, with precision and recall reported on each rule change.
6. **Later:** browser extension that checks LinkedIn and Gmail messages in place; Arabic and Hindi support.
