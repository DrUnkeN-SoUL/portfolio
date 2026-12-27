import { useCallback, useRef, type CSSProperties } from "react";
import { useScrollProgress } from "./useScrollProgress";

// `y` and `scale` stagger the panels on wide screens. Phones are too narrow to shrink them, so each
// one opens as a shorter window instead: `edges` is how far in it starts, top right bottom left.
const PANELS = [
  {
    cloud: "AWS",
    src: "/work/cloud/sky-1.webp",
    y: 16,
    scale: 0.74,
    edges: ["30%", "0px", "14%", "20px"],
    focus: "max-md:object-[22%_50%]",
  },
  {
    cloud: "GCP",
    src: "/work/cloud/sky-2.webp",
    y: -3,
    scale: 0.86,
    edges: ["12%", "10px", "32%", "10px"],
    focus: "max-md:object-[60%_50%]",
  },
  {
    cloud: "Azure",
    src: "/work/cloud/sky.webp",
    y: 7,
    scale: 0.66,
    edges: ["21%", "20px", "23%", "0px"],
    focus: "max-md:object-[27%_50%]",
  },
];

/** Three skies that don't line up, pulled together into one painting by scrolling. */
export function CloudScene() {
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(
    ref,
    useCallback((progress) => {
      const t = Math.min(1, Math.max(0, (progress - 0.06) / 0.62));
      ref.current?.style.setProperty("--join", String(t * t * (3 - 2 * t)));
    }, []),
  );

  return (
    <section ref={ref} className="relative h-[260svh] [--join:0] motion-reduce:h-svh">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="absolute inset-x-0 top-0 flex h-[80svh] md:h-full">
          {PANELS.map((panel, i) => {
            const edges = panel.edges.map((edge) => `calc((1 - var(--join)) * ${edge})`).join(" ");
            return (
              <div
                key={panel.cloud}
                className="relative h-full flex-1 max-md:[clip-path:var(--clip)] md:[transform:var(--place)] md:overflow-hidden"
                style={
                  {
                    "--edges": edges,
                    "--clip": `inset(${edges})`,
                    "--place": `translateY(calc((1 - var(--join)) * ${panel.y}%)) scale(calc(${panel.scale} + var(--join) * ${1.004 - panel.scale}))`,
                  } as CSSProperties
                }
              >
                <div className="absolute inset-0 max-md:[inset:var(--edges)]">
                  <img src={panel.src} alt="" className={`size-full object-cover ${panel.focus}`} />
                </div>
                <img
                  src="/work/cloud/sky.webp"
                  alt={i === 0 ? "Painted sky with clouds building over a pale horizon" : ""}
                  className="absolute inset-y-0 h-full w-[300%] max-w-none object-cover max-md:object-[88%_50%]"
                  style={{ left: `${-i * 100}%`, opacity: "calc(var(--join) * 2 - 0.6)" }}
                />
                <div className="absolute inset-0 p-3 text-lg font-medium text-white max-md:[inset:var(--edges)] md:p-8 md:text-3xl">
                  {panel.cloud}
                </div>
              </div>
            );
          })}
        </div>
        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-[#0b161d] to-transparent pt-32 max-md:from-60% pb-10 text-white md:pb-14">
          <div className="mx-auto max-w-6xl px-5 md:px-10">
            <h2 className="text-4xl leading-none font-medium tracking-[-0.05em] md:text-7xl">
              CloudPositive
            </h2>
            <p className="mt-4 max-w-xl text-base leading-7 md:text-lg">
              Three clouds, each with its own way of writing a bill. I turn them into one.
            </p>
          </div>
        </div>
        <p className="absolute right-5 bottom-3 text-[0.6875rem] leading-4 opacity-45 md:right-8 md:bottom-5">
          Skies by John and Lionel Constable
        </p>
      </div>
    </section>
  );
}
