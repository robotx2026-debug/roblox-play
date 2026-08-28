import * as THREE from "three";

export interface PetSimEggPod {
  group: THREE.Group;
  type: "common" | "gold" | "legendary";
  nameUz: string;
  price: number;
  pos: THREE.Vector3;
}

export interface CoinChest {
  group: THREE.Group;
  hp: number;
  maxHp: number;
  pos: THREE.Vector3;
  value: number;
}

export function createPetSimWorld(): {
  group: THREE.Group;
  eggs: PetSimEggPod[];
  chests: CoinChest[];
} {
  const worldGroup = new THREE.Group();
  const eggs: PetSimEggPod[] = [];
  const chests: CoinChest[] = [];

  // 1. Lush Green Fantasy Meadow Platform
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.75 });
  const meadowGeo = new THREE.CylinderGeometry(48, 52, 4, 48);
  const meadow = new THREE.Mesh(meadowGeo, grassMat);
  meadow.position.y = -2;
  meadow.receiveShadow = true;
  worldGroup.add(meadow);

  // Decorative giant mushrooms
  const mushroomColors = [0xef4444, 0x3b82f6, 0xa855f7];
  for (let m = 0; m < 8; m++) {
    const angle = (m * Math.PI) / 4;
    const dist = 36 + (m % 2) * 5;
    const mx = Math.cos(angle) * dist;
    const mz = Math.sin(angle) * dist;

    const stemMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.8 });
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 4, 8), stemMat);
    stem.position.set(mx, 2, mz);
    worldGroup.add(stem);

    const capMat = new THREE.MeshStandardMaterial({
      color: mushroomColors[m % mushroomColors.length],
      roughness: 0.4,
      emissive: mushroomColors[m % mushroomColors.length],
      emissiveIntensity: 0.3,
    });
    const cap = new THREE.Mesh(new THREE.ConeGeometry(2.5, 1.8, 12), capMat);
    cap.position.set(mx, 4.5, mz);
    worldGroup.add(cap);
  }

  // 2. Three Egg Hatching Stations
  const eggConfigs = [
    { type: "common" as const, nameUz: "Oddiy Tuxum", color: 0x38bdf8, price: 100, x: -14, z: 12 },
    { type: "gold" as const, nameUz: "Oltin Tuxum", color: 0xfacc15, price: 250, x: 0, z: 16 },
    { type: "legendary" as const, nameUz: "Afsonaviy Tuxum", color: 0xa855f7, price: 500, x: 14, z: 12 },
  ];

  eggConfigs.forEach((ec) => {
    const podGroup = new THREE.Group();
    podGroup.position.set(ec.x, 0, ec.z);

    // Nest Base
    const nestMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
    const nest = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.4, 8, 24), nestMat);
    nest.rotation.x = Math.PI / 2;
    nest.position.y = 0.4;
    podGroup.add(nest);

    // Giant Egg Mesh
    const eggGeo = new THREE.SphereGeometry(1.2, 24, 24);
    eggGeo.scale(1, 1.4, 1);
    const eggMat = new THREE.MeshStandardMaterial({
      color: ec.color,
      emissive: ec.color,
      emissiveIntensity: 0.6,
      roughness: 0.25,
      metalness: 0.5,
    });
    const eggMesh = new THREE.Mesh(eggGeo, eggMat);
    eggMesh.position.y = 2.0;
    eggMesh.castShadow = true;
    podGroup.add(eggMesh);

    // Light
    const eLight = new THREE.PointLight(ec.color, 1.5, 12);
    eLight.position.y = 2.5;
    podGroup.add(eLight);

    // Floating Price Tag
    const tagCanvas = document.createElement("canvas");
    tagCanvas.width = 256;
    tagCanvas.height = 64;
    const tctx = tagCanvas.getContext("2d");
    if (tctx) {
      tctx.fillStyle = "rgba(0,0,0,0.85)";
      tctx.roundRect(4, 4, 248, 56, 12);
      tctx.fill();
      tctx.strokeStyle = "#" + ec.color.toString(16).padStart(6, "0");
      tctx.lineWidth = 3;
      tctx.stroke();

      tctx.font = "bold 18px sans-serif";
      tctx.fillStyle = "#ffffff";
      tctx.textAlign = "center";
      tctx.fillText(`🥚 ${ec.nameUz}`, 128, 28);
      tctx.font = "bold 15px sans-serif";
      tctx.fillStyle = "#facc15";
      tctx.fillText(`[E] OCHISH: ${ec.price} TANGA`, 128, 48);
    }
    const tagTex = new THREE.CanvasTexture(tagCanvas);
    const tagSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tagTex }));
    tagSprite.scale.set(3.4, 0.85, 1);
    tagSprite.position.set(0, 4.4, 0);
    podGroup.add(tagSprite);

    worldGroup.add(podGroup);
    eggs.push({
      group: podGroup,
      type: ec.type,
      nameUz: ec.nameUz,
      price: ec.price,
      pos: new THREE.Vector3(ec.x, 0, ec.z),
    });
  });

  // 3. Giant Golden Coin Chests to Farm
  const chestConfigs = [
    { x: -16, z: -14, hp: 500, value: 120 },
    { x: 16, z: -14, hp: 500, value: 120 },
    { x: 0, z: -22, hp: 1200, value: 350 }, // Giant Super Chest
  ];

  const goldChestMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.5,
    metalness: 0.95,
    roughness: 0.15,
  });

  const ironBandMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.8,
    roughness: 0.3,
  });

  chestConfigs.forEach((cc, idx) => {
    const cGroup = new THREE.Group();
    cGroup.position.set(cc.x, 0, cc.z);
    cGroup.name = `coin_chest_${idx}`;

    const chestBody = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.0, 2.4), goldChestMat);
    chestBody.position.y = 1.0;
    chestBody.castShadow = true;
    cGroup.add(chestBody);

    const chestLid = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 3.2, 16, 1, false, 0, Math.PI), goldChestMat);
    chestLid.rotation.z = Math.PI / 2;
    chestLid.position.set(0, 2.0, 0);
    cGroup.add(chestLid);

    // Iron Band Straps
    const band1 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.1, 2.44), ironBandMat);
    band1.position.set(-0.8, 1.05, 0);
    cGroup.add(band1);

    const band2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.1, 2.44), ironBandMat);
    band2.position.set(0.8, 1.05, 0);
    cGroup.add(band2);

    // Chest HP bar
    const hpCanvas = document.createElement("canvas");
    hpCanvas.width = 128;
    hpCanvas.height = 32;
    const hctx = hpCanvas.getContext("2d");
    if (hctx) {
      hctx.fillStyle = "rgba(0,0,0,0.85)";
      hctx.fillRect(0, 0, 128, 32);
      hctx.fillStyle = "#facc15";
      hctx.fillRect(4, 4, 120, 24);
      hctx.font = "bold 13px sans-serif";
      hctx.fillStyle = "#000000";
      hctx.textAlign = "center";
      hctx.fillText(`XAZINA HP: ${cc.hp}`, 64, 20);
    }
    const hpTex = new THREE.CanvasTexture(hpCanvas);
    const hpSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: hpTex }));
    hpSprite.scale.set(2.4, 0.6, 1);
    hpSprite.position.set(0, 3.4, 0);
    cGroup.add(hpSprite);

    worldGroup.add(cGroup);
    chests.push({
      group: cGroup,
      hp: cc.hp,
      maxHp: cc.hp,
      pos: new THREE.Vector3(cc.x, 0, cc.z),
      value: cc.value,
    });
  });

  return { group: worldGroup, eggs, chests };
}

export function createCompanionPetMesh(petType: string): THREE.Group {
  const petGroup = new THREE.Group();
  petGroup.name = "companion_pet";

  let mainColor = 0xf59e0b; // Golden cat
  if (petType === "dragon") mainColor = 0xa855f7; // Purple dragon
  if (petType === "dog") mainColor = 0x38bdf8; // Blue dog

  const bodyMat = new THREE.MeshStandardMaterial({
    color: mainColor,
    emissive: mainColor,
    emissiveIntensity: 0.4,
    roughness: 0.3,
  });

  // Cute blocky cuboid body
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), bodyMat);
  body.castShadow = true;
  petGroup.add(body);

  // Big cute eyes
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.05), eyeMat);
  eyeL.position.set(-0.25, 0.08, 0.48);
  petGroup.add(eyeL);

  const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.05), eyeMat);
  eyeR.position.set(0.25, 0.08, 0.48);
  petGroup.add(eyeR);

  // Sparkle highlights in eyes
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const sparkL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), sparkMat);
  sparkL.position.set(-0.22, 0.12, 0.5);
  petGroup.add(sparkL);

  const sparkR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), sparkMat);
  sparkR.position.set(0.28, 0.12, 0.5);
  petGroup.add(sparkR);

  // Ears
  if (petType === "dragon") {
    // Dragon Horns & Wings
    const hornMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8 });
    const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.4, 6), hornMat);
    hornL.position.set(-0.35, 0.6, -0.1);
    hornL.rotation.z = -0.3;
    petGroup.add(hornL);

    const hornR = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.4, 6), hornMat);
    hornR.position.set(0.35, 0.6, -0.1);
    hornR.rotation.z = 0.3;
    petGroup.add(hornR);

    // Wings
    const wingGeo = new THREE.BoxGeometry(0.6, 0.05, 0.4);
    const wingL = new THREE.Mesh(wingGeo, bodyMat);
    wingL.position.set(-0.65, 0.2, -0.2);
    wingL.rotation.z = -0.4;
    petGroup.add(wingL);

    const wingR = new THREE.Mesh(wingGeo, bodyMat);
    wingR.position.set(0.65, 0.2, -0.2);
    wingR.rotation.z = 0.4;
    petGroup.add(wingR);
  } else {
    // Cat or Dog Ears
    const earGeo = new THREE.ConeGeometry(0.2, 0.35, 4);
    const earL = new THREE.Mesh(earGeo, bodyMat);
    earL.position.set(-0.32, 0.58, 0.1);
    earL.rotation.z = -0.2;
    petGroup.add(earL);

    const earR = new THREE.Mesh(earGeo, bodyMat);
    earR.position.set(0.32, 0.58, 0.1);
    earR.rotation.z = 0.2;
    petGroup.add(earR);
  }

  // Floating Halo Ring
  const haloGeo = new THREE.TorusGeometry(0.65, 0.04, 8, 24);
  const haloMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfacc15,
    emissiveIntensity: 1.2,
  });
  const halo = new THREE.Mesh(haloGeo, haloMat);
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 0.75;
  petGroup.add(halo);

  return petGroup;
}
