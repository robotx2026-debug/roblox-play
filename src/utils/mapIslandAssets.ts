import * as THREE from "three";

export interface DevilFruitItem {
  id: "flame" | "light" | "ice" | "buddha";
  nameUz: string;
  color: number;
  emissive: number;
  mesh: THREE.Group;
  pos: THREE.Vector3;
}

export function createDevilFruitPedestals(): {
  group: THREE.Group;
  fruits: DevilFruitItem[];
} {
  const fruitGroup = new THREE.Group();
  const fruits: DevilFruitItem[] = [];

  const fruitConfigs = [
    { id: "flame" as const, nameUz: "🔥 Olov Mevasi (Flame)", color: 0xf97316, emissive: 0xea580c, x: -9, z: 28 },
    { id: "light" as const, nameUz: "⚡ Yorug'lik Mevasi (Light)", color: 0xfacc15, emissive: 0xca8a04, x: -3, z: 28 },
    { id: "ice" as const, nameUz: "❄️ Muz Mevasi (Ice)", color: 0x38bdf8, emissive: 0x0284c7, x: 3, z: 28 },
    { id: "buddha" as const, nameUz: "🟡 Budda Mevasi (Buddha)", color: 0xfef08a, emissive: 0xd97706, x: 9, z: 28 },
  ];

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 });
  const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.2 });

  fruitConfigs.forEach((fc) => {
    const itemGroup = new THREE.Group();
    itemGroup.position.set(fc.x, 0.4, fc.z);

    // Stone Pedestal Pillar
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.2, 1.8, 16), stoneMat);
    pedestal.position.y = 0.9;
    pedestal.castShadow = true;
    pedestal.receiveShadow = true;
    itemGroup.add(pedestal);

    const pedGoldRim = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.08, 8, 24), goldTrimMat);
    pedGoldRim.rotation.x = Math.PI / 2;
    pedGoldRim.position.y = 1.8;
    itemGroup.add(pedGoldRim);

    // Hovering Fruit Mesh
    const fruitCore = new THREE.Group();
    fruitCore.position.y = 2.8;

    const fruitMat = new THREE.MeshStandardMaterial({
      color: fc.color,
      emissive: fc.emissive,
      emissiveIntensity: 1.2,
      roughness: 0.2,
      metalness: 0.6,
    });

    if (fc.id === "flame") {
      const orb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 1), fruitMat);
      fruitCore.add(orb);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.08, 8, 24), fruitMat);
      ring.rotation.x = Math.PI / 3;
      fruitCore.add(ring);
    } else if (fc.id === "light") {
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), fruitMat);
      fruitCore.add(star);
    } else if (fc.id === "ice") {
      const crystal = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 0), fruitMat);
      fruitCore.add(crystal);
    } else {
      const buddhaOrb = new THREE.Mesh(new THREE.SphereGeometry(0.65, 16, 16), fruitMat);
      fruitCore.add(buddhaOrb);
    }

    // Fruit Stem
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.35, 8), stemMat);
    stem.position.y = 0.65;
    fruitCore.add(stem);

    // Glowing PointLight
    const fLight = new THREE.PointLight(fc.color, 1.5, 10);
    fLight.position.y = 2.8;
    itemGroup.add(fLight);

    itemGroup.add(fruitCore);

    // Floating Interaction Label
    const tagCanvas = document.createElement("canvas");
    tagCanvas.width = 256;
    tagCanvas.height = 64;
    const tctx = tagCanvas.getContext("2d");
    if (tctx) {
      tctx.fillStyle = "rgba(0,0,0,0.85)";
      tctx.roundRect(4, 4, 248, 56, 12);
      tctx.fill();
      tctx.strokeStyle = "#" + fc.color.toString(16).padStart(6, "0");
      tctx.lineWidth = 3;
      tctx.stroke();

      tctx.font = "bold 18px sans-serif";
      tctx.fillStyle = "#ffffff";
      tctx.textAlign = "center";
      tctx.fillText(fc.nameUz, 128, 28);
      tctx.font = "bold 14px sans-serif";
      tctx.fillStyle = "#38bdf8";
      tctx.fillText("[E] BOSIB OLISH", 128, 48);
    }
    const tagTex = new THREE.CanvasTexture(tagCanvas);
    const tagSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tagTex }));
    tagSprite.scale.set(3.2, 0.8, 1);
    tagSprite.position.set(0, 4.0, 0);
    itemGroup.add(tagSprite);

    fruitGroup.add(itemGroup);
    fruits.push({
      id: fc.id,
      nameUz: fc.nameUz,
      color: fc.color,
      emissive: fc.emissive,
      mesh: fruitCore,
      pos: new THREE.Vector3(fc.x, 0.4, fc.z),
    });
  });

  return { group: fruitGroup, fruits };
}

export function createPirateGalleonShip(x: number, y: number, z: number): THREE.Group {
  const shipGroup = new THREE.Group();
  shipGroup.position.set(x, y, z);
  shipGroup.rotation.y = -Math.PI / 2;

  const woodHullMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.8 });
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 });
  const sailMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9, side: THREE.DoubleSide });
  const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.2 });

  // 1. Ship Hull
  const hullGeo = new THREE.CylinderGeometry(4.5, 3.2, 26, 12);
  hullGeo.scale(1, 0.6, 0.4);
  const hull = new THREE.Mesh(hullGeo, woodHullMat);
  hull.rotation.x = Math.PI / 2;
  hull.position.y = 1.6;
  hull.castShadow = true;
  shipGroup.add(hull);

  // Deck Flat Top
  const deckGeo = new THREE.BoxGeometry(7, 0.4, 24);
  const deck = new THREE.Mesh(deckGeo, deckMat);
  deck.position.y = 2.4;
  deck.receiveShadow = true;
  shipGroup.add(deck);

  // 2. Three Tall Wooden Masts
  const mastMat = new THREE.MeshStandardMaterial({ color: 0x271306, roughness: 0.9 });
  const mastPositions = [-6, 0, 6];
  mastPositions.forEach((mz, idx) => {
    const mastHeight = 16 - Math.abs(mz) * 0.5;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, mastHeight, 8), mastMat);
    mast.position.set(0, 2.4 + mastHeight / 2, mz);
    mast.castShadow = true;
    shipGroup.add(mast);

    // Cross yardarms
    const yardarm = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 8 - idx, 8), mastMat);
    yardarm.rotation.z = Math.PI / 2;
    yardarm.position.set(0, 2.4 + mastHeight * 0.75, mz);
    shipGroup.add(yardarm);

    // Black Pirate Sails with Jolly Roger skull accent
    const sailGeo = new THREE.PlaneGeometry(7 - idx, 5);
    const sail = new THREE.Mesh(sailGeo, sailMat);
    sail.position.set(0, 2.4 + mastHeight * 0.55, mz + 0.1);
    shipGroup.add(sail);
  });

  // Pirate Gold Lantern on stern
  const lantern = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 1.2, 0.8),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.2 })
  );
  lantern.position.set(0, 4.2, -12);
  shipGroup.add(lantern);

  const lanternLight = new THREE.PointLight(0xf59e0b, 1.8, 20);
  lanternLight.position.set(0, 4.2, -12);
  shipGroup.add(lanternLight);

  return shipGroup;
}

export function createPirateTrainingDummies(): {
  group: THREE.Group;
  dummies: { group: THREE.Group; hp: number; maxHp: number; pos: THREE.Vector3 }[];
} {
  const dummyGroup = new THREE.Group();
  const dummies: { group: THREE.Group; hp: number; maxHp: number; pos: THREE.Vector3 }[] = [];

  const dummyPositions = [
    { x: -14, z: 12 },
    { x: -14, z: -4 },
    { x: -10, z: -16 },
  ];

  const strawMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.9 });
  const woodPoleMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.8 });
  const bandMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.7 });

  dummyPositions.forEach((dp, idx) => {
    const dGroup = new THREE.Group();
    dGroup.position.set(dp.x, 0.5, dp.z);
    dGroup.name = `dummy_${idx}`;

    // Center wooden stand post
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 3.6, 8), woodPoleMat);
    post.position.y = 1.8;
    post.castShadow = true;
    dGroup.add(post);

    // Crossbar arms
    const arms = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.4, 8), woodPoleMat);
    arms.rotation.z = Math.PI / 2;
    arms.position.y = 2.4;
    dGroup.add(arms);

    // Straw Torso
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.75, 1.8, 12), strawMat);
    torso.position.y = 2.2;
    torso.castShadow = true;
    dGroup.add(torso);

    // Straw Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 12), strawMat);
    head.position.y = 3.3;
    dGroup.add(head);

    // Red pirate headband
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.08, 6, 16), bandMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 3.35;
    dGroup.add(band);

    // Health Bar Canvas
    const hpCanvas = document.createElement("canvas");
    hpCanvas.width = 128;
    hpCanvas.height = 32;
    const hctx = hpCanvas.getContext("2d");
    if (hctx) {
      hctx.fillStyle = "rgba(0,0,0,0.8)";
      hctx.fillRect(0, 0, 128, 32);
      hctx.fillStyle = "#22c55e";
      hctx.fillRect(4, 4, 120, 24);
      hctx.font = "bold 14px sans-serif";
      hctx.fillStyle = "#ffffff";
      hctx.textAlign = "center";
      hctx.fillText("HP: 1000", 64, 20);
    }
    const hpTex = new THREE.CanvasTexture(hpCanvas);
    const hpSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: hpTex }));
    hpSprite.scale.set(2.0, 0.5, 1);
    hpSprite.position.set(0, 4.2, 0);
    dGroup.add(hpSprite);

    dummyGroup.add(dGroup);
    dummies.push({
      group: dGroup,
      hp: 1000,
      maxHp: 1000,
      pos: new THREE.Vector3(dp.x, 0.5, dp.z),
    });
  });

  return { group: dummyGroup, dummies };
}
