// All event content lives here.

export const EVENT = {
  name: 'HACKTOPUS',
  edition: '2027',
  tagline: 'Zero sugar. Full stack.',
  organizer: 'GDG on Campus · GLA University',
  venue: 'GLA University, Mathura',
  address: 'GLA University Campus, NH-2, Mathura, Uttar Pradesh, India',
  // 36 hours of hacking, IST
  startsAt: '2027-02-15T08:00:00+05:30',
  endsAt: '2027-02-16T20:00:00+05:30',
  dateLabel: '15–16 Feb 2027',
  hours: 36,
  seats: 600,
  // Flip to true when sign-ups open. While false, every Register button shows
  // "Sign-ups opening soon" and /register shows a notice instead of the form.
  registrationOpen: false,
  registerUrl: '', // Devfolio link once registration opens. Empty = use the built-in /register page.
  platform: { name: 'Devfolio', href: 'https://devfolio.co/' },
  contactEmail: 'contact@gdgglau.org',
  sponsorEmail: 'sponsorships@gdgglau.org',
  brochure: '', // PDF link once it is ready. Empty = "Brochure coming soon".
  socials: [
    { id: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/gdgglau/' },
    { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/company/gdg-glau/' },
    { id: 'x', label: 'X', href: 'https://x.com/GdgGlau' },
    { id: 'discord', label: 'Discord', href: 'https://discord.gg/2r3MaCPHn' },
  ],
} as const

export type SocialId = (typeof EVENT.socials)[number]['id']

export const CONTACTS = [
  { label: 'General', email: 'contact@gdgglau.org' },
  { label: 'Support', email: 'support@gdgglau.org' },
  { label: 'Partnerships', email: 'partnerships@gdgglau.org' },
  { label: 'Sponsorships', email: 'sponsorships@gdgglau.org' },
  { label: 'Organiser', email: 'organizer@gdgglau.org' },
]

export const STATS = [
  { value: 36, suffix: ' hrs', label: 'of non-stop building' },
  { value: 600, suffix: '+', label: 'hackers' },
  { value: 50, prefix: '₹', suffix: 'K', label: 'prize pool' },
  { value: 5, suffix: '', label: 'tracks to pick from' },
]

export const TRACKS = [
  {
    name: 'AI / ML',
    detail: 'Systems that learn, adapt and evolve: autonomous agents, generative AI, computer vision, LLMs, healthcare AI and recommendation systems.',
    ideas: ['AI assistants', 'Healthcare diagnostics', 'Smart education', 'Generative AI tools', 'AI for accessibility', 'Autonomous workflows'],
  },
  {
    name: 'Web3',
    detail: 'Decentralised apps, DAOs, DeFi, NFT ecosystems and blockchain infrastructure built for transparency, security and freedom.',
    ideas: ['Decentralised finance', 'DAO governance', 'Smart contracts', 'Digital identity', 'Token ecosystems', 'Blockchain for social good'],
  },
  {
    name: 'Cybersecurity',
    detail: 'Secure systems that protect data, infrastructure and trust: ethical hacking, privacy, authentication, threat detection and cyber defence.',
    ideas: ['Threat detection', 'Secure authentication', 'Privacy tools', 'Anti-phishing', 'Cyber awareness', 'Network defence'],
  },
  {
    name: 'Sustainability',
    detail: 'Solutions for climate change, clean energy, agriculture, waste management, smart cities and sustainable living.',
    ideas: ['Smart energy', 'Climate tech', 'Waste reduction', 'Sustainable agriculture', 'Green mobility', 'Water conservation'],
  },
  {
    name: 'Open Innovation',
    detail: "For ideas that don't fit a category. Solve a real problem with creativity, experiments and a little disruption.",
    ideas: ['Social impact', 'Productivity tools', 'Education tech', 'Creator economy', 'Future internet', 'Experimental tech'],
  },
]

export interface ScheduleItem {
  time: string
  title: string
  detail: string
}

// All times IST
export const SCHEDULE: { day: string; subtitle: string; items: ScheduleItem[] }[] = [
  {
    day: 'Before',
    subtitle: 'Get ready',
    items: [
      { time: 'Soon', title: 'Registration opens', detail: 'Sign up on Devfolio, create your team and submit your idea to lock a slot.' },
      { time: 'Soon', title: 'Team formation', detail: 'Find your crew, pick a track and get your tools set up before day one.' },
    ],
  },
  {
    day: '15 Feb',
    subtitle: 'Day 1 · Crack it open',
    items: [
      { time: '07:00', title: 'Check-in', detail: 'Show your Devfolio confirmation, collect your pass and find your table.' },
      { time: '07:30', title: 'Opening ceremony', detail: 'Welcome from the organisers, rules and a walkthrough of the tracks.' },
      { time: '08:00', title: 'Hacking starts', detail: 'The 36-hour clock starts. Mentors walk the floor.' },
      { time: '13:00', title: 'Lunch', detail: 'Refuel. Refill. Re-fizz.' },
      { time: '16:00', title: 'Mentor connect', detail: 'Industry mentors review your build and help you debug and tune it.' },
      { time: '20:30', title: 'Dinner', detail: 'Hot food, cold cans.' },
      { time: '23:59', title: 'Midnight fizz', detail: 'Snacks and a quick break before the night shift.' },
    ],
  },
  {
    day: '16 Feb',
    subtitle: 'Day 2 · Last sip',
    items: [
      { time: '08:00', title: 'Breakfast', detail: 'Morning, survivors.' },
      { time: '12:00', title: 'Prototype round', detail: 'Teams demo working prototypes to the judges.' },
      { time: '13:00', title: 'Lunch', detail: 'Last proper meal before the final push.' },
      { time: '20:00', title: 'Code freeze', detail: '36 hours up. Submissions close, hands off keyboards.' },
      { time: '20:30', title: 'Final judging', detail: 'Judges score technical depth, design, innovation and viability.' },
      { time: '22:30', title: 'Closing ceremony', detail: 'Winners announced and the ₹50,000 prize pool handed out.' },
    ],
  },
]

export const PRIZES = [
  { rank: 'Grand Champion', place: '1st', amount: '₹25,000', perks: ['Cash prize', 'Platinum pass', 'Exclusive sponsor goodies'] },
  { rank: 'Runner-Up', place: '2nd', amount: '₹15,000', perks: ['Cash prize', 'Developer kits', 'Goodies'] },
  { rank: '2nd Runner-Up', place: '3rd', amount: '₹10,000', perks: ['Cash prize', 'Technical gear', 'Swag'] },
]

export const SPECIAL_PRIZES = [
  { title: 'Best AI / Innovation', detail: 'Best use of AI, ML or cutting-edge APIs. Plaque and cloud credits.' },
  { title: 'Best UI / UX Design', detail: 'The cleanest, most polished interface. Plaque and a design toolkit.' },
  { title: 'Best Team Spirit', detail: 'The team that showed the most collaboration and grit. Medals and sponsor goodies.' },
]

export const FAQS = [
  { q: 'Who can participate?', a: 'Developers, designers, AI builders, founders, students and self-taught creators are all welcome.' },
  { q: 'I am a beginner. Can I join?', a: 'Absolutely. Mentors are on the floor the whole time, and it is a great place to build your first project.' },
  { q: 'How big can a team be?', a: 'Go solo or bring up to 4 people. Mixing developers with designers works best.' },
  { q: 'How do I register?', a: 'Registration happens on Devfolio and opens soon. Create your team there and show your confirmation at check-in.' },
  { q: 'Is accommodation provided?', a: 'Yes. It is a 36-hour in-person event, and GLA University provides places to sleep and rest on campus.' },
  { q: 'What about food?', a: 'Meals, snacks, caffeine and midnight fuel are all covered for the full 36 hours.' },
  { q: 'What should I bring?', a: 'Your laptop, chargers, an extension cord, basic toiletries and something warm for the night.' },
  { q: 'How do we submit?', a: 'Push your source code to your GitHub or GitLab repository before the clock hits zero. Late commits are not judged.' },
  { q: 'How is judging done?', a: 'On technical complexity, design and UX, creative innovation, and real-world viability.' },
  { q: 'Is there Wi-Fi and power?', a: 'Yes. The campus has high-speed Wi-Fi with backups and power at every desk.' },
  { q: 'Do I get a certificate?', a: 'Everyone who completes the 36 hours gets an official GDG on Campus GLA University certificate.' },
  { q: 'What are the prizes?', a: 'A ₹50,000 pool: ₹25,000 for 1st, ₹15,000 for 2nd and ₹10,000 for 3rd, plus special awards for AI, UI/UX and team spirit.' },
]

export const TEAM: { name: string; role: string; href: string; photo?: string }[] = [
  { name: 'Rishabh Chaudhary', role: 'Organiser', href: 'https://www.linkedin.com/in/rishabhc286/', photo: '/team/rishabh.jpg' },
  { name: 'Saksham Kushwaha', role: 'Co-organiser', href: 'https://www.linkedin.com/in/sakshamkushwaha/', photo: '/team/saksham.jpg' },
  { name: 'Krishna Gopal', role: 'Tech Lead', href: 'https://github.com/krishnassh', photo: '/team/krishna.jpg' },
  { name: 'Harsh Dixit', role: 'General Secretary', href: 'https://www.linkedin.com/in/harsh-dixit-g-3006-a1221-r1412g1201i/', photo: '/team/harsh.jpg' },
  { name: 'Ayushman Rai', role: 'PR Head', href: 'https://www.linkedin.com/in/ayushman-rai/' },
  { name: 'Disha Chaudhary', role: 'Content Head', href: 'https://www.linkedin.com/in/disha-chaudhary-50b148326/' },
  { name: 'Gauri Chaudhary', role: 'Content Head', href: 'https://www.linkedin.com/in/gauriisinghh/', photo: '/team/gauri.jpg' },
  { name: 'Payal Agarwal', role: 'Design Head', href: 'https://www.linkedin.com/in/payalagrawal03/', photo: '/team/payal.jpg' },
  { name: 'Prakhar Bajpai', role: 'Operations Head', href: 'https://www.linkedin.com/in/prakhar-bajpai-937178325/', photo: '/team/prakhar.jpg' },
]

// Empty until sponsors are confirmed; the home page shows open slots meanwhile.
export const SPONSORS: { name: string; href: string }[] = []

export const MARQUEE = ['15–16 FEB 2027', '36 HOURS', '600+ HACKERS', '₹50K PRIZE POOL', '5 TRACKS', 'FREE FOOD & STAY', 'MENTORS', 'WORKSHOPS', 'STAY FIZZY']
