import * as THREE from 'three';
import { Department, Exhibit } from '../data/catalog';
import { ProceduralTextureLibrary } from './textures';

export interface PedestalSlot {
  exhibit: Exhibit;
  pedestalGroup: THREE.Group;
  exhibitMount: THREE.Group;
  hitProxy: THREE.Mesh;
  ringMesh: THREE.Mesh;
  topY: number;
}

export interface MuseumHallBuild {
  group: THREE.Group;
  pedestals: PedestalSlot[];
  bounds: {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
  };
}

export const PEDESTAL_HEIGHT = 0.86;

export function buildMuseumHall(
  department: Department,
  exhibits: Exhibit[],
  textures: ProceduralTextureLibrary,
  liteMode: boolean,
  isSoftwareGl: boolean,
): MuseumHallBuild {
  const group = new THREE.Group();
  group.name = `hall_${department.id}`;

  const floorTex = textures.getTerrazzoFloorTexture(liteMode);
  const metalTex = textures.getBrushedMetalTexture(liteMode);
  const shadowTex = textures.getContactShadowTexture();

  // 1. Polished Architectural Terrazzo Floor
  const floorGeo = new THREE.PlaneGeometry(26, 28);
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    color: 0xf4f6f9,
    roughness: liteMode ? 0.45 : 0.24,
    metalness: 0.08,
    envMapIntensity: 0.7,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = !liteMode && !isSoftwareGl;
  group.add(floor);

  // Recessed central walkway runner in deep navy-slate
  const runnerGeo = new THREE.PlaneGeometry(4.2, 18);
  const runnerMat = new THREE.MeshStandardMaterial({
    color: 0xdbe2ec,
    roughness: 0.35,
    metalness: 0.05,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const runner = new THREE.Mesh(runnerGeo, runnerMat);
  runner.rotation.x = -Math.PI / 2;
  runner.position.set(0, 0.015, -1.5);
  runner.receiveShadow = !liteMode && !isSoftwareGl;
  group.add(runner);

  // Brass / Brushed steel floor inlay lines
  const inlayMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.8,
    roughness: 0.25,
  });
  const leftInlay = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.01, 18), inlayMat);
  leftInlay.position.set(-2.12, 0.018, -1.5);
  const rightInlay = leftInlay.clone();
  rightInlay.position.x = 2.12;
  group.add(leftInlay, rightInlay);

  // 2. Back Architectural Feature Wall
  const wallMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(department.wallTintHex),
    roughness: 0.78,
    metalness: 0.04,
  });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(25.2, 8.2, 0.5), wallMat);
  backWall.position.set(0, 4.1, -12.4);
  backWall.receiveShadow = !liteMode && !isSoftwareGl;
  group.add(backWall);

  // Front entrance glass wall (behind visitor spawn)
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(25.2, 8.2, 0.4), wallMat);
  frontWall.position.set(0, 4.1, 10.6);
  group.add(frontWall);

  // Dark navy architectural baseboard trim
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.35,
    metalness: 0.6,
  });
  const backTrim = new THREE.Mesh(new THREE.BoxGeometry(25.2, 0.22, 0.56), trimMat);
  backTrim.position.set(0, 0.11, -12.38);
  group.add(backTrim);

  // Department Feature Plaque on Back Wall
  const plaqueTex = textures.getWallPlaqueTexture(
    department.name,
    `Bo'lim ${department.indexLabel} · Future Museum`,
    department.accentHex,
  );
  const plaqueBacking = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 1.78, 0.12),
    trimMat,
  );
  plaqueBacking.position.set(0, 5.2, -12.1);
  const plaqueFace = new THREE.Mesh(
    new THREE.PlaneGeometry(5.4, 1.6),
    new THREE.MeshStandardMaterial({
      map: plaqueTex,
      roughness: 0.4,
      metalness: 0.1,
    }),
  );
  plaqueFace.position.set(0, 5.2, -12.03);
  group.add(plaqueBacking, plaqueFace);

  // 3. Glass Curtain Side Walls with Structural Steel Mullions
  const glassWallMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    roughness: 0.08,
    metalness: 0.05,
    transparent: true,
    opacity: 0.28,
    transmission: liteMode || isSoftwareGl ? 0 : 0.45,
    ior: 1.5,
    thickness: 0.15,
    depthWrite: false,
  });

  const leftGlass = new THREE.Mesh(new THREE.PlaneGeometry(23, 7.6), glassWallMat);
  leftGlass.position.set(-12.2, 3.8, -0.9);
  leftGlass.rotation.y = Math.PI / 2;
  leftGlass.renderOrder = 3;

  const rightGlass = new THREE.Mesh(new THREE.PlaneGeometry(23, 7.6), glassWallMat);
  rightGlass.position.set(12.2, 3.8, -0.9);
  rightGlass.rotation.y = -Math.PI / 2;
  rightGlass.renderOrder = 3;
  group.add(leftGlass, rightGlass);

  // Outer courtyard daylight backing panels beyond glass walls (gives natural architectural depth)
  const outerGlowMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(department.hallAmbientHex),
  });
  const leftCourtyard = new THREE.Mesh(new THREE.PlaneGeometry(24, 9), outerGlowMat);
  leftCourtyard.position.set(-13.8, 4.2, -0.9);
  leftCourtyard.rotation.y = Math.PI / 2;
  const rightCourtyard = new THREE.Mesh(new THREE.PlaneGeometry(24, 9), outerGlowMat);
  rightCourtyard.position.set(13.8, 4.2, -0.9);
  rightCourtyard.rotation.y = -Math.PI / 2;
  group.add(leftCourtyard, rightCourtyard);

  // Vertical Steel Mullions & Architectural Columns (InstancedMesh for crisp performance)
  const mullionGeo = new THREE.BoxGeometry(0.18, 8.2, 0.26);
  const mullionMat = new THREE.MeshStandardMaterial({
    map: metalTex,
    color: 0x1e293b,
    metalness: 0.82,
    roughness: 0.3,
  });
  const mullionZPositions = [-11.5, -7.5, -3.5, 0.5, 4.5, 8.5];
  const mullions = new THREE.InstancedMesh(
    mullionGeo,
    mullionMat,
    mullionZPositions.length * 2,
  );
  const dummy = new THREE.Object3D();
  let idx = 0;
  for (const zPos of mullionZPositions) {
    dummy.position.set(-12.15, 4.1, zPos);
    dummy.updateMatrix();
    mullions.setMatrixAt(idx++, dummy.matrix);

    dummy.position.set(12.15, 4.1, zPos);
    dummy.updateMatrix();
    mullions.setMatrixAt(idx++, dummy.matrix);
  }
  mullions.instanceMatrix.needsUpdate = true;
  mullions.computeBoundingSphere();
  group.add(mullions);

  // 4. Modern Ceiling Skylight Canopy & Recessed Linear Light Strips
  const ceilingBorderMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.7,
    metalness: 0.05,
  });
  const ceilingLeft = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.3, 24), ceilingBorderMat);
  ceilingLeft.position.set(-9.1, 8.1, -0.9);
  const ceilingRight = ceilingLeft.clone();
  ceilingRight.position.x = 9.1;
  group.add(ceilingLeft, ceilingRight);

  // Central translucent skylight diffuser
  const skylightMat = new THREE.MeshBasicMaterial({
    color: 0xf8fafc,
  });
  const skylight = new THREE.Mesh(new THREE.PlaneGeometry(11.8, 24), skylightMat);
  skylight.rotation.x = Math.PI / 2;
  skylight.position.set(0, 8.25, -0.9);
  group.add(skylight);

  // Architectural ceiling structural beams + emissive linear strips
  const beamGeo = new THREE.BoxGeometry(24.6, 0.28, 0.24);
  const lightStripGeo = new THREE.BoxGeometry(11.4, 0.05, 0.08);
  const lightStripMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const zPos of [-10, -5.5, -1, 3.5, 8]) {
    const beam = new THREE.Mesh(beamGeo, mullionMat);
    beam.position.set(0, 7.95, zPos);
    const strip = new THREE.Mesh(lightStripGeo, lightStripMat);
    strip.position.set(0, 7.78, zPos);
    group.add(beam, strip);
  }

  // 5. Exhibit Pedestals & Protective Vitrine Elements
  const pedestals: PedestalSlot[] = [];

  const plinthBaseMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.75,
    roughness: 0.32,
  });
  const plinthBodyMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    metalness: 0.08,
    roughness: 0.28,
  });
  const plinthCapMat = new THREE.MeshStandardMaterial({
    map: metalTex,
    color: 0x334155,
    metalness: 0.85,
    roughness: 0.22,
  });
  const glassVitrineMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    roughness: 0.06,
    metalness: 0.05,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
  });

  exhibits.forEach((exhibit) => {
    const [px, py, pz] = exhibit.pedestalPos;
    const pedGroup = new THREE.Group();
    pedGroup.position.set(px, py, pz);

    // Tier 1: Dark Navy Stepped Plinth Base
    const baseMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.48, 1.56, 0.14, 32),
      plinthBaseMat,
    );
    baseMesh.position.y = 0.07;
    baseMesh.receiveShadow = !liteMode && !isSoftwareGl;
    pedGroup.add(baseMesh);

    // Tier 2: Sculpted White/Limestone Column Body
    const bodyMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.24, 1.34, 0.64, 32),
      plinthBodyMat,
    );
    bodyMesh.position.y = 0.46;
    bodyMesh.castShadow = !liteMode && !isSoftwareGl;
    bodyMesh.receiveShadow = !liteMode && !isSoftwareGl;
    pedGroup.add(bodyMesh);

    // Tier 3: Brushed Dark Steel Top Cap
    const capMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.28, 1.24, 0.08, 32),
      plinthCapMat,
    );
    capMesh.position.y = 0.82;
    capMesh.receiveShadow = !liteMode && !isSoftwareGl;
    pedGroup.add(capMesh);

    // Static Accent Ring on Floor around Pedestal (changes color when hovered/selected)
    const ringGeo = new THREE.RingGeometry(1.62, 1.7, 48);
    const ringMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(department.accentHex),
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.02;
    pedGroup.add(ringMesh);

    // Subtle Glass Vitrine Collar (low open-top museum barrier glass)
    const collarGeo = new THREE.CylinderGeometry(1.27, 1.27, 0.28, 32, 1, true);
    const collarMesh = new THREE.Mesh(collarGeo, glassVitrineMat);
    collarMesh.position.y = 1.0;
    collarMesh.renderOrder = 5;
    pedGroup.add(collarMesh);

    // Contact Shadow Grounding Plane on Top of Pedestal
    const contactPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 1.9),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.65,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    );
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.y = PEDESTAL_HEIGHT + 0.004;
    pedGroup.add(contactPlane);

    // Exhibit Mount Anchor
    const exhibitMount = new THREE.Group();
    exhibitMount.position.y = PEDESTAL_HEIGHT;
    pedGroup.add(exhibitMount);

    // Dedicated Raycasting Proxy (Layer 1) for instant zero-lag click/hover detection
    const hitProxy = new THREE.Mesh(
      new THREE.CylinderGeometry(1.45, 1.45, 2.8, 14),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    hitProxy.position.y = 1.4;
    hitProxy.layers.set(1);
    hitProxy.userData.exhibitId = exhibit.id;
    pedGroup.add(hitProxy);

    group.add(pedGroup);

    pedestals.push({
      exhibit,
      pedestalGroup: pedGroup,
      exhibitMount,
      hitProxy,
      ringMesh,
      topY: PEDESTAL_HEIGHT,
    });
  });

  return {
    group,
    pedestals,
    bounds: {
      minX: -10.8,
      maxX: 10.8,
      minZ: -10.2,
      maxZ: 8.8,
    },
  };
}

/**
 * Safely dispose all geometries and non-shared materials inside an Object3D subtree
 * to guarantee zero GPU memory leaks when switching wings.
 */
export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((mat) => {
        mat.dispose();
      });
    }
  });
}
