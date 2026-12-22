import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useState, type ReactNode } from "react";
import { SiteNav } from "@mathews/ui";
import { AsciiPortrait, RevealText } from "@/components/AsciiPortrait";
import { INTRO_SEEN_KEY, IntroName, PixelNameMark } from "@/components/IntroName";
import { FeatureVisual } from "@/components/FeatureVisual";
import { ProjectRow } from "@/components/ProjectRow";
import { bio, community, features, links, projects, roles } from "@/data/portfolio";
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

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <h2 className="mb-8 text-xs lowercase tracking-[0.4em] text-muted-foreground">{children}</h2>
  );
}

const SECTION = "scroll-mt-20 py-12 md:py-16";
const TEXT_LINK = "tap-area underline underline-offset-4 hover:no-underline";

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
    <main className="scanlines min-h-screen bg-background font-mono text-foreground">
      {!introComplete && <IntroName onComplete={completeIntro} onTransitionStart={startReveal} />}
      <div className="mx-auto max-w-6xl px-5 md:px-10">
        <header className="sticky top-0 z-40 grid grid-cols-[minmax(0,1fr)_auto] items-center bg-background py-6 text-xs tracking-[0.3em] text-muted-foreground">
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
            <div className="mb-10 md:mb-12">
              <h1 className="hero-title text-xl md:text-[clamp(1.15rem,2.2vh,1.875rem)]">
                <RevealText active={portraitActive}>Mathews Shaji</RevealText>
                <span className="mt-2 block text-xs leading-relaxed tracking-[0.2em] text-muted-foreground">
                  <RevealText active={portraitActive}>Full-Stack &amp; DevOps Engineer</RevealText>
                </span>
              </h1>
            </div>
            <SectionLabel>
              <RevealText active={portraitActive}>biography</RevealText>
            </SectionLabel>
            <div className="hero-bio max-w-xl text-[clamp(0.8125rem,1.5vh,0.9rem)] leading-[1.8]">
              {bio.map((line, i) =>
                line === "" ? (
                  <div key={i} className="h-3 md:h-[1.5vh]" />
                ) : line === "Guinness World Record" ? (
                  <p key={i} className="text-yellow-500">
                    <RevealText active={portraitActive}>{line}</RevealText>
                  </p>
                ) : (
                  <p key={i}>
                    <RevealText active={portraitActive}>{line}</RevealText>
                  </p>
                ),
              )}
            </div>
            {/* content-reveal forces display:block, so the flex row needs its own element. */}
            <div className={`content-reveal${portraitActive ? " content-reveal--active" : ""}`}>
              <nav
                aria-label="Quick links"
                className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-[0.8125rem] lowercase"
              >
                <a href="#work" className={`${TEXT_LINK} text-amber`}>
                  Work ↓
                </a>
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

        <section id="work" className={SECTION}>
          <SectionLabel>selected work</SectionLabel>
          <div className="flex flex-col gap-20 md:gap-28">
            {features.map((feature) => (
              <article
                key={feature.name}
                className="work-feature grid grid-cols-1 items-center gap-7 md:grid-cols-2 md:gap-12"
              >
                <FeatureVisual visual={feature.visual} />
                <div className="min-w-0">
                  <p className="text-xs leading-relaxed text-muted-foreground">{feature.client}</p>
                  <h3 className="mt-3 text-xl leading-snug tracking-tight text-balance md:text-2xl">
                    {feature.name}
                  </h3>
                  {feature.story.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="mt-4 max-w-prose text-sm leading-relaxed text-foreground/75"
                    >
                      {paragraph}
                    </p>
                  ))}
                  <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
                    {feature.tech}
                  </p>
                  {feature.links.length > 0 && (
                    <p className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm">
                      {feature.links.map((link) => (
                        <a
                          key={link.href}
                          href={link.href}
                          target="_blank"
                          rel="noreferrer noopener"
                          className={TEXT_LINK}
                        >
                          {link.label} →
                        </a>
                      ))}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="projects" className={SECTION}>
          <SectionLabel>more projects</SectionLabel>
          <ul className="flex flex-col">
            {projects.map((project, i) => (
              <ProjectRow key={project.name} project={project} index={i} />
            ))}
          </ul>
        </section>

        <section id="community" className={SECTION}>
          <SectionLabel>talks &amp; community</SectionLabel>
          <ul className="flex flex-col gap-7">
            {community.map((item) => (
              <li
                key={item.what}
                className="grid grid-cols-1 gap-2 md:grid-cols-[12rem_1fr] md:gap-8"
              >
                <span className="text-xs tracking-[0.16em] text-muted-foreground">{item.when}</span>
                <div>
                  <h3 className="text-[0.95rem] font-normal">
                    {item.href ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noreferrer noopener"
                        className={TEXT_LINK}
                      >
                        {item.what} →
                      </a>
                    ) : (
                      item.what
                    )}
                  </h3>
                  <p className="mt-2 max-w-prose text-sm leading-relaxed text-foreground/75">
                    {item.detail}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section id="journey" className={SECTION}>
          <SectionLabel>journey</SectionLabel>
          <ul className="flex flex-col gap-10">
            {roles.map((role) => (
              <li
                key={role.title + role.period}
                className="grid grid-cols-1 gap-2 md:grid-cols-[12rem_1fr] md:gap-8"
              >
                <span className="text-xs tracking-[0.16em] text-muted-foreground">
                  {role.period}
                </span>
                <div className="flex flex-col gap-2">
                  <h3 className="text-[0.95rem] font-normal">{role.title}</h3>
                  <span className="text-[0.8125rem] text-muted-foreground">{role.org}</span>
                  <p className="max-w-prose text-sm leading-relaxed text-foreground/75">
                    {role.line}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section id="contact" className={SECTION}>
          <h2 className="text-3xl leading-tight tracking-tight text-balance md:text-5xl">
            Got an idea?
            <span className="block text-amber">Let&rsquo;s build it together.</span>
          </h2>
          <p className="mt-7 max-w-lg text-sm leading-7 text-foreground/75">
            A tool that should exist, a system that keeps falling over, a game for your next event.
            Tell me what you&rsquo;re thinking, even if it&rsquo;s half-formed.
          </p>
          <p className="mt-7 text-base md:text-lg">
            <a href={`mailto:${EMAIL}?subject=I%20have%20an%20idea`} className={TEXT_LINK}>
              {EMAIL}
            </a>
          </p>
          <ul className="mt-7 flex flex-wrap gap-x-7 gap-y-4 text-sm">
            {links
              .filter((link) => link.label !== "Email" && link.label !== "Résumé")
              .map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel={link.rel === "me" ? "me noreferrer noopener" : "noreferrer noopener"}
                    className={TEXT_LINK}
                  >
                    {link.label} →
                  </a>
                </li>
              ))}
          </ul>
        </section>

        <footer className="mt-10 flex items-baseline justify-between py-8 text-[0.7rem] tracking-[0.3em] text-muted-foreground">
          <span>© {new Date().getFullYear()} mathews shaji</span>
          <span>end of file</span>
        </footer>
      </div>
    </main>
  );
}
