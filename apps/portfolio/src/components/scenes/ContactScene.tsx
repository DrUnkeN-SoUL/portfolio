import { useCallback, useEffect, useRef } from "react";
import { links } from "@/data/portfolio";
import { EMAIL } from "@/lib/seo";
import { useScrollProgress } from "./useScrollProgress";

const VERTEX = `
attribute vec2 corner;
varying vec2 uv;
void main() {
  uv = corner * 0.5 + 0.5;
  gl_Position = vec4(corner, 0.0, 1.0);
}`;

// Every pixel gets a turn: dark lines before light shading, hair before collar, broken up by noise
// stretched along the hatching so the edge of the drawing looks like strokes.
const FRAGMENT = `
precision highp float;
uniform sampler2D portrait;
uniform float drawn;
varying vec2 uv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = smoothstep(0.0, 1.0, fract(p));
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  vec4 ink = texture2D(portrait, uv);
  float light = dot(ink.rgb / max(ink.a, 0.01), vec3(0.3, 0.59, 0.11));
  float strokes = noise(vec2((uv.x + uv.y) * 9.0, (uv.x - uv.y) * 130.0));
  float turn = 0.46 * smoothstep(0.2, 0.8, light) + 0.4 * (1.0 - uv.y) + 0.14 * strokes;
  gl_FragColor = ink * smoothstep(turn, turn + 0.08, drawn * 1.08);
}`;

/** A portrait that is drawn, stroke by stroke, as the visitor scrolls to the end. */
export function ContactScene() {
  const sectionRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paint = useRef<(drawn: number) => void>(null);
  const drawn = useRef(0);

  useScrollProgress(
    sectionRef,
    useCallback((progress) => {
      // The first lines are already there when the scene arrives, and it is done before the end.
      drawn.current = Math.min(1, 0.16 + progress * 0.95);
      paint.current?.(drawn.current);
    }, []),
  );

  useEffect(() => {
    const image = imageRef.current;
    const canvas = canvasRef.current;
    if (!image || !canvas) return;
    let disposed = false;

    const start = () => {
      const gl = canvas.getContext("webgl");
      const program = gl?.createProgram();
      // Without WebGL the finished drawing stays up as a plain image.
      if (disposed || !gl || !program) return;
      for (const [type, source] of [
        [gl.VERTEX_SHADER, VERTEX],
        [gl.FRAGMENT_SHADER, FRAGMENT],
      ] as const) {
        const shader = gl.createShader(type);
        if (!shader) return;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
      gl.useProgram(program);

      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const corner = gl.getAttribLocation(program, "corner");
      gl.enableVertexAttribArray(corner);
      gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      const amount = gl.getUniformLocation(program, "drawn");
      paint.current = (value) => {
        gl.uniform1f(amount, value);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      paint.current(drawn.current);
      image.style.visibility = "hidden";
    };

    if (image.complete && image.naturalWidth) start();
    else image.addEventListener("load", start, { once: true });
    return () => {
      disposed = true;
      paint.current = null;
      image.removeEventListener("load", start);
    };
  }, []);

  return (
    <footer
      id="contact"
      ref={sectionRef}
      className="relative h-[200svh] text-[#29261a] motion-reduce:h-svh"
    >
      <div className="sticky top-0 h-svh min-h-[36rem] overflow-hidden bg-[#d5d2c2] bg-[url(/work/contact/paper.webp)] bg-cover">
        {/* Sized so the shoulder always runs off the right edge, and off the bottom when wide. */}
        <div className="absolute right-0 bottom-[21%] aspect-[1523/1512] h-[min(59%,125vw)] translate-x-[3%] not-wide:mask-b-from-60% not-wide:mask-b-to-88% wide:top-[-5%] wide:bottom-auto wide:h-[119%]">
          <img
            ref={imageRef}
            src="/work/contact/portrait.webp"
            alt="Drawing of Mathews in profile, looking up at the words"
            width={1523}
            height={1512}
            loading="lazy"
            className="absolute inset-0 size-full"
          />
          <canvas
            ref={canvasRef}
            width={1523}
            height={1512}
            aria-hidden="true"
            className="absolute inset-0 size-full"
          />
        </div>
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
