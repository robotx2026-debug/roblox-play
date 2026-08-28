import * as THREE from "three";

export interface SportsCarObject {
  group: THREE.Group;
  wheels: THREE.Mesh[];
  headlights: THREE.SpotLight[];
  speed: number;
  maxSpeed: number;
  heading: number;
  isOccupied: boolean;
}

export function createSportsCarMesh(x: number, y: number, z: number): SportsCarObject {
  const carGroup = new THREE.Group();
  carGroup.position.set(x, y, z);
  carGroup.name = "sports_car_interactive";

  // Car Paint Material (Vibrant Red with Glossy Finish)
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    metalness: 0.85,
    roughness: 0.2,
  });

  // Black Carbon Fiber Trim Material
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    metalness: 0.7,
    roughness: 0.4,
  });

  // Tinted Glass
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.9,
    roughness: 0.1,
    transparent: true,
    opacity: 0.85,
  });

  // Wheel Rim & Tire Materials
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.8 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.15 });

  // 1. Lower Chassis
  const chassisGeo = new THREE.BoxGeometry(2.4, 0.6, 5.0);
  const chassis = new THREE.Mesh(chassisGeo, bodyMat);
  chassis.position.y = 0.55;
  chassis.castShadow = true;
  carGroup.add(chassis);

  // 2. Cabin / Windshield (Sports Coupe silhouette)
  const cabinGeo = new THREE.BoxGeometry(2.1, 0.65, 2.6);
  const cabin = new THREE.Mesh(cabinGeo, glassMat);
  cabin.position.set(0, 1.1, -0.2);
  cabin.castShadow = true;
  carGroup.add(cabin);

  // Roof cap
  const roofGeo = new THREE.BoxGeometry(2.0, 0.1, 1.8);
  const roof = new THREE.Mesh(roofGeo, bodyMat);
  roof.position.set(0, 1.45, -0.2);
  carGroup.add(roof);

  // Front Hood slope
  const hoodGeo = new THREE.BoxGeometry(2.2, 0.2, 1.4);
  const hood = new THREE.Mesh(hoodGeo, bodyMat);
  hood.position.set(0, 0.85, 1.6);
  carGroup.add(hood);

  // Rear Spoiler Wing (Aerodynamic GT Wing)
  const spoilerStrut1 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 8), trimMat);
  spoilerStrut1.position.set(-0.8, 1.1, -2.1);
  carGroup.add(spoilerStrut1);

  const spoilerStrut2 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 8), trimMat);
  spoilerStrut2.position.set(0.8, 1.1, -2.1);
  carGroup.add(spoilerStrut2);

  const spoilerWing = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.6), trimMat);
  spoilerWing.position.set(0, 1.4, -2.1);
  carGroup.add(spoilerWing);

  // 3. Headlights (Bright Xenon Glowing Lenses)
  const headLightLensMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.5,
  });

  const hlLeft = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.1), headLightLensMat);
  hlLeft.position.set(-0.8, 0.65, 2.52);
  carGroup.add(hlLeft);

  const hlRight = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.1), headLightLensMat);
  hlRight.position.set(0.8, 0.65, 2.52);
  carGroup.add(hlRight);

  // Real 3D Headlight Spotlights illuminating the road ahead
  const spotLeft = new THREE.SpotLight(0xbae6fd, 2.5, 35, Math.PI / 6, 0.5, 1);
  spotLeft.position.set(-0.8, 0.65, 2.5);
  spotLeft.target.position.set(-0.8, 0, 15);
  carGroup.add(spotLeft);
  carGroup.add(spotLeft.target);

  const spotRight = new THREE.SpotLight(0xbae6fd, 2.5, 35, Math.PI / 6, 0.5, 1);
  spotRight.position.set(0.8, 0.65, 2.5);
  spotRight.target.position.set(0.8, 0, 15);
  carGroup.add(spotRight);
  carGroup.add(spotRight.target);

  // Taillights (Neon Red)
  const tailLightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 1.2,
  });
  const tlBar = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.15, 0.1), tailLightMat);
  tlBar.position.set(0, 0.7, -2.52);
  carGroup.add(tlBar);

  // 4. Four Wheels with rotating rims
  const wheels: THREE.Mesh[] = [];
  const wheelPositions = [
    { x: -1.25, y: 0.42, z: 1.4 },
    { x: 1.25, y: 0.42, z: 1.4 },
    { x: -1.25, y: 0.42, z: -1.4 },
    { x: 1.25, y: 0.42, z: -1.4 },
  ];

  wheelPositions.forEach((pos) => {
    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(pos.x, pos.y, pos.z);

    const tireGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.35, 16);
    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    wheelGroup.add(tire);

    const rimGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.36, 12);
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.z = Math.PI / 2;
    wheelGroup.add(rim);

    carGroup.add(wheelGroup);
    wheels.push(tire);
  });

  // Floating 3D Interaction Prompt
  const promptCanvas = document.createElement("canvas");
  promptCanvas.width = 256;
  promptCanvas.height = 64;
  const pctx = promptCanvas.getContext("2d");
  if (pctx) {
    pctx.fillStyle = "rgba(0,0,0,0.85)";
    pctx.roundRect(4, 4, 248, 56, 12);
    pctx.fill();
    pctx.strokeStyle = "#10b981";
    pctx.lineWidth = 4;
    pctx.stroke();
    pctx.font = "bold 22px sans-serif";
    pctx.fillStyle = "#ffffff";
    pctx.textAlign = "center";
    pctx.fillText("🚗 [E] MINISH (DRIVE)", 128, 38);
  }
  const promptTex = new THREE.CanvasTexture(promptCanvas);
  const promptSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: promptTex }));
  promptSprite.scale.set(3.2, 0.8, 1);
  promptSprite.position.set(0, 2.2, 0);
  promptSprite.name = "car_prompt_sprite";
  carGroup.add(promptSprite);

  return {
    group: carGroup,
    wheels,
    headlights: [spotLeft, spotRight],
    speed: 0,
    maxSpeed: 45,
    heading: 0,
    isOccupied: false,
  };
}

export function createSuburbanVillaMesh(
  x: number,
  z: number,
  claimedBy: string | null
): { group: THREE.Group; updateClaimSign: (name: string) => void } {
  const villaGroup = new THREE.Group();
  villaGroup.position.set(x, 0, z);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.6 });
  const woodDoorMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
  const lawnMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.85 });
  const fenceMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
  const windowGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfde047,
    emissiveIntensity: 0.8,
  });

  // Front Lawn
  const lawn = new THREE.Mesh(new THREE.BoxGeometry(26, 0.2, 22), lawnMat);
  lawn.position.set(0, 0.1, 0);
  lawn.receiveShadow = true;
  villaGroup.add(lawn);

  // House Body 1st Floor
  const floor1 = new THREE.Mesh(new THREE.BoxGeometry(18, 5, 14), wallMat);
  floor1.position.set(0, 2.7, -2);
  floor1.castShadow = true;
  floor1.receiveShadow = true;
  villaGroup.add(floor1);

  // House Body 2nd Floor
  const floor2 = new THREE.Mesh(new THREE.BoxGeometry(14, 4.5, 12), wallMat);
  floor2.position.set(0, 7.2, -2);
  floor2.castShadow = true;
  villaGroup.add(floor2);

  // Sloped Roof (Gable Roof)
  const roofGeo = new THREE.ConeGeometry(12, 3.5, 4);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.set(0, 11, -2);
  roof.scale.set(1.1, 1, 0.9);
  roof.castShadow = true;
  villaGroup.add(roof);

  // Front Door
  const door = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.8, 0.2), woodDoorMat);
  door.position.set(0, 2.1, 5.1);
  villaGroup.add(door);

  // Windows with warm light
  const win1 = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.2), windowGlowMat);
  win1.position.set(-5, 2.8, 5.1);
  villaGroup.add(win1);

  const win2 = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.2), windowGlowMat);
  win2.position.set(5, 2.8, 5.1);
  villaGroup.add(win2);

  // White Picket Fence along front
  for (let f = -12; f <= 12; f += 2) {
    if (Math.abs(f) > 2.5) {
      const picket = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.2, 0.1), fenceMat);
      picket.position.set(f, 0.8, 9.5);
      villaGroup.add(picket);
    }
  }

  // Neon Claim Sign above Villa Door
  const signCanvas = document.createElement("canvas");
  signCanvas.width = 512;
  signCanvas.height = 128;
  const sctx = signCanvas.getContext("2d");

  const redrawSign = (owner: string | null) => {
    if (!sctx) return;
    sctx.clearRect(0, 0, 512, 128);
    sctx.fillStyle = owner ? "rgba(16, 185, 129, 0.85)" : "rgba(234, 179, 8, 0.85)";
    sctx.roundRect(8, 8, 496, 112, 20);
    sctx.fill();
    sctx.strokeStyle = "#ffffff";
    sctx.lineWidth = 5;
    sctx.stroke();

    sctx.font = "bold 32px sans-serif";
    sctx.fillStyle = "#ffffff";
    sctx.textAlign = "center";
    if (owner) {
      sctx.fillText(`🏡 ${owner}ning Hashamatli Villasi`, 256, 56);
      sctx.font = "bold 24px sans-serif";
      sctx.fillStyle = "#fef08a";
      sctx.fillText("XUSUSIY MULK (PRIVATE)", 256, 92);
    } else {
      sctx.fillText("🏡 UY BO'SH (BUY FOR FREE)", 256, 56);
      sctx.font = "bold 24px sans-serif";
      sctx.fillStyle = "#000000";
      sctx.fillText("[E] BOSIB EGALLASH", 256, 92);
    }
  };

  redrawSign(claimedBy);
  const signTexture = new THREE.CanvasTexture(signCanvas);
  const signSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: signTexture }));
  signSprite.scale.set(6.5, 1.6, 1);
  signSprite.position.set(0, 6.2, 5.2);
  villaGroup.add(signSprite);

  return {
    group: villaGroup,
    updateClaimSign: (newName: string) => {
      redrawSign(newName);
      signTexture.needsUpdate = true;
    },
  };
}
