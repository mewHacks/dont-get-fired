import * as THREE from '../../vendor/three.module.min.js';

// Moves the office up or down on screen, in CSS pixels, without changing its size.
// Positive moves it down, negative moves it up. 0 centres it in the space above the decision box.
export const OFFICE_Y_OFFSET = 0;

export function release(root) {
  root.removeFromParent();
  root.traverse(node => {
    node.geometry?.dispose();
    node.material?.dispose();
    if (node.isInstancedMesh) node.dispose();
  });
}

export function createView(canvas) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  } catch (cause) {
    throw new Error('The 3D office requires WebGL 2, which is unavailable.', { cause });
  }
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a66c2);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 100);
  const sun = new THREE.DirectionalLight(0xf3f2ef, 2.15);
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = .015;
  sun.castShadow = true;
  scene.add(sun, sun.target, new THREE.HemisphereLight(0xffffff, 0xb98b5e, 1.85));

  const target = new THREE.WebGLRenderTarget(1, 1, {
    minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
    depthTexture: new THREE.DepthTexture(1, 1)
  });
  const screen = new THREE.Scene();
  const pixel = new THREE.Vector2();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { frame: { value: target.texture }, depths: { value: target.depthTexture }, pixel: { value: pixel } },
    vertexShader: `
      varying vec2 coord;
      void main() { coord = uv; gl_Position = vec4(position.xy, 0., 1.); }
    `,
    fragmentShader: `
      varying vec2 coord;
      uniform sampler2D frame, depths;
      uniform vec2 pixel;
      void main() {
        vec2 uv = (floor(coord / pixel) + .5) * pixel;
        vec2 dx = vec2(pixel.x, 0.), dy = vec2(0., pixel.y);
        float nearDepth = min(min(texture2D(depths, uv + dx).r, texture2D(depths, uv - dx).r),
                              min(texture2D(depths, uv + dy).r, texture2D(depths, uv - dy).r));
        float edge = step(.003, texture2D(depths, uv).r - nearDepth);
        gl_FragColor = mix(texture2D(frame, uv), vec4(.00335, .0185, .0595, 1.), edge * .54);
        #include <colorspace_fragment>
      }
    `
  }));
  quad.frustumCulled = false;
  screen.add(quad);
  const screenCamera = new THREE.Camera();
  const point = new THREE.Vector3();
  let w = 1, h = 1, width, height;
  // Space covered by UI (px). The office is centred in what is left, so the canvas can stay full screen.
  const inset = { r: 0, b: 0, t: 0, l: 0 };
  let insetAnim = 0, goal = '';
  function setInset(r, b, animate = true, top = 0, left = 0) {
    if (goal === (goal = [r, b, top, left].join())) return; // same target: do not restart the slide
    cancelAnimationFrame(insetAnim);
    const from = { ...inset }, start = performance.now(), ms = 700;
    const step = (now) => {
      const t = animate ? Math.min(1, (now - start) / ms) : 1;
      const e = 1 - Math.pow(1 - t, 3);
      inset.r = from.r + (r - from.r) * e;
      inset.b = from.b + (b - from.b) * e;
      inset.t = from.t + (top - from.t) * e;
      inset.l = from.l + (left - from.l) * e;
      fit();
      draw();
      if (t < 1) insetAnim = requestAnimationFrame(step);
    };
    insetAnim = requestAnimationFrame(step);
  }
  function resize(layout) {
    if (layout) {
      w = layout.width / 2;
      h = layout.height / 2;
    }
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    // Render at the screen's real resolution (was a 540x400 target stretched up, which looked blurry).
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    target.setSize(Math.max(1, Math.round(width * dpr)), Math.max(1, Math.round(height * dpr)));
    pixel.set(1 / target.width, 1 / target.height);
    fit();
  }
  function fit() {
    const aw = Math.max(1, width - inset.r - inset.l), ah = Math.max(1, height - inset.b - inset.t);
    // At equal XYZ viewing angles, the slab projects to these two spans.
    const half = .54 * Math.max((w + h) / Math.sqrt(6) + 2.3,
      ((w + h) / Math.sqrt(2) + .6) * ah / aw);
    const unit = 2 * half / ah; // world units per pixel
    camera.left = -(aw / 2 + inset.l) * unit;
    camera.right = camera.left + width * unit;
    camera.top = (ah / 2 + inset.t + OFFICE_Y_OFFSET) * unit; // OFFICE_Y_OFFSET is a pure shift: the office keeps its size
    camera.bottom = camera.top - height * unit;
    const center = new THREE.Vector3(w / 2, .35, h / 2);
    camera.position.copy(center).addScalar(30);
    camera.lookAt(center);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    // The office does not look centred on its middle point: the back walls rise above it and the slab
    // hangs below. Centre what is drawn instead: project the corners of the slab and the back walls,
    // then shift the view so their box sits in the middle of the free space.
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const x of [0, w]) for (const z of [0, h]) for (const y of [-.75, 1.61]) {
      const p = new THREE.Vector3(x, y, z).project(camera);
      x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
    }
    const dx = ((x0 + x1) / 2 + 1) / 2 * width - (inset.l + aw / 2); // CSS px the office sits right of centre
    const dy = (1 - (y0 + y1) / 2) / 2 * height - (inset.t + ah / 2); // CSS px it sits below centre
    camera.left += dx * unit; camera.right += dx * unit;
    camera.top -= dy * unit; camera.bottom -= dy * unit;
    camera.updateProjectionMatrix();
    sun.target.position.copy(center);
    sun.position.copy(center).add(new THREE.Vector3(5, 15, 9));
    const radius = Math.hypot(w, h) / 2 + 1;
    Object.assign(sun.shadow.camera, { left: -radius, right: radius, top: radius, bottom: -radius });
    sun.shadow.camera.updateProjectionMatrix();
  }
  function draw() {
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(screen, screenCamera);
  }
  resize();
  return {
    scene, resize,
    project(position, label) {
      point.copy(position);
      point.y += 1.04;
      point.project(camera);
      const x = Math.round((1 + point.x) * width / 2), y = Math.round((1 - point.y) * height / 2);
      label.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      return [x, y];
    },
    draw,
    setInset,
    dispose() {
      release(quad);
      target.dispose();
      sun.shadow.dispose();
      renderer.dispose();
    }
  };
}
