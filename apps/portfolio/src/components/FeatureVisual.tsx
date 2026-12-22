import type { Feature } from "@/data/portfolio";

// Copied from a real run of the command shown below.
const BLITZ_OUTPUT = `  Requests  sent=2464  ok=2464  fail=0  rate=100.0%
  Throughput  378.04 req/s  (22682 rpm)

  Latency  avg=3.7ms  p50=3.2ms  p95=7.4ms  p99=9.6ms
  Range  min=0.7ms  max=44.7ms
  HTTP codes  200=2464`;

export function FeatureVisual({ visual }: { visual: Feature["visual"] }) {
  if (visual === "devfest") {
    return (
      <div className="flex min-w-0 flex-col gap-4">
        <img
          src="/work/glitch-in-kochi.webp"
          alt="Title screen of Glitch in Kochi, a pixel platformer set on the Fort Kochi shore at dusk"
          width={1280}
          height={721}
          loading="lazy"
          className="work-visual h-auto w-full"
        />
        <img
          src="/work/devquest.webp"
          alt="DevQuest join screen: Hunt the venue. Build, secure, scale."
          width={855}
          height={425}
          loading="lazy"
          className="work-visual h-auto w-full"
        />
      </div>
    );
  }

  if (visual === "record") {
    return (
      <div className="work-visual flex flex-col justify-center p-6 md:p-9">
        <p className="text-6xl tracking-tighter text-amber md:text-7xl">6,000+</p>
        <p className="mt-2 text-sm text-foreground/75">people in one virtual class</p>
        <div className="mt-9 flex flex-col gap-4 text-xs text-muted-foreground">
          <div>
            <p className="mb-2">Dubai, 2026</p>
            <div className="h-3 bg-amber" />
          </div>
          <div>
            <p className="mb-2">Previous record, India, 2017: 1,442</p>
            <div className="h-3 w-[24%] bg-foreground/40" />
          </div>
        </div>
      </div>
    );
  }

  if (visual === "blitz") {
    return (
      <div
        role="img"
        aria-label="blitz terminal dashboard: 2,464 requests sent, none failed, 378 requests per second, p99 latency 9.6 milliseconds"
        className="work-visual work-terminal flex flex-col justify-center"
      >
        <pre className="text-foreground/80">
          <span className="text-muted-foreground">
            $ blitz run -u http://127.0.0.1:18931/ -r 3000 -d 10 -w 8
          </span>
          {"\n\n  "}
          <span className="text-amber">⚡ BLITZ</span>
          {"\n  "}
          <span className="text-amber">████████████████████</span>
          {"░░░░░░░░░░░░  6.5s / 10s\n\n"}
          {BLITZ_OUTPUT}
        </pre>
      </div>
    );
  }

  return (
    <div className="work-visual flex items-center justify-center p-4">
      <svg
        viewBox="0 0 400 300"
        role="img"
        aria-label="AWS, GCP and Azure, each able to log in to the other two without stored keys"
        className="w-full max-w-md font-mono"
      >
        <g className="federation-flow" stroke="var(--amber)" strokeWidth="2" strokeDasharray="4 10">
          <path d="M172 82 L82 212" />
          <path d="M98 222 L188 92" />
          <path d="M228 82 L318 212" />
          <path d="M302 222 L212 92" />
          <path d="M120 232 L280 232" />
          <path d="M280 250 L120 250" />
        </g>
        {[
          { label: "AWS", x: 200, y: 54 },
          { label: "GCP", x: 72, y: 241 },
          { label: "Azure", x: 328, y: 241 },
        ].map((cloud) => (
          <g key={cloud.label}>
            <rect
              x={cloud.x - 44}
              y={cloud.y - 26}
              width="88"
              height="52"
              fill="var(--background)"
              stroke="var(--foreground)"
            />
            <text
              x={cloud.x}
              y={cloud.y + 6}
              textAnchor="middle"
              fontSize="17"
              fill="var(--foreground)"
            >
              {cloud.label}
            </text>
          </g>
        ))}
        <text x="200" y="176" textAnchor="middle" fontSize="12" fill="var(--muted-foreground)">
          0 stored keys
        </text>
      </svg>
    </div>
  );
}
