import * as THREE from 'three';
import { finalize, loft, type InsectModel, type Section } from './kit';

let cachedFrogSkinMap: THREE.CanvasTexture | null = null;
let cachedFrogBumpMap: THREE.CanvasTexture | null = null;

function getFrogSkinTextures(): { map: THREE.CanvasTexture | null; bumpMap: THREE.CanvasTexture | null } {
  if (cachedFrogSkinMap && cachedFrogBumpMap) {
    return { map: cachedFrogSkinMap, bumpMap: cachedFrogBumpMap };
  }
  if (typeof document === 'undefined') return { map: null, bumpMap: null };

  const size = 256;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const colCtx = colCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext('2d');

  if (!colCtx || !bumpCtx) return { map: null, bumpMap: null };

  const grad = colCtx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#3f7f2f');
  grad.addColorStop(0.55, '#599d3b');
  grad.addColorStop(1, '#b6cf78');
  colCtx.fillStyle = grad;
  colCtx.fillRect(0, 0, size, size);

  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, size, size);

  // Bintik organik kulit amfibi deterministik
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 85; i++) {
    const x = rand() * size;
    const y = rand() * size * 0.78;
    const r = 3 + rand() * 9;
    colCtx.fillStyle = rand() > 0.35 ? 'rgba(30, 66, 22, 0.38)' : 'rgba(132, 186, 72, 0.35)';
    colCtx.beginPath();
    colCtx.ellipse(x, y, r * 1.2, r * 0.85, rand() * Math.PI, 0, Math.PI * 2);
    colCtx.fill();

    bumpCtx.fillStyle = 'rgba(220, 220, 220, 0.45)';
    bumpCtx.beginPath();
    bumpCtx.arc(x, y, r * 0.5, 0, Math.PI * 2);
    bumpCtx.fill();
  }

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  cachedFrogSkinMap = map;
  cachedFrogBumpMap = bumpMap;
  return { map, bumpMap };
}

function amphibianSkinMaterial(tint = '#ffffff', clearcoat = 0.78, roughness = 0.32): THREE.MeshPhysicalMaterial {
  const { map, bumpMap } = getFrogSkinTextures();
  return new THREE.MeshPhysicalMaterial({
    color: tint,
    map,
    bumpMap,
    bumpScale: 0.015,
    roughness,
    metalness: 0.02,
    clearcoat,
    clearcoatRoughness: 0.16,
    sheen: 0.15,
    sheenColor: new THREE.Color('#d9f99d'),
  });
}

function bellyMaterial(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: '#d9e8a6',
    roughness: 0.42,
    metalness: 0.0,
    clearcoat: 0.45,
    clearcoatRoughness: 0.25,
  });
}

function buildFrogEye(side: 1 | -1, scale = 1): THREE.Group {
  const eyeGroup = new THREE.Group();

  const lidMat = amphibianSkinMaterial('#8ed05c', 0.7, 0.35);
  const irisMat = new THREE.MeshPhysicalMaterial({
    color: '#f59e0b',
    roughness: 0.12,
    metalness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });
  const pupilMat = new THREE.MeshPhysicalMaterial({
    color: '#0b0f19',
    roughness: 0.08,
    clearcoat: 1.0,
  });

  const socket = new THREE.Mesh(new THREE.SphereGeometry(0.145 * scale, 20, 16), lidMat);
  socket.scale.set(1.05, 0.92, 0.95);
  eyeGroup.add(socket);

  const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.115 * scale, 20, 16), irisMat);
  eyeball.position.set(0.03 * scale, 0.02 * scale, side * 0.045 * scale);
  eyeGroup.add(eyeball);

  const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.062 * scale, 16, 12), pupilMat);
  pupil.scale.set(1.25, 0.52, 0.7);
  pupil.position.set(0.095 * scale, 0.025 * scale, side * 0.095 * scale);
  eyeGroup.add(pupil);

  return eyeGroup;
}

function buildTubeLimb(
  points: THREE.Vector3[],
  radii: number[],
  material: THREE.Material,
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points);
  const steps = 18;
  const sections: Section[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const at = curve.getPoint(t);
    const idx = t * (radii.length - 1);
    const lo = Math.floor(idx);
    const hi = Math.min(radii.length - 1, lo + 1);
    const r = THREE.MathUtils.lerp(radii[lo], radii[hi], idx - lo);
    sections.push({ at, ry: r, rz: r * 0.92 });
  }
  const mesh = new THREE.Mesh(loft(sections, 14), material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function buildLilyPad(radius = 1.65): THREE.Mesh {
  const shape = new THREE.Shape();
  const segments = 48;
  for (let i = 0; i <= segments; i++) {
    const a = 0.22 + (i / segments) * (Math.PI * 2 - 0.44);
    const wave = 1 + Math.sin(a * 6) * 0.025;
    const x = Math.cos(a) * radius * wave;
    const y = Math.sin(a) * radius * wave;
    if (i === 0) shape.moveTo(0, 0);
    shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  geo.rotateX(-Math.PI / 2);

  const mat = new THREE.MeshPhysicalMaterial({
    color: '#2e7d32',
    roughness: 0.42,
    clearcoat: 0.35,
    clearcoatRoughness: 0.3,
  });
  const pad = new THREE.Mesh(geo, mat);
  pad.receiveShadow = true;
  return pad;
}

/** Tahap 1: Telur Katak (gugusan telur jeli di permukaan air/daun teratai) */
export function buildFrogEgg(): InsectModel {
  const root = new THREE.Group();
  const pad = buildLilyPad(1.25);
  pad.position.set(0, -0.05, 0);
  root.add(pad);

  const jellyMat = new THREE.MeshPhysicalMaterial({
    color: '#bae6fd',
    roughness: 0.06,
    metalness: 0.04,
    transparent: true,
    opacity: 0.56,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    depthWrite: false,
  });
  const embryoMat = new THREE.MeshPhysicalMaterial({
    color: '#1e293b',
    roughness: 0.35,
    clearcoat: 0.6,
  });

  const coords: [number, number, number][] = [
    [0, 0.14, 0],
    [0.24, 0.12, 0.14],
    [-0.25, 0.13, 0.12],
    [0.14, 0.12, -0.24],
    [-0.18, 0.12, -0.2],
    [0.42, 0.1, -0.06],
    [-0.4, 0.1, -0.04],
    [0.04, 0.3, 0.05],
    [-0.12, 0.28, -0.08],
    [0.2, 0.27, -0.1],
    [0.0, 0.12, 0.34],
    [-0.08, 0.11, -0.4],
  ];

  const jellyGeo = new THREE.SphereGeometry(0.16, 18, 14);
  const embryoGeo = new THREE.SphereGeometry(0.062, 14, 12);

  coords.forEach(([x, y, z], i) => {
    const cluster = new THREE.Group();
    cluster.position.set(x, y, z);
    const scale = 0.9 + (i % 3) * 0.08;
    cluster.scale.setScalar(scale);

    const embryo = new THREE.Mesh(embryoGeo, embryoMat);
    embryo.position.set(0, 0.01, 0);
    cluster.add(embryo);

    const jelly = new THREE.Mesh(jellyGeo, jellyMat);
    cluster.add(jelly);
    root.add(cluster);
  });

  return finalize(root, {
    telur: new THREE.Vector3(0, 0.32, 0),
    habitat: new THREE.Vector3(0.65, 0.04, 0.35),
  });
}

function buildTadpoleBase(withHindLegs: boolean): InsectModel {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: '#3f5236',
    roughness: 0.28,
    metalness: 0.04,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });
  const finMat = new THREE.MeshPhysicalMaterial({
    color: '#8ba87a',
    roughness: 0.32,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    clearcoat: 0.6,
  });

  // Tubuh + pangkal ekor organik via loft()
  const bodySections: Section[] = [
    { at: new THREE.Vector3(0.75, 0.02, 0), ry: 0.08, rz: 0.11 },
    { at: new THREE.Vector3(0.58, 0.04, 0), ry: 0.22, rz: 0.27 },
    { at: new THREE.Vector3(0.32, 0.05, 0), ry: 0.28, rz: 0.33 },
    { at: new THREE.Vector3(0.0, 0.03, 0), ry: 0.24, rz: 0.28 },
    { at: new THREE.Vector3(-0.32, 0.01, 0), ry: 0.14, rz: 0.14 },
    { at: new THREE.Vector3(-0.78, 0.0, 0), ry: 0.075, rz: 0.055 },
    { at: new THREE.Vector3(-1.32, 0.0, 0), ry: 0.038, rz: 0.028 },
    { at: new THREE.Vector3(-1.72, 0.0, 0), ry: 0.012, rz: 0.01 },
  ];
  const body = new THREE.Mesh(loft(bodySections, 22), skinMat);
  body.castShadow = true;
  body.receiveShadow = true;
  root.add(body);

  // Sirip ekor tipis melengkung
  const finShape = new THREE.Shape();
  finShape.moveTo(-0.22, 0.09);
  finShape.quadraticCurveTo(-0.85, 0.34, -1.65, 0.09);
  finShape.quadraticCurveTo(-1.82, 0.0, -1.65, -0.09);
  finShape.quadraticCurveTo(-0.85, -0.32, -0.22, -0.08);
  finShape.closePath();

  const finGeo = new THREE.ShapeGeometry(finShape, 20);
  const fin = new THREE.Mesh(finGeo, finMat);
  fin.castShadow = true;
  root.add(fin);

  // Mata berudu di kiri dan kanan kepala
  const eyeLeft = buildFrogEye(1, 0.42);
  eyeLeft.position.set(0.46, 0.14, 0.19);
  const eyeRight = buildFrogEye(-1, 0.42);
  eyeRight.position.set(0.46, 0.14, -0.19);
  root.add(eyeLeft, eyeRight);

  if (withHindLegs) {
    const legMat = amphibianSkinMaterial('#7cb342', 0.72, 0.34);
    for (const side of [1, -1] as const) {
      const hind = buildTubeLimb(
        [
          new THREE.Vector3(-0.22, -0.05, side * 0.16),
          new THREE.Vector3(-0.42, -0.16, side * 0.32),
          new THREE.Vector3(-0.56, -0.22, side * 0.28),
          new THREE.Vector3(-0.68, -0.25, side * 0.36),
        ],
        [0.08, 0.062, 0.042, 0.025],
        legMat,
      );
      root.add(hind);
    }
  }

  return finalize(root, {
    kepala: new THREE.Vector3(0.45, 0.24, 0),
    ekor: new THREE.Vector3(-1.15, 0.18, 0),
    ...(withHindLegs ? { kaki: new THREE.Vector3(-0.45, -0.18, 0.32) } : {}),
  });
}

/** Tahap 2: Berudu / Kecebong */
export function buildFrogTadpole(): InsectModel {
  return buildTadpoleBase(false);
}

/** Tahap 3: Berudu Berkaki */
export function buildFrogTadpoleLegs(): InsectModel {
  return buildTadpoleBase(true);
}

function buildFrogBody(withShortTail: boolean): InsectModel {
  const root = new THREE.Group();
  const pad = buildLilyPad(withShortTail ? 1.5 : 1.85);
  pad.position.set(-0.08, -0.04, 0);
  root.add(pad);

  const skinMat = amphibianSkinMaterial('#ffffff', 0.78, 0.3);
  const creamMat = bellyMaterial();

  // Tubuh katak organik melengkung duduk siaga (postur khas katak di daun teratai)
  const torsoSections: Section[] = [
    { at: new THREE.Vector3(0.95, 0.44, 0), ry: 0.09, rz: 0.18 },
    { at: new THREE.Vector3(0.74, 0.49, 0), ry: 0.22, rz: 0.36 },
    { at: new THREE.Vector3(0.46, 0.52, 0), ry: 0.31, rz: 0.46 },
    { at: new THREE.Vector3(0.1, 0.48, 0), ry: 0.36, rz: 0.5 },
    { at: new THREE.Vector3(-0.28, 0.38, 0), ry: 0.34, rz: 0.47 },
    { at: new THREE.Vector3(-0.62, 0.27, 0), ry: 0.25, rz: 0.34 },
    { at: new THREE.Vector3(-0.84, 0.2, 0), ry: 0.12, rz: 0.16 },
  ];
  const torso = new THREE.Mesh(loft(torsoSections, 26), skinMat);
  torso.castShadow = true;
  torso.receiveShadow = true;
  root.add(torso);

  // Perut & tenggorokan cerah
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 16), creamMat);
  belly.scale.set(1.5, 0.65, 0.96);
  belly.position.set(0.12, 0.24, 0);
  root.add(belly);

  // Mata menonjol di atas kepala
  const eyeScale = withShortTail ? 0.85 : 1.02;
  const eyeLeft = buildFrogEye(1, eyeScale);
  eyeLeft.position.set(0.64, 0.69, 0.22);
  const eyeRight = buildFrogEye(-1, eyeScale);
  eyeRight.position.set(0.64, 0.69, -0.22);
  root.add(eyeLeft, eyeRight);

  // Sepasang kaki depan menopang tubuh
  for (const side of [1, -1] as const) {
    const frontLeg = buildTubeLimb(
      [
        new THREE.Vector3(0.42, 0.34, side * 0.36),
        new THREE.Vector3(0.55, 0.18, side * 0.5),
        new THREE.Vector3(0.62, 0.04, side * 0.46),
        new THREE.Vector3(0.74, 0.02, side * 0.52),
      ],
      [0.11, 0.085, 0.065, 0.035],
      skinMat,
    );
    root.add(frontLeg);

    // 3 jari depan
    for (const spread of [-0.12, 0, 0.12]) {
      const toe = buildTubeLimb(
        [
          new THREE.Vector3(0.7, 0.02, side * 0.5),
          new THREE.Vector3(0.86, 0.015, side * (0.52 + spread)),
        ],
        [0.032, 0.016],
        skinMat,
      );
      root.add(toe);
    }

    // Kaki belakang berlipat kuat (paha → betis → telapak berselaput)
    const thigh = buildTubeLimb(
      [
        new THREE.Vector3(-0.46, 0.26, side * 0.3),
        new THREE.Vector3(-0.18, 0.24, side * 0.68),
        new THREE.Vector3(-0.62, 0.12, side * 0.72),
        new THREE.Vector3(-0.34, 0.03, side * 0.86),
      ],
      [0.18, 0.16, 0.105, 0.055],
      skinMat,
    );
    root.add(thigh);

    // Jari kaki belakang panjang
    for (const spread of [-0.14, 0, 0.14]) {
      const backToe = buildTubeLimb(
        [
          new THREE.Vector3(-0.36, 0.025, side * 0.84),
          new THREE.Vector3(-0.08 + spread * 0.5, 0.015, side * (1.06 + spread)),
        ],
        [0.034, 0.015],
        skinMat,
      );
      root.add(backToe);
    }
  }

  // Ekor pendek tersisa khusus untuk Katak Muda (Froglet)
  if (withShortTail) {
    const tailSections: Section[] = [
      { at: new THREE.Vector3(-0.8, 0.18, 0), ry: 0.09, rz: 0.09 },
      { at: new THREE.Vector3(-1.12, 0.13, 0), ry: 0.055, rz: 0.04 },
      { at: new THREE.Vector3(-1.38, 0.08, 0), ry: 0.018, rz: 0.012 },
    ];
    const tail = new THREE.Mesh(loft(tailSections, 12), skinMat);
    tail.castShadow = true;
    root.add(tail);
  }

  return finalize(root, {
    mata: new THREE.Vector3(0.65, 0.82, 0.22),
    kakiBelakang: new THREE.Vector3(-0.22, 0.26, 0.74),
    punggung: new THREE.Vector3(0.05, 0.68, 0),
    ...(withShortTail ? { ekorPendek: new THREE.Vector3(-1.16, 0.18, 0) } : {}),
  });
}

/** Tahap 4: Katak Muda (masih berekor pendek) */
export function buildFrogYoung(): InsectModel {
  return buildFrogBody(true);
}

/** Tahap 5: Katak Dewasa */
export function buildFrogAdult(): InsectModel {
  return buildFrogBody(false);
}
