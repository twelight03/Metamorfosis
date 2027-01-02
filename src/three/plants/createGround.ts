import * as THREE from 'three';

/**
 * Tekstur tanah organik prosedural Canvas 2D (pengganti bersih bebas lisensi
 * untuk GroundDirtWeedsPatchy004_COL_2K.jpg milik PlantSim).
 */
function createProceduralSoilTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;

  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const colCtx = colCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext('2d')!;

  // Dasar tanah humus hangat
  colCtx.fillStyle = '#4e3b2b';
  colCtx.fillRect(0, 0, size, size);

  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, size, size);

  let seed = 8821;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Bercak kelembapan & lumut alami
  for (let i = 0; i < 240; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 10 + rand() * 34;
    const roll = rand();
    if (roll < 0.42) {
      colCtx.fillStyle = 'rgba(56, 40, 27, 0.34)';
    } else if (roll < 0.78) {
      colCtx.fillStyle = 'rgba(96, 74, 52, 0.28)';
    } else {
      colCtx.fillStyle = 'rgba(66, 98, 44, 0.26)';
    }
    colCtx.beginPath();
    colCtx.ellipse(x, y, r, r * (0.65 + rand() * 0.5), rand() * Math.PI, 0, Math.PI * 2);
    colCtx.fill();
  }

  // Butiran tanah halus & kerikil kecil
  for (let i = 0; i < 1800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.8 + rand() * 2.6;
    const dark = rand() > 0.45;
    colCtx.fillStyle = dark ? 'rgba(34, 24, 16, 0.42)' : 'rgba(132, 108, 82, 0.34)';
    colCtx.beginPath();
    colCtx.arc(x, y, r, 0, Math.PI * 2);
    colCtx.fill();

    bumpCtx.fillStyle = dark ? 'rgba(40, 40, 40, 0.5)' : 'rgba(215, 215, 215, 0.5)';
    bumpCtx.beginPath();
    bumpCtx.arc(x, y, r * 1.1, 0, Math.PI * 2);
    bumpCtx.fill();
  }

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);

  return { map, bumpMap };
}

export function createProceduralGround(radius = 4.9): {
  group: THREE.Group;
  topSurface: THREE.Mesh;
  setSurfaceTone: (droughtAmount: number, nightAmount: number) => void;
  dispose: () => void;
} {
  const group = new THREE.Group();
  const { map, bumpMap } = createProceduralSoilTextures();

  // Permukaan atas kubah halus
  const topGeo = new THREE.CircleGeometry(radius * 0.985, 120);
  const pos = topGeo.attributes.position;
  const v = new THREE.Vector3();
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const dist = Math.sqrt(v.x * v.x + v.y * v.y);
    const norm = dist / (radius * 0.985);
    const dome = (1.0 - norm) * 0.048;
    const micro = (rand() - 0.5) * 0.018;
    v.z = dome + micro;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  pos.needsUpdate = true;
  topGeo.computeVertexNormals();

  const topMat = new THREE.MeshStandardMaterial({
    map,
    bumpMap,
    bumpScale: 0.025,
    color: 0xffffff,
    roughness: 0.95,
    metalness: 0.0,
  });

  const topSurface = new THREE.Mesh(topGeo, topMat);
  topSurface.rotation.x = -Math.PI / 2;
  topSurface.position.y = 0.012;
  topSurface.receiveShadow = true;
  topSurface.userData.plantPart = 'roots';
  group.add(topSurface);

  // Badan pulau tanah
  const islandGeo = new THREE.CylinderGeometry(radius, radius * 0.86, 0.65, 96, 3, false);
  const islandMat = new THREE.MeshStandardMaterial({
    map,
    bumpMap,
    bumpScale: 0.03,
    color: 0xdfd3c4,
    roughness: 1.0,
    metalness: 0.0,
  });
  const island = new THREE.Mesh(islandGeo, islandMat);
  island.position.y = -0.32;
  island.castShadow = true;
  island.receiveShadow = true;
  island.userData.plantPart = 'roots';
  group.add(island);

  // Tepian gelap alami
  const edgeGeo = new THREE.RingGeometry(radius * 0.87, radius * 1.0, 96);
  const edgeMat = new THREE.MeshStandardMaterial({
    color: 0x2f2117,
    roughness: 1.0,
    metalness: 0.0,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.42,
  });
  const edge = new THREE.Mesh(edgeGeo, edgeMat);
  edge.rotation.x = -Math.PI / 2;
  edge.position.y = 0.016;
  edge.userData.ignoreGraphicsOverride = true;
  group.add(edge);

  const normalTop = new THREE.Color(0xffffff);
  const dryTop = new THREE.Color(0xe6c391);
  const nightTop = new THREE.Color(0x9cb1c9);
  const normalIsland = new THREE.Color(0xdfd3c4);
  const dryIsland = new THREE.Color(0xdcb987);
  const targetTop = new THREE.Color();
  const targetIsland = new THREE.Color();

  const setSurfaceTone = (droughtAmount: number, nightAmount: number) => {
    targetTop.copy(normalTop).lerp(dryTop, droughtAmount * 0.85).lerp(nightTop, nightAmount * 0.55);
    topMat.color.lerp(targetTop, 0.06);
    targetIsland
      .copy(normalIsland)
      .lerp(dryIsland, droughtAmount * 0.75)
      .lerp(nightTop, nightAmount * 0.45);
    islandMat.color.lerp(targetIsland, 0.06);
  };

  const dispose = () => {
    topGeo.dispose();
    topMat.dispose();
    islandGeo.dispose();
    islandMat.dispose();
    edgeGeo.dispose();
    edgeMat.dispose();
    map.dispose();
    bumpMap.dispose();
  };

  return { group, topSurface, setSurfaceTone, dispose };
}
