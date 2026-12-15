import * as THREE from '../../vendor/three.module.min.js';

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
  const inset = { r: 0, b: 0 };
  let insetAnim = 0;
  function setInset(r, b, animate = true) {
    cancelAnimationFrame(insetAnim);
    const from = { ...inset }, start = performance.now(), ms = 700;
    const step = (now) => {
      const t = animate ? Math.min(1, (now - start) / ms) : 1;
      const e = 1 - Math.pow(1 - t, 3);
      inset.r = from.r + (r - from.r) * e;
      inset.b = from.b + (b - from.b) * e;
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
    const aw = Math.max(1, width - inset.r), ah = Math.max(1, height - inset.b);
    // At equal XYZ viewing angles, the slab projects to these two spans.
    const half = .54 * Math.max((w + h) / Math.sqrt(6) + 2.3,
      ((w + h) / Math.sqrt(2) + .6) * ah / aw);
    const unit = 2 * half / ah; // world units per pixel
    camera.left = -aw / 2 * unit;
    camera.right = camera.left + width * unit;
    camera.top = ah / 2 * unit;
    camera.bottom = camera.top - height * unit;
    const center = new THREE.Vector3(w / 2, .35, h / 2);
    camera.position.copy(center).addScalar(30);
    camera.lookAt(center);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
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
