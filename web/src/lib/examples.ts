// Demo cases. Every company, person, number and domain here is made up.

import type { CaseFile } from './investigate'

export interface Example {
  id: string
  label: string
  file: CaseFile
}

export const EXAMPLES: Example[] = [
  {
    id: 'task',
    label: 'WhatsApp "remote project"',
    file: {
      channel: 'whatsapp',
      market: 'uae',
      company: 'Velmora Digital',
      message: `Hello, I am Sofia from Velmora Digital HR team. We found your profile on a job portal and you are shortlisted for our remote project role. Simple online tasks, only 1 hour a day, earn AED 400 per day. No experience needed!
You will rate products and apps for our merchants and earn commission per task. A UAE bank account is required to receive your salary.
Reply CONFIRM within 2 hours to secure your slot, limited slots left. Contact our supervisor on Telegram: t.me/velmora_hr`,
    },
  },
  {
    id: 'fee',
    label: 'Offer letter with a fee',
    file: {
      channel: 'email',
      market: 'india',
      company: 'Brightpath Systems',
      message: `Dear Candidate,
Congratulations! Your resume has been selected for the post of Software Engineer at Brightpath Systems Pvt Ltd with a package of 18 LPA. You are selected without interview based on your profile.
To proceed, kindly pay the refundable registration fee of Rs. 4,999 via UPI to complete document verification. Please also share a scan of your Aadhaar and PAN card.
Do the needful urgently. For queries write to brightpath.hr.desk@gmail.com
Visit www.brightpath-careers.xyz`,
    },
  },
  {
    id: 'real',
    label: 'Real recruiter reply',
    file: {
      channel: 'email',
      market: 'uae',
      company: 'Northwind Analytics',
      theyApplied: true,
      sender: 'leena.k@northwindanalytics.com',
      message: `Hi Sam,
Thanks for applying for the Data Engineer role at Northwind Analytics. We'd love to set up a 30-minute first-round interview with our hiring manager over Microsoft Teams.
Could you pick a slot that works for you next week using this link: https://boards.greenhouse.io/northwindanalytics/jobs/4471023
If you have any questions, just reply to this email.
Best,
Leena, Talent Acquisition, Northwind Analytics`,
    },
  },
]
