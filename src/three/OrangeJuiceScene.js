import * as THREE from 'three';
import {
  createStudioEnvironment,
  createCapTextures,
  createJuiceGradientMap,
  createOrangeSliceTexture,
  createOrangeRindTexture,
} from './textures';

/**
 * Builds and manages the real-time Three.js WebGL cinematic stage recreating
 * the exact scroll-controlled sequence from the reference video:
 *
 *   t = 0.00 -> 0.14  : Moody obsidian silhouette -> golden amber rim reveal
 *   t = 0.14 -> 0.32  : Subtle hero push-in & sculptural 3D bottle rotation
 *   t = 0.32 -> 0.56  : Macro zoom onto neck & ribbed cap -> cap unscrews off threads
 *   t = 0.56 -> 0.70  : Dramatic low-angle pull-back, cap launches & tumbles upward,
 *                       bottle tilts weightlessly revealing thick flint glass base
 *   t = 0.70 -> 0.87  : Vertical juice fountain crown erupts + Saturn liquid halo ring
 *                       spirals around the bottle with glossy flying droplets
 *   t = 0.87 -> 1.00  : Close-up sweep as backlit fresh orange slices fly into
 *                       3D depth-layered orbit and settle into luminous equilibrium
 */
export class OrangeJuiceScene {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.isMobile = options.isMobile ?? window.innerWidth < 768;
    this.reducedMotion = options.reducedMotion ?? false;
    this.disposed = false;
    this.scrollProgress = 0; // 0 = hero start, 1 = end of pinned reveal
    this.targetProgress = 0;
    this.mouseX = 0;
    this.mouseY = 0;
    this.smoothMouseX = 0;
    this.smoothMouseY = 0;
    this.clock = new THREE.Clock();
    this.time = 0;
    this.externalSliceTex = null;

    this.initRenderer();
    this.initScene();
    this.initLights();
    this.buildBottleAssembly();
    this.buildSplashSystem();
    this.buildOrangeSlices();
    this.buildDroplets();
    this.resize();
    this.targetProgress = 0.14;
    this.scrollProgress = 0.14;
    this.applyStage(0.14, 0);
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: !this.isMobile,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.5 : 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.envTexture = createStudioEnvironment(this.renderer);
    this.scene.environment = this.envTexture;

    this.camera = new THREE.PerspectiveCamera(
      this.isMobile ? 42 : 34,
      window.innerWidth / window.innerHeight,
      0.1,
      80
    );
    this.camera.position.set(0, 0.2, this.isMobile ? 10.6 : 8.4);

    // Master hero pivot holding bottle + cap + splash + slices
    this.stageGroup = new THREE.Group();
    this.scene.add(this.stageGroup);
  }

  initLights() {
    this.ambientLight = new THREE.AmbientLight(0x3a1d08, 0.45);
    this.scene.add(this.ambientLight);

    // Strong warm key light (front-left high)
    this.keyLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
    this.keyLight.position.set(-5.5, 6.2, 6.5);
    this.scene.add(this.keyLight);

    // Cool crisp specular rim strip on right edge (separates flint glass cleanly)
    this.rimRight = new THREE.DirectionalLight(0xffdfb0, 2.0);
    this.rimRight.position.set(6.5, 2.2, -3.5);
    this.scene.add(this.rimRight);

    // Dramatic warm orange backlight behind bottle (creates glowing juice core!)
    this.backGlow = new THREE.PointLight(0xff8c1a, 24, 24, 1.5);
    this.backGlow.position.set(0, 0.2, -3.6);
    this.scene.add(this.backGlow);

    // Focused cap & neck highlight for the macro unscrew sequence
    this.neckSpot = new THREE.PointLight(0xfff6e0, 12, 12, 1.6);
    this.neckSpot.position.set(1.8, 3.2, 2.8);
    this.scene.add(this.neckSpot);

    // Subtle bottom bounce light so thick glass base sparkles on pull-back
    this.baseLight = new THREE.PointLight(0xffa733, 6.5, 10, 1.8);
    this.baseLight.position.set(0, -3.3, 2.2);
    this.scene.add(this.baseLight);
  }

  buildBottleAssembly() {
    this.bottleRig = new THREE.Group();
    this.stageGroup.add(this.bottleRig);

    // Bottle proportions matching the iconic reference milk/juice glass bottle:
    // Height roughly -2.25 (base) to +2.05 (lip) => total ~4.3 units
    const outerPoints = [
      new THREE.Vector2(0.0, -2.25),
      new THREE.Vector2(0.76, -2.25),
      new THREE.Vector2(0.92, -2.20),
      new THREE.Vector2(1.01, -2.06),
      new THREE.Vector2(1.03, -1.80),
      new THREE.Vector2(1.03, 0.42),
      new THREE.Vector2(1.00, 0.68),
      new THREE.Vector2(0.86, 1.00),
      new THREE.Vector2(0.66, 1.32),
      new THREE.Vector2(0.56, 1.52),
      new THREE.Vector2(0.55, 1.66),
      new THREE.Vector2(0.58, 1.72), // subtle collar bead
      new THREE.Vector2(0.55, 1.78),
      new THREE.Vector2(0.55, 2.02),
      new THREE.Vector2(0.53, 2.08),
      new THREE.Vector2(0.46, 2.08), // lip thickness
      new THREE.Vector2(0.44, 2.01),
      new THREE.Vector2(0.44, 1.50),
    ];

    const glassGeo = new THREE.LatheGeometry(outerPoints, 64);
    glassGeo.computeVertexNormals();

    this.glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.045,
      metalness: 0.0,
      transmission: 0.92,
      ior: 1.52,
      thickness: 0.55,
      transparent: true,
      opacity: 0.98,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1.45,
      attenuationColor: new THREE.Color(0xffe0ad),
      attenuationDistance: 4.5,
      side: THREE.FrontSide,
    });

    this.bottleGlass = new THREE.Mesh(glassGeo, this.glassMat);
    this.bottleGlass.renderOrder = 3;
    this.bottleRig.add(this.bottleGlass);

    // Thick glowing glass base disc (signature refraction ring in video!)
    const baseRingGeo = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.0, -2.23),
        new THREE.Vector2(0.75, -2.23),
        new THREE.Vector2(0.95, -2.14),
        new THREE.Vector2(0.97, -1.94),
        new THREE.Vector2(0.84, -1.89),
        new THREE.Vector2(0.0, -1.90),
      ],
      48
    );
    const baseGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffd7a0,
      roughness: 0.06,
      metalness: 0.05,
      transparent: true,
      opacity: 0.42,
      clearcoat: 1,
      envMapIntensity: 1.8,
      depthWrite: false,
    });
    const baseRing = new THREE.Mesh(baseRingGeo, baseGlassMat);
    baseRing.renderOrder = 2;
    this.bottleRig.add(baseRing);

    // Helical glass neck threads (visible during the macro cap unscrew shot!)
    const threadGroup = new THREE.Group();
    const threadMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff5e4,
      roughness: 0.05,
      metalness: 0.1,
      transparent: true,
      opacity: 0.65,
      clearcoat: 1,
      envMapIntensity: 2.0,
    });
    for (let i = 0; i < 3; i++) {
      const curvePts = [];
      const baseY = 1.79 + i * 0.088;
      const steps = 42;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const a = t * Math.PI * 1.9 + i * 0.4;
        const r = 0.556 + Math.sin(t * Math.PI) * 0.015;
        curvePts.push(new THREE.Vector3(Math.cos(a) * r, baseY + t * 0.052, Math.sin(a) * r));
      }
      const curve = new THREE.CatmullRomCurve3(curvePts);
      const tGeo = new THREE.TubeGeometry(curve, 40, 0.022, 10, false);
      threadGroup.add(new THREE.Mesh(tGeo, threadMat));
    }
    threadGroup.renderOrder = 4;
    this.bottleRig.add(threadGroup);

    // Lower neck collar flange ring
    const flangeGeo = new THREE.TorusGeometry(0.562, 0.026, 14, 56);
    const flange = new THREE.Mesh(flangeGeo, threadMat);
    flange.rotation.x = Math.PI / 2;
    flange.position.y = 1.71;
    this.bottleRig.add(flange);

    // Inner glowing orange juice volume (recessed slightly inside glass wall)
    const juicePoints = [
      new THREE.Vector2(0.0, -1.90),
      new THREE.Vector2(0.84, -1.90),
      new THREE.Vector2(0.92, -1.84),
      new THREE.Vector2(0.935, -1.72),
      new THREE.Vector2(0.935, 0.40),
      new THREE.Vector2(0.90, 0.65),
      new THREE.Vector2(0.76, 0.96),
      new THREE.Vector2(0.57, 1.28),
      new THREE.Vector2(0.49, 1.46),
      new THREE.Vector2(0.49, 1.56),
    ];
    const juiceGeo = new THREE.LatheGeometry(juicePoints, 56);
    this.juiceMap = createJuiceGradientMap();

    this.juiceMat = new THREE.MeshPhysicalMaterial({
      map: this.juiceMap,
      color: 0xffaa1f,
      emissive: new THREE.Color(0xff6b00),
      emissiveIntensity: 0.42,
      roughness: 0.22,
      metalness: 0.0,
      clearcoat: 0.45,
      clearcoatRoughness: 0.12,
      envMapIntensity: 0.75,
    });
    this.juiceMesh = new THREE.Mesh(juiceGeo, this.juiceMat);
    this.juiceMesh.renderOrder = 1;
    this.bottleRig.add(this.juiceMesh);

    // Top juice meniscus surface disc (ripples gently as cap pops!)
    const meniscusGeo = new THREE.CircleGeometry(0.488, 48);
    this.meniscusMat = new THREE.MeshPhysicalMaterial({
      color: 0xffb830,
      emissive: new THREE.Color(0xff7700),
      emissiveIntensity: 0.48,
      roughness: 0.08,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      side: THREE.DoubleSide,
    });
    this.meniscus = new THREE.Mesh(meniscusGeo, this.meniscusMat);
    this.meniscus.rotation.x = -Math.PI / 2;
    this.meniscus.position.y = 1.56;
    this.bottleRig.add(this.meniscus);

    // Subtle soft glossy edge highlight cylinders inside glass for photographic warmth
    const specGlowGeo = new THREE.PlaneGeometry(0.18, 2.35);
    const specGlowMat = new THREE.MeshBasicMaterial({
      color: 0xfff5db,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const leftStrip = new THREE.Mesh(specGlowGeo, specGlowMat);
    leftStrip.position.set(-0.74, -0.68, 0.72);
    leftStrip.rotation.y = -0.62;
    this.bottleRig.add(leftStrip);

    const rightStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(0.11, 2.1),
      new THREE.MeshBasicMaterial({
        color: 0xffdf9e,
        transparent: true,
        opacity: 0.11,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    rightStrip.position.set(0.80, -0.72, 0.62);
    rightStrip.rotation.y = 0.72;
    this.bottleRig.add(rightStrip);

    // Brushed aluminum ribbed screw cap assembly
    this.capGroup = new THREE.Group();
    const { colorMap: capColor, bumpMap: capBump } = createCapTextures();
    this.capMat = new THREE.MeshStandardMaterial({
      map: capColor,
      bumpMap: capBump,
      bumpScale: 0.032,
      color: 0xe6ebf0,
      metalness: 0.94,
      roughness: 0.24,
      envMapIntensity: 1.55,
    });

    const capSide = new THREE.Mesh(new THREE.CylinderGeometry(0.60, 0.618, 0.34, 96, 1, true), this.capMat);
    capSide.position.y = 0.16;
    this.capGroup.add(capSide);

    const capTopMat = new THREE.MeshStandardMaterial({
      color: 0xe1e6ec,
      metalness: 0.92,
      roughness: 0.28,
      envMapIntensity: 1.45,
    });
    const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.57, 0.60, 0.045, 72), capTopMat);
    capTop.position.y = 0.34;
    this.capGroup.add(capTop);

    // Inner dark liner visible when cap flips upward in mid-air!
    const capInner = new THREE.Mesh(
      new THREE.CircleGeometry(0.59, 48),
      new THREE.MeshStandardMaterial({ color: 0x3b4046, metalness: 0.4, roughness: 0.55, side: THREE.DoubleSide })
    );
    capInner.rotation.x = Math.PI / 2;
    capInner.position.y = 0.01;
    this.capGroup.add(capInner);

    // Rolled bottom metallic skirt bead
    const capLip = new THREE.Mesh(new THREE.TorusGeometry(0.618, 0.022, 12, 72), capTopMat);
    capLip.rotation.x = Math.PI / 2;
    capLip.position.y = 0.0;
    this.capGroup.add(capLip);

    this.capGroup.position.set(0, 1.79, 0);
    this.bottleRig.add(this.capGroup);
  }

  /**
   * Builds sculptural glossy orange juice fountain crown + Saturn orbital liquid halo ring.
   */
  buildSplashSystem() {
    this.splashGroup = new THREE.Group();
    this.stageGroup.add(this.splashGroup);

    this.liquidMat = new THREE.MeshPhysicalMaterial({
      color: 0xff9b0e,
      emissive: new THREE.Color(0xff6a00),
      emissiveIntensity: 0.36,
      roughness: 0.09,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transmission: 0.32,
      ior: 1.35,
      thickness: 0.8,
      transparent: true,
      opacity: 0.94,
      envMapIntensity: 1.5,
      side: THREE.DoubleSide,
    });

    // 1. Central erupting vertical juice column/fountain (flared chalice shape from t=8s–9s)
    const fountainPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.32, 0.0),
      new THREE.Vector2(0.28, 0.45),
      new THREE.Vector2(0.36, 0.95),
      new THREE.Vector2(0.62, 1.48),
      new THREE.Vector2(0.92, 1.88),
      new THREE.Vector2(0.76, 1.98),
      new THREE.Vector2(0.45, 1.72),
      new THREE.Vector2(0.18, 1.32),
      new THREE.Vector2(0.0, 1.12),
    ];
    const fountainGeo = new THREE.LatheGeometry(fountainPts, 56, 0, Math.PI * 2);
    // Organic crown ripple deformation around upper lip
    const fPos = fountainGeo.attributes.position;
    for (let i = 0; i < fPos.count; i++) {
      const x = fPos.getX(i);
      const y = fPos.getY(i);
      const z = fPos.getZ(i);
      const angle = Math.atan2(z, x);
      const hFactor = Math.max(0, (y - 0.5) / 1.5);
      const wave =
        Math.sin(angle * 7 + y * 2.5) * 0.14 * hFactor +
        Math.cos(angle * 11 - y * 1.8) * 0.08 * hFactor;
      const radial = Math.hypot(x, z);
      if (radial > 0.01) {
        const scale = (radial + wave) / radial;
        fPos.setX(i, x * scale);
        fPos.setZ(i, z * scale);
        fPos.setY(i, y + Math.sin(angle * 6) * 0.22 * Math.pow(hFactor, 2.2));
      }
    }
    fountainGeo.computeVertexNormals();
    this.fountainMesh = new THREE.Mesh(fountainGeo, this.liquidMat);
    this.fountainMesh.position.set(0, 1.55, 0);
    this.fountainMesh.scale.set(0.001, 0.001, 0.001);
    this.splashGroup.add(this.fountainMesh);

    // 2. Sculpted crown arcing tendrils erupting outward from the fountain rim
    this.tendrilGroup = new THREE.Group();
    this.tendrilGroup.position.set(0, 1.68, 0);
    const tendrilCount = 9;
    for (let i = 0; i < tendrilCount; i++) {
      const baseAngle = (i / tendrilCount) * Math.PI * 2;
      const spread = 0.85 + (i % 3) * 0.35;
      const peak = 1.65 + (i % 4) * 0.38;
      const pts = [
        new THREE.Vector3(Math.cos(baseAngle) * 0.24, 0.05, Math.sin(baseAngle) * 0.24),
        new THREE.Vector3(Math.cos(baseAngle + 0.12) * 0.48, peak * 0.55, Math.sin(baseAngle + 0.12) * 0.48),
        new THREE.Vector3(Math.cos(baseAngle + 0.28) * spread, peak, Math.sin(baseAngle + 0.28) * spread),
        new THREE.Vector3(Math.cos(baseAngle + 0.44) * (spread + 0.48), peak * 0.82, Math.sin(baseAngle + 0.44) * (spread + 0.48)),
      ];
      const curve = new THREE.CatmullRomCurve3(pts);
      const tGeo = new THREE.TubeGeometry(curve, 24, 0.065 - (i % 3) * 0.012, 8, false);
      // Taper tube tip
      const pAttr = tGeo.attributes.position;
      for (let v = 0; v < pAttr.count; v++) {
        const ringIdx = Math.floor(v / 9);
        const u = ringIdx / 24;
        const center = curve.getPoint(Math.min(1, u));
        const taper = 1 - u * 0.78;
        pAttr.setXYZ(
          v,
          center.x + (pAttr.getX(v) - center.x) * taper,
          center.y + (pAttr.getY(v) - center.y) * taper,
          center.z + (pAttr.getZ(v) - center.z) * taper
        );
      }
      tGeo.computeVertexNormals();
      this.tendrilGroup.add(new THREE.Mesh(tGeo, this.liquidMat));
    }
    this.tendrilGroup.scale.setScalar(0.001);
    this.splashGroup.add(this.tendrilGroup);

    // 3. Saturn Orbital Liquid Halo Ring wrapping the bottle (iconic t=8.5s–10.8s!)
    this.haloGroup = new THREE.Group();
    this.haloGroup.position.set(0, 0.72, 0);
    this.haloGroup.rotation.set(0.32, 0, -0.14);

    // Primary thick undulating liquid ribbon torus
    const makeRingRibbon = (radius, tube, twistAmp, freq, seed, yOffset) => {
      const geo = new THREE.TorusGeometry(radius, tube, 24, 110);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const a = Math.atan2(y, x);
        const ripple =
          Math.sin(a * freq + seed) * twistAmp +
          Math.cos(a * (freq + 3) - seed * 1.4) * (twistAmp * 0.52);
        const radial = Math.hypot(x, y);
        const radialPush = 1 + (ripple * 0.45) / Math.max(0.2, radial);
        pos.setXYZ(i, x * radialPush, y * radialPush, z * 0.55 + ripple * 1.15);
      }
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, this.liquidMat);
      mesh.rotation.x = Math.PI / 2;
      mesh.position.y = yOffset;
      return mesh;
    };

    this.haloRingMain = makeRingRibbon(1.82, 0.21, 0.16, 5, 0.4, 0.0);
    this.haloRingOuter = makeRingRibbon(2.26, 0.085, 0.21, 7, 2.1, 0.08);
    this.haloRingInner = makeRingRibbon(1.48, 0.072, 0.12, 6, 4.3, -0.12);

    this.haloGroup.add(this.haloRingMain, this.haloRingOuter, this.haloRingInner);
    this.haloGroup.scale.setScalar(0.001);
    this.splashGroup.add(this.haloGroup);
  }

  /**
   * Builds 6 beveled 3D fresh Valencia orange slices that sweep into layered orbit
   * matching the reference video t=11s–15s!
   */
  buildOrangeSlices() {
    this.sliceGroup = new THREE.Group();
    this.stageGroup.add(this.sliceGroup);

    this.sliceFaceMaterials = [];
    const rindTex = createOrangeRindTexture();
    const rindMat = new THREE.MeshStandardMaterial({
      map: rindTex,
      roughness: 0.62,
      metalness: 0.0,
      color: 0xff8a1a,
    });

    // Target orbital placements around bottle (matching t=12s–14s depth composition)
    this.sliceConfigs = [
      { pos: [-3.1, 0.85, -1.2], rot: [0.35, 0.52, -0.2], scale: 1.05, spin: 0.28, phase: 0.0 },
      { pos: [2.85, 1.45, -1.8], rot: [0.88, -0.45, 0.3], scale: 0.96, spin: -0.24, phase: 1.1 },
      { pos: [3.2, -1.1, 0.45], rot: [0.22, -0.58, 0.18], scale: 1.18, spin: 0.21, phase: 2.3 },
      { pos: [-2.95, -1.35, 0.6], rot: [-0.28, 0.62, 0.34], scale: 1.08, spin: -0.31, phase: 3.4 },
      { pos: [-1.55, 2.05, -2.5], rot: [0.55, 0.25, -0.42], scale: 0.78, spin: 0.18, phase: 4.5 },
      { pos: [1.55, -2.2, 2.05], rot: [-0.18, -0.3, 0.2], scale: 0.9, spin: 0.25, phase: 5.2 },
    ];

    this.sliceMeshes = this.sliceConfigs.map((cfg, idx) => {
      const tex = createOrangeSliceTexture(idx);
      const faceMat = new THREE.MeshStandardMaterial({
        map: tex,
        emissive: new THREE.Color(0xff7700),
        emissiveMap: tex,
        emissiveIntensity: 0.26,
        roughness: 0.28,
        metalness: 0.0,
        transparent: true,
        alphaTest: 0.08,
      });
      this.sliceFaceMaterials.push(faceMat);

      // Thin solid cylinder disc: [side rind, top face, bottom face]
      const geo = new THREE.CylinderGeometry(0.95, 0.95, 0.16, 48, 1);
      const mesh = new THREE.Mesh(geo, [rindMat, faceMat, faceMat]);
      mesh.rotation.x = Math.PI / 2;
      const wrapper = new THREE.Group();
      wrapper.add(mesh);
      wrapper.scale.setScalar(0.001);
      wrapper.userData = { cfg };
      this.sliceGroup.add(wrapper);
      return wrapper;
    });
  }

  /**
   * Optional upgrade: swap procedural slice face texture with real studio photo texture.
   */
  setSliceImageTexture(url) {
    const loader = new THREE.TextureLoader();
    loader.load(url, (tex) => {
      if (this.disposed) return;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      this.externalSliceTex = tex;
      this.sliceFaceMaterials.forEach((mat) => {
        mat.map = tex;
        mat.emissiveMap = tex;
        mat.needsUpdate = true;
      });
    });
  }

  /**
   * Builds instanced glossy juice droplets erupting around the splash & drifting in air.
   */
  buildDroplets() {
    this.dropletCount = this.isMobile ? 70 : 135;
    const dropGeo = new THREE.SphereGeometry(0.068, 10, 10);
    const dropMat = new THREE.MeshPhysicalMaterial({
      color: 0xffa61a,
      emissive: new THREE.Color(0xff6b00),
      emissiveIntensity: 0.45,
      roughness: 0.08,
      clearcoat: 1,
      transparent: true,
      opacity: 0.95,
    });
    this.droplets = new THREE.InstancedMesh(dropGeo, dropMat, this.dropletCount);
    this.dropletData = [];
    this.dummy = new THREE.Object3D();

    for (let i = 0; i < this.dropletCount; i++) {
      const angle = (i / this.dropletCount) * Math.PI * 2 * 5 + Math.random() * 0.6;
      const isCrown = i < this.dropletCount * 0.55;
      const radius = isCrown ? 0.5 + Math.random() * 2.1 : 1.3 + Math.random() * 2.7;
      const height = isCrown ? 1.5 + Math.random() * 2.9 : -1.5 + Math.random() * 3.8;
      this.dropletData.push({
        angle,
        radius,
        height,
        speed: 0.35 + Math.random() * 0.75,
        size: 0.35 + Math.random() * 1.45,
        stretch: 1 + Math.random() * 0.95,
        phase: Math.random() * Math.PI * 2,
      });
    }
    this.stageGroup.add(this.droplets);
  }

  setScrollProgress(p) {
    this.targetProgress = THREE.MathUtils.clamp(p, 0, 1);
  }

  setPointer(nx, ny) {
    this.mouseX = nx;
    this.mouseY = ny;
  }

  // Smooth interpolation helper for stage beats
  band(p, start, end) {
    return THREE.MathUtils.smoothstep(p, start, end);
  }

  applyStage(p, t) {
    const idleFloat = this.reducedMotion ? 0 : Math.sin(t * 1.15) * 0.065;
    const idleTilt = this.reducedMotion ? 0 : Math.sin(t * 0.7) * 0.025;

    // ------------------------------------------------------------------
    // STAGE WEIGHTS matching reference video timestamps
    // ------------------------------------------------------------------
    const revealW = this.band(p, 0.0, 0.16);       // dark silhouette -> amber reveal
    const zoomW = this.band(p, 0.20, 0.44);        // push into neck macro
    const unscrewW = this.band(p, 0.38, 0.54);     // ribbed cap twists up threads
    const launchW = this.band(p, 0.55, 0.67);      // whip pull-back + cap launch
    const splashW = this.band(p, 0.65, 0.79);      // fountain + Saturn halo burst
    const splashFade = this.band(p, 0.87, 0.97);   // splash clears gracefully
    const sliceInW = this.band(p, 0.80, 0.95);     // orange slices sweep into orbit

    const splashActive = Math.max(0, splashW * (1 - splashFade));

    // ------------------------------------------------------------------
    // LIGHTING CHOREOGRAPHY (Noir silhouette -> Glowing Amber -> Studio Gold)
    // ------------------------------------------------------------------
    // Rich warm key & glowing orange backlight visible right from Hero arrival
    const keyStrength = 1.45 + revealW * 1.4 + launchW * 0.45 + sliceInW * 0.5;
    this.keyLight.intensity = keyStrength;
    this.backGlow.intensity = 18 + revealW * 18 + splashActive * 20;
    this.rimRight.intensity = 1.65 + revealW * 1.1 + zoomW * 0.8;
    this.neckSpot.intensity = 8 + zoomW * 16 - launchW * 6;
    this.ambientLight.intensity = 0.36 + revealW * 0.32 + sliceInW * 0.35;
    this.juiceMat.emissiveIntensity = 0.38 + revealW * 0.22 + splashActive * 0.18;

    // ------------------------------------------------------------------
    // CAMERA CHOREOGRAPHY
    // ------------------------------------------------------------------
    const baseDist = this.isMobile ? 11.8 : 9.45;

    // Keyframe camera targets across scroll
    let camX = 0;
    let camY = 0.35;
    let camZ = baseDist;
    let lookY = 0.08;

    // Hero subtle push-in (0.14 -> 0.34)
    const gentlePush = this.band(p, 0.12, 0.34) * (1 - zoomW);
    camZ -= gentlePush * 1.45;
    camY += gentlePush * 0.22;

    // Macro neck close-up (0.34 -> 0.56) — replicates reference t=5.5s–7.0s
    const macroZ = this.isMobile ? 4.2 : 3.25;
    camZ = THREE.MathUtils.lerp(camZ, macroZ, zoomW * (1 - launchW));
    camY = THREE.MathUtils.lerp(camY, 1.88, zoomW * (1 - launchW));
    lookY = THREE.MathUtils.lerp(lookY, 1.66, zoomW * (1 - launchW));

    // Low-angle dramatic pull-back on cap pop (0.56 -> 0.78) — keeps launched cap framed inside viewport!
    const pullZ = this.isMobile ? 12.6 : 10.9;
    const pullActive = launchW * (1 - this.band(p, 0.80, 0.90));
    camZ = THREE.MathUtils.lerp(camZ, pullZ, pullActive);
    camY = THREE.MathUtils.lerp(camY, -0.55, pullActive);
    lookY = THREE.MathUtils.lerp(lookY, 0.98, pullActive);

    // Close-up halo sweep into serene studio settle (0.86 -> 1.0) — ref t=10.5s–14.5s
    const settleZ = this.isMobile ? 11.6 : 9.65;
    const settleActive = this.band(p, 0.85, 1.0);
    camZ = THREE.MathUtils.lerp(camZ, settleZ, settleActive);
    camY = THREE.MathUtils.lerp(camY, 0.22, settleActive);
    lookY = THREE.MathUtils.lerp(lookY, 0.08, settleActive);

    // Subtle pointer parallax (disabled on macro to keep cap centered)
    const parallaxScale = (1 - zoomW * 0.85) * 0.35;
    camX += this.smoothMouseX * parallaxScale;
    camY += -this.smoothMouseY * parallaxScale * 0.6;

    this.camera.position.set(camX, camY, camZ);
    this.camera.lookAt(0, lookY, 0);

    // ------------------------------------------------------------------
    // BOTTLE 3D ROTATION & WEIGHTLESS TILT
    // ------------------------------------------------------------------
    const rotY = p * Math.PI * 2.25 + (this.reducedMotion ? 0 : Math.sin(t * 0.45) * 0.08);
    // Tilt backward slightly during low-angle pull-back so glass base gleams
    const rotX = -pullActive * 0.24 + idleTilt * 0.5;
    const rotZ = Math.sin(p * Math.PI * 2) * 0.045 + idleTilt;
    this.bottleRig.rotation.set(rotX, rotY, rotZ);
    this.bottleRig.position.y = idleFloat - 0.18 + pullActive * 0.08;

    // ------------------------------------------------------------------
    // CAP UNSCREWING & MID-AIR TUMBLE LAUNCH
    // ------------------------------------------------------------------
    const twistLift = unscrewW * 0.34; // rises along glass threads
    const launchLift = Math.pow(launchW, 1.25) * 2.15;
    const capFloat = this.reducedMotion ? 0 : Math.sin(t * 2.2) * 0.08 * launchW;
    this.capGroup.position.set(
      launchW * 0.22,
      1.79 + twistLift + launchLift + capFloat,
      launchW * -0.18
    );
    this.capGroup.rotation.set(
      launchW * 0.62 + Math.sin(t * 1.4) * 0.08 * launchW,
      unscrewW * Math.PI * 2.8 + launchW * 1.5,
      launchW * -0.42
    );
    // Fade cap smoothly far out of frame during serene final citrus orbit
    const capHide = 1 - this.band(p, 0.80, 0.88);
    this.capGroup.visible = capHide > 0.02;
    this.capGroup.scale.setScalar(Math.max(0.001, capHide));

    // Juice meniscus gentle ripple during unscrew & eruption
    const rippleY = 1.56 + splashActive * 0.09 + Math.sin(t * 4.5) * 0.015 * (0.3 + splashActive);
    this.meniscus.position.y = rippleY;

    // ------------------------------------------------------------------
    // FOUNTAIN CROWN & SATURN ORBITAL LIQUID HALO
    // ------------------------------------------------------------------
    if (splashActive > 0.004) {
      this.fountainMesh.visible = true;
      this.tendrilGroup.visible = true;
      this.haloGroup.visible = true;

      const fScaleY = Math.max(0.001, splashActive * 1.08);
      const fScaleXZ = Math.max(0.001, 0.25 + splashActive * 0.88);
      this.fountainMesh.scale.set(fScaleXZ, fScaleY, fScaleXZ);
      this.fountainMesh.rotation.y = t * 0.65 + p * 8.0;

      this.tendrilGroup.scale.setScalar(Math.max(0.001, splashActive * 1.05));
      this.tendrilGroup.rotation.y = -t * 0.45 + p * 6.0;

      const hScale = Math.max(0.001, splashActive * (this.isMobile ? 0.86 : 1.06));
      this.haloGroup.scale.setScalar(hScale);
      this.haloRingMain.rotation.z = t * 0.85 + p * 10.0;
      this.haloRingOuter.rotation.z = -t * 0.62 - p * 8.0;
      this.haloRingInner.rotation.z = t * 1.15 + p * 12.0;
      this.haloGroup.rotation.set(
        0.30 + Math.sin(p * Math.PI) * 0.14,
        0,
        -0.14 + Math.cos(t * 0.8) * 0.05
      );
    } else {
      this.fountainMesh.visible = false;
      this.tendrilGroup.visible = false;
      this.haloGroup.visible = false;
    }

    // ------------------------------------------------------------------
    // ORBITING BACKLIT ORANGE SLICES (depth-layered equilibrium)
    // ------------------------------------------------------------------
    const orbitAngle = t * 0.12 * (this.reducedMotion ? 0 : 1);
    const sliceMobileScale = this.isMobile ? 0.68 : 1.0;

    this.sliceMeshes.forEach((wrapper) => {
      const { cfg } = wrapper.userData;
      if (sliceInW < 0.005) {
        wrapper.visible = false;
        return;
      }
      wrapper.visible = true;
      const e = THREE.MathUtils.smoothstep(sliceInW, 0, 1);
      // Fly inward from slightly wider outer ring to crisp final orbit
      const radialBoost = 1 + (1 - e) * 0.65;
      const bob = this.reducedMotion ? 0 : Math.sin(t * 1.2 + cfg.phase) * 0.18;

      wrapper.position.set(
        cfg.pos[0] * radialBoost * (this.isMobile ? 0.72 : 1.0),
        cfg.pos[1] * radialBoost + bob,
        cfg.pos[2]
      );
      wrapper.rotation.set(
        cfg.rot[0] + Math.sin(t * 0.6 + cfg.phase) * 0.12,
        cfg.rot[1] + orbitAngle * (cfg.spin > 0 ? 1 : -1),
        cfg.rot[2] + (this.reducedMotion ? 0 : t * cfg.spin)
      );
      wrapper.scale.setScalar(Math.max(0.001, e * cfg.scale * sliceMobileScale));
    });

    // ------------------------------------------------------------------
    // INSTANCED FLYING GOLDEN DROPLETS
    // ------------------------------------------------------------------
    const dropVis = Math.max(splashActive, sliceInW * 0.65);
    this.droplets.visible = dropVis > 0.01;
    if (this.droplets.visible) {
      for (let i = 0; i < this.dropletCount; i++) {
        const d = this.dropletData[i];
        const a = d.angle + t * d.speed * 0.45 + p * 5.0;
        const spread = 0.35 + splashActive * 0.95 + sliceInW * 0.35;
        const r = d.radius * spread;
        const y = d.height + Math.sin(t * d.speed + d.phase) * 0.25 - (1 - dropVis) * 0.8;
        this.dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        this.dummy.rotation.set(a, t * 0.8, d.phase);
        const s = d.size * dropVis;
        this.dummy.scale.set(s, s * (1 + splashActive * (d.stretch - 1)), s);
        this.dummy.updateMatrix();
        this.droplets.setMatrixAt(i, this.dummy.matrix);
      }
      this.droplets.instanceMatrix.needsUpdate = true;
    }
  }

  render() {
    if (this.disposed) return;
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.time += dt;

    // Silky inertia smoothing
    this.scrollProgress = THREE.MathUtils.lerp(this.scrollProgress, this.targetProgress, 0.12);
    this.smoothMouseX = THREE.MathUtils.lerp(this.smoothMouseX, this.mouseX, 0.07);
    this.smoothMouseY = THREE.MathUtils.lerp(this.smoothMouseY, this.mouseY, 0.07);

    this.applyStage(this.scrollProgress, this.time);
    this.renderer.render(this.scene, this.camera);
  }

  resize() {
    if (this.disposed) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.isMobile = w < 768;
    this.camera.fov = this.isMobile ? 42 : 34;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.5 : 2));
    this.renderer.setSize(w, h, false);
  }

  dispose() {
    this.disposed = true;
    this.scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m.map) m.map.dispose();
          if (m.bumpMap) m.bumpMap.dispose();
          if (m.emissiveMap) m.emissiveMap.dispose();
          m.dispose();
        });
      }
    });
    if (this.envTexture) this.envTexture.dispose();
    if (this.externalSliceTex) this.externalSliceTex.dispose();
    this.renderer.dispose();
  }
}
