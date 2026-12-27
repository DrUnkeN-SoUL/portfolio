import { useEffect, useRef } from "react";
import { links } from "@/data/portfolio";
import { EMAIL } from "@/lib/seo";

/** A drawn portrait in 3D that turns to settle as the visitor scrolls to the end. */
export function ContactScene() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0, y: 0 };
    let stage: Awaited<ReturnType<typeof import("./portraitStage").createPortraitStage>> | null =
      null;
    let loading = false;
    let visible = false;
    let disposed = false;
    let frame = 0;
    let progress = 0;
    let last = 0;
    let x = 0;
    let y = 0;

    const tick = (now: number) => {
      frame = 0;
      if (!stage || !visible) return;
      const { top, height } = section.getBoundingClientRect();
      const target = Math.min(1, Math.max(0, (innerHeight - top) / height));
      const ease = 1 - Math.exp(-Math.min(0.2, (now - last) / 1000) * 5);
      last = now;
      progress += (target - progress) * ease;
      x += (pointer.x - x) * ease * 0.6;
      y += (pointer.y - y) * ease * 0.6;
      if (still) stage.render(1, 0, 0, 0);
      else {
        stage.render(progress, x, y, now / 1000);
        frame = requestAnimationFrame(tick);
      }
    };
    const wake = () => {
      frame ||= requestAnimationFrame(tick);
    };

    // three.js and the portrait only download when the visitor gets near the end of the page.
    const near = new IntersectionObserver(
      ([entry]) => {
        visible = !!entry?.isIntersecting;
        if (visible && !loading) {
          loading = true;
          void import("./portraitStage")
            .then(({ createPortraitStage }) => createPortraitStage(canvas))
            .then((created) => {
              if (disposed) return created.dispose();
              stage = created;
              stage.resize();
              canvas.style.opacity = "1";
              wake();
            })
            // Without WebGL the paper, the words and the links are still there.
            .catch(() => undefined);
        }
        if (visible) wake();
      },
      { rootMargin: "100% 0px" },
    );
    near.observe(section);

    const resizer = new ResizeObserver(() => {
      stage?.resize();
      wake();
    });
    resizer.observe(canvas);
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.x = (event.clientX / innerWidth) * 2 - 1;
      pointer.y = (event.clientY / innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });

    return () => {
      disposed = true;
      near.disconnect();
      resizer.disconnect();
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
      stage?.dispose();
    };
  }, []);

  return (
    <footer
      id="contact"
      ref={sectionRef}
      className="relative h-[200svh] text-[#29261a] motion-reduce:h-svh"
    >
      <div className="sticky top-0 h-svh min-h-[36rem] overflow-hidden bg-[#d5d2c2] bg-[url(/work/contact/paper.webp)] bg-cover">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 size-full opacity-0 transition-opacity duration-1000 not-wide:mask-b-from-56% not-wide:mask-b-to-72%"
        />
        <div className="absolute inset-x-5 top-[7svh] wide:top-[9svh] wide:left-8">
          <h2 className="text-[min(13.2vw,9svh)] leading-none font-semibold tracking-[-0.075em] wide:text-[min(13vw,(100vw-max(92svh,33rem))/3.9)] wide:leading-[0.9]">
            Have an <br className="not-wide:hidden" />
            idea?
          </h2>
          <p className="mt-3 text-[min(6vw,4svh)] leading-tight tracking-[-0.05em] wide:mt-[3svh] wide:text-[min(2.6vw,4.6svh,(100vw-max(92svh,33rem))/18)]">
            Let&rsquo;s build it together.
          </p>
        </div>
        <nav
          aria-label="Contact"
          className="absolute inset-x-5 bottom-8 flex flex-wrap gap-x-5 gap-y-2.5 text-base font-medium wide:right-auto wide:bottom-[5svh] wide:left-8 wide:flex-col wide:gap-y-1.5"
        >
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              rel={link.rel}
              className="tap-area w-fit underline-offset-4 not-wide:underline wide:hover:underline"
            >
              {link.label === "Email" ? EMAIL : link.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
