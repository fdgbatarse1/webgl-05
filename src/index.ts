import "./reset.css";

import GUI from "lil-gui";
import Stats from "stats.js";
import {
  AmbientLight,
  AxesHelper,
  Clock,
  Color,
  IcosahedronGeometry,
  Mesh,
  PerspectiveCamera,
  Raycaster,
  Scene,
  ShaderMaterial,
  Sphere,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

import fragmentShader from "./shaders/fragment.glsl";
import vertexShader from "./shaders/vertex.glsl";

const isDebug = false;

const stats = new Stats();
document.body.appendChild(stats.dom);

const renderer = new WebGLRenderer({
  canvas: document.querySelector("#canvas") as HTMLCanvasElement,
  powerPreference: "high-performance",
  antialias: true,
});
renderer.outputColorSpace = SRGBColorSpace;
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const camera = new PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(0, 0, 4);
camera.lookAt(0, 0, 0);

const scene = new Scene();
scene.background = new Color(0x0a0d1a);

const light = new AmbientLight(0xffffff, 1);
scene.add(light);

new OrbitControls(camera, renderer.domElement);

const clock = new Clock();

if (isDebug) {
  scene.add(new AxesHelper(10));
}

const geometry = new IcosahedronGeometry(1, 8);

const params = {
  radius: 0.6,
  strength: 0.35,
  speed: 1.0,
  colorA: "#f0f9ff",
  colorB: "#87ceeb",
};

const material = new ShaderMaterial({
  vertexShader,
  fragmentShader,
  uniforms: {
    uTime: { value: 0 },
    uSpeed: { value: params.speed },
    uMouseWorld: { value: new Vector3(999, 999, 999) },
    uRadius: { value: params.radius },
    uStrength: { value: params.strength },
    uColorA: { value: new Color(params.colorA) },
    uColorB: { value: new Color(params.colorB) },
  },
});

const mesh = new Mesh(geometry, material);
scene.add(mesh);

const gui = new GUI();
gui
  .add(params, "radius", 0.05, 2.0, 0.01)
  .name("radius")
  .onChange((v: number) => {
    material.uniforms.uRadius.value = v;
  });
gui
  .add(params, "strength", 0.0, 1.0, 0.01)
  .name("strength")
  .onChange((v: number) => {
    material.uniforms.uStrength.value = v;
  });
gui
  .add(params, "speed", 0.0, 4.0, 0.01)
  .name("speed")
  .onChange((v: number) => {
    material.uniforms.uSpeed.value = v;
  });
gui
  .addColor(params, "colorA")
  .name("color A")
  .onChange((v: string) => {
    material.uniforms.uColorA.value.set(v);
  });
gui
  .addColor(params, "colorB")
  .name("color B")
  .onChange((v: string) => {
    material.uniforms.uColorB.value.set(v);
  });

const mouseNDC = new Vector2();
const raycaster = new Raycaster();
const hit = new Vector3();
const smoothedHit = new Vector3(999, 999, 999);
const targetSphere = new Sphere(new Vector3(0, 0, 0), 1.05);

let pointerDirty = false;
function onPointerMove(e: PointerEvent) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  mouseNDC.set((e.clientX / w) * 2 - 1, -(e.clientY / h) * 2 + 1);
  pointerDirty = true;
}
window.addEventListener("pointermove", onPointerMove, { passive: true });

function updateTargetSphere() {
  mesh.getWorldPosition(targetSphere.center);
}

function resize() {
  const pixelRatio = Math.min(window.devicePixelRatio, 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
}
resize();
window.addEventListener("resize", resize);

function animate() {
  stats.begin();

  const t = clock.getElapsedTime();
  material.uniforms.uTime.value = t;

  updateTargetSphere();

  if (pointerDirty) {
    raycaster.setFromCamera(mouseNDC, camera);
    const p = raycaster.ray.intersectSphere(targetSphere, hit);
    if (p) {
      smoothedHit.lerp(p, 0.15);
      material.uniforms.uMouseWorld.value.copy(smoothedHit);
    } else {
      smoothedHit.set(999, 999, 999);
      material.uniforms.uMouseWorld.value.copy(smoothedHit);
    }
    pointerDirty = false;
  }

  renderer.render(scene, camera);
  stats.end();

  requestAnimationFrame(animate);
}

animate();
