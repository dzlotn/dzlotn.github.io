// ring order, clockwise from top
const SKILLS = [
  { id: 'sec',      label: 'Security & Crypto',         group: 'tech' },
  { id: 'first',    label: 'First-Principles Thinking', group: 'transferable' },
  { id: 'fp',       label: 'Functional Programming',    group: 'tech' },
  { id: 'finance',  label: 'Finance',                   group: 'interest' },
  { id: 'learn',    label: 'Self-Directed Learning',    group: 'transferable' },
  { id: 'physics',  label: 'Physics & Simulation',      group: 'interest' },
  { id: 'gpu',      label: 'GPU & Systems',             group: 'tech' },
  { id: 'robotics', label: 'Robotics',                  group: 'interest' },
  { id: 'pressure', label: 'Debugging Under Pressure',  group: 'transferable' },
  { id: 'ml',       label: 'Machine Learning',          group: 'tech' },
  { id: 'problem',  label: 'Problem Finding',           group: 'transferable' },
  { id: 'data',     label: 'Data & Forecasting',        group: 'tech' },
  { id: 'lead',     label: 'Leadership',                group: 'transferable' },
  { id: 'client',   label: 'Client Communication',      group: 'transferable' },
  { id: 'team',     label: 'Teamwork',                  group: 'transferable' },
  { id: 'web',      label: 'Full-Stack Web',            group: 'tech' },
  { id: 'hw',       label: 'Hardware & Signals',        group: 'tech' },
  { id: 'health',   label: 'Health Tech',               group: 'interest' },
];

// headings for the popup, in display order
const GROUPS = [
  { id: 'tech',         label: 'Technical skills' },
  { id: 'transferable', label: 'Transferable skills' },
  { id: 'interest',     label: 'Interests' },
];

// optional per project: code (GitHub link), video + captions (narrated demo, .mp4 + .vtt)
// role: one line saying whether it was solo or a team, and what part was mine
// skills: only what I personally used on the project, not what the team as a whole did
// inner ring order, clockwise from top (each near its skills)
const PROJECTS = [
  {
    id: 'fortress',
    title: 'Fortress',
    image: 'images/projects/Fortress.png',
    code: 'https://github.com/dzlotn/Fortress',
    role: 'Solo project: I designed and wrote all of it.',
    blurb: 'I built a tool that generates, analyzes, encrypts, and stores passwords. I implemented AES-256 encryption from scratch and designed my own password-strength scoring.',
    skills: ['sec', 'web', 'first'],
  },
  {
    id: 'optifolio',
    title: 'OptiFolio',
    image: 'images/projects/optiblack.png',
    code: 'https://github.com/dzlotn/OptiFolio',
    role: 'Solo project: I designed and wrote all of it.',
    blurb: 'I built a portfolio optimizer from scratch in OCaml. It turns a risk questionnaire into a quantitative investor profile, then scores real stocks against that profile.',
    skills: ['fp', 'finance', 'data', 'first', 'learn'],
  },
  {
    id: 'meander',
    title: 'Meander',
    image: 'images/projects/meander.jpg',
    code: 'https://github.com/dzlotn/meander',
    role: 'Solo project: I designed and wrote all of it.',
    blurb: 'I built a real-time fluid simulator that solves the Navier-Stokes equations on the GPU every frame. Users paint obstacles and terrain with the mouse and watch water carve channels through sand.',
    skills: ['gpu', 'physics', 'learn'],
  },
  {
    id: 'causticguard',
    title: 'CausticGuard',
    image: 'images/projects/caustic.png',
    code: 'https://github.com/dzlotn/CausticGuard',
    role: 'My part of a team project: software subteam member at Cornell AUV. I designed and built the caustics suppression system.',
    blurb: 'Our team\'s YOLO object detector failed outdoors at competition because of rippling light on the pool floor. I built a motion-adaptive, CUDA-accelerated filter that removes those caustics before detection, improving the model\'s accuracy by up to 60% in outdoor conditions.',
    skills: ['gpu', 'ml', 'robotics', 'pressure', 'team'],
  },
  {
    id: 'cato',
    title: 'Cato',
    image: 'images/projects/catowhite.png',
    role: 'My internship project: Software Engineering Intern at Verizon.',
    blurb: 'I built a two-stage semantic search engine over 2+ years of support tickets and 1,000+ wiki pages, plus a Slack bot that answers developers\' application security questions in seconds instead of days.',
    skills: ['ml', 'data', 'problem'],
  },
  {
    id: 'tariff',
    title: 'TariffInsight',
    image: 'images/projects/tariffpic2.png',
    role: 'Team project: I was project lead for a Cornell Data Strategy team.',
    blurb: 'I led the team, ran meetings with our client, Finger Lakes Goods, and built the ML model that forecasts how far a tariff pulls sales down and how quickly they recover. The team and I also delivered a dashboard for simulating future tariffs.',
    skills: ['data', 'web', 'client', 'lead', 'finance', 'team'],
  },
  {
    id: 'nexus',
    title: 'NexusRTS',
    image: 'images/projects/ProjectNexus.png',
    role: 'Team project: Cornell Data Strategy team for a freight client.',
    blurb: 'I built the truck-aware route optimization, which scores routes on live weather, forecasted traffic, and fuel access, then estimates each route\'s real cost.',
    skills: ['web', 'data', 'client', 'team'],
  },
  {
    id: 'tremortrackr',
    title: 'TremorTrackr',
    image: 'images/projects/tremortrackr.png',
    code: 'https://github.com/dzlotn/TremorTrackr',
    role: 'Team project: I led the software development.',
    blurb: 'Our team built a wrist-worn motion and muscle sensor that continuously measures Parkinson\'s tremor. I wrote the software that reads the raw sensor data, filters it with SciPy, and shows the results in a Flask web app.',
    skills: ['hw', 'data', 'web', 'health', 'lead', 'team'],
  },
];
