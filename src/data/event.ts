// All event content lives here.

export const EVENT = {
  name: 'HACKTOPUS',
  edition: '2026',
  tagline: 'Zero sugar. Full stack.',
  motto: 'Time is a resource. Innovation is gravity.',
  organizer: 'GDG on Campus · GLA University',
  venue: 'GLA University, Mathura',
  address: 'GLA University Campus, NH-2, Mathura, Uttar Pradesh, India',
  // 48 hours of hacking, IST
  startsAt: '2026-10-14T12:00:00+05:30',
  endsAt: '2026-10-16T12:00:00+05:30',
  dateLabel: '14–16 Oct 2026',
  hours: 48,
  seats: 600,
  // Flip to true when sign-ups open. While false, every Register button shows
  // "Sign-ups opening soon" and /register shows a notice instead of the form.
  registrationOpen: false,
  registerUrl: '', // Devfolio link once registration opens. Empty = use the built-in /register page.
  platform: { name: 'Devfolio', href: 'https://devfolio.co/' },
  contactEmail: 'contact@gdgglau.org',
  sponsorEmail: 'sponsorships@gdgglau.org',
  brochure: 'https://hacktopus-time-is-a-resource-innova-alpha.vercel.app/assets/Brochure-CtdvQvTs.pdf',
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
  { value: 48, suffix: ' hrs', label: 'of non-stop building' },
  { value: 600, suffix: '+', label: 'hackers' },
  { value: 80, prefix: '₹', suffix: 'K+', label: 'in prizes' },
  { value: 5, suffix: '', label: 'tracks to pick from' },
]

export const DETAILS = [
  { title: '1 to 4 members', detail: 'Go solo or bring a team of up to 4. Mixed teams of developers and designers tend to do best.' },
  { title: 'Open to everyone', detail: 'Students, professionals, designers and developers from any college or background.' },
  { title: 'In person at GLA', detail: 'Fully on campus in Mathura, with dedicated workspaces, live stages and all facilities provided.' },
  { title: '48 hours straight', detail: 'Starts 14 October at 12 PM and runs non-stop for 48 hours. Submit before the clock runs out.' },
  { title: 'Workshops', detail: 'Hands-on sessions on AI tools, APIs, Web3 and more, run by industry experts and sponsors.' },
  { title: 'Mentors on call', detail: 'Mentors from industry and academia are around the whole time to help unblock your team.' },
  { title: 'Meet the industry', detail: 'Startup founders, VCs, senior engineers and community leaders are on the floor throughout.' },
  { title: 'Stay & meals', detail: 'GLA University provides accommodation and meals for every participant.' },
  { title: 'Certificate', detail: 'Everyone who completes the hackathon gets an official GDG on Campus GLA University certificate.' },
]

export const TRACKS = [
  {
    name: 'AI / ML',
    line: 'Intelligence beyond human limits.',
    detail: 'Systems that learn, adapt and evolve: autonomous agents, generative AI, computer vision, LLMs, healthcare AI and recommendation systems.',
    ideas: ['AI assistants', 'Healthcare diagnostics', 'Smart education', 'Generative AI tools', 'AI for accessibility', 'Autonomous workflows'],
  },
  {
    name: 'Web3',
    line: 'Decentralise the future.',
    detail: 'Decentralised apps, DAOs, DeFi, NFT ecosystems and blockchain infrastructure built for transparency, security and freedom.',
    ideas: ['Decentralised finance', 'DAO governance', 'Smart contracts', 'Digital identity', 'Token ecosystems', 'Blockchain for social good'],
  },
  {
    name: 'Cybersecurity',
    line: 'Defend the digital universe.',
    detail: 'Secure systems that protect data, infrastructure and trust: ethical hacking, privacy, authentication, threat detection and cyber defence.',
    ideas: ['Threat detection', 'Secure authentication', 'Privacy tools', 'Anti-phishing', 'Cyber awareness', 'Network defence'],
  },
  {
    name: 'Sustainability',
    line: 'Engineer a survivable tomorrow.',
    detail: 'Solutions for climate change, clean energy, agriculture, waste management, smart cities and sustainable living.',
    ideas: ['Smart energy', 'Climate tech', 'Waste reduction', 'Sustainable agriculture', 'Green mobility', 'Water conservation'],
  },
  {
    name: 'Open Innovation',
    line: 'No limits. No boundaries.',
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
    day: '14 Oct',
    subtitle: 'Day 1 · Crack it open',
    items: [
      { time: '12:00', title: 'Opening ceremony', detail: 'Welcome from the organisers, rules and a walkthrough of the tracks.' },
      { time: '12:00', title: 'Hacking starts', detail: 'The 48-hour clock starts. Mentors walk the floor.' },
    ],
  },
  {
    day: '15 Oct',
    subtitle: 'Day 2 · Keep it fizzy',
    items: [{ time: '16:00', title: 'Mentor connect', detail: 'Industry experts review your build, help debug and tune your project.' }],
  },
  {
    day: '16 Oct',
    subtitle: 'Day 3 · Last sip',
    items: [
      { time: '09:00', title: 'Prototype round', detail: 'Teams demo working prototypes to the judges.' },
      { time: '10:30', title: 'Final judging', detail: 'Judges score technical depth, design, innovation and viability.' },
      { time: '12:00', title: 'Closing ceremony', detail: 'Winners announced and the ₹80,000+ prize pool handed out.' },
    ],
  },
]

export const PRIZES = [
  { rank: 'Grand Champion', place: '1st', amount: '₹35,000', perks: ['Cash prize', 'Platinum pass', 'Exclusive sponsor goodies'] },
  { rank: 'Runner-Up', place: '2nd', amount: '₹25,000', perks: ['Cash prize', 'Developer kits', 'Goodies'] },
  { rank: '2nd Runner-Up', place: '3rd', amount: '₹20,000', perks: ['Cash prize', 'Technical gear', 'Swag'] },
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
  { q: 'Is accommodation provided?', a: 'Yes. It is a 48-hour in-person event, and GLA University provides places to sleep and rest on campus.' },
  { q: 'What about food?', a: 'Meals, snacks, caffeine and midnight fuel are all covered for the full 48 hours.' },
  { q: 'What should I bring?', a: 'Your laptop, chargers, an extension cord, basic toiletries and something warm for the night.' },
  { q: 'How do we submit?', a: 'Push your source code to your GitHub or GitLab repository before the clock hits zero. Late commits are not judged.' },
  { q: 'How is judging done?', a: 'On technical complexity, design and UX, creative innovation, and real-world viability.' },
  { q: 'Is there Wi-Fi and power?', a: 'Yes. The campus has high-speed Wi-Fi with backups and power at every desk.' },
  { q: 'Do I get a certificate?', a: 'Everyone who completes the 48 hours gets an official GDG on Campus GLA University certificate.' },
  { q: 'What are the prizes?', a: '₹80,000+ in total: ₹35,000 for 1st, ₹25,000 for 2nd, ₹20,000 for 3rd, plus special awards for AI, UI/UX and team spirit.' },
]

export const TEAM = [
  { name: 'Rishabh Chaudhary', role: 'Organiser', href: 'https://www.linkedin.com/in/rishabhc286/' },
  { name: 'Saksham Kushwaha', role: 'Co-organiser', href: 'https://www.linkedin.com/in/sakshamkushwaha/' },
  { name: 'Harsh Dixit', role: 'General Secretary', href: 'https://www.linkedin.com/in/harsh-dixit-g-3006-a1221-r1412g1201i/' },
  { name: 'Ayushman Rai', role: 'PR Head', href: 'https://www.linkedin.com/in/ayushman-rai/' },
  { name: 'Disha Chaudhary', role: 'Content Head', href: 'https://www.linkedin.com/in/disha-chaudhary-50b148326/' },
  { name: 'Gauri Chaudhary', role: 'Content Head', href: 'https://www.linkedin.com/in/gauriisinghh/' },
  { name: 'Payal Agarwal', role: 'Design Head', href: 'https://www.linkedin.com/in/payalagrawal03/' },
  { name: 'Prakhar Bajpai', role: 'Operations Head', href: 'https://www.linkedin.com/in/prakhar-bajpai-937178325/' },
]

export const SPONSORS = [
  { name: 'Devfolio', tier: 'Platform partner', href: 'https://devfolio.co/' },
  { name: 'CodeCrafters', tier: 'In-kind', href: 'https://codecrafters.io/' },
  { name: 'Render', tier: 'In-kind', href: 'https://render.com/' },
  { name: 'n8n', tier: 'In-kind', href: 'https://n8n.io/' },
  { name: 'gen.xyz', tier: 'In-kind', href: 'https://gen.xyz/' },
  { name: 'Interview Cake', tier: 'In-kind', href: 'https://www.interviewcake.com/' },
  { name: 'Give My Certificate', tier: 'In-kind', href: 'https://givemycertificate.com/' },
]

export const MARQUEE = ['14–16 OCT 2026', '48 HOURS', '600+ HACKERS', '₹80K+ IN PRIZES', '5 TRACKS', 'FREE FOOD & STAY', 'MENTORS', 'WORKSHOPS', 'STAY FIZZY']
