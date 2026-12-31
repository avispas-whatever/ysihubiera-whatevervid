import * as THREE from 'three';
// Base común de un escenario: cámara libre (`view`, un plano por escena) o detrás del protagonista (`shoot`), luces con sombra, cielo en degradado y niebla.
export const col = (a: string, b: string, k: number) => new THREE.Color(a).lerp(new THREE.Color(b), k);
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const basic = (color: string, o: Partial<THREE.MeshBasicMaterialParameters> = {}) => new THREE.MeshBasicMaterial({color, fog: false, toneMapped: false, transparent: true, ...o});

export function createStage(canvas: HTMLCanvasElement, w: number, h: number) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true});
  renderer.setPixelRatio(1); renderer.setSize(w, h, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(62, w / h, 0.05, 900); scene.fog = new THREE.Fog('#ffffff', 40, 260);
  const hemi = new THREE.HemisphereLight('#CFE6FF', '#6A7A4A', 1.3), key = new THREE.DirectionalLight('#FFE2B0', 2.6); scene.add(hemi, key, key.target);
  key.position.set(4, 7, 5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 4;
  Object.assign(key.shadow.camera, {left: -6, right: 6, top: 7, bottom: -5, near: 0.5, far: 24});
  const sky = new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, fog: false, uniforms: {a: {value: new THREE.Color()}, b: {value: new THREE.Color()}},
    vertexShader: 'varying float y;void main(){y=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying float y;uniform vec3 a;uniform vec3 b;void main(){gl_FragColor=vec4(mix(a,b,smoothstep(-.02,.42,y)),1.);\n#include <colorspace_fragment>\n}'});
  const dome = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 24), sky); scene.add(dome);
  return {
    renderer, scene, camera, hemi, key, dome,
    sky: (low: THREE.Color, top: THREE.Color) => { sky.uniforms.a.value = low; sky.uniforms.b.value = top; scene.fog!.color.copy(low); },
    // Coloca la cámara en `eye` mirando a `look`; la luz y su sombra siguen al sujeto
    view: (t: number, eye: THREE.Vector3, look: THREE.Vector3, fov: number, sun: THREE.Vector3, shake = 0) => {
      camera.fov = fov; camera.updateProjectionMatrix(); camera.position.copy(eye).add(V(0.02 * Math.sin(t * 0.9) + shake * 0.12 * Math.sin(t * 91), 0.015 * Math.sin(t * 1.1) + shake * 0.12 * Math.sin(t * 77 + 1), 0));
      camera.up.set(0, 1, 0); if (Math.hypot(eye.x - look.x, eye.z - look.z) < 0.5) camera.up.set(0, 0, -1); camera.lookAt(look); camera.rotateZ(shake * 0.03 * Math.sin(t * 57));
      key.target.position.copy(look); key.position.copy(look).add(sun); renderer.render(scene, camera);
    },
    shoot: (t: number, head: number, shake = 0) => {
      const k = shake * 0.1; camera.position.set(0.22 + k * Math.sin(t * 91), 2.15 + 0.012 * Math.sin(t * 0.9) + k * Math.sin(t * 77 + 1), 2.65 - 0.12 * head);
      camera.rotation.set(-0.157, 0.03, 0.006 * Math.sin(t * 0.8) + k * 0.3 * Math.sin(t * 57), 'YXZ'); renderer.render(scene, camera);
    },
  };
}
