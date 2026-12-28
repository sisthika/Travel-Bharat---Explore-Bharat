import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Box, RotateCcw, SlidersHorizontal, Sun, X } from 'lucide-react';

export type MonumentId = 'taj-mahal' | 'hawa-mahal' | 'konark-wheel';

interface MonumentMeta {
  id: MonumentId;
  title: string;
  region: string;
  regionSlug: string;
  materialNote: string;
  yearNote: string;
  description: string;
}

export const MONUMENTS: MonumentMeta[] = [
  {
    id: 'taj-mahal',
    title: 'Taj Mahal Mausoleum',
    region: 'Agra, Uttar Pradesh',
    regionSlug: 'uttar-pradesh',
    materialNote: 'Makrana white marble & sandstone plinth',
    yearNote: '1632–1653',
    description:
      'Symmetrical Mughal marble mausoleum with onion dome, four corner chhatris, and slender minarets reflected over a charbagh water basin.',
  },
  {
    id: 'hawa-mahal',
    title: 'Hawa Mahal Facade',
    region: 'Jaipur, Rajasthan',
    regionSlug: 'rajasthan',
    materialNote: 'Pink & red Rajasthani sandstone',
    yearNote: '1799',
    description:
      'Five-storey honeycomb palace screen crowned by curved bangla roofs and arched jharokha windows designed to funnel desert breezes.',
  },
  {
    id: 'konark-wheel',
    title: 'Konark Chariot Wheel',
    region: 'Puri, Odisha',
    regionSlug: 'odisha',
    materialNote: 'Carved khondalite stone',
    yearNote: '13th Century',
    description:
      'Monumental sundial chariot wheel sculpted with eight primary spokes, lotus hub medallion, and rhythmic rim carvings.',
  },
];

function createStoneTexture(
  baseHex: string,
  grainHex: string,
  veinHex: string,
  maxAnisotropy: number,
  seedOffset: number,
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    // Subtle stone grain
    ctx.fillStyle = grainHex;
    for (let i = 0; i < 900; i += 1) {
      const x = ((i * 73 + seedOffset * 29) % size);
      const y = ((i * 137 + seedOffset * 53) % size);
      const w = 1 + (i % 3);
      ctx.globalAlpha = 0.08 + ((i % 5) * 0.02);
      ctx.fillRect(x, y, w, 1);
    }

    // Fine masonry joints / marble veins
    ctx.strokeStyle = veinHex;
    ctx.globalAlpha = 0.14;
    ctx.lineWidth = 1;
    for (let y = 32; y < size; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.08;
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      const startY = ((i * 41 + seedOffset * 17) % size);
      ctx.moveTo(0, startY);
      ctx.bezierCurveTo(size * 0.35, startY + 12, size * 0.65, startY - 10, size, startY + 6);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = Math.min(4, maxAnisotropy);
  return tex;
}

function buildTajMahalGroup(maxAnisotropy: number): THREE.Group {
  const group = new THREE.Group();
  const marbleTex = createStoneTexture('#F3EEE6', '#DCD3C6', '#B9AE9E', maxAnisotropy, 1);
  const sandstoneTex = createStoneTexture('#9A5B4B', '#7B4235', '#5C2F26', maxAnisotropy, 2);

  const marble = new THREE.MeshStandardMaterial({
    map: marbleTex,
    roughness: 0.42,
    metalness: 0.04,
  });
  const sandstone = new THREE.MeshStandardMaterial({
    map: sandstoneTex,
    roughness: 0.82,
    metalness: 0.0,
  });
  const gold = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    roughness: 0.28,
    metalness: 0.85,
  });
  const water = new THREE.MeshStandardMaterial({
    color: 0x4b6172,
    roughness: 0.14,
    metalness: 0.15,
  });

  // Lower sandstone terrace
  const base = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.35, 9.6), sandstone);
  base.position.y = 0.175;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // Upper marble plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.45, 7.2), marble);
  plinth.position.y = 0.575;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  // Main mausoleum chamber
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.2, 3.4), marble);
  body.position.y = 1.9;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Recessed iwans (archways)
  const archMat = new THREE.MeshStandardMaterial({ color: 0x2f2926, roughness: 0.9 });
  const frontArch = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.55, 0.16), archMat);
  frontArch.position.set(0, 1.65, 1.66);
  group.add(frontArch);
  const backArch = frontArch.clone();
  backArch.position.z = -1.66;
  group.add(backArch);
  const leftArch = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.55, 1.1), archMat);
  leftArch.position.set(-1.66, 1.65, 0);
  group.add(leftArch);
  const rightArch = leftArch.clone();
  rightArch.position.x = 1.66;
  group.add(rightArch);

  // Drum & central bulbous onion dome (LatheGeometry)
  const domePts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.92, 0),
    new THREE.Vector2(0.96, 0.5),
    new THREE.Vector2(1.16, 1.15),
    new THREE.Vector2(1.06, 1.72),
    new THREE.Vector2(0.65, 2.22),
    new THREE.Vector2(0.24, 2.52),
    new THREE.Vector2(0.02, 2.66),
  ];
  const dome = new THREE.Mesh(new THREE.LatheGeometry(domePts, 32), marble);
  dome.position.y = 3.0;
  dome.castShadow = true;
  group.add(dome);

  // Golden finial spire
  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.06, 0.72, 12), gold);
  finial.position.y = 5.95;
  group.add(finial);

  // 4 corner roof chhatris
  const chhatriOffsets = [
    [-1.12, -1.12],
    [1.12, -1.12],
    [-1.12, 1.12],
    [1.12, 1.12],
  ];
  for (const [cx, cz] of chhatriOffsets) {
    const chDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.45, 12), marble);
    chDrum.position.set(cx, 3.22, cz);
    chDrum.castShadow = true;
    group.add(chDrum);
    const chDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
      marble,
    );
    chDome.position.set(cx, 3.45, cz);
    chDome.castShadow = true;
    group.add(chDome);
  }

  // 4 corner minarets
  const minaretOffsets = [
    [-3.15, -3.15],
    [3.15, -3.15],
    [-3.15, 3.15],
    [3.15, 3.15],
  ];
  for (const [mx, mz] of minaretOffsets) {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 3.3, 14), marble);
    shaft.position.set(mx, 2.45, mz);
    shaft.castShadow = true;
    group.add(shaft);
    for (const ry of [1.75, 2.85, 3.9]) {
      const balcony = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.24, 0.09, 14), marble);
      balcony.position.set(mx, ry, mz);
      group.add(balcony);
    }
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), marble);
    cap.position.set(mx, 4.18, mz);
    group.add(cap);
  }

  // Charbagh reflecting pool in front
  const poolBorder = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.14, 4.2), marble);
  poolBorder.position.set(0, 0.07, 6.2);
  poolBorder.receiveShadow = true;
  group.add(poolBorder);

  const poolWater = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.16, 3.8), water);
  poolWater.position.set(0, 0.08, 6.2);
  group.add(poolWater);

  group.position.set(0, 0, -0.8);
  return group;
}

function buildHawaMahalGroup(maxAnisotropy: number): THREE.Group {
  const group = new THREE.Group();
  const pinkTex = createStoneTexture('#C67668', '#A5574B', '#E9C6B8', maxAnisotropy, 3);
  const creamTex = createStoneTexture('#F1E5D5', '#D6C4AE', '#B69E87', maxAnisotropy, 4);

  const pinkStone = new THREE.MeshStandardMaterial({
    map: pinkTex,
    roughness: 0.78,
    metalness: 0.0,
  });
  const trimStone = new THREE.MeshStandardMaterial({
    map: creamTex,
    roughness: 0.65,
    metalness: 0.0,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x3f2429,
    roughness: 0.35,
    metalness: 0.25,
  });
  const gold = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    roughness: 0.3,
    metalness: 0.85,
  });

  // Ground plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.45, 3.0), pinkStone);
  plinth.position.y = 0.225;
  plinth.receiveShadow = true;
  group.add(plinth);

  // Five stepped palace storeys
  const tiers = [
    { w: 7.4, h: 1.35, d: 2.0, y: 1.12, bays: 7 },
    { w: 6.8, h: 1.25, d: 1.8, y: 2.42, bays: 7 },
    { w: 5.9, h: 1.15, d: 1.55, y: 3.62, bays: 5 },
    { w: 4.5, h: 1.0, d: 1.3, y: 4.69, bays: 3 },
    { w: 2.6, h: 0.9, d: 1.1, y: 5.64, bays: 1 },
  ];

  for (const tier of tiers) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(tier.w, tier.h, tier.d), pinkStone);
    wall.position.y = tier.y;
    wall.castShadow = true;
    wall.receiveShadow = true;
    group.add(wall);

    // Cream sandstone cornice ledge
    const cornice = new THREE.Mesh(
      new THREE.BoxGeometry(tier.w + 0.22, 0.12, tier.d + 0.24),
      trimStone,
    );
    cornice.position.y = tier.y + tier.h / 2 + 0.04;
    group.add(cornice);

    // Projecting jharokha bays
    const spacing = tier.w / (tier.bays + 0.4);
    for (let i = 0; i < tier.bays; i += 1) {
      const bx = (i - (tier.bays - 1) / 2) * spacing;
      const bay = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.26, tier.h * 0.78, 8),
        pinkStone,
      );
      bay.position.set(bx, tier.y, tier.d / 2 + 0.14);
      bay.castShadow = true;
      group.add(bay);

      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.22, tier.h * 0.42, 0.08), glassMat);
      pane.position.set(bx, tier.y, tier.d / 2 + 0.36);
      group.add(pane);

      const canopy = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.48),
        trimStone,
      );
      canopy.position.set(bx, tier.y + tier.h * 0.36, tier.d / 2 + 0.14);
      group.add(canopy);
    }
  }

  // Crowned bangla pavilion roof
  const crown = new THREE.Mesh(
    new THREE.SphereGeometry(0.85, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    trimStone,
  );
  crown.scale.set(1.5, 0.75, 0.9);
  crown.position.set(0, 6.1, 0);
  crown.castShadow = true;
  group.add(crown);

  for (const fx of [-0.45, 0, 0.45]) {
    const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.04, 0.45, 8), gold);
    finial.position.set(fx, 6.82, 0);
    group.add(finial);
  }

  return group;
}

function buildKonarkWheelGroup(maxAnisotropy: number): THREE.Group {
  const group = new THREE.Group();
  const stoneTex = createStoneTexture('#8E7A66', '#695848', '#4A3C31', maxAnisotropy, 5);
  const darkTex = createStoneTexture('#5F5043', '#42362C', '#2E251E', maxAnisotropy, 6);

  const stone = new THREE.MeshStandardMaterial({
    map: stoneTex,
    roughness: 0.85,
    metalness: 0.04,
  });
  const darkStone = new THREE.MeshStandardMaterial({
    map: darkTex,
    roughness: 0.9,
    metalness: 0.02,
  });
  const bronzeAccent = new THREE.MeshStandardMaterial({
    color: 0xa68344,
    roughness: 0.42,
    metalness: 0.6,
  });

  // Temple base pedestal wall
  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.0, 2.0), darkStone);
  pedestal.position.y = 0.5;
  pedestal.receiveShadow = true;
  group.add(pedestal);

  const backing = new THREE.Mesh(new THREE.BoxGeometry(6.4, 5.2, 0.7), darkStone);
  backing.position.set(0, 3.3, -0.58);
  backing.castShadow = true;
  backing.receiveShadow = true;
  group.add(backing);

  const wheel = new THREE.Group();
  wheel.position.set(0, 3.15, 0.08);

  // Outer carved rim
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.34, 20, 48), stone);
  rim.castShadow = true;
  wheel.add(rim);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.12, 12, 48), bronzeAccent);
  wheel.add(innerRing);

  // 8 primary carved spokes + 8 secondary slender spokes
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 3.6, 12), stone);
    spoke.rotation.z = angle;
    spoke.castShadow = true;
    wheel.add(spoke);

    const medallion = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.22, 16), bronzeAccent);
    medallion.rotation.x = Math.PI / 2;
    medallion.position.set(Math.cos(angle) * 1.15, Math.sin(angle) * 1.15, 0.06);
    wheel.add(medallion);

    const minorAngle = angle + Math.PI / 8;
    const minorSpoke = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 3.4, 8), darkStone);
    minorSpoke.rotation.z = minorAngle;
    wheel.add(minorSpoke);

    // Outer rim beads
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), bronzeAccent);
    bead.position.set(Math.cos(angle) * 2.15, Math.sin(angle) * 2.15, 0.32);
    wheel.add(bead);
  }

  // Central carved axle hub
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.68, 0.68, 24), stone);
  hub.rotation.x = Math.PI / 2;
  hub.castShadow = true;
  wheel.add(hub);

  const hubCap = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 0.35, 16), bronzeAccent);
  hubCap.rotation.x = Math.PI / 2;
  hubCap.position.z = 0.42;
  wheel.add(hubCap);

  group.add(wheel);
  return group;
}

interface MonumentShowcase3DProps {
  initialMonument?: MonumentId;
  onClose?: () => void;
  onOpenRegion?: (slug: string) => void;
  compact?: boolean;
}

export function MonumentShowcase3D({
  initialMonument = 'taj-mahal',
  onClose,
  onOpenRegion,
  compact = false,
}: MonumentShowcase3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [selected, setSelected] = useState<MonumentId>(initialMonument);
  const [lightingMode, setLightingMode] = useState<'dawn' | 'noon' | 'dusk'>('dawn');
  const [dockOpen, setDockOpen] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);
  const resetViewRef = useRef<(() => void) | null>(null);

  const activeMeta = MONUMENTS.find((m) => m.id === selected) ?? MONUMENTS[0];

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'default' });
    } catch {
      setWebglError('Interactive 3D rendering is unavailable in this browser context.');
      return;
    }

    setWebglError(null);
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 360);

    const gl = renderer.getContext();
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const gpuStr = debugInfo ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)) : '';
    const isSoftwareGl = /swiftshader|llvmpipe|software/i.test(gpuStr);

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const skyPalettes = {
      dawn: { bg: 0xeadfd2, fog: 0xeadfd2, keyColor: 0xffd7ab, keyInt: 2.3, keyPos: [9, 10, 8] as const, hemiSky: 0xaabed0, hemiGround: 0x876b53, hemiInt: 0.72 },
      noon: { bg: 0xdce6ee, fog: 0xdce6ee, keyColor: 0xfff8eb, keyInt: 2.5, keyPos: [5, 16, 10] as const, hemiSky: 0xc2d5e5, hemiGround: 0x8c7b67, hemiInt: 0.85 },
      dusk: { bg: 0xd5c0b8, fog: 0xd5c0b8, keyColor: 0xf4a97c, keyInt: 2.1, keyPos: [-10, 7, 7] as const, hemiSky: 0x6f7c91, hemiGround: 0x4f3a36, hemiInt: 0.65 },
    };
    const palette = skyPalettes[lightingMode];
    scene.background = new THREE.Color(palette.bg);
    scene.fog = new THREE.Fog(palette.fog, 16, 42);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.65;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    const camPreset =
      selected === 'konark-wheel'
        ? new THREE.Vector3(0.5, 4.2, 10.2)
        : selected === 'hawa-mahal'
          ? new THREE.Vector3(7.6, 5.2, 11.2)
          : new THREE.Vector3(9.4, 5.8, 12.6);
    camera.position.copy(camPreset);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4.5;
    controls.maxDistance = 22;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.target.set(0, selected === 'taj-mahal' ? 2.2 : 2.9, 0);
    controls.update();

    const hemi = new THREE.HemisphereLight(palette.hemiSky, palette.hemiGround, palette.hemiInt);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(palette.keyColor, palette.keyInt);
    key.position.set(palette.keyPos[0], palette.keyPos[1], palette.keyPos[2]);
    key.castShadow = !isSoftwareGl;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 36;
    key.shadow.camera.left = -9;
    key.shadow.camera.right = 9;
    key.shadow.camera.top = 9;
    key.shadow.camera.bottom = -9;
    key.shadow.bias = -0.0005;
    scene.add(key);

    // Subtle courtyard ground plane
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(28, 48),
      new THREE.MeshStandardMaterial({ color: 0xddd2c2, roughness: 0.96, metalness: 0.0 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const modelGroup =
      selected === 'hawa-mahal'
        ? buildHawaMahalGroup(maxAnisotropy)
        : selected === 'konark-wheel'
          ? buildKonarkWheelGroup(maxAnisotropy)
          : buildTajMahalGroup(maxAnisotropy);
    scene.add(modelGroup);

    // Coalesced on-demand render loop (friendly to software WebGL)
    let rafId = 0;
    let disposed = false;
    const renderFrame = () => {
      rafId = 0;
      if (disposed) return;
      renderer.render(scene, camera);
    };
    const requestRender = () => {
      if (!rafId && !disposed) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    controls.addEventListener('change', requestRender);
    resetViewRef.current = () => {
      camera.position.copy(camPreset);
      controls.target.set(0, selected === 'taj-mahal' ? 2.2 : 2.9, 0);
      controls.update();
      requestRender();
    };

    const onResize = () => {
      if (!container || disposed) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 360);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);
    requestRender();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      envTarget.dispose();
      pmrem.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
    };
  }, [selected, lightingMode]);

  return (
    <div
      className={`relative w-full ${
        compact ? 'h-[440px]' : 'h-[78vh] min-h-[480px] max-h-[720px]'
      } rounded-sm overflow-hidden border border-outline-variant bg-[#eadfd2]`}
    >
      {webglError ? (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center gap-2 bg-surface-container">
          <Box className="w-6 h-6 text-primary" aria-hidden="true" />
          <p className="font-headline text-[20px] text-on-surface">3D Viewer Unavailable</p>
          <p className="font-body text-[14px] text-on-surface-variant max-w-md">{webglError}</p>
        </div>
      ) : (
        <div ref={mountRef} className="w-full h-full" />
      )}

      {/* Minimal top-left editorial plaque */}
      <div className="absolute top-4 left-4 max-w-xs bg-[#FAF7F1]/92 border border-outline-variant rounded-sm px-4 py-3 pointer-events-auto">
        <div className="font-label text-[11px] font-semibold text-primary">
          Interactive 3D Study · {activeMeta.yearNote}
        </div>
        <h3 className="font-headline text-[20px] leading-snug font-medium text-on-surface mt-0.5">
          {activeMeta.title}
        </h3>
        <p className="font-body text-[12px] text-on-surface-variant mt-1">
          {activeMeta.region}
        </p>
      </div>

      {/* Top-right controls */}
      <div className="absolute top-4 right-4 flex items-center gap-2">
        <button
          type="button"
          onClick={() => resetViewRef.current?.()}
          aria-label="Reset camera view"
          className="inline-flex items-center justify-center w-9 h-9 rounded-sm border border-outline-variant bg-[#FAF7F1]/92 text-on-surface hover:border-primary cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
        </button>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close 3D showcase"
            className="inline-flex items-center justify-center w-9 h-9 rounded-sm border border-outline-variant bg-[#FAF7F1]/92 text-on-surface hover:border-primary cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Collapsible bottom control dock (solid surface, no backdrop-filter over WebGL) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-2xl flex flex-col items-center gap-2">
        {dockOpen && (
          <div className="w-full bg-[#FAF7F1] border border-outline-variant rounded-sm p-4 flex flex-col gap-3">
            <p className="font-body text-[13px] leading-relaxed text-on-surface-variant">
              {activeMeta.description} <span className="text-on-surface font-medium">Materials:</span>{' '}
              {activeMeta.materialNote}.
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-outline-variant">
              <div className="flex items-center gap-1.5" role="group" aria-label="Lighting mood">
                <Sun className="w-3.5 h-3.5 text-tertiary mr-1" aria-hidden="true" />
                {(['dawn', 'noon', 'dusk'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={lightingMode === mode}
                    onClick={() => setLightingMode(mode)}
                    className={`px-3 py-1 rounded-sm font-label text-[12px] font-semibold capitalize border cursor-pointer ${
                      lightingMode === mode
                        ? 'border-primary bg-primary text-on-primary'
                        : 'border-outline-variant bg-surface text-on-surface hover:border-primary'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
              {onOpenRegion && (
                <button
                  type="button"
                  onClick={() => onOpenRegion(activeMeta.regionSlug)}
                  className="font-label text-[12px] font-semibold text-primary hover:underline cursor-pointer"
                >
                  Open {activeMeta.region.split(',').pop()?.trim()} Dossier →
                </button>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-1.5 bg-[#FAF7F1] border border-outline-variant rounded-sm px-2.5 py-2">
          {MONUMENTS.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={selected === m.id}
              onClick={() => setSelected(m.id)}
              className={`px-3 py-1.5 rounded-sm font-label text-[12px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                selected === m.id
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface hover:bg-surface-container'
              }`}
            >
              {m.id === 'taj-mahal'
                ? 'Taj Mahal'
                : m.id === 'hawa-mahal'
                  ? 'Hawa Mahal'
                  : 'Konark Wheel'}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setDockOpen((prev) => !prev)}
            aria-expanded={dockOpen}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-outline-variant font-label text-[12px] font-semibold text-on-surface hover:border-primary cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{dockOpen ? 'Hide Controls' : 'Lighting & Notes'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
