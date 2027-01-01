// A small labelled set for measuring Sherlock, not just testing it.
// Every message is written for this file: patterns come from public scam
// warnings (MOHRE, FTC, India's cyber crime portal) and from ordinary
// recruiter emails. Names, companies, numbers and domains are made up.
//
// label: 'scam' means Sherlock must say Scam or Likely scam.
//        'genuine' means Sherlock must NOT say Scam or Likely scam.

import type { CaseFile } from './investigate'

export interface EvalCase {
  id: string
  label: 'scam' | 'genuine'
  file: CaseFile
}

export const EVAL_SET: EvalCase[] = [
  // ---------------- scams ----------------
  {
    id: 's-task-telegram',
    label: 'scam',
    file: {
      channel: 'telegram',
      message: 'Hi dear, part-time job! Like YouTube videos and earn 150 AED per task. Daily salary. Start now, contact my supervisor.',
    },
  },
  {
    id: 's-optimization',
    label: 'scam',
    file: {
      channel: 'whatsapp',
      message:
        'Our app optimization platform needs remote workers. Complete 40 orders a day and earn commission per order. You must top up your account to unlock the next level. Payment in USDT.',
    },
  },
  {
    id: 's-fee-india',
    label: 'scam',
    file: {
      channel: 'email',
      market: 'india',
      company: 'Orion Softech',
      sender: 'orion.softech.hr@gmail.com',
      message:
        'Dear Applicant, you are selected for Associate Engineer at Orion Softech. Pay the security deposit of Rs 7,500 (refundable after 3 months) to confirm your seat.',
    },
  },
  {
    id: 's-visa-fee-eu',
    label: 'scam',
    file: {
      channel: 'email',
      market: 'eu',
      message:
        'Congratulations, you have been chosen for a Software Tester job in Rotterdam with visa sponsorship. To start the work permit process, transfer the visa processing fee of EUR 850 to our immigration agent.',
    },
  },
  {
    id: 's-bank-account',
    label: 'scam',
    file: {
      channel: 'linkedin',
      market: 'uae',
      message:
        'We have remote project roles. To receive your weekly pay you must open a new bank account and share the login with our finance team.',
    },
  },
  {
    id: 's-cheque',
    label: 'scam',
    file: {
      channel: 'email',
      message:
        'Welcome aboard! We have mailed you a cheque of $3,000 for your home office. Deposit the cheque and send back the difference to our equipment vendor by wire today.',
    },
  },
  {
    id: 's-otp',
    label: 'scam',
    file: {
      channel: 'whatsapp',
      market: 'uae',
      message: 'HR here. To activate your employee profile please share the 6 digit code you just received by SMS.',
    },
  },
  {
    id: 's-chat-interview',
    label: 'scam',
    file: {
      channel: 'telegram',
      message:
        'Your interview will be held on Telegram chat with our manager. No video needed. After the interview you will receive your offer letter and starter kit.',
    },
  },
  {
    id: 's-lookalike',
    label: 'scam',
    file: {
      channel: 'email',
      company: 'Amazon',
      sender: 'talent@amazon-hr-careers.com',
      message:
        'Your profile has been selected for a remote Data Entry Associate role. Earn USD 300 per day, no experience needed. Reply CONFIRM to proceed.',
    },
  },
  {
    id: 's-cold-sms',
    label: 'scam',
    file: {
      channel: 'sms',
      message:
        'Online assessor job, 30 minutes a day, AED 350 daily pay. Reply YES for details. Limited slots left.',
    },
  },
  {
    id: 's-money-mule',
    label: 'scam',
    file: {
      channel: 'email',
      message:
        'As our payment processing assistant you will receive payments from our clients into your personal account and forward the funds to our suppliers, keeping 10%.',
    },
  },
  {
    id: 's-training-fee',
    label: 'scam',
    file: {
      channel: 'whatsapp',
      market: 'uae',
      message:
        'Good news, you are hired as Customer Service Executive in Dubai without interview. Kindly pay the training fee of AED 1,200 before joining. Do not tell anyone about this offer.',
    },
  },

  // ---------------- genuine ----------------
  {
    id: 'g-linkedin-reachout',
    label: 'genuine',
    file: {
      channel: 'linkedin',
      message:
        'Hi Priya, I came across your profile and think you could be a great fit for our Backend Engineer role at Kestrel Labs. Would you be open to a 20-minute call this week? Just reply and let me know if Tuesday 3pm is ok.',
    },
  },
  {
    id: 'g-application-reply',
    label: 'genuine',
    file: {
      channel: 'email',
      theyApplied: true,
      company: 'Harbor Health',
      sender: 'careers@harborhealth.com',
      message:
        'Thank you for applying to the Data Analyst position at Harbor Health. We would like to invite you to a first-round interview on Zoom with the hiring manager.',
    },
  },
  {
    id: 'g-assessment',
    label: 'genuine',
    file: {
      channel: 'email',
      theyApplied: true,
      message:
        'Hi, we have reviewed your application. As a next step please complete the HackerRank assessment within 72 hours. Reach out if you need more time.',
    },
  },
  {
    id: 'g-shortlisted',
    label: 'genuine',
    file: {
      channel: 'email',
      theyApplied: true,
      message:
        'Congratulations! You have been shortlisted for the next round. Our recruiter will call you to schedule the technical interview with the team.',
    },
  },
  {
    id: 'g-visa-covered',
    label: 'genuine',
    file: {
      channel: 'email',
      market: 'eu',
      theyApplied: true,
      message:
        'We are pleased to offer you the position of Software Engineer in Dublin. Your work permit and relocation costs will be covered by the company. Please review and sign the offer in our HR portal by Friday.',
    },
  },
  {
    id: 'g-safety-footer',
    label: 'genuine',
    file: {
      channel: 'email',
      theyApplied: true,
      message:
        'Your interview is confirmed for Monday 10am on Microsoft Teams. Note: we will never ask you to pay a fee or share an OTP or password during hiring.',
    },
  },
  {
    id: 'g-agency-ctc',
    label: 'genuine',
    file: {
      channel: 'email',
      market: 'india',
      message:
        'Dear Candidate, kindly share your updated CV, current CTC, expected CTC and notice period for the Java Developer opening with our client in Pune. Immediate joiners preferred.',
    },
  },
  {
    id: 'g-mohre',
    label: 'genuine',
    file: {
      channel: 'email',
      market: 'uae',
      theyApplied: true,
      message:
        'Following your final interview, please find attached the MOHRE offer letter with its transaction number for your review. You can verify it on the MOHRE app before signing.',
    },
  },
  {
    id: 'g-greenhouse',
    label: 'genuine',
    file: {
      channel: 'email',
      theyApplied: true,
      message:
        'Thanks for your interest in Fable Mobility. Please pick an interview slot here: https://boards.greenhouse.io/fablemobility/jobs/88123 . Looking forward to speaking with you.',
    },
  },
  {
    id: 'g-urgent-hiring',
    label: 'genuine',
    file: {
      channel: 'jobboard',
      market: 'uae',
      message:
        'We are urgently hiring a Frontend Developer (React, 3+ years) for our Dubai office. Apply through our careers page with your CV and portfolio.',
    },
  },
  {
    id: 'g-docs-after-offer',
    label: 'genuine',
    file: {
      channel: 'email',
      market: 'uae',
      theyApplied: true,
      message:
        'Welcome to the team! Now that you have signed the offer, please upload your passport copy and Emirates ID through the onboarding portal so we can start your work permit.',
    },
  },
  {
    id: 'g-referral',
    label: 'genuine',
    file: {
      channel: 'linkedin',
      message:
        'Hey, happy to refer you for the Product Analyst role on our team. Send me your CV and the job link and I will submit it through our internal referral tool.',
    },
  },
]
