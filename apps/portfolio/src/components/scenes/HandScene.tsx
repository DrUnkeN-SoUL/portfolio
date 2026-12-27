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
  seats: Seat[];
  focus: Seat;
  /** The gap between hands. */
  pitch: number;
  letters: { x: number; y: number; size: number }[];
  /** The sprite at halving sizes, so small hands stay crisp while zooming. */
  mips: { source: CanvasImageSource; tile: number }[];
};

/** Seats 6,000 small hands so that together they form the three signs for Dubai. */
function buildCrowd(image: HTMLImageElement, width: number, height: number): Crowd | null {
  // Letters sit above a row of hands, or beside a column of them on a tall phone screen.
  const wide = width > height * 0.8;
  const box = wide ? Math.min(width * 0.31, height * 0.56) : Math.min(width * 0.6, height * 0.195);
  const spots = LETTERS.map((_, i) => ({
    x: wide ? width / 2 + (1 - i) * box * 1.04 - box / 2 : width * 0.66 - box / 2,
    y: wide ? height * 0.12 : height * 0.065 + i * box * 1.02,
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

  let low = 1;
  let high = 80;
  for (let i = 0; i < 18; i++) {
    const mid = (low + high) / 2;
    if (seatsAt(mid).flat().length > PEOPLE) low = mid;
    else high = mid;
  }
  const letters = seatsAt(high);
  const middle = spots[1];
  if (!middle) return null;
  // Start on one hand deep in the palm, so pulling back finds other signs on every side.
  const fromPalm = (seat: Seat) =>
    Math.hypot(seat.x - middle.x - box * 0.55, seat.y - middle.y - box * 0.58);
  const focus = letters[1]?.reduce((best, seat) => (fromPalm(seat) < fromPalm(best) ? seat : best));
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
    seats: letters.flat(),
    focus,
    pitch: high,
    letters: spots.map(({ x, y }) =>
      wide
        ? { x: x + box / 2, y: y + box * 0.02, size: box * 0.14 }
        : { x: width * 0.2, y: y + box * 0.62, size: box * 0.42 },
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
    const { seats, focus, pitch, letters, mips } = crowd.current;
    const { width, height } = ctx.canvas;
    const t = clamp((progress.current - 0.04) / 0.78);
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
    for (const seat of seats) {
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
    <section ref={sectionRef} className="relative h-[340svh] motion-reduce:h-svh">
      <div className="sticky top-0 h-svh overflow-hidden">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="6,000 small signing hands that together form the Arabic signs for Dubai"
          className="absolute inset-0 size-full"
        />
        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-[#e8e4d3] from-55% to-transparent pt-12 pb-5 md:pt-32 md:pb-14">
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
