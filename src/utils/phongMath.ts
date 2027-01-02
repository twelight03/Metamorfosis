/**
 * Perhitungan iluminasi Phong Klasik & Blinn-Phong dinamis untuk 1 titik permukaan P(x,y,z)
 * dengan normal N, posisi cahaya L_pos, posisi kamera V_pos, dan warna material (ka = kd).
 *
 * Seluruh parameter bebas diubah oleh pengguna di Panel Grafika dan juga menyediakan
 * preset acuan soal laporan (P=(0,1,0), N=(0,1,0), L_pos=(3,5,0), V_pos=(0,5,3), #33A640)
 * yang menghasilkan tepat #54CC5B (Blinn-Phong) dan #38B03F (Phong Klasik).
 */

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface ManualPointConfig {
  point: Vec3;
  normal: Vec3;
  lightPos: Vec3;
  viewPos: Vec3;
  materialHex: string;
}

export interface IlluminationInput {
  point: Vec3;
  normal: Vec3;
  lightPos: Vec3;
  viewPos: Vec3;
  materialHex: string;
  ambientIntensity: number;
  diffuseIntensity: number;
  specularIntensity: number;
  shininess: number;
}

export interface IlluminationResult {
  N: Vec3;
  L: Vec3;
  V: Vec3;
  H: Vec3;
  R: Vec3;
  nDotL: number;
  nDotH: number;
  rDotV: number;
  ambient: RGB;
  diffuse: RGB;
  specularBlinn: RGB;
  specularPhong: RGB;
  totalBlinn: RGB;
  totalPhong: RGB;
  hexBlinn: string;
  hexPhong: string;
  rgb255Blinn: [number, number, number];
  rgb255Phong: [number, number, number];
}

export const DEFAULT_MANUAL_POINT: ManualPointConfig = {
  point: { x: 0, y: 1, z: 0 },
  normal: { x: 0, y: 1, z: 0 },
  lightPos: { x: 3, y: 5, z: 0 },
  viewPos: { x: 0, y: 5, z: 3 },
  materialHex: '#33a640',
};

/** Parameter acuan uji manual pada docs/GRAPHICS_REQUIREMENTS.md */
export const MANUAL_TEST_PRESET = {
  ambientIntensity: 0.3,
  diffuseIntensity: 1.0,
  specularIntensity: 0.8,
  shininess: 16,
  lightAzimuth: 0,
  lightElevation: Math.atan2(4, 3) * (180 / Math.PI),
  manualPoint: {
    point: { ...DEFAULT_MANUAL_POINT.point },
    normal: { ...DEFAULT_MANUAL_POINT.normal },
    lightPos: { ...DEFAULT_MANUAL_POINT.lightPos },
    viewPos: { ...DEFAULT_MANUAL_POINT.viewPos },
    materialHex: DEFAULT_MANUAL_POINT.materialHex,
  },
};

const SUN_DIFFUSE_COLOR: RGB = { r: 1.0, g: 0.95, b: 0.85 };

function normalize(v: Vec3, fallback: Vec3 = { x: 0, y: 1, z: 0 }): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z);
  if (!Number.isFinite(len) || len < 1e-6) return { ...fallback };
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

function dot(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function clamp01(val: number): number {
  return Math.max(0, Math.min(1, val));
}

export function hexToRgb01(hex: string): RGB {
  const clean = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    return { r: 0.2, g: 0.65, b: 0.25 };
  }
  return {
    r: parseInt(clean.slice(0, 2), 16) / 255,
    g: parseInt(clean.slice(2, 4), 16) / 255,
    b: parseInt(clean.slice(4, 6), 16) / 255,
  };
}

function toRgb255(c: RGB): [number, number, number] {
  return [
    Math.round(clamp01(c.r) * 255),
    Math.round(clamp01(c.g) * 255),
    Math.round(clamp01(c.b) * 255),
  ];
}

function toHex([r, g, b]: [number, number, number]): string {
  const h = (n: number) => n.toString(16).padStart(2, '0').toUpperCase();
  return `#${h(r)}${h(g)}${h(b)}`;
}

export function formatVec3(v: Vec3): string {
  const f = (n: number) => (Math.abs(n) < 0.0005 ? '0.00' : n.toFixed(2));
  return `(${f(v.x)}, ${f(v.y)}, ${f(v.z)})`;
}

/** Konversi sudut (Azimuth, Elevasi) ke posisi cahaya relatif dari titik P dengan jarak 5 unit */
export function sphericalToLightPos(point: Vec3, azimuthDeg: number, elevationDeg: number): Vec3 {
  const az = (azimuthDeg * Math.PI) / 180;
  const el = (elevationDeg * Math.PI) / 180;
  const dist = 5;
  const r = (n: number) => Math.round(n * 100) / 100;
  return {
    x: r(point.x + Math.cos(el) * Math.cos(az) * dist),
    y: r(point.y + Math.sin(el) * dist),
    z: r(point.z + Math.cos(el) * Math.sin(az) * dist),
  };
}

/** Konversi L_pos relatif dari titik P kembali ke sudut (Azimuth, Elevasi) untuk bola matahari 3D */
export function lightPosToSpherical(
  point: Vec3,
  lightPos: Vec3,
): { azimuth: number; elevation: number } {
  const dx = lightPos.x - point.x;
  const dy = lightPos.y - point.y;
  const dz = lightPos.z - point.z;
  const horiz = Math.hypot(dx, dz);
  const rawAz = (Math.atan2(dz, dx) * 180) / Math.PI;
  const azimuth = ((rawAz % 360) + 360) % 360;
  const rawEl = (Math.atan2(dy, Math.max(horiz, 1e-4)) * 180) / Math.PI;
  const elevation = Math.max(15, Math.min(85, rawEl));
  return { azimuth: Math.round(azimuth), elevation };
}

export function computeSinglePointIllumination(input: IlluminationInput): IlluminationResult {
  const N = normalize(input.normal, { x: 0, y: 1, z: 0 });
  const L = normalize(
    {
      x: input.lightPos.x - input.point.x,
      y: input.lightPos.y - input.point.y,
      z: input.lightPos.z - input.point.z,
    },
    { x: 0, y: 1, z: 0 },
  );
  const V = normalize(
    {
      x: input.viewPos.x - input.point.x,
      y: input.viewPos.y - input.point.y,
      z: input.viewPos.z - input.point.z,
    },
    { x: 0, y: 0, z: 1 },
  );

  // Half-vector H = normalize(L + V) untuk Blinn-Phong
  const H = normalize({ x: L.x + V.x, y: L.y + V.y, z: L.z + V.z }, N);

  const nDotL = Math.max(dot(N, L), 0);

  // Vektor pantul R = 2(N·L)N - L untuk Phong Klasik
  const R = normalize(
    {
      x: 2 * nDotL * N.x - L.x,
      y: 2 * nDotL * N.y - L.y,
      z: 2 * nDotL * N.z - L.z,
    },
    N,
  );

  const nDotH = Math.max(dot(N, H), 0);
  const rDotV = Math.max(dot(R, V), 0);

  const mat = hexToRgb01(input.materialHex);

  const ambient: RGB = {
    r: mat.r * input.ambientIntensity,
    g: mat.g * input.ambientIntensity,
    b: mat.b * input.ambientIntensity,
  };

  const diffuse: RGB = {
    r: mat.r * SUN_DIFFUSE_COLOR.r * input.diffuseIntensity * nDotL,
    g: mat.g * SUN_DIFFUSE_COLOR.g * input.diffuseIntensity * nDotL,
    b: mat.b * SUN_DIFFUSE_COLOR.b * input.diffuseIntensity * nDotL,
  };

  const specBlinnScalar =
    nDotL > 0 ? input.specularIntensity * Math.pow(nDotH, input.shininess) : 0;
  const specPhongScalar =
    nDotL > 0 ? input.specularIntensity * Math.pow(rDotV, input.shininess) : 0;

  const specularBlinn: RGB = { r: specBlinnScalar, g: specBlinnScalar, b: specBlinnScalar };
  const specularPhong: RGB = { r: specPhongScalar, g: specPhongScalar, b: specPhongScalar };

  const totalBlinn: RGB = {
    r: clamp01(ambient.r + diffuse.r + specularBlinn.r),
    g: clamp01(ambient.g + diffuse.g + specularBlinn.g),
    b: clamp01(ambient.b + diffuse.b + specularBlinn.b),
  };

  const totalPhong: RGB = {
    r: clamp01(ambient.r + diffuse.r + specularPhong.r),
    g: clamp01(ambient.g + diffuse.g + specularPhong.g),
    b: clamp01(ambient.b + diffuse.b + specularPhong.b),
  };

  const rgb255Blinn = toRgb255(totalBlinn);
  const rgb255Phong = toRgb255(totalPhong);

  return {
    N,
    L,
    V,
    H,
    R,
    nDotL,
    nDotH,
    rDotV,
    ambient,
    diffuse,
    specularBlinn,
    specularPhong,
    totalBlinn,
    totalPhong,
    hexBlinn: toHex(rgb255Blinn),
    hexPhong: toHex(rgb255Phong),
    rgb255Blinn,
    rgb255Phong,
  };
}
