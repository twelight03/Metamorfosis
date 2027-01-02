/**
 * Perhitungan iluminasi Phong Klasik & Blinn-Phong untuk 1 titik permukaan daun P = (0, 1, 0)
 * dengan normal N = (0, 1, 0) dan pengamat V_pos = (0, 5, 3).
 *
 * Digunakan di Panel Grafika untuk mencocokkan perhitungan manual di docs/GRAPHICS_REQUIREMENTS.md
 * secara langsung dengan hasil perhitungan program real-time.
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

export interface IlluminationInput {
  ambientIntensity: number;
  diffuseIntensity: number;
  specularIntensity: number;
  shininess: number;
  lightAzimuthDeg: number;
  lightElevationDeg: number;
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

/** Parameter acuan uji manual pada docs/GRAPHICS_REQUIREMENTS.md (L_pos = (3,5,0), P = (0,1,0)) */
export const MANUAL_TEST_PRESET = {
  ambientIntensity: 0.3,
  diffuseIntensity: 1.0,
  specularIntensity: 0.8,
  shininess: 16,
  lightAzimuth: 0,
  lightElevation: Math.atan2(4, 3) * (180 / Math.PI), // 53.130102° → L = (0.60, 0.80, 0.00)
};

const LEAF_KA: RGB = { r: 0.2, g: 0.65, b: 0.25 };
const LEAF_KD: RGB = { r: 0.2, g: 0.65, b: 0.25 };
const SUN_DIFFUSE_COLOR: RGB = { r: 1.0, g: 0.95, b: 0.85 };

function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

function dot(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function clamp01(val: number): number {
  return Math.max(0, Math.min(1, val));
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

export function computeSinglePointIllumination(input: IlluminationInput): IlluminationResult {
  const N: Vec3 = { x: 0, y: 1, z: 0 };
  const V: Vec3 = normalize({ x: 0, y: 4, z: 3 }); // V_pos (0,5,3) - P (0,1,0) = (0, 0.80, 0.60)

  const azim = (input.lightAzimuthDeg * Math.PI) / 180;
  const elev = (input.lightElevationDeg * Math.PI) / 180;
  const L: Vec3 = normalize({
    x: Math.cos(elev) * Math.cos(azim),
    y: Math.sin(elev),
    z: Math.cos(elev) * Math.sin(azim),
  });

  // Half-vector H = normalize(L + V) untuk Blinn-Phong
  const H: Vec3 = normalize({ x: L.x + V.x, y: L.y + V.y, z: L.z + V.z });

  const nDotL = Math.max(dot(N, L), 0);

  // Vektor pantul R = 2(N·L)N - L untuk Phong Klasik
  const R: Vec3 = normalize({
    x: 2 * nDotL * N.x - L.x,
    y: 2 * nDotL * N.y - L.y,
    z: 2 * nDotL * N.z - L.z,
  });

  const nDotH = Math.max(dot(N, H), 0);
  const rDotV = Math.max(dot(R, V), 0);

  const ambient: RGB = {
    r: LEAF_KA.r * input.ambientIntensity,
    g: LEAF_KA.g * input.ambientIntensity,
    b: LEAF_KA.b * input.ambientIntensity,
  };

  const diffuse: RGB = {
    r: LEAF_KD.r * SUN_DIFFUSE_COLOR.r * input.diffuseIntensity * nDotL,
    g: LEAF_KD.g * SUN_DIFFUSE_COLOR.g * input.diffuseIntensity * nDotL,
    b: LEAF_KD.b * SUN_DIFFUSE_COLOR.b * input.diffuseIntensity * nDotL,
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
