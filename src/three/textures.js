import * as THREE from 'three';

/**
 * Generates an HDR-like studio softbox environment texture using PMREMGenerator.
 * Crisp white & warm-amber vertical light strips give flint glass bottles
 * unmistakable commercial studio reflections.
 */
export function createStudioEnvironment(renderer) {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0b0502);

  // Warm ambient studio dome gradient sphere
  const domeGeo = new THREE.SphereGeometry(20, 32, 20);
  const domeCanvas = document.createElement('canvas');
  domeCanvas.width = 512;
  domeCanvas.height = 256;
  const dctx = domeCanvas.getContext('2d');
  const dGrad = dctx.createLinearGradient(0, 0, 0, 256);
  dGrad.addColorStop(0.0, '#1e0e04');
  dGrad.addColorStop(0.38, '#662f0a');
  dGrad.addColorStop(0.56, '#c76812');
  dGrad.addColorStop(0.75, '#471e05');
  dGrad.addColorStop(1.0, '#0a0401');
  dctx.fillStyle = dGrad;
  dctx.fillRect(0, 0, 512, 256);
  const domeTex = new THREE.CanvasTexture(domeCanvas);
  domeTex.colorSpace = THREE.SRGBColorSpace;
  envScene.add(
    new THREE.Mesh(
      domeGeo,
      new THREE.MeshBasicMaterial({ map: domeTex, side: THREE.BackSide })
    )
  );

  // Helper to place luminous softbox panels
  const addSoftbox = (w, h, color, pos, lookAt = [0, 0, 0], intensity = 1) => {
    const col = new THREE.Color(color).multiplyScalar(intensity);
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })
    );
    mesh.position.set(...pos);
    mesh.lookAt(...lookAt);
    envScene.add(mesh);
  };

  // Left tall crisp key strip (signature bottle rim highlight)
  addSoftbox(2.2, 16, '#fff8ea', [-8.5, 1.5, 4.5], [0, 0, 0], 3.2);
  // Secondary thin left-back amber rim strip
  addSoftbox(1.4, 15, '#ffbe66', [-7.5, 0.5, -5.5], [0, 0, 0], 2.5);
  // Right sharp white fill strip
  addSoftbox(1.8, 16, '#fff3dc', [8.5, 1.0, 3.2], [0, 0, 0], 2.6);
  // Right rear fiery amber kicker
  addSoftbox(3.5, 13, '#ff8d1f', [6.5, 0.0, -7.2], [0, 0, 0], 2.8);
  // Overhead circular-style softbox for brushed aluminum cap gleam
  addSoftbox(9, 9, '#fff7e8', [0, 12, 2], [0, 0, 0], 2.4);
  // Subtle lower bounce strip so thick glass base sparkles
  addSoftbox(10, 4, '#ffae42', [0, -7, 4], [0, 0, 0], 1.7);
  // Center front subtle glow for natural meniscus highlight
  addSoftbox(3, 5, '#ffd796', [1.8, 2.5, 9], [0, 0, 0], 1.15);

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromScene(envScene, 0.03);
  pmrem.dispose();

  return envRT.texture;
}

/**
 * Generates high-resolution brushed aluminum ribbed screw-cap maps
 * (color albedo + bump height + roughness) matching the reference video cap.
 */
export function createCapTextures() {
  const width = 1024;
  const height = 256;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const cctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bctx = bumpCanvas.getContext('2d');

  // Vertical metallic sheen gradient
  const baseGrad = cctx.createLinearGradient(0, 0, 0, height);
  baseGrad.addColorStop(0.0, '#d8dde2');
  baseGrad.addColorStop(0.22, '#f2f4f7');
  baseGrad.addColorStop(0.55, '#9ea5ad');
  baseGrad.addColorStop(0.85, '#c9cfd6');
  baseGrad.addColorStop(1.0, '#787f87');
  cctx.fillStyle = baseGrad;
  cctx.fillRect(0, 0, width, height);

  bctx.fillStyle = '#404040';
  bctx.fillRect(0, 0, width, height);

  // Fine horizontal lathe brush lines
  for (let y = 0; y < height; y += 2) {
    const alpha = 0.03 + Math.random() * 0.06;
    cctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(30,34,40,${alpha})`;
    cctx.fillRect(0, y, width, 1);
  }

  // 112 vertical knurling ribs (exact tactile silhouette from macro frame)
  const ribs = 112;
  const ribW = width / ribs;
  for (let i = 0; i < ribs; i++) {
    const x = i * ribW;
    // Color shading per rib
    const rGrad = cctx.createLinearGradient(x, 0, x + ribW, 0);
    rGrad.addColorStop(0.0, 'rgba(30,34,40,0.46)');
    rGrad.addColorStop(0.26, 'rgba(255,255,255,0.42)');
    rGrad.addColorStop(0.55, 'rgba(220,226,232,0.18)');
    rGrad.addColorStop(0.84, 'rgba(20,24,28,0.44)');
    rGrad.addColorStop(1.0, 'rgba(30,34,40,0.46)');
    cctx.fillStyle = rGrad;
    cctx.fillRect(x, 30, ribW, height - 70);

    // Bump height per rib
    const bGrad = bctx.createLinearGradient(x, 0, x + ribW, 0);
    bGrad.addColorStop(0.0, '#181818');
    bGrad.addColorStop(0.32, '#f5f5f5');
    bGrad.addColorStop(0.68, '#e8e8e8');
    bGrad.addColorStop(1.0, '#181818');
    bctx.fillStyle = bGrad;
    bctx.fillRect(x, 30, ribW, height - 70);
  }

  // Smooth chamfer rim at top and bottom of cap
  const smoothBand = (y, h, col) => {
    cctx.fillStyle = col;
    cctx.fillRect(0, y, width, h);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, y, width, h);
  };
  smoothBand(0, 28, 'rgba(218,224,230,0.85)');
  smoothBand(height - 38, 38, 'rgba(130,136,144,0.82)');

  // Subtle horizontal groove line near lower rolled lip
  cctx.fillStyle = 'rgba(25,28,32,0.65)';
  cctx.fillRect(0, height - 42, width, 6);
  bctx.fillStyle = '#101010';
  bctx.fillRect(0, height - 42, width, 6);

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;

  return { colorMap, bumpMap };
}

/**
 * Generates rich translucent backlit orange juice surface gradient map.
 */
export function createJuiceGradientMap() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Vertical luminance gradient matching backlit fresh Valencia juice
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, '#ffd452');
  g.addColorStop(0.16, '#ffb214');
  g.addColorStop(0.42, '#ff8e00');
  g.addColorStop(0.75, '#f26a00');
  g.addColorStop(1.0, '#b83e00');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle natural pulp micro-speckles for organic depth
  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 0.6 + Math.random() * 2.2;
    ctx.fillStyle =
      Math.random() > 0.45
        ? `rgba(255, 226, 120, ${0.04 + Math.random() * 0.08})`
        : `rgba(210, 78, 0, ${0.04 + Math.random() * 0.07})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft side-scatter bright vertical glow columns
  const sideGlow = ctx.createLinearGradient(0, 0, 512, 0);
  sideGlow.addColorStop(0.0, 'rgba(255, 225, 110, 0.25)');
  sideGlow.addColorStop(0.25, 'rgba(255, 140, 0, 0)');
  sideGlow.addColorStop(0.5, 'rgba(255, 235, 150, 0.16)');
  sideGlow.addColorStop(0.78, 'rgba(255, 120, 0, 0)');
  sideGlow.addColorStop(1.0, 'rgba(255, 225, 110, 0.25)');
  ctx.fillStyle = sideGlow;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

/**
 * Draws a hyper-detailed backlit Valencia orange slice onto a canvas.
 * Used both as a crisp Three.js PBR map on thin 3D beveled citrus discs
 * and as decorative floating editorial slices.
 */
export function drawOrangeSliceCanvas(size = 1024, seedOffset = 0) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;
  const R = size * 0.465;

  // Seeded pseudo-random for consistent organic beauty
  let seed = 1337 + seedOffset * 97;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  ctx.clearRect(0, 0, size, size);

  // Outer textured orange peel rind
  const peelGrad = ctx.createRadialGradient(cx, cy, R * 0.88, cx, cy, R);
  peelGrad.addColorStop(0, '#ff8811');
  peelGrad.addColorStop(0.55, '#f26a00');
  peelGrad.addColorStop(0.92, '#cf4900');
  peelGrad.addColorStop(1, '#9c3100');
  ctx.fillStyle = peelGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();

  // Dimpled oil pores around peel rim
  for (let i = 0; i < 650; i++) {
    const a = rand() * Math.PI * 2;
    const rad = R * (0.935 + rand() * 0.058);
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,210,120,0.28)' : 'rgba(120,32,0,0.3)';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, size * (0.002 + rand() * 0.0025), 0, Math.PI * 2);
    ctx.fill();
  }

  // Creamy white pith ring
  const pithR = R * 0.92;
  const pithGrad = ctx.createRadialGradient(cx, cy, pithR * 0.82, cx, cy, pithR);
  pithGrad.addColorStop(0, '#fff4dc');
  pithGrad.addColorStop(0.6, '#fff8ea');
  pithGrad.addColorStop(0.92, '#ffe1a8');
  pithGrad.addColorStop(1, '#ffa938');
  ctx.fillStyle = pithGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, pithR, 0, Math.PI * 2);
  ctx.fill();

  // Slight organic fibrous inner ring around pulp
  const pulpOuter = R * 0.84;
  ctx.fillStyle = '#fff0cb';
  ctx.beginPath();
  ctx.arc(cx, cy, pulpOuter, 0, Math.PI * 2);
  ctx.fill();

  // Individual citrus segments with juicy vesicles (10–12 organic wedges)
  const segments = 10 + (seedOffset % 2);
  const gap = 0.042;
  const coreR = R * 0.115;

  const angles = [];
  let accum = rand() * 0.2;
  const rawWeights = Array.from({ length: segments }, () => 0.88 + rand() * 0.26);
  const sumW = rawWeights.reduce((a, b) => a + b, 0);
  rawWeights.forEach((w) => {
    const span = (w / sumW) * Math.PI * 2;
    angles.push([accum + gap / 2, accum + span - gap / 2]);
    accum += span;
  });

  for (let s = 0; s < segments; s++) {
    const [a0, a1] = angles[s];
    const mid = (a0 + a1) / 2;

    ctx.save();
    // Rounded teardrop wedge path
    ctx.beginPath();
    const innerOffset = coreR + rand() * R * 0.025;
    const outerLen = pulpOuter * (0.97 + rand() * 0.025);
    const ix0 = cx + Math.cos(a0 + 0.04) * innerOffset;
    const iy0 = cy + Math.sin(a0 + 0.04) * innerOffset;
    const ox0 = cx + Math.cos(a0) * (outerLen * 0.92);
    const oy0 = cy + Math.sin(a0) * (outerLen * 0.92);
    const omx = cx + Math.cos(mid) * (outerLen * 1.01);
    const omy = cy + Math.sin(mid) * (outerLen * 1.01);
    const ox1 = cx + Math.cos(a1) * (outerLen * 0.92);
    const oy1 = cy + Math.sin(a1) * (outerLen * 0.92);
    const ix1 = cx + Math.cos(a1 - 0.04) * innerOffset;
    const iy1 = cy + Math.sin(a1 - 0.04) * innerOffset;
    const imx = cx + Math.cos(mid) * (innerOffset * 0.86);
    const imy = cy + Math.sin(mid) * (innerOffset * 0.86);

    ctx.moveTo(ix0, iy0);
    ctx.quadraticCurveTo(
      cx + Math.cos(a0) * (outerLen * 0.55),
      cy + Math.sin(a0) * (outerLen * 0.55),
      ox0,
      oy0
    );
    ctx.quadraticCurveTo(omx, omy, ox1, oy1);
    ctx.quadraticCurveTo(
      cx + Math.cos(a1) * (outerLen * 0.55),
      cy + Math.sin(a1) * (outerLen * 0.55),
      ix1,
      iy1
    );
    ctx.quadraticCurveTo(imx, imy, ix0, iy0);
    ctx.closePath();

    // Glowing backlit amber-to-golden pulp fill
    const segGrad = ctx.createRadialGradient(
      cx + Math.cos(mid) * (R * 0.34),
      cy + Math.sin(mid) * (R * 0.34),
      R * 0.05,
      cx + Math.cos(mid) * (R * 0.5),
      cy + Math.sin(mid) * (R * 0.5),
      R * 0.45
    );
    segGrad.addColorStop(0.0, '#ffe066');
    segGrad.addColorStop(0.45, '#ff9c14');
    segGrad.addColorStop(0.85, '#f26a00');
    segGrad.addColorStop(1.0, '#d94e00');
    ctx.fillStyle = segGrad;
    ctx.fill();

    ctx.clip();

    // Dense glistening teardrop juice vesicles radiating from center
    const vesicles = 125;
    for (let v = 0; v < vesicles; v++) {
      const va = a0 + rand() * (a1 - a0);
      const vr = innerOffset + rand() * (outerLen - innerOffset);
      const vx = cx + Math.cos(va) * vr;
      const vy = cy + Math.sin(va) * vr;
      const vLen = size * (0.025 + rand() * 0.038);
      const vWid = size * (0.006 + rand() * 0.009);
      const tilt = va + (rand() - 0.5) * 0.35;

      ctx.save();
      ctx.translate(vx, vy);
      ctx.rotate(tilt);
      const vGrad = ctx.createLinearGradient(-vLen, 0, vLen, 0);
      const isBright = rand() > 0.38;
      vGrad.addColorStop(0, isBright ? 'rgba(255, 240, 150, 0.55)' : 'rgba(215, 75, 0, 0.32)');
      vGrad.addColorStop(0.5, isBright ? 'rgba(255, 198, 60, 0.42)' : 'rgba(255, 130, 10, 0.28)');
      vGrad.addColorStop(1, 'rgba(255, 248, 205, 0.62)');
      ctx.fillStyle = vGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, vLen, vWid, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tiny specular glint inside vesicle
      if (rand() > 0.65) {
        ctx.fillStyle = 'rgba(255, 255, 235, 0.5)';
        ctx.beginPath();
        ctx.ellipse(vLen * 0.22, -vWid * 0.2, vLen * 0.3, vWid * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Subtle crisp inner highlight along segment membrane
    ctx.strokeStyle = 'rgba(255, 246, 204, 0.48)';
    ctx.lineWidth = size * 0.004;
    ctx.stroke();

    ctx.restore();
  }

  // Fibrous white star center pith
  const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 1.15);
  coreGrad.addColorStop(0, '#fffaf0');
  coreGrad.addColorStop(0.65, '#ffefc8');
  coreGrad.addColorStop(1, 'rgba(255, 236, 190, 0)');
  ctx.fillStyle = coreGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, coreR * 1.15, 0, Math.PI * 2);
  ctx.fill();

  return canvas;
}

export function createOrangeSliceTexture(seedOffset = 0) {
  const canvas = drawOrangeSliceCanvas(768, seedOffset);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates textured orange peel map for the outer cylindrical rim of a 3D slice.
 */
export function createOrangeRindTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 64);
  g.addColorStop(0, '#f57600');
  g.addColorStop(0.5, '#ff8e14');
  g.addColorStop(1, '#c94900');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 64);

  for (let i = 0; i < 900; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 64;
    const r = 1 + Math.random() * 2.2;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255, 215, 110, 0.25)' : 'rgba(130, 38, 0, 0.28)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}
