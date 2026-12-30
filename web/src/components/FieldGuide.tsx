const CASES = [
  {
    name: 'The task trap',
    tell: 'Paid to like, rate or “optimise” products. Small payouts first, then you must top up your own money to unlock more.',
  },
  {
    name: 'The fee before the job',
    tell: '“Registration”, “visa”, “training” or “refundable security” fees. Real employers never charge you.',
  },
  {
    name: 'The money mule',
    tell: 'Asked to open a bank account, share card details, or receive money and pass it on.',
  },
  {
    name: 'The look-alike recruiter',
    tell: 'A famous company name on a gmail address or a domain like company-careers-hr.com.',
  },
  {
    name: 'The chat-only interview',
    tell: 'Hired after a Telegram or WhatsApp text chat, with no call and no named manager.',
  },
  {
    name: 'The overpaying cheque',
    tell: 'Money arrives before you start, then you’re asked to send part back or pay a “vendor”.',
  },
]

export function FieldGuide() {
  return (
    <section className="mt-16">
      <h2 className="text-center text-3xl font-semibold">The usual suspects</h2>
      <p className="mx-auto mt-2 max-w-lg text-center text-paper/70">Six job scams Sherlock sees most. Once you know them, they’re easy to spot.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CASES.map((c, i) => (
          <article key={c.name} className="rounded-xl border border-brass/25 bg-desk-2/80 p-5">
            <p className="font-mono text-[11px] tracking-widest text-brass uppercase">Case {String(i + 1).padStart(2, '0')}</p>
            <h3 className="mt-1 text-xl font-semibold">{c.name}</h3>
            <p className="mt-2 text-sm leading-relaxed text-paper/75">{c.tell}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
