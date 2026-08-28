export type PowerClassType = "thunder" | "pyro" | "void" | "kinetic" | "frost";

export interface Ability {
  id: string;
  name: string;
  uzbekName: string;
  key: string;
  cooldown: number; // in seconds
  energyCost: number;
  damage: number;
  icon: string;
  description: string;
  vfxType: "lightning_dash" | "thunder_strike" | "electric_shield" | "fireball" | "fire_pillar" | "fire_wings" | "void_warp" | "chrono_freeze" | "black_hole" | "kinetic_push" | "rock_barrage" | "titan_shield" | "ice_spikes" | "blizzard" | "frost_armor";
  color: string;
}

export interface SuperpowerClass {
  id: PowerClassType;
  name: string;
  uzbekName: string;
  tagline: string;
  color: string;
  glowColor: string;
  lore: string;
  icon: string;
  abilities: Ability[];
}

export interface GameBadge {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export interface GamePassItem {
  id: string;
  name: string;
  price: number;
  icon: string;
  perk: string;
}

export interface RobloxGame {
  id: string;
  title: string;
  description: string;
  genre: "Superpower" | "Obby" | "Blade Ball" | "Anime" | "Roleplay" | "Survival" | "Horror" | "Simulator" | "FPS" | "Tycoon";
  rating: number; // 94%
  visits: string; // e.g. "3.4B"
  activePlayers: number; // e.g. 84,200
  creator: string;
  verifiedCreator?: boolean;
  tags: string[];
  bannerGradient: string;
  iconEmoji: string;
  isPlayable3D: boolean;
  mapType: "arena" | "obby" | "blade_ball" | "island" | "disaster" | "city" | "pet_sim";
  servers: GameServer[];
  badges?: GameBadge[];
  gamepasses?: GamePassItem[];
  maxPlayers?: number;
}

export interface GameServer {
  id: string;
  name: string;
  region: string;
  ping: number;
  playersCount: number;
  maxPlayers: number;
  scriptsAllowed: boolean;
}

export interface PlayerAvatar {
  gender?: "male" | "female";
  skinTone?: string;
  hairStyle?: "short_modern" | "fade" | "curly" | "pompadour" | "ponytail" | "spiky";
  hairColor?: string;
  outfit?: "casual_hoodie" | "leather_jacket" | "streetwear" | "sport_tracksuit" | "classic_suit";
  jacketColor?: string;
  pantsColor?: string;
  shoesColor?: string;
  headColor: string;
  torsoColor: string;
  leftArmColor: string;
  rightArmColor: string;
  legsColor: string;
  hat: "none" | "cap" | "sunglasses" | "headphones" | "ninja_hood" | "demon_horns" | "crown_gold" | "military_cap" | "frost_tiara" | "fedora" | "cyber_visor";
  aura: "none" | "electric_sparks" | "flame_aura" | "void_galaxy" | "matrix_code" | "rainbow_rgb" | "frost_mist";
  face: "smile" | "confident" | "cyber" | "fierce";
}

export interface GamePlayer {
  id: string;
  username: string;
  displayName: string;
  avatar: PlayerAvatar;
  avatarColor?: string;
  avatarHat?: string;
  powerClass: PowerClassType;
  level: number;
  wins: number;
  kills: number;
  position: { x: number; y: number; z: number };
  rotation: number;
  health: number;
  maxHealth: number;
  energy: number;
  maxEnergy: number;
  animation: string;
  isOnline: boolean;
  currentGameId: string;
  currentGameTitle?: string;
  currentServerId: string;
  currentServerName?: string;
  statusText?: string;
  isFriend?: boolean;
  isBot?: boolean;
  lastChat?: string;
  lastChatTime?: number;
}

export interface FriendRequest {
  id: string;
  fromId: string;
  fromUsername: string;
  fromDisplayName: string;
  fromAvatarColor: string;
  toId: string;
  status: "pending" | "accepted" | "declined";
  createdAt: number;
}

export interface LuaScript {
  id: string;
  name: string;
  category: "Mobility" | "Combat" | "Visual FX" | "World Events" | "Server Admin";
  description: string;
  author: string;
  icon: string;
  code: string;
  effectType: "speed" | "jump" | "aura" | "meteors" | "gravity" | "shield" | "freeze" | "custom";
  parameters?: Record<string, any>;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  color: string;
  timestamp: number;
  isSystem?: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: "success" | "friend" | "script" | "combat";
  timestamp: number;
}
