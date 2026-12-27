import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useState, type ReactNode } from "react";
import { SiteNav } from "@mathews/ui";
import { AsciiPortrait, RevealText } from "@/components/AsciiPortrait";
import { BeltScene } from "@/components/scenes/BeltScene";
import { CloudScene } from "@/components/scenes/CloudScene";
import { HandScene } from "@/components/scenes/HandScene";
import { INTRO_SEEN_KEY, IntroName, PixelNameMark } from "@/components/IntroName";
import { bio, community, journey, links, projects, type Entry } from "@/data/portfolio";
import {
  EMAIL,
  HOME_DESCRIPTION,
  HOME_TITLE,
  HOME_URL,
  KEYWORDS,
  PROFILE_JSON_LD,
} from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: HOME_TITLE },
      { name: "description", content: HOME_DESCRIPTION },
      { name: "keywords", content: KEYWORDS },
      { property: "og:title", content: HOME_TITLE },
      { property: "og:description", content: HOME_DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: HOME_URL },
      { name: "twitter:title", content: HOME_TITLE },
      { name: "twitter:description", content: HOME_DESCRIPTION },
    ],
    links: [{ rel: "canonical", href: HOME_URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(PROFILE_JSON_LD),
      },
    ],
  }),
  component: Index,
});

const TITLE = "font-medium tracking-[-0.05em] text-balance";
const TEXT_LINK = "tap-area underline underline-offset-4 hover:no-underline";

function EntryList({
  id,
  title,
  entries,
  marker,
}: {
  id: string;
  title: string;
  entries: Entry[];
  marker: (entry: Entry, index: number) => string;
}) {
  return (
    <section id={id}>
      <h2 className={`${TITLE} text-4xl leading-none md:text-7xl`}>{title}</h2>
      <ul className="group mt-12 flex flex-col gap-10 md:mt-16">
        {entries.map((entry, i) => (
          <li
            key={entry.name}
            className="grid gap-x-8 gap-y-1.5 transition-opacity duration-300 md:grid-cols-[14rem_1fr] md:group-hover:opacity-45 md:hover:opacity-100!"
          >
            <span className="text-sm leading-7 text-foreground/55">{marker(entry, i)}</span>
            <div>
              <h3 className="text-xl leading-7 font-medium tracking-tight md:text-2xl">
                {entry.href ? (
                  <a
                    href={entry.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className={TEXT_LINK}
                  >
                    {entry.name}
                  </a>
                ) : (
                  entry.name
                )}
              </h3>
              <p className="mt-1.5 max-w-prose text-base leading-7 text-foreground/75">
                {entry.text}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Story({ children, aside }: { children: ReactNode; aside: ReactNode }) {
  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 pt-16 pb-28 md:grid-cols-[minmax(0,1fr)_16rem] md:gap-20 md:px-10 md:pt-24 md:pb-40">
      <div className="flex max-w-prose flex-col gap-6 text-base leading-8">{children}</div>
      <div className="text-sm leading-7 opacity-75">{aside}</div>
    </div>
  );
}

function Index() {
  const [introComplete, setIntroComplete] = useState(false);
  const [portraitActive, setPortraitActive] = useState(false);
  const startReveal = useCallback(() => setPortraitActive(true), []);

  const completeIntro = useCallback(() => {
    setPortraitActive(true);
    setIntroComplete(true);
    // Read back by IntroName and by the inline script in __root.
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {
      // sessionStorage can be blocked
    }
  }, []);

  return (
    <main className="min-h-screen overflow-x-clip bg-background font-mono text-foreground">
      {!introComplete && <IntroName onComplete={completeIntro} onTransitionStart={startReveal} />}
      <div>
        <div className="mx-auto max-w-6xl px-5 md:px-10">
          <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center py-6 text-xs tracking-[0.3em] text-muted-foreground">
            <PixelNameMark visible />
            <div className="flex items-baseline gap-4">
              <SiteNav current="portfolio" />
              <span className="hidden sm:inline">ind · utc+5:30</span>
            </div>
          </header>

          <section className="grid min-h-[calc(100svh-4rem)] grid-cols-1 content-center gap-10 py-6 md:grid-cols-[minmax(0,1.35fr)_minmax(15rem,0.65fr)] md:items-center md:gap-8 lg:gap-14">
            <div className="min-w-0 overflow-hidden">
              <AsciiPortrait active={portraitActive} />
            </div>
            <div className="min-w-0">
              <div className="mb-8">
                <h1 className={`${TITLE} text-4xl leading-none md:text-[2.6rem]`}>
                  <RevealText active={portraitActive}>Mathews Shaji</RevealText>
                  <span className="mt-4 block text-base leading-relaxed font-normal tracking-normal text-foreground/70">
                    <RevealText active={portraitActive}>Forward Deployed Engineer</RevealText>
                  </span>
                </h1>
              </div>
              <div className="hero-bio flex max-w-xl flex-col gap-5 text-sm leading-[1.8]">
                {bio.map((paragraph) => (
                  <p key={paragraph}>
                    <RevealText active={portraitActive}>{paragraph}</RevealText>
                  </p>
                ))}
              </div>
              {/* content-reveal forces display:block, so the flex row needs its own element. */}
              <div className={`content-reveal${portraitActive ? " content-reveal--active" : ""}`}>
                <nav
                  aria-label="Quick links"
                  className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm"
                >
                  {links
                    .filter((link) => link.label !== "Writing")
                    .map((link) => (
                      <a
                        key={link.label}
                        href={link.href}
                        target="_blank"
                        rel={link.rel === "me" ? "me noreferrer noopener" : "noreferrer noopener"}
                        className={TEXT_LINK}
                      >
                        {link.label}
                      </a>
                    ))}
                </nav>
              </div>
            </div>
          </section>
        </div>

        <div id="work" aria-hidden="true" className="h-[30svh] bg-linear-to-b to-[#0b161d]" />
        <article className="bg-[#0b161d] text-white">
          <CloudScene />
          <Story
            aside={
              <>
                <p>Thoughtroutes, 2023 to now</p>
                <p>Python, FastAPI, SQS, OpenSearch, Terraform</p>
              </>
            }
          >
            <p>
              CloudPositive shows companies what they spend on AWS, GCP and Azure. I&rsquo;m the
              main contributor to the backend.
            </p>
            <p>
              It starts in the customer&rsquo;s own account, and we never ask for their keys. A
              validator checks permissions and billing exports before the first import. Then 20+
              pipelines pull in costs, tags and savings advice.
            </p>
            <p>
              Finance, business units, engineering managers and executives each get their own
              dashboards, plus alerts when spend crosses a limit. Moving Azure to the shared FOCUS
              format took two days, including a check so no month gets counted twice.
            </p>
          </Story>
        </article>
      </div>

      <article className="bg-[#e8e4d3] text-[#2b2a22]">
        <HandScene />
        <Story
          aside={
            <>
              <p>Dubai Government, CDA, 2025</p>
              <p>Next.js, TypeScript, PostgreSQL, Docker, Azure</p>
            </>
          }
        >
          <p>
            I built the platform everyone signed up on, in English and Arabic. Guinness gave the
            class{" "}
            <a
              href="https://mediaoffice.ae/en/news/2026/january/21-01/cda-draws-record-participation-at-dubai-communicates-in-sign-language-virtual-session"
              target="_blank"
              rel="noreferrer noopener"
              className={TEXT_LINK}
            >
              the record in January 2026
            </a>
            .
          </p>
          <p>
            Everyone was meant to get a certificate. The Arabic ones came out broken when the
            browser made them, so I moved that to headless Chrome on the server.
          </p>
        </Story>
      </article>

      <article className="bg-[#d5dfbd] text-[#1f2a17]">
        <BeltScene />
        <Story
          aside={
            <>
              <p>Exotic Green, Austria, 2024 to 2026</p>
              <p>Go, Svelte, PostgreSQL, Redis, Docker</p>
            </>
          }
        >
          <p>
            It keeps track of stock, expiry dates and compliance checks. I was the only developer.
          </p>
          <p>
            The first version was FastAPI and Next.js. In 2026 I rebuilt the whole thing from
            scratch in Go and Svelte.
          </p>
        </Story>
      </article>

      <div className="mx-auto flex max-w-6xl flex-col gap-28 px-5 py-28 md:gap-40 md:px-10 md:py-40">
        <EntryList
          id="projects"
          title="Also built"
          entries={projects}
          marker={(entry, i) => `[0${i + 1}] ${entry.when}`}
        />
        <EntryList
          id="community"
          title="Talks and community"
          entries={community}
          marker={(entry) => `▸ ${entry.when}`}
        />
        <EntryList id="journey" title="Journey" entries={journey} marker={(entry) => entry.when} />

        <footer id="contact" className="md:pt-16">
          <h2 className={`${TITLE} text-[min(12.2vw,9.2rem)] leading-none whitespace-nowrap`}>
            Have an idea?
          </h2>
          <p className="mt-4 text-xl tracking-[-0.03em] text-foreground/75 md:mt-6 md:text-4xl">
            Let&rsquo;s build it together.
          </p>
          <a
            href={`mailto:${EMAIL}`}
            className={`${TEXT_LINK} mt-14 inline-block text-xl tracking-[-0.03em] md:mt-24 md:text-4xl`}
          >
            {EMAIL}
          </a>
          <div className="mt-10 flex flex-wrap items-baseline gap-x-7 gap-y-4 text-sm md:mt-12">
            {links
              .filter((link) => link.label !== "Email")
              .map((link) => (
                <a key={link.label} href={link.href} rel={link.rel} className={TEXT_LINK}>
                  {link.label}
                </a>
              ))}
            <span className="ml-auto text-xs tracking-[0.3em] text-muted-foreground">
              end of file
            </span>
          </div>
        </footer>
      </div>
    </main>
  );
}
