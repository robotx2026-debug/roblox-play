import * as THREE from "three";

export interface DisasterShelter {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  topY: number;
}

export function createDisasterIsland(): {
  group: THREE.Group;
  sirenLight: THREE.PointLight;
  shelters: DisasterShelter[];
} {
  const islandGroup = new THREE.Group();
  const shelters: DisasterShelter[] = [];

  const rockMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 });
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.3 });
  const brickMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.7 });

  // 1. Island Ground and Cliff Base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(55, 62, 10, 32), rockMat);
  base.position.y = -5;
  base.receiveShadow = true;
  islandGroup.add(base);

  const topSoil = new THREE.Mesh(new THREE.CylinderGeometry(55, 55, 0.4, 32), groundMat);
  topSoil.position.y = 0.2;
  topSoil.receiveShadow = true;
  islandGroup.add(topSoil);

  // 2. Three-Story Survivor Hotel Building (Multi-level shelter)
  const hotelGroup = new THREE.Group();
  hotelGroup.position.set(-16, 0, -12);

  const hBody = new THREE.Mesh(new THREE.BoxGeometry(22, 18, 16), concreteMat);
  hBody.position.y = 9;
  hBody.castShadow = true;
  hBody.receiveShadow = true;
  hotelGroup.add(hBody);

  // Hotel Sign
  const signMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.8,
  });
  const signMesh = new THREE.Mesh(new THREE.BoxGeometry(14, 2, 0.4), signMat);
  signMesh.position.set(0, 19, 8.2);
  hotelGroup.add(signMesh);

  // Balconies and Windows
  for (let f = 1; f <= 3; f++) {
    const balc = new THREE.Mesh(new THREE.BoxGeometry(20, 0.4, 3), steelMat);
    balc.position.set(0, f * 5.5 - 1, 8.5);
    hotelGroup.add(balc);
  }

  islandGroup.add(hotelGroup);

  shelters.push({
    minX: -28,
    maxX: -4,
    minZ: -21,
    maxZ: -3,
    topY: 18,
  });

  // 3. Central Radio Siren Tower
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 2.5, 34, 8), steelMat);
  tower.position.set(16, 17, 12);
  tower.castShadow = true;
  islandGroup.add(tower);

  const towerCabin = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 3, 12), concreteMat);
  towerCabin.position.set(16, 30, 12);
  islandGroup.add(towerCabin);

  shelters.push({
    minX: 12,
    maxX: 20,
    minZ: 8,
    maxZ: 16,
    topY: 32,
  });

  // Flashing Red Emergency Siren Light
  const sirenLight = new THREE.PointLight(0xef4444, 3.5, 60);
  sirenLight.position.set(16, 35, 12);
  islandGroup.add(sirenLight);

  const sirenBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.8, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xef4444 })
  );
  sirenBulb.position.set(16, 35, 12);
  islandGroup.add(sirenBulb);

  // 4. Reinforced Storm Shelter Bunker
  const bunkerGroup = new THREE.Group();
  bunkerGroup.position.set(15, 0, -18);

  const bunkerWall = new THREE.Mesh(new THREE.BoxGeometry(16, 6, 14), steelMat);
  bunkerWall.position.y = 3;
  bunkerWall.castShadow = true;
  bunkerGroup.add(bunkerWall);

  const bunkerDoor = new THREE.Mesh(
    new THREE.BoxGeometry(3, 4.5, 0.4),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
  );
  bunkerDoor.position.set(0, 2.25, 7.1);
  bunkerGroup.add(bunkerDoor);

  islandGroup.add(bunkerGroup);

  shelters.push({
    minX: 7,
    maxX: 23,
    minZ: -25,
    maxZ: -11,
    topY: 6,
  });

  return { group: islandGroup, sirenLight, shelters };
}
