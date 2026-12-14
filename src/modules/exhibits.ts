import * as THREE from 'three';
import { ProceduralTextureLibrary } from './textures';

export interface AnimatedExhibitHandle {
  group: THREE.Group;
  update: (elapsed: number, delta: number) => void;
}

/**
 * Helper to create an extruded hexagonal prism (used for JWST mirrors, bolts, nodes)
 */
function createHexExtrudeGeometry(radius: number, depth: number, bevel = 0.015): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
  });
}

/**
 * Helper to create a precision toothed bronze gear using ExtrudeGeometry
 */
function createGearGeometry(
  outerRadius: number,
  innerRadius: number,
  teeth: number,
  thickness: number,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  const toothDepth = outerRadius * 0.13;
  const baseR = outerRadius - toothDepth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.2;
    const a2 = a0 + step * 0.35;
    const a3 = a0 + step * 0.65;
    const a4 = a0 + step * 0.8;

    const p0x = Math.cos(a0) * baseR;
    const p0y = Math.sin(a0) * baseR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);

    shape.lineTo(Math.cos(a1) * baseR, Math.sin(a1) * baseR);
    shape.lineTo(Math.cos(a2) * outerRadius, Math.sin(a2) * outerRadius);
    shape.lineTo(Math.cos(a3) * outerRadius, Math.sin(a3) * outerRadius);
    shape.lineTo(Math.cos(a4) * baseR, Math.sin(a4) * baseR);
  }
  shape.closePath();

  if (innerRadius > 0.02) {
    const hole = new THREE.Path();
    hole.absarc(0, 0, innerRadius, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }

  return new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
}

/**
 * Builds one of the 15 richly detailed multi-part procedural 3D exhibits.
 * Every exhibit is bottom-grounded at y = 0 in its local coordinate frame.
 */
export function buildExhibitModel(
  exhibitId: string,
  textures: ProceduralTextureLibrary,
  liteMode: boolean,
  isSoftwareGl: boolean,
): AnimatedExhibitHandle {
  const root = new THREE.Group();
  const metalTex = textures.getBrushedMetalTexture(liteMode);
  const castShadow = !liteMode && !isSoftwareGl;

  // Shared calibrated PBR material helpers
  const darkTitanium = new THREE.MeshStandardMaterial({
    map: metalTex,
    color: 0x1e293b,
    metalness: 0.88,
    roughness: 0.34,
  });
  const brushedSteel = new THREE.MeshStandardMaterial({
    map: metalTex,
    color: 0xcbd5e1,
    metalness: 0.9,
    roughness: 0.22,
  });
  const ceramicWhite = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    metalness: 0.08,
    roughness: 0.38,
  });
  const navyAccent = new THREE.MeshStandardMaterial({
    color: 0x1e3a8a,
    metalness: 0.45,
    roughness: 0.28,
  });
  const glassOptic = new THREE.MeshPhysicalMaterial({
    color: 0x93c5fd,
    metalness: 0.05,
    roughness: 0.06,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });

  let updateFn: (elapsed: number, delta: number) => void = () => {};

  switch (exhibitId) {
    // -------------------------------------------------------------------------
    // 01. JAMES WEBB SPACE TELESCOPE
    // -------------------------------------------------------------------------
    case 'james-webb': {
      const goldTex = textures.getGoldFoilHexTexture(liteMode);
      const goldMirrorMat = new THREE.MeshStandardMaterial({
        map: goldTex,
        color: 0xfacc15,
        metalness: 0.96,
        roughness: 0.14,
      });
      const kaptonMat = new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        metalness: 0.72,
        roughness: 0.32,
        side: THREE.DoubleSide,
      });

      const mountPillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.14, 0.42, 16),
        darkTitanium,
      );
      mountPillar.position.y = 0.21;
      root.add(mountPillar);

      const assembly = new THREE.Group();
      assembly.position.y = 0.92;
      assembly.rotation.x = -0.18;
      root.add(assembly);

      // 5-layer diamond Kapton sunshield
      const shieldShape = new THREE.Shape();
      shieldShape.moveTo(0, 0.95);
      shieldShape.lineTo(0.62, 0.15);
      shieldShape.lineTo(0, -0.82);
      shieldShape.lineTo(-0.62, 0.15);
      shieldShape.closePath();

      for (let layer = 0; layer < 5; layer++) {
        const shieldGeo = new THREE.ShapeGeometry(shieldShape);
        const shield = new THREE.Mesh(shieldGeo, kaptonMat);
        shield.rotation.x = -Math.PI / 2;
        shield.position.y = -0.45 + layer * 0.032;
        const s = 1 - layer * 0.04;
        shield.scale.set(s, s, 1);
        assembly.add(shield);
      }

      // 18 Hexagonal Gold Primary Mirror Segments
      const mirrorGroup = new THREE.Group();
      mirrorGroup.position.set(0, 0.22, -0.05);
      const hexGeo = createHexExtrudeGeometry(0.085, 0.035, 0.006);
      const rStep = 0.165;
      const coords: [number, number][] = [];
      for (let q = -2; q <= 2; q++) {
        for (let r = -2; r <= 2; r++) {
          if (Math.abs(q + r) <= 2 && !(q === 0 && r === 0)) {
            coords.push([q, r]);
          }
        }
      }
      coords.forEach(([q, r]) => {
        const x = rStep * (Math.sqrt(3) * q + (Math.sqrt(3) / 2) * r);
        const y = rStep * ((3 / 2) * r);
        const seg = new THREE.Mesh(hexGeo, goldMirrorMat);
        seg.position.set(x, y, 0);
        // Subtle concave curvature
        seg.position.z = (x * x + y * y) * 0.18;
        seg.lookAt(0, 0, 2.4);
        seg.castShadow = castShadow;
        mirrorGroup.add(seg);
      });

      // Central optical baffle cone
      const baffle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.08, 0.22, 12),
        darkTitanium,
      );
      baffle.rotation.x = Math.PI / 2;
      baffle.position.z = 0.11;
      mirrorGroup.add(baffle);

      // Rear ISIM instrument module
      const isim = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.24), darkTitanium);
      isim.position.z = -0.16;
      mirrorGroup.add(isim);

      // Secondary mirror & 3 tripod struts
      const secMirror = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.07, 0.05, 16),
        goldMirrorMat,
      );
      secMirror.rotation.x = Math.PI / 2;
      secMirror.position.set(0, 0, 0.72);
      mirrorGroup.add(secMirror);

      const strutAnchors: [number, number][] = [
        [0, 0.42],
        [-0.36, -0.26],
        [0.36, -0.26],
      ];
      strutAnchors.forEach(([ax, ay]) => {
        const curve = new THREE.LineCurve3(
          new THREE.Vector3(ax, ay, 0.02),
          new THREE.Vector3(0, 0, 0.7),
        );
        const strut = new THREE.Mesh(
          new THREE.TubeGeometry(curve, 4, 0.014, 6, false),
          darkTitanium,
        );
        mirrorGroup.add(strut);
      });

      assembly.add(mirrorGroup);

      updateFn = (elapsed) => {
        assembly.rotation.y = Math.sin(elapsed * 0.35) * 0.35;
      };
      break;
    }

    // -------------------------------------------------------------------------
    // 02. SATURN & RING SYSTEM
    // -------------------------------------------------------------------------
    case 'saturn-system': {
      const saturnTex = textures.getSaturnBodyTexture(liteMode);
      const ringTex = textures.getSaturnRingTexture(liteMode);

      const stand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.26, 0.16, 24),
        darkTitanium,
      );
      stand.position.y = 0.08;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.65, 12), brushedSteel);
      rod.position.y = 0.48;
      root.add(stand, rod);

      const tiltedSystem = new THREE.Group();
      tiltedSystem.position.y = 1.05;
      tiltedSystem.rotation.z = THREE.MathUtils.degToRad(26.7);
      tiltedSystem.rotation.x = 0.14;
      root.add(tiltedSystem);

      const planet = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, liteMode ? 24 : 40, liteMode ? 18 : 32),
        new THREE.MeshStandardMaterial({
          map: saturnTex,
          roughness: 0.65,
          metalness: 0.04,
        }),
      );
      planet.scale.set(1, 0.9, 1); // Saturn oblate spheroid
      planet.castShadow = castShadow;
      tiltedSystem.add(planet);

      // Ring geometry with radial UV mapping
      const ringGeo = new THREE.RingGeometry(0.52, 1.05, liteMode ? 48 : 80);
      const pos = ringGeo.attributes.position;
      const uv = ringGeo.attributes.uv;
      const v3 = new THREE.Vector3();
      for (let i = 0; i < pos.count; i++) {
        v3.fromBufferAttribute(pos, i);
        uv.setXY(i, (v3.x / 2.1) + 0.5, (v3.y / 2.1) + 0.5);
      }
      const ring = new THREE.Mesh(
        ringGeo,
        new THREE.MeshStandardMaterial({
          map: ringTex,
          transparent: true,
          side: THREE.DoubleSide,
          roughness: 0.55,
          metalness: 0.08,
          depthWrite: false,
        }),
      );
      ring.rotation.x = -Math.PI / 2;
      ring.renderOrder = 4;
      tiltedSystem.add(ring);

      // Orbiting Moons: Titan (amber), Enceladus (icy white), Mimas
      const moonsGroup = new THREE.Group();
      tiltedSystem.add(moonsGroup);

      const titan = new THREE.Mesh(
        new THREE.SphereGeometry(0.068, 18, 16),
        new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.6 }),
      );
      const enceladus = new THREE.Mesh(
        new THREE.SphereGeometry(0.036, 14, 12),
        new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.25 }),
      );
      const mimas = new THREE.Mesh(
        new THREE.SphereGeometry(0.026, 12, 10),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 }),
      );
      moonsGroup.add(titan, enceladus, mimas);

      updateFn = (elapsed) => {
        planet.rotation.y = elapsed * 0.22;
        ring.rotation.z = elapsed * 0.05;
        titan.position.set(Math.cos(elapsed * 0.5) * 1.18, 0, Math.sin(elapsed * 0.5) * 1.18);
        enceladus.position.set(
          Math.cos(elapsed * 0.9 + 2) * 0.84,
          0.03,
          Math.sin(elapsed * 0.9 + 2) * 0.84,
        );
        mimas.position.set(
          Math.cos(elapsed * 1.3 + 4) * 0.68,
          -0.02,
          Math.sin(elapsed * 1.3 + 4) * 0.68,
        );
      };
      break;
    }

    // -------------------------------------------------------------------------
    // 03. MARS EXPLORATION ROVER
    // -------------------------------------------------------------------------
    case 'mars-rover': {
      // Dusty red Martian rock pad on top of pedestal
      const terrain = new THREE.Mesh(
        new THREE.CylinderGeometry(1.02, 1.08, 0.08, 28),
        new THREE.MeshStandardMaterial({ color: 0x9a4a33, roughness: 0.92, metalness: 0.02 }),
      );
      terrain.position.y = 0.04;
      terrain.receiveShadow = true;
      root.add(terrain);

      const rover = new THREE.Group();
      rover.position.y = 0.08;
      root.add(rover);

      // Warmbox Chassis
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.24, 0.84), ceramicWhite);
      body.position.set(0, 0.36, 0);
      body.castShadow = castShadow;
      rover.add(body);

      const goldDeck = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 0.04, 0.78),
        new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.85, roughness: 0.25 }),
      );
      goldDeck.position.set(0, 0.49, 0);
      rover.add(goldDeck);

      // 6 Titan Wheels + Rocker-Bogie Struts
      const wheelGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.11, 20);
      wheelGeo.rotateZ(Math.PI / 2);
      const wheelPositions: [number, number][] = [
        [-0.44, -0.44],
        [-0.44, 0],
        [-0.44, 0.44],
        [0.44, -0.44],
        [0.44, 0],
        [0.44, 0.44],
      ];
      wheelPositions.forEach(([wx, wz]) => {
        const wheel = new THREE.Mesh(wheelGeo, darkTitanium);
        wheel.position.set(wx, 0.13, wz);
        wheel.castShadow = castShadow;
        const hub = new THREE.Mesh(
          new THREE.CylinderGeometry(0.06, 0.06, 0.125, 12),
          brushedSteel,
        );
        hub.rotation.z = Math.PI / 2;
        hub.position.copy(wheel.position);
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.04), brushedSteel);
        strut.position.set(wx * 0.85, 0.26, wz);
        strut.rotation.z = wx < 0 ? -0.35 : 0.35;
        rover.add(wheel, hub, strut);
      });

      // MastCam Neck & Stereo Camera Head
      const mastGroup = new THREE.Group();
      mastGroup.position.set(0.16, 0.5, 0.24);
      const mastPole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.48, 12), brushedSteel);
      mastPole.position.y = 0.24;
      const camHead = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.14), ceramicWhite);
      camHead.position.y = 0.5;
      const lensMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, metalness: 0.9, roughness: 0.1 });
      const lensL = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.04, 14), lensMat);
      lensL.rotation.x = Math.PI / 2;
      lensL.position.set(-0.06, 0.5, 0.075);
      const lensR = lensL.clone();
      lensR.position.x = 0.06;
      mastGroup.add(mastPole, camHead, lensL, lensR);
      rover.add(mastGroup);

      // High-Gain Dish Antenna
      const dishGroup = new THREE.Group();
      dishGroup.position.set(-0.18, 0.55, -0.22);
      const dish = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.42),
        brushedSteel,
      );
      dish.rotation.x = Math.PI * 0.72;
      dishGroup.add(dish);
      rover.add(dishGroup);

      // RTG Finned Rear Generator
      const rtg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.34, 8), darkTitanium);
      rtg.rotation.x = Math.PI / 3;
      rtg.position.set(0, 0.44, -0.5);
      rover.add(rtg);

      // Articulated Front Robotic Sampling Arm
      const armCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.36, 0.42),
        new THREE.Vector3(-0.18, 0.42, 0.68),
        new THREE.Vector3(-0.04, 0.24, 0.82),
      ]);
      const armTube = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 16, 0.024, 8, false), brushedSteel);
      const drillTurret = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.08, 12), darkTitanium);
      drillTurret.position.set(-0.04, 0.24, 0.84);
      drillTurret.rotation.x = Math.PI / 2;
      rover.add(armTube, drillTurret);

      updateFn = (elapsed) => {
        mastGroup.rotation.y = Math.sin(elapsed * 0.65) * 0.55;
        dishGroup.rotation.y = Math.cos(elapsed * 0.4) * 0.35;
      };
      break;
    }

    // -------------------------------------------------------------------------
    // 04. AUTONOMOUS HUMANOID ROBOT
    // -------------------------------------------------------------------------
    case 'humanoid-atlas': {
      const jointMat = darkTitanium;
      const armorMat = ceramicWhite;
      const visorMat = new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        emissive: 0x0369a1,
        emissiveIntensity: 0.7,
        metalness: 0.9,
        roughness: 0.1,
      });

      const basePlate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.5, 0.06, 28),
        darkTitanium,
      );
      basePlate.position.y = 0.03;
      root.add(basePlate);

      // Feet & Legs
      [-0.16, 0.16].forEach((lx) => {
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.26), jointMat);
        foot.position.set(lx, 0.09, 0.03);
        const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.46, 16), armorMat);
        shin.position.set(lx, 0.35, 0);
        const knee = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 14), jointMat);
        knee.position.set(lx, 0.59, 0.01);
        const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.44, 16), armorMat);
        thigh.position.set(lx, 0.82, 0);
        shin.castShadow = castShadow;
        thigh.castShadow = castShadow;
        root.add(foot, shin, knee, thigh);
      });

      // Pelvis & Articulated Upper Body
      const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.22), jointMat);
      pelvis.position.y = 1.06;
      root.add(pelvis);

      const torsoGroup = new THREE.Group();
      torsoGroup.position.y = 1.14;
      root.add(torsoGroup);

      const chest = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.26), armorMat);
      chest.position.y = 0.24;
      chest.castShadow = castShadow;
      const coreArc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.065, 0.27, 20),
        visorMat,
      );
      coreArc.rotation.x = Math.PI / 2;
      coreArc.position.set(0, 0.26, 0.01);
      torsoGroup.add(chest, coreArc);

      // Head & Optical Visor
      const headGroup = new THREE.Group();
      headGroup.position.y = 0.56;
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.1, 14), jointMat);
      const skull = new THREE.Mesh(new THREE.SphereGeometry(0.125, 22, 18), armorMat);
      skull.position.y = 0.1;
      skull.scale.set(0.9, 1.05, 1.02);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.12), visorMat);
      visor.position.set(0, 0.11, 0.07);
      headGroup.add(neck, skull, visor);
      torsoGroup.add(headGroup);

      // Articulated Arms
      const leftArm = new THREE.Group();
      leftArm.position.set(-0.28, 0.41, 0);
      const rightArm = new THREE.Group();
      rightArm.position.set(0.28, 0.41, 0);

      [leftArm, rightArm].forEach((arm, idx) => {
        const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 14), jointMat);
        const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.28, 14), armorMat);
        upperArm.position.y = -0.15;
        const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), jointMat);
        elbow.position.y = -0.3;
        const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.032, 0.26, 14), armorMat);
        forearm.position.set(0, -0.42, 0.08);
        forearm.rotation.x = -0.55;
        const hand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 0.04), jointMat);
        hand.position.set(0, -0.53, 0.15);
        arm.add(shoulder, upperArm, elbow, forearm, hand);
        arm.rotation.z = idx === 0 ? 0.12 : -0.12;
        torsoGroup.add(arm);
      });

      updateFn = (elapsed) => {
        headGroup.rotation.y = Math.sin(elapsed * 0.7) * 0.35;
        torsoGroup.position.y = 1.14 + Math.sin(elapsed * 1.4) * 0.012;
        leftArm.rotation.x = Math.sin(elapsed * 0.9) * 0.18;
        rightArm.rotation.x = -Math.sin(elapsed * 0.9) * 0.18;
      };
      break;
    }

    // -------------------------------------------------------------------------
    // 05. 6-AXIS INDUSTRIAL ROBOTIC ARM
    // -------------------------------------------------------------------------
    case 'industrial-arm': {
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.36, 0.42, 0.16, 28),
        darkTitanium,
      );
      base.position.y = 0.08;
      root.add(base);

      const turret = new THREE.Group();
      turret.position.y = 0.16;
      root.add(turret);

      const turretHousing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.28, 0.24, 24),
        navyAccent,
      );
      turretHousing.position.y = 0.12;
      turret.add(turretHousing);

      const shoulderPivot = new THREE.Group();
      shoulderPivot.position.set(0, 0.26, 0);
      turret.add(shoulderPivot);

      const shoulderDrum = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.32, 20),
        darkTitanium,
      );
      shoulderDrum.rotation.z = Math.PI / 2;
      const lowerBoom = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.68, 0.16), ceramicWhite);
      lowerBoom.position.y = 0.34;
      lowerBoom.castShadow = castShadow;
      shoulderPivot.add(shoulderDrum, lowerBoom);

      const elbowPivot = new THREE.Group();
      elbowPivot.position.set(0, 0.68, 0);
      shoulderPivot.add(elbowPivot);

      const elbowJoint = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.26, 20),
        darkTitanium,
      );
      elbowJoint.rotation.z = Math.PI / 2;
      const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.58, 16), navyAccent);
      upperArm.rotation.x = Math.PI / 2;
      upperArm.position.z = 0.29;
      upperArm.castShadow = castShadow;
      elbowPivot.add(elbowJoint, upperArm);

      const wristGroup = new THREE.Group();
      wristGroup.position.set(0, 0, 0.6);
      elbowPivot.add(wristGroup);

      const wristServo = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 16), brushedSteel);
      const gripperPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 18), darkTitanium);
      gripperPlate.rotation.x = Math.PI / 2;
      gripperPlate.position.z = 0.09;
      wristGroup.add(wristServo, gripperPlate);

      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        const finger = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.024, 0.14), brushedSteel);
        finger.position.set(Math.cos(a) * 0.065, Math.sin(a) * 0.065, 0.17);
        wristGroup.add(finger);
      }

      // Precision calibration target block on base deck
      const targetBlock = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.16, 0.16),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.7, roughness: 0.2 }),
      );
      targetBlock.position.set(0.55, 0.08, 0.45);
      root.add(targetBlock);

      updateFn = (elapsed) => {
        turret.rotation.y = Math.sin(elapsed * 0.55) * 0.75;
        shoulderPivot.rotation.x = -0.28 + Math.sin(elapsed * 0.55) * 0.22;
        elbowPivot.rotation.x = 0.45 + Math.cos(elapsed * 0.8) * 0.25;
        wristGroup.rotation.z = elapsed * 0.8;
      };
      break;
    }

    // -------------------------------------------------------------------------
    // 06. QUADRUPED RECONNAISSANCE ROBOT
    // -------------------------------------------------------------------------
    case 'quadruped-scout': {
      const bodyGroup = new THREE.Group();
      bodyGroup.position.y = 0.54;
      root.add(bodyGroup);

      // Armored Carbon-Slate Chassis
      const hull = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.92), darkTitanium);
      hull.castShadow = castShadow;
      const topShell = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.84), navyAccent);
      topShell.position.y = 0.11;
      const frontCamBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.06, 0.04),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.8 }),
      );
      frontCamBar.position.set(0, 0.01, 0.47);
      bodyGroup.add(hull, topShell, frontCamBar);

      // LiDAR Dome Turret
      const lidarBase = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.08, 20), brushedSteel);
      lidarBase.position.set(0, 0.17, 0.18);
      const lidarRotor = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.09, 20), darkTitanium);
      lidarRotor.position.set(0, 0.25, 0.18);
      const lidarRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.086, 0.01, 8, 24),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
      );
      lidarRing.rotation.x = Math.PI / 2;
      lidarRing.position.y = 0.01;
      lidarRotor.add(lidarRing);
      bodyGroup.add(lidarBase, lidarRotor);

      // 4 Articulated Legs
      const legOffsets: [number, number][] = [
        [-0.27, 0.34],
        [0.27, 0.34],
        [-0.27, -0.34],
        [0.27, -0.34],
      ];
      legOffsets.forEach(([lx, lz]) => {
        const hip = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 14), brushedSteel);
        hip.rotation.z = Math.PI / 2;
        hip.position.set(lx, -0.02, lz);

        const upperLeg = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.3, 0.08), ceramicWhite);
        upperLeg.position.set(lx * 1.08, -0.17, lz - 0.04);
        upperLeg.rotation.x = 0.28;

        const lowerLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 0.32, 12), darkTitanium);
        lowerLeg.position.set(lx * 1.08, -0.39, lz - 0.02);
        lowerLeg.rotation.x = -0.25;

        const paw = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 12), darkTitanium);
        paw.position.set(lx * 1.08, -0.52, lz + 0.02);

        bodyGroup.add(hip, upperLeg, lowerLeg, paw);
      });

      updateFn = (elapsed) => {
        lidarRotor.rotation.y = elapsed * 4.0;
        bodyGroup.position.y = 0.54 + Math.sin(elapsed * 2.2) * 0.018;
      };
      break;
    }

    // -------------------------------------------------------------------------
    // 07. MAGLEV HYPERLOOP TRAIN
    // -------------------------------------------------------------------------
    case 'maglev-hyperloop': {
      // Superconducting Guideway Track
      const trackBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.16, 2.2), darkTitanium);
      trackBase.position.y = 0.08;
      trackBase.receiveShadow = true;
      root.add(trackBase);

      const railMat = brushedSteel;
      const leftRail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 2.18), railMat);
      leftRail.position.set(-0.4, 0.22, 0);
      const rightRail = leftRail.clone();
      rightRail.position.x = 0.4;
      root.add(leftRail, rightRail);

      // Levitation Coil Strips
      const coilMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.75,
      });
      const coilStripL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 2.1), coilMat);
      coilStripL.position.set(-0.26, 0.17, 0);
      const coilStripR = coilStripL.clone();
      coilStripR.position.x = 0.26;
      root.add(coilStripL, coilStripR);

      // Hovering Maglev Train Car
      const trainGroup = new THREE.Group();
      trainGroup.position.y = 0.42;
      root.add(trainGroup);

      // Sleek Fuselage
      const fuselageShape = new THREE.Shape();
      fuselageShape.moveTo(-0.26, -0.14);
      fuselageShape.lineTo(0.26, -0.14);
      fuselageShape.quadraticCurveTo(0.32, 0.05, 0.22, 0.22);
      fuselageShape.quadraticCurveTo(0, 0.3, -0.22, 0.22);
      fuselageShape.quadraticCurveTo(-0.32, 0.05, -0.26, -0.14);
      const fuselageGeo = new THREE.ExtrudeGeometry(fuselageShape, {
        depth: 1.28,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.03,
        bevelSegments: 3,
      });
      fuselageGeo.center();
      const fuselage = new THREE.Mesh(fuselageGeo, ceramicWhite);
      fuselage.castShadow = castShadow;
      trainGroup.add(fuselage);

      // Aerodynamic Nosecones (front & rear)
      const noseGeo = new THREE.ConeGeometry(0.27, 0.56, 24);
      noseGeo.rotateX(Math.PI / 2);
      const frontNose = new THREE.Mesh(noseGeo, ceramicWhite);
      frontNose.position.z = 0.9;
      frontNose.scale.set(1, 0.72, 1);
      const rearNose = frontNose.clone();
      rearNose.rotation.y = Math.PI;
      rearNose.position.z = -0.9;
      trainGroup.add(frontNose, rearNose);

      // Navy Window Ribbon
      const windowRibbon = new THREE.Mesh(
        new THREE.BoxGeometry(0.57, 0.1, 1.32),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.9, roughness: 0.1 }),
      );
      windowRibbon.position.y = 0.08;
      trainGroup.add(windowRibbon);

      // Blue Accent Stripe
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.03, 1.34), navyAccent);
      stripe.position.y = -0.02;
      trainGroup.add(stripe);

      updateFn = (elapsed) => {
        trainGroup.position.y = 0.42 + Math.sin(elapsed * 2.0) * 0.025;
        trainGroup.position.z = Math.sin(elapsed * 1.1) * 0.08;
      };
      break;
    }

    // -------------------------------------------------------------------------
    // 08. AERODYNAMIC ELECTRIC HYPERCAR
    // -------------------------------------------------------------------------
    case 'aero-hypercar': {
      const carTurntable = new THREE.Group();
      root.add(carTurntable);

      const bodyPaint = new THREE.MeshPhysicalMaterial({
        color: 0x1e3a8a,
        metalness: 0.85,
        roughness: 0.18,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      });

      // Lower Carbon Splitter Chassis
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 1.98), darkTitanium);
      chassis.position.y = 0.16;
      carTurntable.add(chassis);

      // Sculpted Teardrop Side-Profile Extrusion
      const sideProfile = new THREE.Shape();
      sideProfile.moveTo(-0.96, 0.16);
      sideProfile.quadraticCurveTo(-0.98, 0.34, -0.58, 0.39);
      sideProfile.quadraticCurveTo(-0.15, 0.56, 0.22, 0.55);
      sideProfile.quadraticCurveTo(0.65, 0.48, 0.96, 0.36);
      sideProfile.lineTo(0.98, 0.18);
      sideProfile.closePath();

      const bodyGeo = new THREE.ExtrudeGeometry(sideProfile, {
        depth: 0.82,
        bevelEnabled: true,
        bevelThickness: 0.06,
        bevelSize: 0.05,
        bevelSegments: 3,
      });
      bodyGeo.rotateY(Math.PI / 2);
      bodyGeo.center();

      const carBody = new THREE.Mesh(bodyGeo, bodyPaint);
      carBody.position.set(0, 0.33, 0);
      carBody.castShadow = castShadow;
      carTurntable.add(carBody);

      // Smoked Glass Canopy
      const canopy = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 24, 16),
        new THREE.MeshPhysicalMaterial({
          color: 0x0f172a,
          metalness: 0.2,
          roughness: 0.05,
          clearcoat: 1,
        }),
      );
      canopy.scale.set(0.95, 0.46, 1.55);
      canopy.position.set(0, 0.48, 0.05);
      carTurntable.add(canopy);

      // Active Rear Aero Wing
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.03, 0.22), darkTitanium);
      wing.position.set(0, 0.62, -0.84);
      const pylonL = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.18, 0.12), brushedSteel);
      pylonL.position.set(-0.26, 0.52, -0.84);
      const pylonR = pylonL.clone();
      pylonR.position.x = 0.26;
      carTurntable.add(wing, pylonL, pylonR);

      // 4 Turbine Wheels
      const wheels: THREE.Group[] = [];
      const tireMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });
      const wheelCoords: [number, number][] = [
        [-0.48, 0.62],
        [0.48, 0.62],
        [-0.48, -0.62],
        [0.48, -0.62],
      ];
      wheelCoords.forEach(([wx, wz]) => {
        const wGroup = new THREE.Group();
        wGroup.position.set(wx, 0.2, wz);
        const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 24), tireMat);
        tire.rotation.z = Math.PI / 2;
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.15, 16), brushedSteel);
        rim.rotation.z = Math.PI / 2;
        wGroup.add(tire, rim);
        carTurntable.add(wGroup);
        wheels.push(wGroup);
      });

      // Light blade headlights
      const headlight = new THREE.Mesh(
        new THREE.BoxGeometry(0.74, 0.03, 0.05),
        new THREE.MeshBasicMaterial({ color: 0xe0f2fe }),
      );
      headlight.position.set(0, 0.3, 1.0);
      carTurntable.add(headlight);

      updateFn = (elapsed, delta) => {
        carTurntable.rotation.y = Math.sin(elapsed * 0.3) * 0.4;
        wheels.forEach((w) => {
          w.rotation.x += delta * 2.5;
        });
      };
      break;
    }

    // -------------------------------------------------------------------------
    // 09. AUTONOMOUS eVTOL AIR TAXI
    // -------------------------------------------------------------------------
    case 'evtol-airtaxi': {
      const pod = new THREE.Group();
      pod.position.y = 0.42;
      root.add(pod);

      // Landing Skids
      [-0.28, 0.28].forEach((sx) => {
        const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 10), darkTitanium);
        skid.rotation.x = Math.PI / 2;
        skid.position.set(sx, -0.34, 0);
        const strutF = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.22, 8), brushedSteel);
        strutF.position.set(sx * 0.85, -0.24, 0.28);
        const strutB = strutF.clone();
        strutB.position.z = -0.28;
        pod.add(skid, strutF, strutB);
      });

      // Aerodynamic Cabin Fuselage
      const cabin = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 18), ceramicWhite);
      cabin.scale.set(0.95, 0.78, 1.75);
      cabin.castShadow = castShadow;
      const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 14), glassOptic);
      canopy.scale.set(0.92, 0.68, 1.25);
      canopy.position.set(0, 0.06, 0.14);
      pod.add(cabin, canopy);

      // High Gull-Wing & Tail Boom
      const mainWing = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.04, 0.32), ceramicWhite);
      mainWing.position.set(0, 0.22, -0.05);
      const tailBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.85, 12), darkTitanium);
      tailBoom.rotation.x = Math.PI / 2;
      tailBoom.position.set(0, 0.1, -0.68);
      const vTail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.32, 0.26), navyAccent);
      vTail.position.set(0, 0.26, -0.98);
      pod.add(mainWing, tailBoom, vTail);

      // 6 Tilting Ducted-Fan Rotors
      const rotors: THREE.Mesh[] = [];
      const rotorSpots: [number, number, number][] = [
        [-0.86, 0.26, 0.12],
        [-0.45, 0.26, 0.12],
        [0.45, 0.26, 0.12],
        [0.86, 0.26, 0.12],
        [-0.36, 0.16, -0.94],
        [0.36, 0.16, -0.94],
      ];
      rotorSpots.forEach(([rx, ry, rz]) => {
        const duct = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 10, 24), darkTitanium);
        duct.rotation.x = Math.PI / 2;
        duct.position.set(rx, ry, rz);
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.01, 0.03), brushedSteel);
        blade.position.set(rx, ry, rz);
        pod.add(duct, blade);
        rotors.push(blade);
      });

      updateFn = (elapsed, delta) => {
        pod.position.y = 0.44 + Math.sin(elapsed * 1.8) * 0.04;
        rotors.forEach((b, i) => {
          b.rotation.y += delta * (i % 2 === 0 ? 18 : -18);
        });
      };
      break;
    }

    // -------------------------------------------------------------------------
    // 10. QUANTUM PROCESSOR CRYOSTAT
    // -------------------------------------------------------------------------
    case 'quantum-cryostat': {
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        metalness: 0.95,
        roughness: 0.16,
      });
      const copperMat = new THREE.MeshStandardMaterial({
        color: 0xb45309,
        metalness: 0.88,
        roughness: 0.25,
      });

      // Outer suspension gantry frame
      const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.06, 32), darkTitanium);
      baseRing.position.y = 0.03;
      const topFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.08, 32), brushedSteel);
      topFlange.position.y = 1.65;
      root.add(baseRing, topFlange);

      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.62, 12), brushedSteel);
        pillar.position.set(Math.cos(a) * 0.58, 0.84, Math.sin(a) * 0.58);
        root.add(pillar);
      }

      const chandelier = new THREE.Group();
      chandelier.position.y = 1.6;
      root.add(chandelier);

      // 5 Gold-plated Cryogenic Thermal Stages
      const radii = [0.5, 0.42, 0.34, 0.26, 0.18];
      const yOffsets = [-0.2, -0.45, -0.7, -0.95, -1.18];
      radii.forEach((r, idx) => {
        const plate = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.035, 32), goldMat);
        plate.position.y = yOffsets[idx];
        plate.castShadow = castShadow;
        chandelier.add(plate);

        // Vertical brass struts between stages
        if (idx < radii.length - 1) {
          for (let s = 0; s < 4; s++) {
            const a = (s / 4) * Math.PI * 2 + idx * 0.3;
            const strut = new THREE.Mesh(
              new THREE.CylinderGeometry(0.012, 0.012, 0.25, 8),
              copperMat,
            );
            strut.position.set(Math.cos(a) * (r * 0.65), yOffsets[idx] - 0.125, Math.sin(a) * (r * 0.65));
            chandelier.add(strut);
          }
        }
      });

      // Coaxial Superconducting Cable Bundles (TubeGeometry)
      for (let c = 0; c < 6; c++) {
        const a = (c / 6) * Math.PI * 2;
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(Math.cos(a) * 0.36, -0.2, Math.sin(a) * 0.36),
          new THREE.Vector3(Math.cos(a + 0.3) * 0.28, -0.6, Math.sin(a + 0.3) * 0.28),
          new THREE.Vector3(Math.cos(a) * 0.14, -1.16, Math.sin(a) * 0.14),
        ]);
        const cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.011, 6, false), copperMat);
        chandelier.add(cable);
      }

      // Central QPU Sapphire Quantum Chip Package
      const qpuChip = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.06, 0.12),
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 1.1,
          metalness: 0.9,
          roughness: 0.1,
        }),
      );
      qpuChip.position.y = -1.25;
      chandelier.add(qpuChip);

      updateFn = (elapsed) => {
        chandelier.rotation.y = elapsed * 0.25;
      };
      break;
    }

    // -------------------------------------------------------------------------
    // 11. NEURAL NETWORK OPTICAL CUBE
    // -------------------------------------------------------------------------
    case 'neural-optic-cube': {
      const cradle = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.18, 8), darkTitanium);
      cradle.position.y = 0.09;
      root.add(cradle);

      const coreGroup = new THREE.Group();
      coreGroup.position.y = 0.85;
      root.add(coreGroup);

      // Outer Optical Glass Housing
      const glassCube = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.76, 0.76), glassOptic);
      glassCube.renderOrder = 4;
      coreGroup.add(glassCube);

      // Edge Frame
      const edgeFrame = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(0.78, 0.78, 0.78)),
        new THREE.LineBasicMaterial({ color: 0x1e3a8a }),
      );
      coreGroup.add(edgeFrame);

      // 27 Synaptic Photonic Nodes (InstancedMesh)
      const nodeGeo = new THREE.SphereGeometry(0.034, 14, 14);
      const nodeMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.9,
        roughness: 0.15,
      });
      const nodes = new THREE.InstancedMesh(nodeGeo, nodeMat, 27);
      const dummy = new THREE.Object3D();
      const positions: THREE.Vector3[] = [];
      let nIdx = 0;
      for (let x = -1; x <= 1; x++) {
        for (let y = -1; y <= 1; y++) {
          for (let z = -1; z <= 1; z++) {
            const p = new THREE.Vector3(x * 0.22, y * 0.22, z * 0.22);
            positions.push(p);
            dummy.position.copy(p);
            dummy.updateMatrix();
            nodes.setMatrixAt(nIdx++, dummy.matrix);
          }
        }
      }
      nodes.instanceMatrix.needsUpdate = true;
      nodes.computeBoundingSphere();
      coreGroup.add(nodes);

      // Optical Laser Synaptic Connections
      const linePts: number[] = [];
      for (let i = 0; i < positions.length; i++) {
        for (let j = i + 1; j < positions.length; j++) {
          if (positions[i].distanceTo(positions[j]) < 0.26) {
            linePts.push(
              positions[i].x,
              positions[i].y,
              positions[i].z,
              positions[j].x,
              positions[j].y,
              positions[j].z,
            );
          }
        }
      }
      const lineGeo = new THREE.BufferGeometry();
      lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePts, 3));
      const connections = new THREE.LineSegments(
        lineGeo,
        new THREE.LineBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.65 }),
      );
      coreGroup.add(connections);

      // Counter-rotating Gyroscopic Gimbal Ring
      const gyroRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.58, 0.018, 12, 48),
        brushedSteel,
      );
      root.add(gyroRing);
      gyroRing.position.y = 0.85;

      updateFn = (elapsed) => {
        coreGroup.rotation.y = elapsed * 0.35;
        coreGroup.rotation.x = Math.sin(elapsed * 0.4) * 0.22;
        gyroRing.rotation.x = elapsed * 0.45;
        gyroRing.rotation.y = -elapsed * 0.3;
      };
      break;
    }

    // -------------------------------------------------------------------------
    // 12. HOLOGRAPHIC BIO-INTERFACE STATION
    // -------------------------------------------------------------------------
    case 'bio-hologram-deck': {
      // Angled Medical Console Pedestal
      const consoleBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.44, 0.52, 0.36, 24),
        ceramicWhite,
      );
      consoleBase.position.y = 0.18;
      const lensRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.03, 12, 32), darkTitanium);
      lensRing.rotation.x = Math.PI / 2;
      lensRing.position.y = 0.37;
      const emitterPlate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 0.02, 24),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
      );
      emitterPlate.position.y = 0.37;
      root.add(consoleBase, lensRing, emitterPlate);

      // Glass Containment Cylinder
      const chamber = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.42, 1.15, 28, 1, true),
        glassOptic,
      );
      chamber.position.y = 0.96;
      chamber.renderOrder = 4;
      root.add(chamber);

      // 3D DNA Double Helix Hologram
      const dnaGroup = new THREE.Group();
      dnaGroup.position.y = 0.45;
      root.add(dnaGroup);

      const strandA: THREE.Vector3[] = [];
      const strandB: THREE.Vector3[] = [];
      const steps = 26;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const angle = t * Math.PI * 3.5;
        const y = t * 1.02;
        const r = 0.2;
        strandA.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
        strandB.push(new THREE.Vector3(Math.cos(angle + Math.PI) * r, y, Math.sin(angle + Math.PI) * r));
      }

      const holoMatA = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.9,
      });
      const holoMatB = new THREE.MeshStandardMaterial({
        color: 0x818cf8,
        emissive: 0x4f46e5,
        emissiveIntensity: 0.9,
      });

      const tubeA = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strandA), 36, 0.016, 8, false),
        holoMatA,
      );
      const tubeB = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strandB), 36, 0.016, 8, false),
        holoMatB,
      );
      dnaGroup.add(tubeA, tubeB);

      // Base-pair Rungs
      for (let i = 2; i < steps; i += 2) {
        const curve = new THREE.LineCurve3(strandA[i], strandB[i]);
        const rung = new THREE.Mesh(
          new THREE.TubeGeometry(curve, 2, 0.008, 6, false),
          brushedSteel,
        );
        dnaGroup.add(rung);
      }

      updateFn = (elapsed) => {
        dnaGroup.rotation.y = elapsed * 0.7;
        dnaGroup.position.y = 0.45 + Math.sin(elapsed * 1.5) * 0.025;
      };
      break;
    }

    // -------------------------------------------------------------------------
    // 13. ANTIKYTHERA MECHANISM
    // -------------------------------------------------------------------------
    case 'antikythera': {
      const bronzeMat = new THREE.MeshStandardMaterial({
        color: 0x926b36,
        metalness: 0.85,
        roughness: 0.38,
      });
      const patinaMat = new THREE.MeshStandardMaterial({
        color: 0x4d6b53,
        metalness: 0.45,
        roughness: 0.62,
      });
      const woodFrameMat = new THREE.MeshStandardMaterial({
        color: 0x452b19,
        roughness: 0.72,
        metalness: 0.05,
      });

      const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 0.56), woodFrameMat);
      standBase.position.y = 0.05;
      root.add(standBase);

      const mechanism = new THREE.Group();
      mechanism.position.y = 0.78;
      root.add(mechanism);

      // Outer Wooden/Bronze Archaeological Casing Frame
      const frameRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.045, 12, 48), patinaMat);
      mechanism.add(frameRing);

      // Precision Interlocking Bronze Gears
      const gear1 = new THREE.Mesh(createGearGeometry(0.38, 0.08, 32, 0.04), bronzeMat);
      gear1.position.set(-0.08, 0, -0.02);
      gear1.castShadow = castShadow;

      const gear2 = new THREE.Mesh(createGearGeometry(0.22, 0.05, 18, 0.04), patinaMat);
      gear2.position.set(0.28, 0.22, 0.03);

      const gear3 = new THREE.Mesh(createGearGeometry(0.18, 0.04, 15, 0.04), bronzeMat);
      gear3.position.set(0.18, -0.28, 0.04);

      const gear4 = new THREE.Mesh(createGearGeometry(0.14, 0.03, 12, 0.04), bronzeMat);
      gear4.position.set(-0.34, 0.24, 0.03);

      mechanism.add(gear1, gear2, gear3, gear4);

      // Engraved Zodiac Pointer Dial Hand
      const pointer = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.025, 0.02), brushedSteel);
      pointer.position.set(-0.08, 0, 0.07);
      mechanism.add(pointer);

      updateFn = (elapsed) => {
        gear1.rotation.z = elapsed * 0.3;
        gear2.rotation.z = -elapsed * (32 / 18) * 0.3;
        gear3.rotation.z = -elapsed * (32 / 15) * 0.3;
        gear4.rotation.z = -elapsed * (32 / 12) * 0.3;
        pointer.rotation.z = elapsed * 0.12;
      };
      break;
    }

    // -------------------------------------------------------------------------
    // 14. LEONARDO DA VINCI ORNITHOPTER
    // -------------------------------------------------------------------------
    case 'davinci-ornithopter': {
      const timberMat = new THREE.MeshStandardMaterial({
        color: 0x784b2a,
        roughness: 0.74,
        metalness: 0.04,
      });
      const parchmentMat = new THREE.MeshStandardMaterial({
        color: 0xe9dec8,
        roughness: 0.85,
        metalness: 0.0,
        side: THREE.DoubleSide,
      });
      const ironMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        metalness: 0.82,
        roughness: 0.45,
      });

      const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 0.55, 16), ironMat);
      mount.position.y = 0.275;
      root.add(mount);

      const craft = new THREE.Group();
      craft.position.y = 0.65;
      craft.rotation.x = -0.15;
      root.add(craft);

      // Central Timber Keel & Crank Wheel
      const keel = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 1.35), timberMat);
      const tailFan = new THREE.Mesh(
        new THREE.CircleGeometry(0.28, 16, -Math.PI * 0.35, Math.PI * 0.7),
        parchmentMat,
      );
      tailFan.rotation.x = -Math.PI / 2;
      tailFan.rotation.z = Math.PI / 2;
      tailFan.position.set(0, 0.02, -0.75);
      const crankWheel = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.02, 10, 24), ironMat);
      crankWheel.rotation.y = Math.PI / 2;
      crankWheel.position.set(0, 0.14, 0.1);
      craft.add(keel, tailFan, crankWheel);

      // Articulated Bat-Wing Membrane Shape
      const wingShape = new THREE.Shape();
      wingShape.moveTo(0, 0.18);
      wingShape.quadraticCurveTo(0.45, 0.35, 0.96, 0.14);
      wingShape.quadraticCurveTo(0.75, -0.24, 0.52, -0.28);
      wingShape.quadraticCurveTo(0.28, -0.14, 0, -0.22);
      wingShape.closePath();
      const wingMembraneGeo = new THREE.ShapeGeometry(wingShape);

      const leftWing = new THREE.Group();
      const rightWing = new THREE.Group();

      [leftWing, rightWing].forEach((wg, idx) => {
        const spar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.025, 0.98, 10), timberMat);
        spar.rotation.z = Math.PI / 2;
        spar.position.set(0.48, 0.06, 0.12);
        const membrane = new THREE.Mesh(wingMembraneGeo, parchmentMat);
        membrane.rotation.x = -Math.PI / 2;
        membrane.castShadow = castShadow;
        wg.add(spar, membrane);
        if (idx === 0) {
          wg.scale.x = -1;
          wg.position.set(-0.05, 0.08, 0);
        } else {
          wg.position.set(0.05, 0.08, 0);
        }
        craft.add(wg);
      });

      updateFn = (elapsed) => {
        const flap = Math.sin(elapsed * 1.8) * 0.28;
        leftWing.rotation.z = -flap;
        rightWing.rotation.z = flap;
        crankWheel.rotation.x = elapsed * 1.8;
      };
      break;
    }

    // -------------------------------------------------------------------------
    // 15. GALILEO REFRACTOR TELESCOPE
    // -------------------------------------------------------------------------
    case 'galileo-telescope': {
      const brassMat = new THREE.MeshStandardMaterial({
        color: 0xd97706,
        metalness: 0.9,
        roughness: 0.22,
      });
      const leatherTubeMat = new THREE.MeshStandardMaterial({
        color: 0x5c341d,
        roughness: 0.65,
        metalness: 0.08,
      });

      // Ornate Alt-Azimuth Tripod
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        const legCurve = new THREE.LineCurve3(
          new THREE.Vector3(Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42),
          new THREE.Vector3(Math.cos(a) * 0.06, 0.78, Math.sin(a) * 0.06),
        );
        const leg = new THREE.Mesh(
          new THREE.TubeGeometry(legCurve, 4, 0.026, 8, false),
          leatherTubeMat,
        );
        leg.castShadow = castShadow;
        root.add(leg);
      }

      const mountHub = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.12, 20), brassMat);
      mountHub.position.y = 0.8;
      root.add(mountHub);

      // Celestial Armillary Ring around Hub
      const armillaryRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.015, 10, 36), brassMat);
      armillaryRing.position.y = 0.88;
      root.add(armillaryRing);

      // Tilting Telescope Tube Assembly
      const scopeGroup = new THREE.Group();
      scopeGroup.position.y = 0.88;
      scopeGroup.rotation.x = -0.38;
      root.add(scopeGroup);

      const mainTube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.068, 0.056, 1.05, 24),
        leatherTubeMat,
      );
      mainTube.rotation.x = Math.PI / 2;
      mainTube.castShadow = castShadow;
      scopeGroup.add(mainTube);

      // Polished Brass Collars & Eyepiece
      [-0.48, 0, 0.48].forEach((zOff) => {
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.06, 24), brassMat);
        band.rotation.x = Math.PI / 2;
        band.position.z = zOff;
        scopeGroup.add(band);
      });

      const eyepiece = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.24, 18), brassMat);
      eyepiece.rotation.x = Math.PI / 2;
      eyepiece.position.z = -0.62;
      scopeGroup.add(eyepiece);

      // Objective Optical Glass Lens
      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.06, 18, 12), glassOptic);
      lens.scale.set(1, 1, 0.25);
      lens.position.z = 0.52;
      scopeGroup.add(lens);

      updateFn = (elapsed) => {
        scopeGroup.rotation.y = Math.sin(elapsed * 0.4) * 0.45;
        armillaryRing.rotation.y = elapsed * 0.35;
      };
      break;
    }

    default: {
      const fallback = new THREE.Mesh(new THREE.OctahedronGeometry(0.4, 1), brushedSteel);
      fallback.position.y = 0.6;
      root.add(fallback);
    }
  }

  return {
    group: root,
    update: updateFn,
  };
}
