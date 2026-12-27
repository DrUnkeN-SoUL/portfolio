import { useCallback, useRef, useState } from "react";
import { useScrollProgress } from "./useScrollProgress";

const STOCK = [
  { name: "Papaya", days: 5, src: "/work/warehouse/papaya.webp" },
  { name: "Strawberry", days: 2, src: "/work/warehouse/strawberry.webp" },
  { name: "Bananas", days: 4, src: "/work/warehouse/bananas.webp" },
  { name: "Papaya, cut", days: 1, src: "/work/warehouse/papaya-half.webp" },
  { name: "Banana, old", days: 0, src: "/work/warehouse/old-banana.webp" },
];

/** Fruit moves past a fixed webcam frame. Each scan joins a list sorted by what expires first. */
export function BeltScene() {
  const ref = useRef<HTMLElement>(null);
  const [scanned, setScanned] = useState(STOCK.length);
  useScrollProgress(
    ref,
    useCallback((progress) => {
      const position = Math.min(1, progress / 0.9) * STOCK.length - 0.6;
      ref.current?.style.setProperty("--belt", String(Math.min(STOCK.length - 1, position)));
      setScanned(Math.min(STOCK.length, Math.max(0, Math.floor(position + 1.08))));
    }, []),
  );
  const shelf = STOCK.slice(0, scanned).sort((a, b) => a.days - b.days);

  return (
    <section
      ref={ref}
      className="relative h-[340svh] motion-reduce:h-svh"
      style={{ ["--belt" as string]: STOCK.length - 1 }}
    >
      <div className="sticky top-0 h-svh overflow-hidden bg-[#d5dfbd] [--slot:min(74vw,34rem)]">
        <div
          className="absolute top-[7svh] left-1/2 flex mix-blend-multiply h-[46svh] md:top-[9svh] md:h-[56svh]"
          style={{ transform: "translateX(calc((var(--belt) + 0.5) * var(--slot) * -1))" }}
        >
          {STOCK.map((item) => (
            <div key={item.name} className="grid w-(--slot) shrink-0 place-items-center">
              <img
                src={item.src}
                alt={item.name}
                loading="lazy"
                className={`max-h-[46svh] max-w-[80%] object-contain md:max-h-[56svh] ${
                  item.name === "Strawberry" ? "h-[28svh]" : "h-[44svh] md:h-[54svh]"
                }`}
              />
            </div>
          ))}
        </div>
        <div
          aria-hidden="true"
          className="scan-frame absolute top-[5svh] left-1/2 h-[50svh] w-(--slot) -translate-x-1/2 md:top-[6svh] md:h-[62svh]"
        >
          <span key={scanned} className="scan-flash" />
        </div>
        <div className="absolute inset-x-0 bottom-0 mx-auto grid max-w-6xl gap-6 px-5 pb-8 md:grid-cols-[1fr_20rem] md:items-end md:px-10 md:pb-14">
          <div>
            <h2 className="text-4xl leading-none font-medium tracking-[-0.05em] md:text-7xl">
              Warehouse
            </h2>
            <p className="mt-4 max-w-md text-base leading-7 md:text-lg">
              A supermarket chain in Austria, a webcam for a barcode scanner, and me.
            </p>
          </div>
          <div className="text-sm">
            <p className="opacity-60">Use first (sample stock)</p>
            <ul className="relative mt-2 h-35">
              {STOCK.map((item) => {
                const rank = shelf.indexOf(item);
                return (
                  <li
                    key={item.name}
                    className="absolute inset-x-0 flex h-7 justify-between transition-[translate,opacity] duration-500 ease-out"
                    style={{
                      translate: `0 ${Math.max(0, rank) * 1.75}rem`,
                      opacity: rank < 0 ? 0 : 1,
                    }}
                  >
                    <span>{item.name}</span>
                    <span className={item.days < 2 ? "font-medium text-[#b42318]" : undefined}>
                      {item.days === 0 ? "today" : `${item.days} day${item.days > 1 ? "s" : ""}`}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        <p className="absolute right-5 bottom-3 text-[0.6875rem] leading-4 opacity-45 md:right-8 md:bottom-5">
          Fruit from the USDA watercolour collection
        </p>
      </div>
    </section>
  );
}
