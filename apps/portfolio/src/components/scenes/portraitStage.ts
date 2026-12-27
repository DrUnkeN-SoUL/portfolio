import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  DoubleSide,
  LinearFilter,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Scene,
  SRGBColorSpace,
  TextureLoader,
  WebGLRenderer,
} from "three";

const VIEW_HEIGHT = 10;
const FOV = 26;
const DISTANCE = VIEW_HEIGHT / 2 / Math.tan(MathUtils.degToRad(FOV / 2));
const PORTRAIT_ASPECT = 1350 / 1512;
/** How far the relief comes out of the page, for a portrait 1 unit tall. */
const RELIEF = 0.34;

export async function createPortraitStage(canvas: HTMLCanvasElement) {
  const loader = new TextureLoader();
  const [portrait, depth] = await Promise.all([
    loader.loadAsync("/work/contact/portrait.webp"),
    loader.loadAsync("/work/contact/portrait-depth.webp"),
  ]);

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  portrait.colorSpace = SRGBColorSpace;
  portrait.anisotropy = renderer.capabilities.getMaxAnisotropy();
  depth.minFilter = LinearFilter;
  depth.generateMipmaps = false;

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.5, 100);

  // The painting is pushed out of the page by its depth map.
  const relief = new MeshBasicMaterial({ map: portrait, transparent: true, side: DoubleSide });
  relief.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uDepth: { value: depth } });
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform sampler2D uDepth;")
      .replace(
        "#include <begin_vertex>",
        `vec3 transformed = position;
        transformed.z = (texture2D(uDepth, uv).r - 0.45) * ${RELIEF.toFixed(2)};`,
      );
  };
  const face = new Mesh(new PlaneGeometry(PORTRAIT_ASPECT, 1, 240, 240), relief);
  face.frustumCulled = false;

  const dot = document.createElement("canvas");
  dot.width = dot.height = 32;
  const context = dot.getContext("2d");
  if (context) {
    const glow = context.createRadialGradient(16, 16, 0, 16, 16, 16);
    glow.addColorStop(0, "#fff");
    glow.addColorStop(0.35, "#ffffffb0");
    glow.addColorStop(1, "#fff0");
    context.fillStyle = glow;
    context.fillRect(0, 0, 32, 32);
  }
  const specks = new BufferGeometry();
  specks.setAttribute(
    "position",
    new BufferAttribute(
      Float32Array.from(
        { length: 240 },
        (_, i) => (MathUtils.seededRandom(i + 7) - 0.5) * ([20, 12, 11][i % 3] ?? 0),
      ),
      3,
    ),
  );
  const dust = new Points(
    specks,
    new PointsMaterial({
      map: new CanvasTexture(dot),
      color: "#fffef4",
      size: 0.16,
      transparent: true,
      depthWrite: false,
    }),
  );
  scene.add(face, dust);

  return {
    resize() {
      const { clientWidth, clientHeight } = canvas;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.setSize(clientWidth, clientHeight, false);
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
    },

    /** `progress` runs from 0, scene entering, to 1, scene settled. Pointer is -1 to 1. */
    render(progress: number, pointerX: number, pointerY: number, seconds: number) {
      const right = (VIEW_HEIGHT / 2) * camera.aspect;
      // Matches the `wide` variant in packages/ui/styles.css.
      const narrow = camera.aspect < 1.2;
      const settle = MathUtils.smoothstep(progress, 0, 1);

      const orbit = (1 - settle) * 0.42 + pointerX * 0.09 + Math.sin(seconds * 0.35) * 0.012;
      const rise = (1 - settle) * -0.12 - pointerY * 0.05;
      const pull = DISTANCE - (1 - settle) * 2.4;
      camera.position.set(Math.sin(orbit) * pull, Math.sin(rise) * pull, Math.cos(orbit) * pull);
      camera.lookAt(0, 0, 0);

      const height = narrow ? Math.min(5.9, (right * 2) / 0.8) : 10.6;
      face.scale.setScalar(height);
      face.position.set(
        narrow ? right - height * PORTRAIT_ASPECT * 0.44 : right - height * PORTRAIT_ASPECT * 0.46,
        narrow ? -2.9 + height / 2 : -5.5 + height / 2 - 0.15,
        0,
      );

      dust.rotation.y = seconds * 0.015;
      dust.position.y = Math.sin(seconds * 0.12) * 0.5 + (1 - settle) * -2;
      renderer.render(scene, camera);
    },

    dispose() {
      scene.traverse((node) => {
        if (node instanceof Mesh || node instanceof Points) {
          node.geometry.dispose();
          node.material.map?.dispose();
          node.material.dispose();
        }
      });
      depth.dispose();
      renderer.dispose();
    },
  };
}
