import { useCallback, useEffect, useRef } from "react";
import { useScrollProgress } from "./useScrollProgress";

const CELL = 400;
const LETTERS = ["د", "ب", "ي"];
const PEOPLE = 6000;
const LINK = { target: "_blank", rel: "noreferrer noopener" };

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const noise = (i: number) => Math.abs(Math.sin(i * 127.1 + 3.7) * 43758.5453) % 1;

type Seat = { x: number; y: number; size: number; hand: number };
type Crowd = {
  /** Where everyone sits. A phone shows one letter at a time, so the crowd moves between three. */
  forms: Seat[][];
  focus: Seat;
  /** The gap between hands. */
  pitch: number;
  wide: boolean;
  letters: { x: number; y: number; size: number }[];
  /** The sprite at halving sizes, so small hands stay crisp while zooming. */
  mips: { source: CanvasImageSource; tile: number }[];
};

/** Seats 6,000 small hands so that together they form the three signs for Dubai. */
function buildCrowd(image: HTMLImageElement, width: number, height: number): Crowd | null {
  // A row of three hands with their letters above, or one hand as wide as a phone screen.
  const wide = width > height * 0.8;
  const box = wide ? Math.min(width * 0.31, height * 0.56) : Math.min(width * 1.2, height * 0.56);
  const spots = LETTERS.map((_, i) => ({
    x: wide ? width / 2 + (1 - i) * box * 1.04 - box / 2 : (width - box) / 2,
    y: wide ? height * 0.12 : height * 0.3 - box / 2,
  }));

  const res = 200;
  const sample = document.createElement("canvas");
  sample.width = res * 3;
  sample.height = res;
  const ctx = sample.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(image, 0, 0, CELL * 3, CELL, 0, 0, res * 3, res);
  const { data } = ctx.getImageData(0, 0, res * 3, res);

  const seatsAt = (pitch: number) =>
    spots.map((spot, letter) => {
      const seats: Seat[] = [];
      for (let row = 0; row * pitch * 0.9 < box; row++) {
        for (let col = 0; col * pitch < box; col++) {
          const u = (col + (row % 2 ? 0.5 : 0)) * pitch;
          const v = row * pitch * 0.9;
          const px = Math.min(res - 1, Math.floor((u / box) * res));
          const py = Math.min(res - 1, Math.floor((v / box) * res));
          const at = (py * res * 3 + letter * res + px) * 4;
          const solid = (data[at + 3] ?? 0) / 255;
          if (solid < 0.35) continue;
          const dark = 1 - (data[at] ?? 0) / 255;
          seats.push({
            x: spot.x + u + (noise(row * 53 + col) - 0.5) * pitch * 0.5,
            y: spot.y + v + (noise(row * 17 + col * 3) - 0.5) * pitch * 0.5,
            // Shadows are bigger hands, highlights smaller ones.
            size: pitch * (0.75 + dark * 1.35) * (0.5 + solid * 0.5),
            hand: Math.floor(noise(row * 311 + col * 7 + letter) * 25),
          });
        }
      }
      return seats;
    });

  const fit = (count: (pitch: number) => number) => {
    let low = 1;
    let high = 80;
    for (let i = 0; i < 18; i++) {
      const mid = (low + high) / 2;
      if (count(mid) > PEOPLE) low = mid;
      else high = mid;
    }
    return { low, high };
  };
  const pitch = fit((p) => (wide ? seatsAt(p).flat() : (seatsAt(p)[0] ?? [])).length).high;
  // Every letter seats the same number of people, so nobody appears or leaves on the way.
  const forms = wide
    ? [seatsAt(pitch).flat()]
    : LETTERS.map((_, letter) => {
        const seats = seatsAt(fit((p) => seatsAt(p)[letter]?.length ?? 0).low)[letter] ?? [];
        return Array.from(
          { length: PEOPLE },
          (_, i) => seats[Math.floor((i * seats.length) / PEOPLE)],
        ).filter((seat) => seat !== undefined);
      });
  const palm = wide
    ? { x: width / 2 + box * 0.05, y: height * 0.12 + box * 0.58 }
    : { x: width / 2 - box * 0.12, y: height * 0.3 + box * 0.12 };
  // Start on one hand deep in the palm, so pulling back finds other signs on every side.
  const fromPalm = (seat: Seat) => Math.hypot(seat.x - palm.x, seat.y - palm.y);
  const focus = forms[0]?.reduce((best, seat) => (fromPalm(seat) < fromPalm(best) ? seat : best));
  if (!focus) return null;
  focus.hand = 3;

  const mips: Crowd["mips"] = [{ source: image, tile: CELL }];
  for (const tile of [200, 100, 50, 25, 12]) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = tile * 5;
    const mipCtx = canvas.getContext("2d");
    if (mipCtx) mipCtx.imageSmoothingQuality = "high";
    mipCtx?.drawImage(mips.at(-1)?.source ?? image, 0, 0, tile * 5, tile * 5);
    mips.push({ source: canvas, tile });
  }

  return {
    forms,
    focus,
    pitch,
    wide,
    letters: spots.map(({ x, y }) =>
      wide
        ? { x: x + box / 2, y: y + box * 0.02, size: box * 0.14 }
        : { x: width / 2, y: height * 0.59, size: width * 0.15 },
    ),
    mips,
  };
}

/** One hand, then a crowd of signs, then 6,000, which together sign the word Dubai. */
export function HandScene() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const crowd = useRef<Crowd>(null);
  const progress = useRef(0);

  const paint = useCallback(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx || !crowd.current) return;
    const { forms, focus, pitch, wide, letters, mips } = crowd.current;
    const { width, height } = ctx.canvas;
    const t = clamp((progress.current - 0.04) / (wide ? 0.78 : 0.46));
    const pull = t * t * (3 - 2 * t);
    // Up close every hand is the same size with plenty of paper around it. The sizes that shade
    // the big signs only come in as the camera pulls back.
    const loose = pitch * (0.36 + 0.26 * clamp(pull * 3));
    const shade = pull ** 2;
    const zoom = Math.min(width * 0.7, height * 0.5) / (pitch * 0.36);
    const scale = zoom ** (1 - pull);
    // One fixed point for the whole move, so it reads as a single camera pulling back.
    const cx = (width / 2 - zoom * focus.x) / (1 - zoom);
    const cy = (height * 0.34 - zoom * focus.y) / (1 - zoom);

    ctx.clearRect(0, 0, width, height);
    // On a phone the crowd then walks from the first letter to the second, and on to the third.
    const step = wide ? 0 : progress.current > 0.77 ? 1 : 0;
    const walk = wide ? 0 : clamp((progress.current - (step ? 0.79 : 0.56)) / 0.16);
    const from = forms[step] ?? [];
    const to = forms[step + 1] ?? from;
    for (let i = 0; i < from.length; i++) {
      let seat = from[i];
      const next = to[i];
      if (!seat || !next) continue;
      if (walk) {
        const late = clamp(walk * 1.7 - (i / from.length) * 0.6 - noise(i) * 0.1);
        const e = late * late * (3 - 2 * late);
        const drift = Math.sin(e * Math.PI) * width * 0.05;
        seat = {
          x: seat.x + (next.x - seat.x) * e + (noise(i + 9000) - 0.5) * drift,
          y: seat.y + (next.y - seat.y) * e + (noise(i + 18000) - 0.5) * drift,
          size: seat.size + (next.size - seat.size) * e,
          hand: forms[0]?.[i]?.hand ?? seat.hand,
        };
      } else if (step) seat = { ...seat, hand: forms[0]?.[i]?.hand ?? seat.hand };
      const size = (loose * (1 - shade) + seat.size * shade) * scale;
      const x = cx + (seat.x - cx) * scale - size / 2;
      const y = cy + (seat.y - cy) * scale - size / 2;
      if (x > width || y > height || x + size < 0 || y + size < 0) continue;
      const mip = mips.filter(({ tile }) => tile >= size).at(-1) ?? mips[0];
      if (!mip) continue;
      const { source, tile } = mip;
      const col = seat.hand % 5;
      const row = Math.floor(seat.hand / 5);
      ctx.drawImage(source, col * tile, row * tile, tile, tile, x, y, size, size);
    }

    ctx.fillStyle = "#2b2a22";
    ctx.textAlign = "center";
    if (!wide) {
      // One word growing from the right, so its letters join up the way Arabic is written.
      const { y = 0, size = 0 } = letters[0] ?? {};
      const p = progress.current;
      ctx.font = `${size}px "JetBrains Mono", "Noto Naskh Arabic", serif`;
      const end = (width + ctx.measureText(LETTERS.join("")).width) / 2;
      ctx.textAlign = "right";
      ctx.globalAlpha = clamp((p - 0.48) / 0.05);
      ctx.fillText(LETTERS.slice(0, p > 0.91 ? 3 : p > 0.68 ? 2 : 1).join(""), end, y);
      ctx.globalAlpha = 1;
      return;
    }
    letters.forEach(({ x, y, size }, i) => {
      ctx.globalAlpha = clamp((progress.current - 0.82 - i * 0.04) / 0.06);
      ctx.font = `${size}px "JetBrains Mono", "Noto Naskh Arabic", serif`;
      ctx.fillText(LETTERS[i] ?? "", x, y);
    });
    ctx.globalAlpha = 1;
  }, []);

  useScrollProgress(
    sectionRef,
    useCallback(
      (next) => {
        progress.current = next;
        paint();
      },
      [paint],
    ),
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const image = new Image();
    const build = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      if (!image.naturalWidth || !canvas.width) return;
      crowd.current = buildCrowd(image, canvas.width, canvas.height);
      paint();
    };
    image.onload = build;
    image.src = "/work/hands/sign-letters.webp";
    const resize = new ResizeObserver(build);
    resize.observe(canvas);
    return () => resize.disconnect();
  }, [paint]);

  return (
    <section
      ref={sectionRef}
      className="relative h-[340svh] max-md:h-[440svh] motion-reduce:h-svh!"
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="6,000 small signing hands that together form the Arabic signs for Dubai"
          className="absolute inset-0 size-full"
        />
        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-[#e8e4d3] from-55% to-transparent pt-12 max-md:from-94% max-md:pt-8 pb-5 md:pt-32 md:pb-14">
          <div className="mx-auto max-w-6xl px-5 md:px-10">
            <h2 className="max-w-4xl text-4xl leading-[1.02] font-medium tracking-[-0.05em] text-balance md:text-7xl">
              Dubai Communicates in Sign Language
            </h2>
            <p className="mt-5 max-w-xl text-base leading-7 md:text-lg">
              More than 6,000 people in one online sign language class. The old world record was
              1,442.
            </p>
            <p className="mt-5 text-[0.6875rem] leading-4 opacity-45 md:absolute md:right-8 md:bottom-5">
              Hands from{" "}
              <a
                href="https://commons.wikimedia.org/wiki/File:%D8%A7%D9%84%D8%A3%D8%A8%D8%AC%D8%AF%D9%8A%D8%A9_%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9_%D8%A8%D9%84%D8%BA%D8%A9_%D8%A7%D9%84%D8%A5%D8%B4%D8%A7%D8%B1%D8%A9_(Arabic_Alphabet_in_Sign_Language).jpg"
                {...LINK}
              >
                an Arabic sign alphabet by ساندرا
              </a>
              , redrawn,{" "}
              <a href="https://creativecommons.org/licenses/by-sa/4.0" {...LINK}>
                CC BY-SA 4.0
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
