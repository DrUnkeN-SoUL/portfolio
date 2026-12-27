export const bio = [
  "I work at Thoughtroutes, mostly on CloudPositive, our product that shows companies what they spend on AWS, GCP and Azure. I build the backend, and the part that gets set up inside each customer's own cloud.",
  "I also run the GCP infrastructure for an app used by 20 to 30 clients, on-call included. I've built a sign-up platform for the Dubai Government and a warehouse system for a supermarket chain in Austria.",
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

export type Entry = { when: string; name: string; text: string; href?: string };

export const projects: Entry[] = [
  {
    when: "Late 2025 to now",
    name: "One app, 20 to 30 clients",
    text: "I run all of its infrastructure on GCP and take the on-call, working with its developers. Prometheus, Grafana, Loki and Beyla tell me when something is wrong.",
  },
  {
    when: "2025 to now",
    name: "blitz",
    text: "Hits an API with a lot of HTTP or WebSocket traffic to see how it holds up. Written in Rust, one 3 MB file.",
    href: "https://github.com/DrUnkeN-SoUL/blitz",
  },
  {
    when: "2026",
    name: "Medicine reminder bot",
    text: "Send it a photo of a prescription on Telegram and it reminds you when each dose is due. Python on Lambda.",
  },
  {
    when: "2026",
    name: "Parish Directory",
    text: "Families, announcements and a blood donor list for a parish, in Malayalam and English. Runs on Cloudflare Workers.",
  },
  {
    when: "2026",
    name: "kind-demo",
    text: "A three-node Kubernetes cluster for your laptop, with monitoring already set up.",
    href: "https://github.com/DrUnkeN-SoUL/kind-demo",
  },
  {
    when: "2026",
    name: "ssh-portfolio",
    text: "This site, but over SSH. Written in Go.",
    href: "https://github.com/DrUnkeN-SoUL/ssh-portfolio",
  },
];

export const community: Entry[] = [
  {
    when: "Dec 2026",
    name: "Tech lead, DevFest Kochi",
    text: "Looked after the main event site for GDG Cochin.",
    href: "https://devfestkochi.in",
  },
  {
    when: "Dec 2026",
    name: "Small Model, Big Recall",
    text: "Lightning talk at DevFest Kochi on on-device AI search.",
    href: "https://devfestkochi.in/speakers",
  },
  {
    when: "Nov 2026",
    name: "EmbeddingGemma 2, hands on",
    text: "A GDG Cochin workshop with three labs.",
    href: "https://github.com/DrUnkeN-SoUL/embeddinggemma-2-workshop",
  },
  {
    when: "Sep 2026",
    name: "Federated Identity in the Cloud",
    text: "Talk at AWS User Group Kochi on logging in between AWS, GCP and Azure without stored keys.",
  },
  {
    when: "Ongoing",
    name: "Mentoring",
    text: "50+ people so far at CCL, in networking, Python and cloud.",
  },
];

export const journey: Entry[] = [
  {
    when: "2020 to 2023",
    name: "Mahatma Gandhi University",
    text: "Studied for a Bachelor of Computer Applications.",
  },
  {
    when: "2023",
    name: "Xmigrate",
    text: "Joined as an intern, stayed as a Full-Stack Developer. We moved live machines from one cloud to another.",
  },
  {
    when: "2024 to 2026",
    name: "Exotic Green",
    text: "Contract work for a company in Austria. I built its warehouse system on my own.",
  },
  {
    when: "2023 to now",
    name: "Thoughtroutes",
    text: "Full-Stack Developer. CloudPositive, the Dubai platform, and the GCP infrastructure I run.",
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
