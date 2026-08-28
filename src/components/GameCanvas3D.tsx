import React, { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { GamePlayer, RobloxGame, PowerClassType, LuaScript } from "../types";
import { SUPERPOWER_CLASSES } from "../data/superpowers";
import { sounds } from "../services/soundEngine";
import { createSportsCarMesh, createSuburbanVillaMesh, SportsCarObject } from "../utils/mapCityAssets";
import { createDevilFruitPedestals, createPirateGalleonShip, createPirateTrainingDummies, DevilFruitItem } from "../utils/mapIslandAssets";
import { createPetSimWorld, createCompanionPetMesh, PetSimEggPod, CoinChest } from "../utils/mapPetSimAssets";
import { createDisasterIsland, DisasterShelter } from "../utils/mapDisasterAssets";

interface GameCanvas3DProps {
  currentGame: RobloxGame;
  localPlayer: GamePlayer;
  remotePlayers: GamePlayer[];
  activeSuperpower: PowerClassType;
  onSelectPlayer: (player: GamePlayer) => void;
  onCastAbility: (abilityIndex: number, targetPos: { x: number; y: number; z: number }) => void;
  onUpdatePosition: (pos: { x: number; y: number; z: number }, rot: number, anim: string) => void;
  executedScriptEffect: { script: LuaScript; timestamp: number } | null;
  incomingVfx: { vfxType: string; origin: { x: number; y: number; z: number }; target: { x: number; y: number; z: number }; timestamp: number } | null;
}

export const GameCanvas3D: React.FC<GameCanvas3DProps> = ({
  currentGame,
  localPlayer,
  remotePlayers,
  activeSuperpower,
  onSelectPlayer,
  onCastAbility,
  onUpdatePosition,
  executedScriptEffect,
  incomingVfx,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);

  // Stable refs for callbacks & props to keep Three.js engine isolated from re-renders
  const onSelectPlayerRef = useRef(onSelectPlayer);
  onSelectPlayerRef.current = onSelectPlayer;
  const onCastAbilityRef = useRef(onCastAbility);
  onCastAbilityRef.current = onCastAbility;
  const onUpdatePositionRef = useRef(onUpdatePosition);
  onUpdatePositionRef.current = onUpdatePosition;
  const localPlayerRef = useRef(localPlayer);
  localPlayerRef.current = localPlayer;
  const remotePlayersRef = useRef(remotePlayers);
  remotePlayersRef.current = remotePlayers;

  // Smoothed camera lookAt target vector (prevents angular camera jitter)
  const cameraLookAtTarget = useRef(new THREE.Vector3(0, 2.5, 0));

  // References for Three.js engine
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const mapGroupRef = useRef<THREE.Group | null>(null);
  const vfxGroupRef = useRef<THREE.Group | null>(null);
  const localCharGroupRef = useRef<THREE.Group | null>(null);
  const remoteCharMeshes = useRef<Map<string, THREE.Group>>(new Map());

  // Input states
  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const mouseState = useRef<{ isDragging: boolean; prevX: number; prevY: number; yaw: number; pitch: number; distance: number }>({
    isDragging: false,
    prevX: 0,
    prevY: 0,
    yaw: 0,
    pitch: 0.35,
    distance: 14,
  });

  // Walkable platform collider definition
  interface WalkableCollider {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
    topY: number;
    type?: "platform" | "bounce_pad" | "checkpoint" | "finish";
    stageIndex?: number;
  }

  interface CollectibleCoin {
    mesh: THREE.Mesh;
    pos: THREE.Vector3;
    collected: boolean;
    value: number;
  }

  const collidersRef = useRef<WalkableCollider[]>([]);
  const coinsRef = useRef<CollectibleCoin[]>([]);
  const hasWonObbyRef = useRef(false);
  const highestStageRef = useRef(0);

  // Local physics state
  const playerPhysics = useRef<{
    pos: THREE.Vector3;
    vel: THREE.Vector3;
    rot: number;
    isGrounded: boolean;
    jumpCount: number;
    speedBoost: number;
    jumpBoost: number;
    flyMode: boolean;
    walkAnimTimer: number;
  }>({
    pos: new THREE.Vector3(0, 0, 0),
    vel: new THREE.Vector3(0, 0, 0),
    rot: 0,
    isGrounded: true,
    jumpCount: 0,
    speedBoost: 1,
    jumpBoost: 1,
    flyMode: false,
    walkAnimTimer: 0,
  });

  // Game-specific interactive systems
  const sportsCarRef = useRef<SportsCarObject | null>(null);
  const villaRef = useRef<{ updateClaimSign: (name: string) => void } | null>(null);
  const claimedVillaBy = useRef<string | null>(null);

  const fruitPedestalsRef = useRef<DevilFruitItem[]>([]);
  const equippedFruitRef = useRef<"flame" | "light" | "ice" | "buddha" | null>(null);
  const trainingDummiesRef = useRef<{ group: THREE.Group; hp: number; maxHp: number; pos: THREE.Vector3 }[]>([]);

  const petSimDataRef = useRef<{ eggs: PetSimEggPod[]; chests: CoinChest[] } | null>(null);
  const activeCompanionPetRef = useRef<{ mesh: THREE.Group; type: string } | null>(null);

  const disasterDataRef = useRef<{
    shelters: DisasterShelter[];
    sirenLight: THREE.PointLight;
    activeDisaster: string;
    timer: number;
  } | null>(null);

  // Blade ball game mode tracking
  const bladeBallRef = useRef<{
    mesh: THREE.Mesh | null;
    pos: THREE.Vector3;
    vel: THREE.Vector3;
    speed: number;
    targetId: string | null;
    combo: number;
    warningActive: boolean;
  }>({
    mesh: null,
    pos: new THREE.Vector3(0, 3, 0),
    vel: new THREE.Vector3(15, 0, 10),
    speed: 18,
    targetId: null,
    combo: 0,
    warningActive: false,
  });

  // Helper to generate a realistic procedural asphalt road texture with road markings
  const createRealisticAsphaltTexture = useCallback(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) return new THREE.CanvasTexture(canvas);

    // 1. Dark asphalt base
    ctx.fillStyle = "#1e242b";
    ctx.fillRect(0, 0, 512, 512);

    // 2. Grain noise & gravel texture
    for (let i = 0; i < 22000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const size = Math.random() < 0.25 ? 2 : 1;
      const val = Math.floor(25 + Math.random() * 35);
      ctx.fillStyle = `rgb(${val}, ${val + 2}, ${val + 4})`;
      ctx.fillRect(x, y, size, size);
    }

    // 3. Double Solid Yellow Center Lines (Road Median)
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(250, 0);
    ctx.lineTo(250, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(262, 0);
    ctx.lineTo(262, 512);
    ctx.stroke();

    // 4. White Dashed Lane Lines
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 5;
    ctx.setLineDash([28, 22]);
    ctx.beginPath();
    ctx.moveTo(128, 0);
    ctx.lineTo(128, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(384, 0);
    ctx.lineTo(384, 512);
    ctx.stroke();
    ctx.setLineDash([]);

    // 5. White Road Edge Markings
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(16, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(496, 0);
    ctx.lineTo(496, 512);
    ctx.stroke();

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1, 8);
    return texture;
  }, []);

  // Helper to build realistic human 3D mesh ("persajan hayotdagi odam bolsin")
  const createRealisticHumanMesh = useCallback((player: GamePlayer, isLocal: boolean = false) => {
    const group = new THREE.Group();
    group.name = `avatar_${player.id}`;

    // Natural human skin tone
    const rawSkin = player.avatar?.skinTone || player.avatar?.headColor || player.avatarColor || "#f3cfb3";
    const skinColor = rawSkin === "#fcd34d" || rawSkin === "#0284c7" ? "#f3cfb3" : rawSkin;

    const hairColor = player.avatar?.hairColor || "#171717";
    const hairStyle = player.avatar?.hairStyle || "fade";
    const outfit = player.avatar?.outfit || "casual_hoodie";
    const jacketColor = player.avatar?.jacketColor || player.avatar?.torsoColor || "#1e3a8a";
    const pantsColor = player.avatar?.pantsColor || player.avatar?.legsColor || "#1f2937";
    const shoesColor = player.avatar?.shoesColor || "#f8fafc";
    const hatType = player.avatar?.hat || "sunglasses";

    // PBR realistic materials with realistic roughness and micro-specular response
    const skinMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(skinColor),
      roughness: 0.65,
      metalness: 0.05,
    });

    const hairMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(hairColor),
      roughness: 0.6,
      metalness: 0.08,
    });

    const jacketMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(jacketColor),
      roughness: outfit === "leather_jacket" ? 0.45 : 0.85,
      metalness: outfit === "leather_jacket" ? 0.15 : 0.02,
    });

    const innerShirtMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xf8fafc),
      roughness: 0.9,
      metalness: 0.0,
    });

    const pantsMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(pantsColor),
      roughness: 0.88,
      metalness: 0.02,
    });

    const shoesMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(shoesColor),
      roughness: 0.4,
      metalness: 0.1,
    });

    const shoesSoleMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xf1f5f9),
      roughness: 0.3,
      metalness: 0.05,
    });

    // Root human body container
    const bodyRoot = new THREE.Group();
    group.add(bodyRoot);

    // 1. NECK & HEAD
    // Neck
    const neckGeo = new THREE.CylinderGeometry(0.18, 0.22, 0.38, 16);
    const neckMesh = new THREE.Mesh(neckGeo, skinMat);
    neckMesh.position.set(0, 2.92, 0);
    neckMesh.castShadow = true;
    bodyRoot.add(neckMesh);

    // Head Group (for subtle nodding/idle movements)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 3.4, 0);
    bodyRoot.add(headGroup);

    // Skull & Face (smooth contoured human proportions)
    const skullGeo = new THREE.SphereGeometry(0.44, 24, 20);
    skullGeo.scale(0.9, 1.15, 1.0);
    const skullMesh = new THREE.Mesh(skullGeo, skinMat);
    skullMesh.castShadow = true;
    headGroup.add(skullMesh);

    // Jaw & Chin
    const jawGeo = new THREE.CylinderGeometry(0.32, 0.2, 0.35, 16);
    jawGeo.scale(0.9, 1, 1.1);
    const jawMesh = new THREE.Mesh(jawGeo, skinMat);
    jawMesh.position.set(0, -0.22, 0.08);
    headGroup.add(jawMesh);

    // Nose
    const noseGeo = new THREE.ConeGeometry(0.06, 0.16, 6);
    const noseMesh = new THREE.Mesh(noseGeo, skinMat);
    noseMesh.rotation.x = Math.PI / 2.2;
    noseMesh.position.set(0, -0.04, 0.44);
    headGroup.add(noseMesh);

    // Realistic Human Eyes
    const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.1 });
    const pupilMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 });
    const eyeGeo = new THREE.SphereGeometry(0.065, 12, 12);
    const pupilGeo = new THREE.SphereGeometry(0.035, 12, 12);

    // Left Eye
    const leftEyeWhite = new THREE.Mesh(eyeGeo, eyeWhiteMat);
    leftEyeWhite.position.set(-0.16, 0.06, 0.38);
    const leftPupil = new THREE.Mesh(pupilGeo, pupilMat);
    leftPupil.position.set(-0.16, 0.06, 0.43);
    headGroup.add(leftEyeWhite, leftPupil);

    // Right Eye
    const rightEyeWhite = new THREE.Mesh(eyeGeo, eyeWhiteMat);
    rightEyeWhite.position.set(0.16, 0.06, 0.38);
    const rightPupil = new THREE.Mesh(pupilGeo, pupilMat);
    rightPupil.position.set(0.16, 0.06, 0.43);
    headGroup.add(rightEyeWhite, rightPupil);

    // Eyebrows
    const browMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(hairColor), roughness: 0.8 });
    const browGeo = new THREE.BoxGeometry(0.14, 0.035, 0.04);
    const leftBrow = new THREE.Mesh(browGeo, browMat);
    leftBrow.position.set(-0.16, 0.14, 0.4);
    leftBrow.rotation.z = 0.1;
    const rightBrow = new THREE.Mesh(browGeo, browMat);
    rightBrow.position.set(0.16, 0.14, 0.4);
    rightBrow.rotation.z = -0.1;
    headGroup.add(leftBrow, rightBrow);

    // Lips
    const lipsMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(skinColor).multiplyScalar(0.85),
      roughness: 0.5,
    });
    const lipsGeo = new THREE.BoxGeometry(0.16, 0.04, 0.04);
    const lipsMesh = new THREE.Mesh(lipsGeo, lipsMat);
    lipsMesh.position.set(0, -0.16, 0.41);
    headGroup.add(lipsMesh);

    // Ears
    const earGeo = new THREE.SphereGeometry(0.1, 8, 8);
    earGeo.scale(0.3, 0.8, 0.5);
    const leftEar = new THREE.Mesh(earGeo, skinMat);
    leftEar.position.set(-0.42, 0.0, -0.02);
    const rightEar = new THREE.Mesh(earGeo, skinMat);
    rightEar.position.set(0.42, 0.0, -0.02);
    headGroup.add(leftEar, rightEar);

    // Realistic Styled Hair
    const hairGroup = new THREE.Group();
    const hairTopGeo = new THREE.SphereGeometry(0.46, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.55);
    hairTopGeo.scale(0.92, 1.15, 1.02);
    const hairTopMesh = new THREE.Mesh(hairTopGeo, hairMat);
    hairTopMesh.position.y = 0.05;
    hairGroup.add(hairTopMesh);

    if (hairStyle === "fade" || hairStyle === "pompadour") {
      const quiffGeo = new THREE.BoxGeometry(0.48, 0.16, 0.26);
      const quiffMesh = new THREE.Mesh(quiffGeo, hairMat);
      quiffMesh.position.set(0, 0.48, 0.25);
      quiffMesh.rotation.x = -0.3;
      hairGroup.add(quiffMesh);
    } else if (hairStyle === "curly") {
      for (let c = 0; c < 6; c++) {
        const cGeo = new THREE.SphereGeometry(0.12, 8, 8);
        const cMesh = new THREE.Mesh(cGeo, hairMat);
        cMesh.position.set((Math.random() - 0.5) * 0.5, 0.42 + Math.random() * 0.1, (Math.random() - 0.5) * 0.4);
        hairGroup.add(cMesh);
      }
    } else if (hairStyle === "ponytail") {
      const tailGeo = new THREE.CylinderGeometry(0.08, 0.14, 0.5, 8);
      const tailMesh = new THREE.Mesh(tailGeo, hairMat);
      tailMesh.rotation.x = -Math.PI / 3;
      tailMesh.position.set(0, 0.2, -0.5);
      hairGroup.add(tailMesh);
    }
    headGroup.add(hairGroup);

    // Head Accessories (Sunglasses, Headphones, Caps, Crown)
    if (hatType === "sunglasses" || hatType === "cyber_visor") {
      const glassesFrameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.2 });
      const lensMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.9, roughness: 0.1 });
      const glassesBar = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.12), glassesFrameMat);
      glassesBar.position.set(0, 0.06, 0.42);
      headGroup.add(glassesBar);

      const leftLens = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.15, 0.04), lensMat);
      leftLens.position.set(-0.16, 0.05, 0.48);
      const rightLens = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.15, 0.04), lensMat);
      rightLens.position.set(0.16, 0.05, 0.48);
      headGroup.add(leftLens, rightLens);
    } else if (hatType === "headphones") {
      const hpMat = new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.5, roughness: 0.3 });
      const bandGeo = new THREE.TorusGeometry(0.48, 0.05, 8, 24, Math.PI);
      const band = new THREE.Mesh(bandGeo, hpMat);
      band.position.set(0, 0.2, 0);
      band.rotation.z = -Math.PI / 2;
      band.rotation.y = Math.PI / 2;
      headGroup.add(band);

      const cupGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.12, 16);
      const leftCup = new THREE.Mesh(cupGeo, hpMat);
      leftCup.rotation.z = Math.PI / 2;
      leftCup.position.set(-0.46, 0.02, 0);
      const rightCup = new THREE.Mesh(cupGeo, hpMat);
      rightCup.rotation.z = Math.PI / 2;
      rightCup.position.set(0.46, 0.02, 0);
      headGroup.add(leftCup, rightCup);
    } else if (hatType === "cap" || hatType === "military_cap") {
      const capMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
      const capDome = new THREE.Mesh(new THREE.SphereGeometry(0.48, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), capMat);
      capDome.position.set(0, 0.16, 0);
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.04, 16, 1, false, 0, Math.PI), capMat);
      brim.position.set(0, 0.18, 0.28);
      headGroup.add(capDome, brim);
    } else if (hatType === "crown_gold") {
      const crownGeo = new THREE.CylinderGeometry(0.45, 0.42, 0.35, 8);
      const crownMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.15 });
      const crown = new THREE.Mesh(crownGeo, crownMat);
      crown.position.set(0, 0.58, 0);
      headGroup.add(crown);
    } else if (hatType === "ninja_hood") {
      const hoodGeo = new THREE.SphereGeometry(0.52, 16, 16);
      const hoodMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
      const hood = new THREE.Mesh(hoodGeo, hoodMat);
      hood.position.set(0, 0.1, -0.05);
      headGroup.add(hood);
    }

    // 2. TORSO & CLOTHING
    // Chest / Jacket
    const chestGeo = new THREE.CylinderGeometry(0.54, 0.44, 1.1, 16);
    chestGeo.scale(1.22, 1, 0.75); // Natural human torso taper & flat front
    const chestMesh = new THREE.Mesh(chestGeo, jacketMat);
    chestMesh.position.set(0, 2.3, 0);
    chestMesh.castShadow = true;
    chestMesh.receiveShadow = true;
    bodyRoot.add(chestMesh);

    // T-Shirt Inner / Collar V-neck
    const collarGeo = new THREE.BoxGeometry(0.24, 0.3, 0.08);
    const collarMesh = new THREE.Mesh(collarGeo, innerShirtMat);
    collarMesh.position.set(0, 2.7, 0.3);
    bodyRoot.add(collarMesh);

    // Front zipper line
    const zipGeo = new THREE.BoxGeometry(0.04, 0.9, 0.04);
    const zipMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.2 });
    const zipMesh = new THREE.Mesh(zipGeo, zipMat);
    zipMesh.position.set(0, 2.25, 0.32);
    bodyRoot.add(zipMesh);

    // Waist
    const waistGeo = new THREE.CylinderGeometry(0.44, 0.42, 0.45, 16);
    waistGeo.scale(1.15, 1, 0.72);
    const waistMesh = new THREE.Mesh(waistGeo, pantsMat);
    waistMesh.position.set(0, 1.65, 0);
    waistMesh.castShadow = true;
    bodyRoot.add(waistMesh);

    // Belt
    const beltGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.1, 16);
    beltGeo.scale(1.16, 1, 0.73);
    const beltMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });
    const beltMesh = new THREE.Mesh(beltGeo, beltMat);
    beltMesh.position.set(0, 1.82, 0);
    bodyRoot.add(beltMesh);

    // 3. ARMS & HANDS (Articulated Pivots for realistic kinematics)
    // Left Arm Pivot (at shoulder joint)
    const leftArmPivot = new THREE.Group();
    leftArmPivot.position.set(-0.72, 2.7, 0);
    bodyRoot.add(leftArmPivot);

    const shoulderGeo = new THREE.SphereGeometry(0.2, 12, 12);
    const leftShoulder = new THREE.Mesh(shoulderGeo, jacketMat);
    leftArmPivot.add(leftShoulder);

    const upperArmGeo = new THREE.CylinderGeometry(0.16, 0.14, 0.55, 12);
    const leftUpperArm = new THREE.Mesh(upperArmGeo, jacketMat);
    leftUpperArm.position.set(0, -0.32, 0);
    leftArmPivot.add(leftUpperArm);

    const forearmGeo = new THREE.CylinderGeometry(0.14, 0.11, 0.5, 12);
    const leftForearm = new THREE.Mesh(forearmGeo, outfit === "casual_hoodie" ? jacketMat : skinMat);
    leftForearm.position.set(0, -0.78, 0.05);
    leftForearm.rotation.x = 0.1;
    leftArmPivot.add(leftForearm);

    const handGeo = new THREE.BoxGeometry(0.12, 0.18, 0.08);
    const leftHand = new THREE.Mesh(handGeo, skinMat);
    leftHand.position.set(0, -1.08, 0.08);
    leftArmPivot.add(leftHand);

    // Right Arm Pivot (at shoulder joint)
    const rightArmPivot = new THREE.Group();
    rightArmPivot.position.set(0.72, 2.7, 0);
    bodyRoot.add(rightArmPivot);

    const rightShoulder = new THREE.Mesh(shoulderGeo, jacketMat);
    rightArmPivot.add(rightShoulder);

    const rightUpperArm = new THREE.Mesh(upperArmGeo, jacketMat);
    rightUpperArm.position.set(0, -0.32, 0);
    rightArmPivot.add(rightUpperArm);

    const rightForearm = new THREE.Mesh(forearmGeo, outfit === "casual_hoodie" ? jacketMat : skinMat);
    rightForearm.position.set(0, -0.78, 0.05);
    rightForearm.rotation.x = 0.1;
    rightArmPivot.add(rightForearm);

    const rightHand = new THREE.Mesh(handGeo, skinMat);
    rightHand.position.set(0, -1.08, 0.08);
    rightArmPivot.add(rightHand);

    // 4. LEGS & SNEAKERS (Articulated Pivots for realistic human gait)
    // Left Leg Pivot (at hip joint)
    const leftLegPivot = new THREE.Group();
    leftLegPivot.position.set(-0.25, 1.48, 0);
    bodyRoot.add(leftLegPivot);

    const thighGeo = new THREE.CylinderGeometry(0.21, 0.17, 0.72, 12);
    const leftThigh = new THREE.Mesh(thighGeo, pantsMat);
    leftThigh.position.set(0, -0.36, 0);
    leftThigh.castShadow = true;
    leftLegPivot.add(leftThigh);

    const calfGeo = new THREE.CylinderGeometry(0.17, 0.14, 0.7, 12);
    const leftCalf = new THREE.Mesh(calfGeo, pantsMat);
    leftCalf.position.set(0, -0.98, 0);
    leftCalf.castShadow = true;
    leftLegPivot.add(leftCalf);

    // Left Sneaker with white rubber sole & laces
    const sneakerUpperGeo = new THREE.BoxGeometry(0.24, 0.16, 0.48);
    const leftSneakerUpper = new THREE.Mesh(sneakerUpperGeo, shoesMat);
    leftSneakerUpper.position.set(0, -1.38, 0.1);
    leftSneakerUpper.castShadow = true;
    leftLegPivot.add(leftSneakerUpper);

    const sneakerSoleGeo = new THREE.BoxGeometry(0.26, 0.08, 0.52);
    const leftSneakerSole = new THREE.Mesh(sneakerSoleGeo, shoesSoleMat);
    leftSneakerSole.position.set(0, -1.46, 0.1);
    leftSneakerSole.receiveShadow = true;
    leftLegPivot.add(leftSneakerSole);

    // Right Leg Pivot (at hip joint)
    const rightLegPivot = new THREE.Group();
    rightLegPivot.position.set(0.25, 1.48, 0);
    bodyRoot.add(rightLegPivot);

    const rightThigh = new THREE.Mesh(thighGeo, pantsMat);
    rightThigh.position.set(0, -0.36, 0);
    rightThigh.castShadow = true;
    rightLegPivot.add(rightThigh);

    const rightCalf = new THREE.Mesh(calfGeo, pantsMat);
    rightCalf.position.set(0, -0.98, 0);
    rightCalf.castShadow = true;
    rightLegPivot.add(rightCalf);

    const rightSneakerUpper = new THREE.Mesh(sneakerUpperGeo, shoesMat);
    rightSneakerUpper.position.set(0, -1.38, 0.1);
    rightSneakerUpper.castShadow = true;
    rightLegPivot.add(rightSneakerUpper);

    const rightSneakerSole = new THREE.Mesh(sneakerSoleGeo, shoesSoleMat);
    rightSneakerSole.position.set(0, -1.46, 0.1);
    rightSneakerSole.receiveShadow = true;
    rightLegPivot.add(rightSneakerSole);

    // 5. SUPERPOWER AURA RING
    const auraColor =
      player.powerClass === "thunder"
        ? "#38bdf8"
        : player.powerClass === "pyro"
        ? "#f97316"
        : player.powerClass === "void"
        ? "#a855f7"
        : player.powerClass === "kinetic"
        ? "#22c55e"
        : "#06b6d4";

    const auraGeo = new THREE.RingGeometry(1.0, 1.35, 32);
    const auraMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(auraColor),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.65,
    });
    const auraRing = new THREE.Mesh(auraGeo, auraMat);
    auraRing.rotation.x = Math.PI / 2;
    auraRing.position.y = 0.06;
    (auraRing as any).isAura = true;
    group.add(auraRing);

    // 6. FLOATING 3D NAME TAG (Refined Glassmorphic Tag displaying the player's custom name!)
    const canvas = document.createElement("canvas");
    canvas.width = 440;
    canvas.height = 120;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "rgba(10, 15, 29, 0.88)";
      ctx.beginPath();
      ctx.roundRect(10, 10, 420, 100, 20);
      ctx.fill();
      ctx.strokeStyle = auraColor;
      ctx.lineWidth = 3.5;
      ctx.stroke();

      // Display Name (User's chosen custom name)
      ctx.font = "bold 28px sans-serif";
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      const nameStr = `${player.displayName || player.username}${player.isFriend ? " ⭐" : ""}`;
      ctx.fillText(nameStr, 220, 52);

      // Power Class & Level
      ctx.font = "600 18px sans-serif";
      ctx.fillStyle = auraColor;
      const powerName =
        player.powerClass === "thunder"
          ? "⚡ Chaqmoq"
          : player.powerClass === "pyro"
          ? "🔥 Olov"
          : player.powerClass === "void"
          ? "🌌 Fazoviy"
          : player.powerClass === "kinetic"
          ? "🟢 Kinetik"
          : "❄️ Muz";
      ctx.fillText(`${powerName} • Lv.${player.level || 50}`, 220, 86);
    }

    const spriteTexture = new THREE.CanvasTexture(canvas);
    const spriteMat = new THREE.SpriteMaterial({ map: spriteTexture, transparent: true });
    const nameSprite = new THREE.Sprite(spriteMat);
    nameSprite.position.set(0, 4.4, 0);
    nameSprite.scale.set(4.2, 1.2, 1);
    group.add(nameSprite);

    // Store bone and element references on group for animations
    (group as any).bodyRoot = bodyRoot;
    (group as any).leftArm = leftArmPivot;
    (group as any).rightArm = rightArmPivot;
    (group as any).leftLeg = leftLegPivot;
    (group as any).rightLeg = rightLegPivot;
    (group as any).headMesh = headGroup;
    (group as any).auraRing = auraRing;
    (group as any).nameSprite = nameSprite;
    (group as any).playerData = player;

    return group;
  }, []);

  // Backwards compatibility alias
  const createRobloxAvatarMesh = createRealisticHumanMesh;

  // Helper to query multi-level ground elevation and special surface colliders
  const getGroundElevationAt = useCallback((x: number, z: number, currentY: number, mapType: string) => {
    let highestY = -999;
    let isBouncePad = false;
    let isFinish = false;
    let stageIndex: number | undefined = undefined;

    // Check all registered 3D platforms, sidewalks, rooftops, and obstacles
    for (let i = 0; i < collidersRef.current.length; i++) {
      const col = collidersRef.current[i];
      if (x >= col.minX && x <= col.maxX && z >= col.minZ && z <= col.maxZ) {
        // Player must be above the platform or close to jumping onto its top surface (within 1.25m step-up reach)
        if (col.topY <= currentY + 1.25) {
          if (col.topY > highestY) {
            highestY = col.topY;
            isBouncePad = col.type === "bounce_pad";
            isFinish = col.type === "finish";
            stageIndex = col.stageIndex;
          }
        }
      }
    }

    // Default base terrain elevation fallbacks per map type
    if (mapType === "city") {
      if (highestY < 0) highestY = 0;
    } else if (mapType === "arena") {
      const dist = Math.sqrt(x * x + z * z);
      if (dist <= 42) {
        if (highestY < 0) highestY = 0;
      }
    } else if (mapType === "blade_ball") {
      const dist = Math.sqrt(x * x + z * z);
      if (dist <= 37) {
        if (highestY < 0) highestY = 0;
      }
    } else if (mapType === "island") {
      const dist = Math.sqrt(x * x + z * z);
      if (dist <= 52) {
        let islandY = 0.5;
        if (dist < 28) {
          islandY += (1 - dist / 28) * 14;
        }
        if (islandY > highestY) highestY = islandY;
      } else {
        if (highestY < -0.3) highestY = -0.3; // Water swim surface
      }
    } else if (mapType === "obby") {
      // In Obby, only the spawn platform (within 8x8 radius) has base floor at y = 0.
      if (Math.abs(x) <= 8 && Math.abs(z) <= 8) {
        if (highestY < 0) highestY = 0;
      }
    } else if (mapType === "disaster") {
      const dist = Math.sqrt(x * x + z * z);
      if (dist <= 55) {
        if (highestY < 0.2) highestY = 0.2;
      }
    } else if (mapType === "pet_sim") {
      const dist = Math.sqrt(x * x + z * z);
      if (dist <= 50) {
        if (highestY < 0) highestY = 0;
      }
    }

    // Universal safety floor so player NEVER falls into void unless explicitly falling off an obby
    if (mapType !== "obby" && highestY < 0) {
      highestY = 0;
    }

    return { groundY: highestY, isBouncePad, isFinish, stageIndex };
  }, []);

  // Build high-fidelity 3D Map Environments
  const buildMapEnvironment = useCallback((mapType: string, scene: THREE.Scene) => {
    if (mapGroupRef.current) {
      scene.remove(mapGroupRef.current);
    }
    const mapGroup = new THREE.Group();
    mapGroup.name = "mapGroup";
    mapGroupRef.current = mapGroup;

    // Reset physics collision structures and state
    collidersRef.current = [];
    coinsRef.current = [];
    hasWonObbyRef.current = false;
    highestStageRef.current = 0;

    // Helper to spawn spinning golden collectible coins with dynamic sound & value
    const createCoinMesh = (x: number, y: number, z: number, val = 25) => {
      const coinGeo = new THREE.CylinderGeometry(0.65, 0.65, 0.15, 18);
      const coinMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xd97706,
        emissiveIntensity: 0.8,
        metalness: 0.9,
        roughness: 0.2,
      });
      const coin = new THREE.Mesh(coinGeo, coinMat);
      coin.rotation.x = Math.PI / 2;
      coin.position.set(x, y, z);
      coin.castShadow = true;
      mapGroup.add(coin);
      coinsRef.current.push({
        mesh: coin,
        pos: new THREE.Vector3(x, y, z),
        collected: false,
        value: val,
      });
    };

    // Atmospheric sky & depth fog per map type for realism
    if (mapType === "city") {
      scene.background = new THREE.Color(0x38bdf8);
      scene.fog = new THREE.FogExp2(0x93c5fd, 0.0032);
    } else if (mapType === "island") {
      scene.background = new THREE.Color(0x0284c7);
      scene.fog = new THREE.FogExp2(0x7dd3fc, 0.0028);
    } else if (mapType === "obby") {
      scene.background = new THREE.Color(0x1e1b4b);
      scene.fog = new THREE.FogExp2(0x1e1b4b, 0.0045);
    } else if (mapType === "blade_ball") {
      scene.background = new THREE.Color(0x111827);
      scene.fog = new THREE.FogExp2(0x111827, 0.005);
    } else if (mapType === "disaster") {
      scene.background = new THREE.Color(0x451a03);
      scene.fog = new THREE.FogExp2(0x451a03, 0.007);
    } else {
      scene.background = new THREE.Color(0x0a0f1d);
      scene.fog = new THREE.FogExp2(0x0a0f1d, 0.005);
    }

    // Realistic PBR materials
    const asphaltMat = new THREE.MeshStandardMaterial({
      map: createRealisticAsphaltTexture(),
      roughness: 0.85,
      metalness: 0.1,
    });
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85, metalness: 0.05 });
    const curbMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8, metalness: 0.05 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.92, roughness: 0.12, transparent: true, opacity: 0.85 });
    const windowGlowMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfef08a, emissiveIntensity: 0.75, roughness: 0.2 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.3 });
    const darkMarbleMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.3, metalness: 0.3 });
    const goldInlayMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.4, metalness: 0.85, roughness: 0.2 });
    const grassPbr = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.75 });
    const sandPbr = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.9 });
    const waterPbr = new THREE.MeshStandardMaterial({ color: 0x0284c7, transparent: true, opacity: 0.78, roughness: 0.1, metalness: 0.85 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x5a3825, roughness: 0.85 });
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.7 });

    if (mapType === "arena") {
      // Superpower PvP Arena (Realistic High-Tech Battleground)
      // 1. Central high-polish dark obsidian platform
      const centerPlatform = new THREE.Mesh(new THREE.CylinderGeometry(42, 44, 4, 48), darkMarbleMat);
      centerPlatform.position.y = -2;
      centerPlatform.receiveShadow = true;
      mapGroup.add(centerPlatform);

      // Gold inlay concentric ring
      const innerRing = new THREE.Mesh(new THREE.TorusGeometry(22, 0.4, 16, 48), goldInlayMat);
      innerRing.rotation.x = Math.PI / 2;
      innerRing.position.y = 0.05;
      mapGroup.add(innerRing);

      // Outer glowing cyan ring
      const ringGeo = new THREE.TorusGeometry(40, 0.65, 16, 64);
      const ringMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.9 });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.1;
      mapGroup.add(ring);

      // Four elemental power pillars with carved stone and hovering energy crystals
      const colors = [0x38bdf8, 0xf97316, 0xa855f7, 0x22c55e];
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2 + Math.PI / 4;
        const x = Math.cos(angle) * 28;
        const z = Math.sin(angle) * 28;

        // Pillar base
        const base = new THREE.Mesh(new THREE.BoxGeometry(4, 2, 4), steelMat);
        base.position.set(x, 1, z);
        base.castShadow = true;
        base.receiveShadow = true;
        mapGroup.add(base);

        collidersRef.current.push({
          minX: x - 2.2,
          maxX: x + 2.2,
          minZ: z - 2.2,
          maxZ: z + 2.2,
          topY: 2.0,
          type: "platform",
        });

        // Main Obelisk Shaft
        const pillarGeo = new THREE.CylinderGeometry(1.6, 2.2, 16, 4);
        const pillarMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6, metalness: 0.2 });
        const pillar = new THREE.Mesh(pillarGeo, pillarMat);
        pillar.position.set(x, 9, z);
        pillar.rotation.y = Math.PI / 4;
        pillar.castShadow = true;
        pillar.receiveShadow = true;
        mapGroup.add(pillar);

        // Glowing crystal atop pillar
        const crystalGeo = new THREE.OctahedronGeometry(1.5, 0);
        const crystalMat = new THREE.MeshStandardMaterial({
          color: colors[i],
          emissive: colors[i],
          emissiveIntensity: 1.2,
          roughness: 0.1,
          metalness: 0.9,
        });
        const crystal = new THREE.Mesh(crystalGeo, crystalMat);
        crystal.position.set(x, 19, z);
        mapGroup.add(crystal);

        // Light from crystal
        const cLight = new THREE.PointLight(colors[i], 1.5, 30);
        cLight.position.set(x, 19, z);
        mapGroup.add(cLight);
      }

      // Jump bounce pads with metallic rim and glowing yellow core
      for (let j = 0; j < 3; j++) {
        const jAngle = (j * 2 * Math.PI) / 3;
        const jx = Math.cos(jAngle) * 16;
        const jz = Math.sin(jAngle) * 16;

        const padBase = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.7, 0.4, 24), steelMat);
        padBase.position.set(jx, 0.15, jz);
        mapGroup.add(padBase);

        const padCore = new THREE.Mesh(
          new THREE.CylinderGeometry(2.0, 2.0, 0.45, 24),
          new THREE.MeshStandardMaterial({ color: 0xeab308, emissive: 0xfacc15, emissiveIntensity: 0.8, roughness: 0.3 })
        );
        padCore.position.set(jx, 0.22, jz);
        mapGroup.add(padCore);

        // Register bounce pad in physics
        collidersRef.current.push({
          minX: jx - 2.5,
          maxX: jx + 2.5,
          minZ: jz - 2.5,
          maxZ: jz + 2.5,
          topY: 0.45,
          type: "bounce_pad",
        });
      }

      // Collectible coins around the arena
      for (let c = 0; c < 4; c++) {
        const cAngle = (c * Math.PI) / 2;
        createCoinMesh(Math.cos(cAngle) * 22, 1.2, Math.sin(cAngle) * 22, 25);
      }

      // Stadium floodlight towers around perimeter
      for (let f = 0; f < 4; f++) {
        const fAngle = (f * Math.PI) / 2;
        const fx = Math.cos(fAngle) * 55;
        const fz = Math.sin(fAngle) * 55;

        const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.8, 28, 8), steelMat);
        pylon.position.set(fx, 14, fz);
        pylon.castShadow = true;
        mapGroup.add(pylon);

        const lightHead = new THREE.Mesh(new THREE.BoxGeometry(4, 2, 1.5), windowGlowMat);
        lightHead.position.set(fx, 28, fz);
        lightHead.lookAt(0, 5, 0);
        mapGroup.add(lightHead);
      }
    } else if (mapType === "city") {
      // Brookhaven Ultra City RP 3D (Photorealistic Modern City Streets)
      // 1. Realistic Asphalt Roads with Markings
      const roadLength = 220;
      const roadWidth = 26;

      // North-South Avenue
      const roadNS = new THREE.Mesh(new THREE.PlaneGeometry(roadWidth, roadLength), asphaltMat);
      roadNS.rotation.x = -Math.PI / 2;
      roadNS.position.set(0, 0.02, 0);
      roadNS.receiveShadow = true;
      mapGroup.add(roadNS);

      // East-West Boulevard
      const roadEW = new THREE.Mesh(new THREE.PlaneGeometry(roadLength, roadWidth), asphaltMat);
      roadEW.rotation.x = -Math.PI / 2;
      roadEW.rotation.z = Math.PI / 2;
      roadEW.position.set(0, 0.025, 0);
      roadEW.receiveShadow = true;
      mapGroup.add(roadEW);

      // Zebra Crossings (Crosswalks at intersection)
      const zebraMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
      for (let side = -1; side <= 1; side += 2) {
        for (let s = 0; s < 7; s++) {
          // North and South crosswalks
          const stripeNS = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 5), zebraMat);
          stripeNS.rotation.x = -Math.PI / 2;
          stripeNS.position.set((s - 3) * 3.2, 0.03, side * 18);
          mapGroup.add(stripeNS);

          // East and West crosswalks
          const stripeEW = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.6), zebraMat);
          stripeEW.rotation.x = -Math.PI / 2;
          stripeEW.position.set(side * 18, 0.03, (s - 3) * 3.2);
          mapGroup.add(stripeEW);
        }
      }

      // 2. Concrete Sidewalks with Curbs
      const sidewalkWidth = 12;
      const quadOffsets = [
        { x: (roadWidth / 2 + sidewalkWidth) / 2 + 10, z: (roadWidth / 2 + sidewalkWidth) / 2 + 10 },
        { x: -((roadWidth / 2 + sidewalkWidth) / 2 + 10), z: (roadWidth / 2 + sidewalkWidth) / 2 + 10 },
        { x: (roadWidth / 2 + sidewalkWidth) / 2 + 10, z: -((roadWidth / 2 + sidewalkWidth) / 2 + 10) },
        { x: -((roadWidth / 2 + sidewalkWidth) / 2 + 10), z: -((roadWidth / 2 + sidewalkWidth) / 2 + 10) },
      ];

      quadOffsets.forEach((q) => {
        const cx = q.x > 0 ? 55 : -55;
        const cz = q.z > 0 ? 55 : -55;
        const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(80, 0.3, 80), concreteMat);
        sidewalk.position.set(cx, 0.15, cz);
        sidewalk.receiveShadow = true;
        mapGroup.add(sidewalk);

        // Register sidewalk elevation in physics
        collidersRef.current.push({
          minX: cx - 40,
          maxX: cx + 40,
          minZ: cz - 40,
          maxZ: cz + 40,
          topY: 0.3,
          type: "platform",
        });
      });

      // 3. Modern Glass & Steel Skyscrapers
      const buildingData = [
        { x: 38, z: 38, w: 22, d: 22, h: 48, glass: true },
        { x: 68, z: 38, w: 24, d: 20, h: 65, glass: false },
        { x: 38, z: 68, w: 20, d: 24, h: 54, glass: true },
        { x: -38, z: 38, w: 24, d: 22, h: 58, glass: true },
        { x: -68, z: 42, w: 22, d: 22, h: 42, glass: false },
        { x: -40, z: 70, w: 22, d: 20, h: 50, glass: true },
        { x: 38, z: -38, w: 24, d: 22, h: 62, glass: false },
        { x: 68, z: -40, w: 20, d: 24, h: 45, glass: true },
        { x: -38, z: -38, w: 22, d: 22, h: 70, glass: true },
        { x: -68, z: -40, w: 24, d: 20, h: 46, glass: false },
      ];

      buildingData.forEach((b) => {
        // Register rooftop platform in physics so player can jump on roofs
        collidersRef.current.push({
          minX: b.x - b.w / 2,
          maxX: b.x + b.w / 2,
          minZ: b.z - b.d / 2,
          maxZ: b.z + b.d / 2,
          topY: b.h,
          type: "platform",
        });

        // Concrete/Steel Frame
        const bMesh = new THREE.Mesh(
          new THREE.BoxGeometry(b.w, b.h, b.d),
          b.glass ? steelMat : concreteMat
        );
        bMesh.position.set(b.x, b.h / 2, b.z);
        bMesh.castShadow = true;
        bMesh.receiveShadow = true;
        mapGroup.add(bMesh);

        // Reflective Curtain Glass Panels or Lit Windows
        const numFloors = Math.floor(b.h / 4);
        for (let floor = 1; floor < numFloors; floor++) {
          const winFront = new THREE.Mesh(
            new THREE.PlaneGeometry(b.w * 0.88, 2.2),
            floor % 3 === 0 ? windowGlowMat : glassMat
          );
          winFront.position.set(b.x, floor * 4, b.z + b.d / 2 + 0.05);
          mapGroup.add(winFront);

          const winSide = new THREE.Mesh(
            new THREE.PlaneGeometry(b.d * 0.88, 2.2),
            floor % 4 === 0 ? windowGlowMat : glassMat
          );
          winSide.rotation.y = Math.PI / 2;
          winSide.position.set(b.x + b.w / 2 + 0.05, floor * 4, b.z);
          mapGroup.add(winSide);
        }

        // Rooftop AC chiller units & antenna spire
        const acUnit = new THREE.Mesh(new THREE.BoxGeometry(4, 2, 4), steelMat);
        acUnit.position.set(b.x + 2, b.h + 1, b.z + 2);
        mapGroup.add(acUnit);

        const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.25, 8, 8), steelMat);
        antenna.position.set(b.x, b.h + 4, b.z);
        mapGroup.add(antenna);

        const beaconLight = new THREE.Mesh(
          new THREE.SphereGeometry(0.3, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xef4444 })
        );
        beaconLight.position.set(b.x, b.h + 8.1, b.z);
        mapGroup.add(beaconLight);
      });

      // 4. Modern Curved Street Lamps
      const lampPositions = [
        { x: 15, z: 15 },
        { x: 15, z: -15 },
        { x: -15, z: 15 },
        { x: -15, z: -15 },
        { x: 15, z: 45 },
        { x: 15, z: -45 },
        { x: -15, z: 45 },
        { x: -15, z: -45 },
        { x: 45, z: 15 },
        { x: -45, z: 15 },
        { x: 45, z: -15 },
        { x: -45, z: -15 },
      ];

      lampPositions.forEach((pos) => {
        // Steel pole
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 6.5, 12), steelMat);
        pole.position.set(pos.x, 3.25, pos.z);
        pole.castShadow = true;
        mapGroup.add(pole);

        // Curved arm extending toward road
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.8, 8), steelMat);
        arm.rotation.z = Math.PI / 2.5;
        arm.position.set(pos.x - (pos.x > 0 ? 0.7 : -0.7), 6.5, pos.z);
        mapGroup.add(arm);

        // Glowing lamp head
        const lampHead = new THREE.Mesh(
          new THREE.SphereGeometry(0.35, 12, 12),
          new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfde047, emissiveIntensity: 1.0 })
        );
        lampHead.position.set(pos.x - (pos.x > 0 ? 1.4 : -1.4), 6.3, pos.z);
        mapGroup.add(lampHead);

        // Downward soft street light
        const streetLight = new THREE.PointLight(0xfef3c7, 1.2, 18);
        streetLight.position.set(pos.x - (pos.x > 0 ? 1.4 : -1.4), 6.0, pos.z);
        mapGroup.add(streetLight);
      });

      // 5. Realistic Street Trees along sidewalks
      const treePositions = [
        { x: 16, z: 30 },
        { x: 16, z: -30 },
        { x: -16, z: 30 },
        { x: -16, z: -30 },
        { x: 30, z: 16 },
        { x: -30, z: 16 },
        { x: 30, z: -16 },
        { x: -30, z: -16 },
      ];

      treePositions.forEach((tp) => {
        // Trunk
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 4, 10), woodMat);
        trunk.position.set(tp.x, 2, tp.z);
        trunk.castShadow = true;
        mapGroup.add(trunk);

        // Foliage Crown (layered natural volumes)
        const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.9, 1), foliageMat);
        crown1.position.set(tp.x, 4.8, tp.z);
        crown1.castShadow = true;
        mapGroup.add(crown1);

        const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4, 1), grassPbr);
        crown2.position.set(tp.x + 0.3, 5.8, tp.z - 0.2);
        crown2.castShadow = true;
        mapGroup.add(crown2);
      });

      // 6. Park Benches & Fire Hydrants
      for (let side = -1; side <= 1; side += 2) {
        const bench = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.5, 0.8), woodMat);
        bench.position.set(side * 17, 0.4, 8);
        bench.castShadow = true;
        mapGroup.add(bench);

        const hydrant = new THREE.Mesh(
          new THREE.CylinderGeometry(0.2, 0.24, 0.85, 10),
          new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4, metalness: 0.3 })
        );
        hydrant.position.set(side * 14, 0.5, 14);
        hydrant.castShadow = true;
        mapGroup.add(hydrant);
      }

      // Collectible coins around the city
      createCoinMesh(0, 1.2, 18, 25);
      createCoinMesh(0, 1.2, -18, 25);
      createCoinMesh(18, 1.2, 0, 25);
      createCoinMesh(-18, 1.2, 0, 25);
      createCoinMesh(25, 1.2, 25, 50);
      createCoinMesh(-25, 1.2, -25, 50);
    } else if (mapType === "island") {
      // Blox Fruits Tropical Sea & Island (Photorealistic Island & Ocean)
      // 1. Shimmering Turquoise Ocean
      const oceanGeo = new THREE.PlaneGeometry(320, 320);
      const ocean = new THREE.Mesh(oceanGeo, waterPbr);
      ocean.rotation.x = -Math.PI / 2;
      ocean.position.y = -0.5;
      mapGroup.add(ocean);

      // 2. Sandy Shoreline Island
      const islandGeo = new THREE.CylinderGeometry(50, 62, 3, 48);
      const island = new THREE.Mesh(islandGeo, sandPbr);
      island.position.y = 0.5;
      island.receiveShadow = true;
      mapGroup.add(island);

      // 3. Central Grassy Tropical Mountain
      const hillGeo = new THREE.ConeGeometry(28, 14, 24);
      const hill = new THREE.Mesh(hillGeo, grassPbr);
      hill.position.set(0, 7.5, 0);
      hill.castShadow = true;
      hill.receiveShadow = true;
      mapGroup.add(hill);

      // 4. Realistic Organic Palm Trees with Coconuts and curved fronds
      for (let t = 0; t < 10; t++) {
        const tAngle = (t * Math.PI) / 5;
        const tx = Math.cos(tAngle) * 34;
        const tz = Math.sin(tAngle) * 34;

        // Curved trunk
        const trunkGroup = new THREE.Group();
        trunkGroup.position.set(tx, 1.8, tz);
        mapGroup.add(trunkGroup);

        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 7.5, 10), woodMat);
        trunk.position.y = 3.5;
        trunk.rotation.z = Math.sin(t) * 0.15;
        trunk.castShadow = true;
        trunkGroup.add(trunk);

        // Palm fronds (curving leaves)
        for (let l = 0; l < 6; l++) {
          const lAngle = (l * Math.PI) / 3;
          const leafGeo = new THREE.ConeGeometry(1.2, 5.0, 4);
          leafGeo.scale(1, 0.15, 1);
          const leaf = new THREE.Mesh(leafGeo, foliageMat);
          leaf.position.set(Math.cos(lAngle) * 2.2, 7.2, Math.sin(lAngle) * 2.2);
          leaf.rotation.y = lAngle;
          leaf.rotation.x = Math.PI / 2.8;
          trunkGroup.add(leaf);
        }

        // Coconuts
        for (let c = 0; c < 3; c++) {
          const coconut = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 8), woodMat);
          coconut.position.set(Math.cos(c * 2) * 0.4, 6.8, Math.sin(c * 2) * 0.4);
          trunkGroup.add(coconut);
        }
      }

      // 5. Wooden Pier Dock
      const dock = new THREE.Mesh(new THREE.BoxGeometry(8, 0.4, 24), woodMat);
      dock.position.set(0, 0.2, 48);
      dock.receiveShadow = true;
      mapGroup.add(dock);

      // Register dock in colliders
      collidersRef.current.push({
        minX: -4.2,
        maxX: 4.2,
        minZ: 36,
        maxZ: 60,
        topY: 0.4,
        type: "platform",
      });

      // Collectible coins along dock and island
      createCoinMesh(0, 1.2, 44, 25);
      createCoinMesh(0, 1.2, 54, 25);
      createCoinMesh(16, 1.2, 12, 25);
      createCoinMesh(-16, 1.2, 12, 25);
      createCoinMesh(0, 15.2, 0, 100); // Mountain peak secret bonus
    } else if (mapType === "obby") {
      // Neon Obby / Tower of Hell Stages
      const spawnPlat = new THREE.Mesh(new THREE.BoxGeometry(16, 2, 16), steelMat);
      spawnPlat.position.set(0, -1, 0);
      spawnPlat.receiveShadow = true;
      mapGroup.add(spawnPlat);

      // Register spawn platform in physics
      collidersRef.current.push({
        minX: -8,
        maxX: 8,
        minZ: -8,
        maxZ: 8,
        topY: 0,
        type: "platform",
      });

      const rainbowColors = [0xef4444, 0xf97316, 0xeab308, 0x22c55e, 0x06b6d4, 0x3b82f6, 0xa855f7];
      for (let s = 0; s < 25; s++) {
        const angle = s * 0.45;
        const dist = 10 + (s % 4) * 3;
        const px = Math.cos(angle) * dist;
        const py = s * 2.2;
        const pz = Math.sin(angle) * dist;

        const isBounceStep = s === 5 || s === 15;
        const pWidth = 4.8;
        const pGeo = new THREE.BoxGeometry(pWidth, 0.8, pWidth);
        const pMat = new THREE.MeshStandardMaterial({
          color: isBounceStep ? 0xfacc15 : rainbowColors[s % rainbowColors.length],
          emissive: isBounceStep ? 0xeab308 : rainbowColors[s % rainbowColors.length],
          emissiveIntensity: isBounceStep ? 0.8 : 0.45,
          roughness: 0.3,
          metalness: 0.7,
        });
        const platform = new THREE.Mesh(pGeo, pMat);
        platform.position.set(px, py, pz);
        platform.castShadow = true;
        platform.receiveShadow = true;
        mapGroup.add(platform);

        // If bounce step, add glowing spring core
        if (isBounceStep) {
          const padCore = new THREE.Mesh(
            new THREE.CylinderGeometry(1.6, 1.6, 0.2, 16),
            new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfacc15, emissiveIntensity: 1.0 })
          );
          padCore.position.set(px, py + 0.45, pz);
          mapGroup.add(padCore);
        }

        // Register platform in colliders
        collidersRef.current.push({
          minX: px - pWidth / 2 - 0.2,
          maxX: px + pWidth / 2 + 0.2,
          minZ: pz - pWidth / 2 - 0.2,
          maxZ: pz + pWidth / 2 + 0.2,
          topY: py + 0.4,
          type: isBounceStep ? "bounce_pad" : "platform",
          stageIndex: s,
        });

        // Collectible coins on steps
        if (s === 2 || s === 4 || s === 7 || s === 9 || s === 12 || s === 14 || s === 18 || s === 21 || s === 24) {
          createCoinMesh(px, py + 1.2, pz, 25);
        }

        // Checkpoint neon arch on milestone stages (5, 10, 15, 20)
        if (s === 5 || s === 10 || s === 15 || s === 20) {
          const archGeo = new THREE.TorusGeometry(2.4, 0.15, 8, 24, Math.PI);
          const archMat = new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            emissive: 0x0284c7,
            emissiveIntensity: 0.9,
          });
          const arch = new THREE.Mesh(archGeo, archMat);
          arch.position.set(px, py + 0.4, pz);
          arch.rotation.y = angle;
          mapGroup.add(arch);
        }

        if (s % 3 === 0 && !isBounceStep) {
          const laserGeo = new THREE.CylinderGeometry(0.15, 0.15, 5, 8);
          const laserMat = new THREE.MeshBasicMaterial({ color: 0xff0044 });
          const laser = new THREE.Mesh(laserGeo, laserMat);
          laser.rotation.z = Math.PI / 2;
          laser.position.set(px, py + 1.2, pz);
          mapGroup.add(laser);
        }
      }

      // Apex Victory Platform at the top of the tower
      const apexPlat = new THREE.Mesh(new THREE.CylinderGeometry(8, 8.5, 1.6, 32), goldInlayMat);
      apexPlat.position.set(0, 54.5, 0);
      apexPlat.receiveShadow = true;
      mapGroup.add(apexPlat);

      collidersRef.current.push({
        minX: -8.2,
        maxX: 8.2,
        minZ: -8.2,
        maxZ: 8.2,
        topY: 55.3,
        type: "finish",
      });

      // Giant Glowing Golden Trophy
      const trophyGeo = new THREE.CylinderGeometry(2.5, 1.2, 5, 24);
      const trophyMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xd97706,
        emissiveIntensity: 0.7,
        metalness: 0.95,
        roughness: 0.1,
      });
      const trophy = new THREE.Mesh(trophyGeo, trophyMat);
      trophy.position.set(0, 58, 0);
      mapGroup.add(trophy);

      // Gold Trophy Base & Light
      const tLight = new THREE.PointLight(0xfbbf24, 3, 35);
      tLight.position.set(0, 58, 0);
      mapGroup.add(tLight);

      // 4 bonus coins around the apex trophy
      for (let c = 0; c < 4; c++) {
        const cAngle = (c * Math.PI) / 2;
        createCoinMesh(Math.cos(cAngle) * 5, 56.5, Math.sin(cAngle) * 5, 50);
      }
    } else if (mapType === "blade_ball") {
      // Blade Ball Stadium
      const stadiumFloor = new THREE.Mesh(new THREE.CylinderGeometry(36, 38, 2, 48), darkMarbleMat);
      stadiumFloor.position.y = -1;
      stadiumFloor.receiveShadow = true;
      mapGroup.add(stadiumFloor);

      collidersRef.current.push({
        minX: -37,
        maxX: 37,
        minZ: -37,
        maxZ: 37,
        topY: 0,
        type: "platform",
      });

      createCoinMesh(0, 1.2, 15, 25);
      createCoinMesh(0, 1.2, -15, 25);

      const wallGeo = new THREE.CylinderGeometry(36, 36, 4, 32, 1, true);
      const wallMat = new THREE.MeshStandardMaterial({
        color: 0xef4444,
        emissive: 0xdc2626,
        emissiveIntensity: 0.6,
        wireframe: true,
        transparent: true,
        opacity: 0.45,
      });
      const wall = new THREE.Mesh(wallGeo, wallMat);
      wall.position.y = 2;
      mapGroup.add(wall);

      const ballGeo = new THREE.SphereGeometry(1.4, 24, 24);
      const ballMat = new THREE.MeshStandardMaterial({
        color: 0xff2200,
        emissive: 0xff0000,
        emissiveIntensity: 1.2,
        roughness: 0.2,
      });
      const ballMesh = new THREE.Mesh(ballGeo, ballMat);
      ballMesh.position.set(0, 3.5, 0);
      mapGroup.add(ballMesh);
      bladeBallRef.current.mesh = ballMesh;
    } else {
      // Natural Disaster Survival
      const ground = new THREE.Mesh(new THREE.BoxGeometry(90, 4, 90), concreteMat);
      ground.position.y = -2;
      ground.receiveShadow = true;
      mapGroup.add(ground);

      const tower = new THREE.Mesh(
        new THREE.BoxGeometry(10, 32, 10),
        new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8 })
      );
      tower.position.set(0, 16, 0);
      tower.castShadow = true;
      mapGroup.add(tower);

      const siren = new THREE.PointLight(0xef4444, 2, 40);
      siren.position.set(0, 33, 0);
      mapGroup.add(siren);
    }

    scene.add(mapGroup);
  }, []);

  // Initialize Scene, Camera, Lighting and Animation Loop
  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x0a0f1d);
    scene.fog = new THREE.FogExp2(0x0a0f1d, 0.006);

    // Camera
    const camera = new THREE.PerspectiveCamera(65, width / height, 0.1, 1000);
    cameraRef.current = camera;
    camera.position.set(0, 8, 16);

    // WebGL Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lights
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, 0.8);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfffaed, 1.4);
    sunLight.position.set(40, 70, 35);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 10;
    sunLight.shadow.camera.far = 180;
    sunLight.shadow.camera.left = -60;
    sunLight.shadow.camera.right = 60;
    sunLight.shadow.camera.top = 60;
    sunLight.shadow.camera.bottom = -60;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    // Drifting Volumetric Cloud Dome
    const cloudsGroup = new THREE.Group();
    const cloudMat = new THREE.MeshBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.25 });
    for (let c = 0; c < 16; c++) {
      const cMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(12 + (c % 4) * 4, 1), cloudMat);
      cMesh.position.set((Math.random() - 0.5) * 160, 45 + Math.random() * 20, (Math.random() - 0.5) * 160);
      cloudsGroup.add(cMesh);
    }
    scene.add(cloudsGroup);

    // VFX Container Group
    const vfxGroup = new THREE.Group();
    vfxGroup.name = "vfxGroup";
    vfxGroupRef.current = vfxGroup;
    scene.add(vfxGroup);

    // Build Current Map
    buildMapEnvironment(currentGame.mapType || "arena", scene);

    // Create Local Character
    const localChar = createRobloxAvatarMesh(localPlayer, true);
    localCharGroupRef.current = localChar;
    scene.add(localChar);

    // Resize Observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: w, height: h } = entry.contentRect;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    // Raycaster for clicking players
    const raycaster = new THREE.Raycaster();
    const mouseCoord = new THREE.Vector2();

    const handleCanvasClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouseCoord.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseCoord.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouseCoord, camera);
      const intersects = raycaster.intersectObjects(scene.children, true);

      for (const hit of intersects) {
        // Find if an avatar group was clicked
        let curr: THREE.Object3D | null = hit.object;
        while (curr && curr !== scene) {
          if (curr.name?.startsWith("avatar_")) {
            const playerId = curr.name.replace("avatar_", "");
            if (playerId !== localPlayerRef.current.id) {
              const clickedPlayer = remotePlayersRef.current.find((p) => p.id === playerId);
              if (clickedPlayer) {
                setSelectedPlayerId(playerId);
                onSelectPlayerRef.current(clickedPlayer);
                sounds.playFriendChime();
                return;
              }
            }
          }
          curr = curr.parent;
        }
      }
    };
    renderer.domElement.addEventListener("click", handleCanvasClick);

    // Jump shockwave visual effect
    const spawnJumpPuff = (x: number, y: number, z: number, isDouble: boolean) => {
      if (!vfxGroupRef.current) return;
      const ringGeo = new THREE.RingGeometry(0.4, 1.4, 24);
      const ringMat = new THREE.MeshBasicMaterial({
        color: isDouble ? 0x38bdf8 : 0xf8fafc,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(x, y + 0.08, z);
      vfxGroupRef.current.add(ring);

      let life = 0;
      const expandInterval = setInterval(() => {
        life += 0.05;
        ring.scale.multiplyScalar(1.18);
        ringMat.opacity = Math.max(0, 0.85 - life * 2.8);
        if (life >= 0.3) {
          clearInterval(expandInterval);
          if (vfxGroupRef.current) {
            vfxGroupRef.current.remove(ring);
          }
          ringGeo.dispose();
          ringMat.dispose();
        }
      }, 30);
    };

    // Perform responsive Jump or Mid-Air Double Jump
    const performJump = () => {
      const phys = playerPhysics.current;
      if (phys.flyMode) return;

      if (phys.isGrounded) {
        // Ground / Platform jump
        phys.vel.y = 16.0 * phys.jumpBoost;
        phys.isGrounded = false;
        phys.jumpCount = 1;
        sounds.playJump();
        spawnJumpPuff(phys.pos.x, phys.pos.y, phys.pos.z, false);
      } else if (phys.jumpCount === 1) {
        // Mid-air Double Jump!
        phys.vel.y = 15.0 * phys.jumpBoost;
        phys.jumpCount = 2;
        sounds.playJump();
        sounds.playLightningDash();
        spawnJumpPuff(phys.pos.x, phys.pos.y, phys.pos.z, true);
      }
    };

    // Respawn player to safe spawn platform
    const performRespawn = () => {
      playerPhysics.current.pos.set(0, 1.5, 0);
      playerPhysics.current.vel.set(0, 0, 0);
      playerPhysics.current.isGrounded = true;
      playerPhysics.current.jumpCount = 0;
      sounds.playRespawn();
    };

    // Listen to UI jump and respawn buttons
    const handleTriggerJump = () => performJump();
    const handleTriggerRespawn = () => performRespawn();
    window.addEventListener("player_trigger_jump", handleTriggerJump);
    window.addEventListener("player_trigger_respawn", handleTriggerRespawn);

    // Keyboard handlers
    const handleKeyDown = (e: KeyboardEvent) => {
      // Do not capture if typing in input
      if ((e.target as HTMLElement).tagName === "INPUT" || (e.target as HTMLElement).tagName === "TEXTAREA") {
        return;
      }
      keysPressed.current[e.key.toLowerCase()] = true;

      // Abilities hotkeys Q, E, R, F
      if (e.key.toLowerCase() === "q") {
        onCastAbilityRef.current(0, getAimTarget());
      } else if (e.key.toLowerCase() === "e") {
        onCastAbilityRef.current(1, getAimTarget());
      } else if (e.key.toLowerCase() === "r") {
        onCastAbilityRef.current(2, getAimTarget());
      } else if (e.key.toLowerCase() === "f") {
        onCastAbilityRef.current(3, getAimTarget());
      } else if (e.key === " " || e.code === "Space") {
        e.preventDefault();
        performJump();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.key.toLowerCase()] = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    // Mouse drag for camera orbit
    const handleMouseDown = (e: MouseEvent) => {
      if (e.button === 2 || e.button === 0) {
        // right click or left click drag
        mouseState.current.isDragging = true;
        mouseState.current.prevX = e.clientX;
        mouseState.current.prevY = e.clientY;
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (mouseState.current.isDragging) {
        const dx = e.clientX - mouseState.current.prevX;
        const dy = e.clientY - mouseState.current.prevY;
        mouseState.current.yaw -= dx * 0.005;
        mouseState.current.pitch = Math.max(0.1, Math.min(1.4, mouseState.current.pitch + dy * 0.005));
        mouseState.current.prevX = e.clientX;
        mouseState.current.prevY = e.clientY;
      }
    };

    const handleMouseUp = () => {
      mouseState.current.isDragging = false;
    };

    const handleWheel = (e: WheelEvent) => {
      mouseState.current.distance = Math.max(6, Math.min(30, mouseState.current.distance + e.deltaY * 0.015));
    };

    const preventContextMenu = (e: MouseEvent) => e.preventDefault();

    renderer.domElement.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    renderer.domElement.addEventListener("wheel", handleWheel);
    renderer.domElement.addEventListener("contextmenu", preventContextMenu);

    // Helper to calculate ground aim target in front of player
    function getAimTarget(): { x: number; y: number; z: number } {
      const pos = playerPhysics.current.pos;
      const rot = playerPhysics.current.rot;
      return {
        x: pos.x + Math.sin(rot) * 16,
        y: pos.y,
        z: pos.z + Math.cos(rot) * 16,
      };
    }

    // Animation Loop
    let animationFrameId: number;
    let lastTime = performance.now();
    let networkSyncTimer = 0;

    const animate = (currentTime: number) => {
      animationFrameId = requestAnimationFrame(animate);
      const dt = Math.min((currentTime - lastTime) / 1000, 0.1);
      lastTime = currentTime;

      // 1. Move clouds slowly
      cloudsGroup.rotation.y += 0.0004;

      // 2. Local Player Physics & Input Handling
      const moveSpeed = 12 * playerPhysics.current.speedBoost;
      const keys = keysPressed.current;
      const forward = (keys["w"] || keys["arrowup"] ? 1 : 0) - (keys["s"] || keys["arrowdown"] ? 1 : 0);
      const strafe = (keys["d"] || keys["arrowright"] ? 1 : 0) - (keys["a"] || keys["arrowleft"] ? 1 : 0);

      const isMoving = forward !== 0 || strafe !== 0;

      if (isMoving) {
        // Camera-relative movement
        const moveAngle = mouseState.current.yaw + Math.atan2(strafe, forward);
        playerPhysics.current.rot = moveAngle;

        playerPhysics.current.pos.x += Math.sin(moveAngle) * moveSpeed * dt;
        playerPhysics.current.pos.z += Math.cos(moveAngle) * moveSpeed * dt;

        // Limb swinging animation timer
        playerPhysics.current.walkAnimTimer += dt * 10;
      } else {
        playerPhysics.current.walkAnimTimer = 0;
      }

      // Check ground/platform elevation under player's current (x, z)
      const groundCheck = getGroundElevationAt(
        playerPhysics.current.pos.x,
        playerPhysics.current.pos.z,
        playerPhysics.current.pos.y,
        currentGame.mapType
      );

      // Bounce pad trigger (if player lands or steps on a bounce pad)
      if (groundCheck.isBouncePad && playerPhysics.current.vel.y <= 0 && playerPhysics.current.pos.y <= groundCheck.groundY + 0.6) {
        playerPhysics.current.vel.y = 28.0 * playerPhysics.current.jumpBoost;
        playerPhysics.current.isGrounded = false;
        playerPhysics.current.jumpCount = 1;
        sounds.playBouncePad();
        spawnJumpPuff(playerPhysics.current.pos.x, groundCheck.groundY, playerPhysics.current.pos.z, true);
      } else if (groundCheck.isFinish && !hasWonObbyRef.current) {
        // Apex victory reached!
        hasWonObbyRef.current = true;
        sounds.playVictory();
        window.dispatchEvent(new CustomEvent("player_stage_completed", { detail: { stage: 25, coins: 250 } }));
      }

      // Checkpoint tracking on tower stages
      if (groundCheck.stageIndex !== undefined && groundCheck.stageIndex > highestStageRef.current) {
        highestStageRef.current = groundCheck.stageIndex;
        sounds.playFriendChime();
        window.dispatchEvent(
          new CustomEvent("stage_checkpoint_reached", { detail: { stage: groundCheck.stageIndex + 1 } })
        );
      }

      // Gravity & Dynamic Platform Landing
      if (!playerPhysics.current.flyMode) {
        const floorY = groundCheck.groundY;

        if (playerPhysics.current.pos.y > floorY + 0.05 || !playerPhysics.current.isGrounded) {
          // Airborne: apply gravity
          playerPhysics.current.vel.y -= 30 * dt;
          playerPhysics.current.pos.y += playerPhysics.current.vel.y * dt;

          // Check landing
          if (playerPhysics.current.pos.y <= floorY && playerPhysics.current.vel.y <= 0) {
            playerPhysics.current.pos.y = floorY;
            playerPhysics.current.vel.y = 0;
            playerPhysics.current.isGrounded = true;
            playerPhysics.current.jumpCount = 0;
          }
        } else {
          // Firmly grounded on platform
          playerPhysics.current.pos.y = floorY;
          playerPhysics.current.vel.y = 0;
          playerPhysics.current.isGrounded = true;
          playerPhysics.current.jumpCount = 0;
        }

        // Void fall detection (e.g. falling off Obby stages or Island into deep water)
        if (playerPhysics.current.pos.y < -15) {
          performRespawn();
        }
      }

      // Update Local Avatar Mesh
      if (localCharGroupRef.current) {
        const char = localCharGroupRef.current;
        char.position.copy(playerPhysics.current.pos);
        char.rotation.y = playerPhysics.current.rot;

        // Animate arms, legs and natural human walking gait
        const walkSwing = isMoving ? Math.sin(playerPhysics.current.walkAnimTimer) * 0.55 : 0;
        const walkBob = isMoving ? Math.abs(Math.sin(playerPhysics.current.walkAnimTimer * 2)) * 0.05 : 0;
        if ((char as any).bodyRoot) {
          (char as any).bodyRoot.position.y = walkBob;
          (char as any).bodyRoot.rotation.z = isMoving ? Math.sin(playerPhysics.current.walkAnimTimer) * 0.025 : 0;
        }
        if ((char as any).leftLeg) (char as any).leftLeg.rotation.x = walkSwing;
        if ((char as any).rightLeg) (char as any).rightLeg.rotation.x = -walkSwing;
        if ((char as any).leftArm) (char as any).leftArm.rotation.x = -walkSwing * 0.85;
        if ((char as any).rightArm) (char as any).rightArm.rotation.x = walkSwing * 0.85;

        // Rotate superpower aura
        if ((char as any).auraRing) {
          (char as any).auraRing.rotation.z += 0.04;
        }
      }

      // 3. Smooth, Jitter-Free Camera Follow
      const targetPos = playerPhysics.current.pos;
      const camYaw = mouseState.current.yaw;
      const camPitch = mouseState.current.pitch;
      const camDist = mouseState.current.distance;

      const desiredCamX = targetPos.x - Math.sin(camYaw) * Math.cos(camPitch) * camDist;
      const desiredCamY = targetPos.y + Math.sin(camPitch) * camDist + 3.5;
      const desiredCamZ = targetPos.z - Math.cos(camYaw) * Math.cos(camPitch) * camDist;

      // Frame-rate independent smooth camera positioning
      const camSmooth = Math.min(1, dt * 14);
      camera.position.lerp(new THREE.Vector3(desiredCamX, desiredCamY, desiredCamZ), camSmooth);

      // Smooth camera lookAt target to eliminate view angle jitter
      const desiredLookAt = new THREE.Vector3(targetPos.x, targetPos.y + 2.2, targetPos.z);
      cameraLookAtTarget.current.lerp(desiredLookAt, camSmooth);
      camera.lookAt(cameraLookAtTarget.current);

      // 4. Update Blade Ball physics if in Blade Ball mode
      if (bladeBallRef.current.mesh) {
        const bb = bladeBallRef.current;
        bb.pos.addScaledVector(bb.vel, dt);

        // Bounce if hits boundaries
        const distFromCenter = Math.sqrt(bb.pos.x * bb.pos.x + bb.pos.z * bb.pos.z);
        if (distFromCenter > 34) {
          bb.vel.reflect(new THREE.Vector3(-bb.pos.x, 0, -bb.pos.z).normalize());
          sounds.playKineticPush();
        }

        bb.mesh.position.copy(bb.pos);
        bb.mesh.rotation.y += dt * 4;

        // Check deflection distance to local player
        if (bb.pos.distanceTo(playerPhysics.current.pos) < 4.5 && keysPressed.current["f"]) {
          // Deflect ball!
          bb.vel.negate().multiplyScalar(1.1);
          sounds.playLightningDash();
        }
      }

      // Smooth interpolation for all remote players
      remoteCharMeshes.current.forEach((mesh) => {
        if (mesh.userData.targetPos) {
          mesh.position.lerp(mesh.userData.targetPos, Math.min(1, dt * 12));
        }
        if (mesh.userData.targetRot !== undefined) {
          mesh.rotation.y = THREE.MathUtils.lerp(mesh.rotation.y, mesh.userData.targetRot, Math.min(1, dt * 14));
        }
        const isWalking = !!mesh.userData.isWalking;
        const walkSwing = isWalking ? Math.sin(currentTime * 0.008) * 0.5 : 0;
        const walkBob = isWalking ? Math.abs(Math.sin(currentTime * 0.016)) * 0.05 : 0;
        if ((mesh as any).bodyRoot) {
          (mesh as any).bodyRoot.position.y = walkBob;
        }
        if ((mesh as any).leftLeg) (mesh as any).leftLeg.rotation.x = walkSwing;
        if ((mesh as any).rightLeg) (mesh as any).rightLeg.rotation.x = -walkSwing;
        if ((mesh as any).leftArm) (mesh as any).leftArm.rotation.x = -walkSwing * 0.85;
        if ((mesh as any).rightArm) (mesh as any).rightArm.rotation.x = walkSwing * 0.85;
      });

      // 5. Throttled Network Position Update to Server
      networkSyncTimer += dt;
      if (networkSyncTimer >= 0.1) {
        networkSyncTimer = 0;
        onUpdatePositionRef.current(
          {
            x: playerPhysics.current.pos.x,
            y: playerPhysics.current.pos.y,
            z: playerPhysics.current.pos.z,
          },
          playerPhysics.current.rot,
          isMoving ? "walk" : "idle"
        );
      }

      // 6. Update VFX Group (fade out decaying particles)
      if (vfxGroupRef.current) {
        for (let i = vfxGroupRef.current.children.length - 1; i >= 0; i--) {
          const vfx = vfxGroupRef.current.children[i];
          if ((vfx as any).life !== undefined) {
            (vfx as any).life -= dt;
            if ((vfx as any).life <= 0) {
              vfxGroupRef.current.remove(vfx);
            } else {
              // Scale or fade
              if ((vfx as any).expandRate) {
                vfx.scale.addScalar((vfx as any).expandRate * dt);
              }
              if ((vfx as any).material && (vfx as any).material.opacity) {
                (vfx as any).material.opacity = (vfx as any).life;
              }
            }
          }
        }
      }

      // 7. Update Collectible Coins (Spin & Proximity Pickup)
      coinsRef.current.forEach((coin) => {
        if (coin.collected) return;
        coin.mesh.rotation.y += dt * 3.2;

        const dx = coin.mesh.position.x - playerPhysics.current.pos.x;
        const dy = coin.mesh.position.y - (playerPhysics.current.pos.y + 1.0);
        const dz = coin.mesh.position.z - playerPhysics.current.pos.z;
        const distSq = dx * dx + dy * dy + dz * dz;

        if (distSq < 3.2) {
          coin.collected = true;
          sounds.playCoinPickup();
          scene.remove(coin.mesh);
          window.dispatchEvent(new CustomEvent("coin_collected", { detail: { value: coin.value } }));
        }
      });

      renderer.render(scene, camera);
    };

    animationFrameId = requestAnimationFrame(animate);

    // Cleanup on unmount
    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("player_trigger_jump", handleTriggerJump);
      window.removeEventListener("player_trigger_respawn", handleTriggerRespawn);
      renderer.domElement.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      renderer.domElement.removeEventListener("wheel", handleWheel);
      renderer.domElement.removeEventListener("contextmenu", preventContextMenu);
      renderer.domElement.removeEventListener("click", handleCanvasClick);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [currentGame.id, currentGame.mapType]);

  // Sync Remote Players (Render & Animate Other Users & Bots)
  useEffect(() => {
    if (!sceneRef.current) return;
    const scene = sceneRef.current;
    const activeRemoteIds = new Set(remotePlayers.map((p) => p.id));

    // Remove players who left
    remoteCharMeshes.current.forEach((mesh, id) => {
      if (!activeRemoteIds.has(id)) {
        scene.remove(mesh);
        remoteCharMeshes.current.delete(id);
      }
    });

    // Add or update existing players
    remotePlayers.forEach((player) => {
      let mesh = remoteCharMeshes.current.get(player.id);
      if (!mesh) {
        mesh = createRobloxAvatarMesh(player, false);
        scene.add(mesh);
        remoteCharMeshes.current.set(player.id, mesh);
      }

      // Store target transforms for smooth per-frame lerping in animate()
      if (player.position) {
        mesh.userData.targetPos = new THREE.Vector3(player.position.x, player.position.y || 0, player.position.z);
      }
      if (player.rotation !== undefined) {
        mesh.userData.targetRot = player.rotation;
      }
      mesh.userData.isWalking = player.animation === "walk";
    });
  }, [createRobloxAvatarMesh, remotePlayers]);

  // Update Local Player Avatar if appearance changes (without recreating scene or camera)
  useEffect(() => {
    if (!sceneRef.current || !localCharGroupRef.current) return;
    const scene = sceneRef.current;
    const oldMesh = localCharGroupRef.current;
    const oldPos = oldMesh.position.clone();
    const oldRot = oldMesh.rotation.y;
    scene.remove(oldMesh);

    const newChar = createRobloxAvatarMesh(localPlayer, true);
    newChar.position.copy(oldPos);
    newChar.rotation.y = oldRot;
    localCharGroupRef.current = newChar;
    scene.add(newChar);
  }, [
    localPlayer.avatar?.headColor,
    localPlayer.avatar?.torsoColor,
    localPlayer.avatar?.legsColor,
    localPlayer.avatar?.hat,
    localPlayer.avatarColor,
    localPlayer.powerClass,
    createRobloxAvatarMesh,
  ]);

  // Handle incoming Ability Visual Effects (Sparks, Beams, Lightning, Fireballs)
  useEffect(() => {
    if (!incomingVfx || !sceneRef.current || !vfxGroupRef.current) return;
    const vfxGroup = vfxGroupRef.current;
    const { vfxType, origin, target } = incomingVfx;

    if (vfxType === "lightning_dash") {
      // Lightning trail cylinder
      sounds.playLightningDash();
      const geom = new THREE.CylinderGeometry(0.8, 0.8, 12, 16);
      const mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.8 });
      const beam = new THREE.Mesh(geom, mat);
      beam.position.set((origin.x + target.x) / 2, origin.y + 1, (origin.z + target.z) / 2);
      beam.lookAt(target.x, target.y + 1, target.z);
      beam.rotateX(Math.PI / 2);
      (beam as any).life = 0.4;
      vfxGroup.add(beam);
    } else if (vfxType === "thunder_strike") {
      // Sky Thunder Strike
      sounds.playThunderStrike();
      const boltGeo = new THREE.CylinderGeometry(0.9, 1.4, 60, 8);
      const boltMat = new THREE.MeshBasicMaterial({ color: 0x93c5fd });
      const bolt = new THREE.Mesh(boltGeo, boltMat);
      bolt.position.set(target.x, 30, target.z);
      (bolt as any).life = 0.25;
      vfxGroup.add(bolt);

      // Expanding ground shockwave ring
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1, 1.8, 32),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(target.x, 0.1, target.z);
      (ring as any).life = 0.6;
      (ring as any).expandRate = 18;
      vfxGroup.add(ring);
    } else if (vfxType === "fireball") {
      // Fireball explosion
      sounds.playFireball();
      const fbGeo = new THREE.SphereGeometry(2.4, 16, 16);
      const fbMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.9 });
      const fb = new THREE.Mesh(fbGeo, fbMat);
      fb.position.set(target.x, target.y + 1.5, target.z);
      (fb as any).life = 0.5;
      (fb as any).expandRate = 12;
      vfxGroup.add(fb);
    } else if (vfxType === "void_warp") {
      // Teleportation portal
      sounds.playVoidWarp();
      const sphereGeo = new THREE.SphereGeometry(2.8, 16, 16);
      const sphereMat = new THREE.MeshBasicMaterial({ color: 0xa855f7, wireframe: true, transparent: true, opacity: 0.8 });
      const portal = new THREE.Mesh(sphereGeo, sphereMat);
      portal.position.set(target.x, target.y + 1.8, target.z);
      (portal as any).life = 0.45;
      (portal as any).expandRate = 8;
      vfxGroup.add(portal);
    } else if (vfxType === "kinetic_push") {
      // Kinetic shockwave
      sounds.playKineticPush();
      const shockGeo = new THREE.TorusGeometry(3, 0.5, 12, 32);
      const shockMat = new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.85 });
      const shock = new THREE.Mesh(shockGeo, shockMat);
      shock.position.set(origin.x, origin.y + 1.2, origin.z);
      shock.rotation.x = Math.PI / 2;
      (shock as any).life = 0.5;
      (shock as any).expandRate = 16;
      vfxGroup.add(shock);
    } else if (vfxType === "ice_spikes") {
      // Glacial ice spikes
      sounds.playIceFreeze();
      for (let s = 0; s < 5; s++) {
        const spike = new THREE.Mesh(
          new THREE.ConeGeometry(0.8, 3.5, 6),
          new THREE.MeshStandardMaterial({ color: 0x22d3ee, roughness: 0.2, metalness: 0.8, transparent: true, opacity: 0.9 })
        );
        spike.position.set(target.x + (s - 2) * 1.5, 1.5, target.z + (Math.random() - 0.5) * 2);
        (spike as any).life = 1.8;
        vfxGroup.add(spike);
      }
    }
  }, [incomingVfx]);

  // Handle Executed Roblox Lua Script Effects
  useEffect(() => {
    if (!executedScriptEffect || !vfxGroupRef.current) return;
    const { script } = executedScriptEffect;
    sounds.playScriptExec();

    if (script.effectType === "speed") {
      playerPhysics.current.speedBoost = 2.8;
      setTimeout(() => {
        playerPhysics.current.speedBoost = 1;
      }, 15000);
    } else if (script.effectType === "jump") {
      playerPhysics.current.jumpBoost = 2.2;
      playerPhysics.current.flyMode = true;
      setTimeout(() => {
        playerPhysics.current.flyMode = false;
        playerPhysics.current.jumpBoost = 1;
      }, 15000);
    } else if (script.effectType === "meteors") {
      // Spawn meteors falling from sky
      for (let m = 0; m < 12; m++) {
        setTimeout(() => {
          if (!vfxGroupRef.current) return;
          const mx = (Math.random() - 0.5) * 60;
          const mz = (Math.random() - 0.5) * 60;
          const meteorMesh = new THREE.Mesh(
            new THREE.SphereGeometry(2, 12, 12),
            new THREE.MeshBasicMaterial({ color: 0xff3300 })
          );
          meteorMesh.position.set(mx, 40, mz);
          (meteorMesh as any).life = 1.0;
          vfxGroupRef.current.add(meteorMesh);
          sounds.playFireball();
        }, m * 250);
      }
    }
  }, [executedScriptEffect]);

  // Touch joystick handlers for mobile controls
  const handleTouchStart = (dir: "w" | "s" | "a" | "d") => {
    keysPressed.current[dir] = true;
  };
  const handleTouchEnd = (dir: "w" | "s" | "a" | "d") => {
    keysPressed.current[dir] = false;
  };

  return (
    <div className="relative w-full h-full overflow-hidden select-none bg-slate-950">
      {/* 3D Canvas Mount */}
      <div id="blox-3d-viewport" ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Crosshair / Center Target Indicator */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
        <div className="w-2.5 h-2.5 rounded-full border border-sky-400/80 bg-sky-500/30" />
      </div>

      {/* Target Selected Player Floating Indicator */}
      {selectedPlayerId && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur-md border border-sky-500/40 rounded-full px-4 py-1.5 flex items-center gap-2 shadow-xl animate-fade-in pointer-events-none">
          <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
          <span className="text-xs font-semibold text-slate-200">
            O'yinchi tanlandi: <span className="text-sky-400 font-bold">{remotePlayers.find(p => p.id === selectedPlayerId)?.displayName || "O'yinchi"}</span>
          </span>
        </div>
      )}

      {/* Mobile On-Screen Movement D-Pad (responsive on smaller viewports) */}
      <div className="absolute bottom-6 left-6 md:hidden flex flex-col items-center gap-1 z-20 opacity-85">
        <button
          id="btn-dpad-up"
          onTouchStart={() => handleTouchStart("w")}
          onTouchEnd={() => handleTouchEnd("w")}
          className="w-12 h-12 bg-slate-800/80 border border-slate-700 rounded-xl text-lg flex items-center justify-center font-bold text-white shadow-lg active:bg-sky-600"
        >
          ▲
        </button>
        <div className="flex gap-1">
          <button
            id="btn-dpad-left"
            onTouchStart={() => handleTouchStart("a")}
            onTouchEnd={() => handleTouchEnd("a")}
            className="w-12 h-12 bg-slate-800/80 border border-slate-700 rounded-xl text-lg flex items-center justify-center font-bold text-white shadow-lg active:bg-sky-600"
          >
            ◀
          </button>
          <button
            id="btn-dpad-down"
            onTouchStart={() => handleTouchStart("s")}
            onTouchEnd={() => handleTouchEnd("s")}
            className="w-12 h-12 bg-slate-800/80 border border-slate-700 rounded-xl text-lg flex items-center justify-center font-bold text-white shadow-lg active:bg-sky-600"
          >
            ▼
          </button>
          <button
            id="btn-dpad-right"
            onTouchStart={() => handleTouchStart("d")}
            onTouchEnd={() => handleTouchEnd("d")}
            className="w-12 h-12 bg-slate-800/80 border border-slate-700 rounded-xl text-lg flex items-center justify-center font-bold text-white shadow-lg active:bg-sky-600"
          >
            ▶
          </button>
        </div>
      </div>
    </div>
  );
};
