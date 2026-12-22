export const bio = [
  "I build backends, cloud infrastructure",
  "and the occasional pixel game",
  "from Kochi, Kerala",
  "",
  "Most days that means CloudPositive:",
  "cloud costs across AWS, GCP and Azure,",
  "one API, many tenants",
  "",
  "One project I shipped helped set a",
  "Guinness World Record",
];

/**
 * Canonical skill list. Feeds the homepage `knowsAbout` structured data, so
 * only list things the rest of this file (or public/llm.txt) already backs up.
 */
export const skills = [
  "Python",
  "FastAPI",
  "Go",
  "Rust",
  "TypeScript",
  "Svelte",
  "React",
  "Next.js",
  "PostgreSQL",
  "MySQL",
  "Redis",
  "SQLAlchemy",
  "AWS",
  "GCP",
  "Azure",
  "Terraform",
  "Ansible",
  "Docker",
  "Kubernetes",
  "Helm",
  "GitHub Actions",
  "Prometheus",
  "Grafana",
  "Loki",
  "eBPF",
  "Amazon Bedrock",
  "Workload identity federation",
  "Multi-tenant architecture",
  "Observability",
];

export const roles = [
  {
    period: "Nov 2023 — Present",
    title: "Full-Stack Developer",
    org: "Thoughtroutes",
    line: "Main contributor to the CloudPositive backend. Also built the sign language platform for Dubai's Community Development Authority, and run Prometheus, Grafana, Loki and Beyla (eBPF) monitoring for client environments.",
  },
  {
    period: "2024 — 2026",
    title: "Full-Stack Developer, Contract",
    org: "Exotic Green · Austria",
    line: "Sole developer of a supermarket chain's warehouse system, from the first FastAPI version to a ground-up rebuild in Go and Svelte.",
  },
  {
    period: "Jun 2023 — Nov 2023",
    title: "Full-Stack Developer",
    org: "Xmigrate",
    line: "FastAPI backend, Keycloak single sign-on and React Flow dashboards for moving live VMs between clouds.",
  },
  {
    period: "May 2023 — Jun 2023",
    title: "Web Developer Intern",
    org: "Xmigrate",
    line: "First production code: API endpoints for the migration backend.",
  },
  {
    period: "2020 — 2023",
    title: "BCA, Computer Applications",
    org: "Mahatma Gandhi University",
    line: "Bachelor's degree, alongside self-taught systems and cloud work.",
  },
];

export type Feature = {
  visual: "record" | "federation" | "devfest" | "blitz";
  name: string;
  client: string;
  story: string[];
  tech: string;
  links: { label: string; href: string }[];
};

export const features: Feature[] = [
  {
    visual: "record",
    name: "The sign language class that broke a world record",
    client: "Dubai Government, CDA · 2025",
    story: [
      "Dubai wanted to teach Emirati Sign Language to more people at once than anyone had before. I built and deployed the platform they signed up on, in English and right-to-left Arabic, with passwordless login.",
      "The hard part was the certificates. Arabic text rendered badly when browsers generated them, so I moved the job to headless Chrome on the server.",
    ],
    tech: "next.js, typescript, postgresql, docker, azure",
    links: [
      {
        label: "Dubai Media Office",
        href: "https://mediaoffice.ae/en/news/2026/january/21-01/cda-draws-record-participation-at-dubai-communicates-in-sign-language-virtual-session",
      },
    ],
  },
  {
    visual: "federation",
    name: "Three clouds, no shared secrets",
    client: "CloudPositive · 2023 — now",
    story: [
      "CloudPositive reads a company's cloud bills across AWS, GCP and Azure. Nobody wants to hand over access keys for that, so I built onboarding that never asks for them. Behind it sit 20+ ingestion pipelines and a separate schema for every tenant.",
      "I also got keyless login working in all six directions between the three clouds. That became a talk at AWS User Group Kochi.",
    ],
    tech: "python, fastapi, sqs, opensearch, bigquery, terraform, ecs, gke",
    links: [],
  },
  {
    visual: "devfest",
    name: "One conference site, two games",
    client: "Tech Lead, DevFest Kochi · GDG Cochin · 2026",
    story: [
      "I was tech lead for DevFest Kochi. I maintained the main event site and made two games to go with it.",
      "Glitch in Kochi hid behind the site's 404 page. Nobody announced it, but about 257 people found it and played 6,360 runs in eight days. When someone tried to hack the leaderboard, I made the server replay every run before ranking it.",
      "DevQuest turned the venue into a treasure hunt played through your phone's camera. Its 103 players met each other 231 times and finished 671 challenges, with Gemini checking their answers.",
    ],
    tech: "next.js, react, canvas, redis, node.js, postgresql, firebase, gemini, cloud run",
    links: [{ label: "Event site", href: "https://devfestkochi.in" }],
  },
  {
    visual: "blitz",
    name: "blitz",
    client: "Open source, MIT · 2025 — now",
    story: [
      "A load tester for HTTP and WebSockets that fits in one 3 MB binary. Point it at a URL and watch latency percentiles move while it runs.",
      "Describe several tests in a YAML file and it works as a pass or fail step in CI.",
    ],
    tech: "rust, tokio, reqwest, tokio-tungstenite",
    links: [{ label: "Source", href: "https://github.com/DrUnkeN-SoUL/blitz" }],
  },
];

export type Project = {
  name: string;
  year: string;
  client: string;
  info: string;
  tech: string;
  url?: string;
  urlLabel?: string;
};

export const projects: Project[] = [
  {
    name: "Warehouse system",
    year: "2024—26",
    client: "Exotic Green, Austria · Sole developer",
    info: "Tracks stock, expiry dates and compliance checks for an Austrian supermarket chain, with barcode scanning from a webcam and PDF reports. It started on FastAPI and Next.js. In 2026 I rebuilt it from scratch in Go and Svelte.",
    tech: "go, svelte, postgresql, redis, docker, fastapi, nextjs",
  },
  {
    name: "Medicine reminder bot",
    year: "2026",
    client: "Personal project · Serverless",
    info: "Send a Telegram bot a photo of a prescription and it reminds you when each dose is due. There is no database and no server: a durable Lambda function holds the state and sleeps, for free, until the next dose or message wakes it.",
    tech: "python, lambda durable functions, bedrock, telegram bot api",
  },
  {
    name: "Parish Directory",
    year: "2026",
    client: "Personal project · English and Malayalam",
    info: "An offline-friendly directory for Kerala parishes: families, announcements, a blood donor list and a printable booklet. The whole thing fits in Cloudflare's free tier.",
    tech: "typescript, cloudflare workers, d1, r2, queues, workers ai",
  },
  {
    name: "Xmigrate",
    year: "2023",
    client: "Cross-cloud VM migration",
    info: "A platform for moving live virtual machines between clouds. I worked on the FastAPI backend, Keycloak single sign-on and the topology dashboard, and tested migrations end to end, including its eBPF disk replication.",
    tech: "python, fastapi, nextjs, keycloak, postgresql, ecs fargate",
  },
  {
    name: "kind-demo",
    year: "2026",
    client: "Open source · Kubernetes observability",
    info: "A three-node Kubernetes cluster on your laptop with metrics, logs, alerts and dashboards already wired up, exposed through the Gateway API instead of Ingress.",
    tech: "kubernetes, envoy gateway, prometheus, grafana, loki, alloy, go",
    url: "https://github.com/DrUnkeN-SoUL/kind-demo",
    urlLabel: "github.com/DrUnkeN-SoUL/kind-demo",
  },
  {
    name: "ssh-portfolio",
    year: "2026",
    client: "Open source · Terminal app",
    info: "This portfolio's sibling, served over SSH: a synthwave intro, a fake boot sequence and tabs you move through with the keyboard.",
    tech: "go, bubble tea, wish, lip gloss",
    url: "https://github.com/DrUnkeN-SoUL/ssh-portfolio",
    urlLabel: "github.com/DrUnkeN-SoUL/ssh-portfolio",
  },
];

export const community: { when: string; what: string; detail: string; href?: string }[] = [
  {
    when: "Dec 2026",
    what: "Tech Lead, DevFest Kochi",
    detail: "Main event site and two games, GDG Cochin",
    href: "https://devfestkochi.in",
  },
  {
    when: "Dec 2026",
    what: "Small Model, Big Recall",
    detail: "Lightning talk on on-device AI search, DevFest Kochi",
    href: "https://devfestkochi.in/speakers",
  },
  {
    when: "Nov 2026",
    what: "EmbeddingGemma 2, hands on",
    detail: "Workshop with three labs, GDG Cochin",
    href: "https://github.com/DrUnkeN-SoUL/embeddinggemma-2-workshop",
  },
  {
    when: "Sep 2026",
    what: "Federated Identity in the Cloud",
    detail: "Talk, AWS User Group Kochi",
  },
  {
    when: "Ongoing",
    what: "Mentoring at CCL",
    detail: "50+ people so far, across networking, Python and cloud",
  },
  {
    when: "2025 — 26",
    what: "Volunteering",
    detail: "AWS Community Day Kochi and Kubernetes Community Day",
  },
];

// rel "me" marks identity links (GitHub, LinkedIn) for verification.
export const links: { label: string; href: string; rel?: "me" }[] = [
  { label: "Email", href: "mailto:mail@mathewsshaji.com" },
  { label: "GitHub", href: "https://github.com/DrUnkeN-SoUL", rel: "me" },
  { label: "LinkedIn", href: "https://linkedin.com/in/mathews-shaji", rel: "me" },
  { label: "Writing", href: "https://blog.mathewsshaji.com" },
  { label: "Résumé", href: "https://mathewsshaji.com/Mathews_Shaji_Resume.pdf" },
];
