import React, { useState } from "react";
import {
  User,
  Sparkles,
  Zap,
  Flame,
  Atom,
  Shield,
  Snowflake,
  Check,
  X,
  Crown,
  Dice5,
  Shirt,
  Glasses,
  Scissors,
  Palette,
} from "lucide-react";
import { GamePlayer, PowerClassType, PlayerAvatar } from "../types";
import { SUPERPOWER_CLASSES } from "../data/superpowers";
import { sounds } from "../services/soundEngine";

interface AvatarCustomizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  player: GamePlayer;
  onSaveAvatar: (newAvatar: PlayerAvatar, newPowerClass: PowerClassType, newDisplayName?: string) => void;
}

// Real-life realistic human skin tones
const SKIN_TONES = [
  { id: "#fce8d7", label: "Oqish (Fair)", color: "#fce8d7" },
  { id: "#f3cfb3", label: "Tabiiy bug'doyrang (Natural Warm)", color: "#f3cfb3" },
  { id: "#d99e74", label: "Oltin bronza (Warm Tan)", color: "#d99e74" },
  { id: "#ab6e45", label: "Qorachadan (Caramel)", color: "#ab6e45" },
  { id: "#684128", label: "To'q qorachadan (Deep Bronze)", color: "#684128" },
];

// Real-life hair styles
const HAIR_STYLES: { id: PlayerAvatar["hairStyle"]; label: string; icon: string }[] = [
  { id: "fade", label: "Zamonaviy Fade", icon: "💈" },
  { id: "short_modern", label: "Qisqa Klassik", icon: "✂️" },
  { id: "pompadour", label: "Pompadour Uslubi", icon: "🕺" },
  { id: "curly", label: "Jingalak Soch", icon: "🌀" },
  { id: "spiky", label: "Spiky / Kreativ", icon: "⚡" },
  { id: "ponytail", label: "Bog'langan (Ponytail)", icon: "🎀" },
];

// Real-life hair colors
const HAIR_COLORS = [
  { id: "#171717", label: "Tabiiy Qora", color: "#171717" },
  { id: "#382212", label: "To'q Jigarrang", color: "#382212" },
  { id: "#78350f", label: "Kashtan", color: "#78350f" },
  { id: "#d97706", label: "Sariq / Oltin", color: "#d97706" },
  { id: "#94a3b8", label: "Kumush / Ash", color: "#94a3b8" },
];

// Real-life clothing outfits
const OUTFITS: { id: PlayerAvatar["outfit"]; label: string; icon: string; desc: string }[] = [
  { id: "casual_hoodie", label: "Zamonaviy Hoodie", icon: "🧥", desc: "Issiq shahar ko'cha uslubi" },
  { id: "leather_jacket", label: "Bayker Charm Kurtka", icon: "🏍️", desc: "Qora charm va zamonaviy uslub" },
  { id: "streetwear", label: "Streetwear Denim", icon: "👖", desc: "Klassik jinsi va ko'cha kiyimi" },
  { id: "sport_tracksuit", label: "Sport Kostyum", icon: "🏃", desc: "Harakatlanish uchun qulay va yengil" },
  { id: "classic_suit", label: "Klassik Kostyum", icon: "👔", desc: "Rasmiy va jiddiy qiyofa" },
];

// Real-life clothing jacket colors
const JACKET_COLORS = [
  "#1e3a8a", // Navy
  "#0f172a", // Obsidian Black
  "#b91c1c", // Crimson Red
  "#047857", // Deep Emerald
  "#6b21a8", // Royal Purple
  "#d97706", // Camel Tan
  "#0284c7", // Sky Blue
  "#ffffff", // Clean White
];

// Pants colors
const PANTS_COLORS = [
  "#1f2937", // Dark Slate
  "#1e3a8a", // Classic Denim Blue
  "#000000", // Pure Black
  "#64748b", // Light Denim Grey
  "#78350f", // Khaki Brown
];

// Real-life accessories & hats
const ACCESSORIES: { id: PlayerAvatar["hat"]; label: string; icon: string }[] = [
  { id: "sunglasses", label: "Qora Ko'zoynak", icon: "🕶️" },
  { id: "headphones", label: "Gamer Quloqchinlari", icon: "🎧" },
  { id: "cap", label: "Beysbolka Kepka", icon: "🧢" },
  { id: "crown_gold", label: "Oltin Toj", icon: "👑" },
  { id: "fedora", label: "Klassik Fedora", icon: "🎩" },
  { id: "ninja_hood", label: "Ninja Kapushon", icon: "🥷" },
  { id: "none", label: "Aksessuarsiz", icon: "🚫" },
];

// Exciting custom name suggestions
const NAME_SUGGESTIONS = [
  "Temur_Legend",
  "Sardor_Pro",
  "Alisher_Warrior",
  "Shoxrux_Ultra",
  "Farxod_Titan",
  "Bobur_King",
  "Samandar_Shadow",
  "Nodir_Phantom",
  "Jasur_Striker",
  "Ozod_Champion",
  "Diyor_Hero",
  "Rustam_Thunder",
];

export const AvatarCustomizerModal: React.FC<AvatarCustomizerModalProps> = ({
  isOpen,
  onClose,
  player,
  onSaveAvatar,
}) => {
  const [displayName, setDisplayName] = useState(player.displayName || "Temur_Legend");
  const [selectedPower, setSelectedPower] = useState<PowerClassType>(player.powerClass);
  const [gender, setGender] = useState<"male" | "female">(player.avatar?.gender || "male");

  const [avatar, setAvatar] = useState<PlayerAvatar>({
    gender: player.avatar?.gender || "male",
    skinTone: player.avatar?.skinTone || "#f3cfb3",
    hairStyle: player.avatar?.hairStyle || "fade",
    hairColor: player.avatar?.hairColor || "#171717",
    outfit: player.avatar?.outfit || "casual_hoodie",
    jacketColor: player.avatar?.jacketColor || player.avatar?.torsoColor || "#1e3a8a",
    pantsColor: player.avatar?.pantsColor || player.avatar?.legsColor || "#1f2937",
    shoesColor: player.avatar?.shoesColor || "#f8fafc",
    headColor: player.avatar?.headColor || "#f3cfb3",
    torsoColor: player.avatar?.torsoColor || "#1e3a8a",
    leftArmColor: player.avatar?.leftArmColor || "#1e3a8a",
    rightArmColor: player.avatar?.rightArmColor || "#1e3a8a",
    legsColor: player.avatar?.legsColor || "#1f2937",
    hat: player.avatar?.hat || "sunglasses",
    aura: player.avatar?.aura || "electric_sparks",
    face: player.avatar?.face || "confident",
  });

  if (!isOpen) return null;

  const handleRandomName = () => {
    sounds.playFriendChime();
    const random = NAME_SUGGESTIONS[Math.floor(Math.random() * NAME_SUGGESTIONS.length)];
    setDisplayName(random);
  };

  const handleSave = () => {
    sounds.playJump();
    const finalName = displayName.trim() || "O'yinchi";
    onSaveAvatar(avatar, selectedPower, finalName);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-4 bg-[#020203]/90 backdrop-blur-xl animate-fade-in select-none">
      <div className="bg-[#08080a] border border-white/15 w-full max-w-2xl rounded-3xl shadow-[0_0_80px_rgba(0,0,0,0.95)] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-4 border-b border-white/10 bg-[#020203]/90 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.3)]">
              <User className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-black text-white leading-none">Haqiqiy Inson Qahramoni & Nom Sozlash</h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Real Odam
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Qahramoningizga o'z ismingizni qo'ying, yuz, soch va zamonaviy kiyimlarini tanlang
              </p>
            </div>
          </div>

          <button
            id="btn-close-avatar-customizer"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-[#111116] hover:bg-[#16161e] border border-white/10 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-6 custom-scrollbar bg-[#020203]/50">
          {/* SECTION 1: CUSTOM NAME SETTING ("nom di ozim qoyar") */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-cyan-950/30 via-[#0c0c10] to-blue-950/30 border border-cyan-500/30 shadow-[0_0_20px_rgba(6,182,212,0.15)]">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                <User className="w-4 h-4 text-cyan-400" />
                <span>1. Qahramon Ismi (O'z nomingizni qo'ying):</span>
              </label>
              <button
                type="button"
                onClick={handleRandomName}
                className="flex items-center gap-1 text-[11px] font-bold text-cyan-400 hover:text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 px-2.5 py-1 rounded-xl transition-all"
                title="Tasodifiy zo'r nom tanlash"
              >
                <Dice5 className="w-3.5 h-3.5" />
                <span>Tasodifiy Nom</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <input
                id="input-character-custom-name"
                type="text"
                value={displayName}
                maxLength={24}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Ismingiz yoki nik-neyimingizni kiriting..."
                className="flex-1 bg-[#020203]/90 border border-white/15 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40 rounded-xl px-3.5 py-2.5 text-sm font-bold text-white placeholder:text-slate-500 focus:outline-none transition-all"
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              Bu nom 3D o'yindagi qahramoningiz boshida, server chati va do'stlar ro'yxatida ko'rinadi.
            </p>
          </div>

          {/* SECTION 2: GENDER & HUMAN SKIN TONE */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-amber-400" />
                <span>2. Inson Terisi Rangi (Skin Tone):</span>
              </label>
              {/* Gender selector */}
              <div className="flex items-center bg-[#0c0c10] p-1 rounded-xl border border-white/10 gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setGender("male");
                    setAvatar({ ...avatar, gender: "male" });
                  }}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                    gender === "male" ? "bg-cyan-500 text-slate-950 shadow-sm" : "text-slate-400 hover:text-white"
                  }`}
                >
                  Erkak
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGender("female");
                    setAvatar({ ...avatar, gender: "female" });
                  }}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                    gender === "female" ? "bg-pink-500 text-white shadow-sm" : "text-slate-400 hover:text-white"
                  }`}
                >
                  Ayol
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {SKIN_TONES.map((tone) => {
                const isSelected = avatar.skinTone === tone.id;
                return (
                  <button
                    key={tone.id}
                    type="button"
                    onClick={() => setAvatar({ ...avatar, skinTone: tone.id, headColor: tone.id })}
                    className={`p-2.5 rounded-2xl border flex items-center gap-2.5 text-xs font-bold transition-all ${
                      isSelected
                        ? "bg-[#111116] border-cyan-400 text-white shadow-[0_0_12px_rgba(6,182,212,0.3)] ring-1 ring-cyan-400/50"
                        : "bg-[#0c0c10] border-white/5 text-slate-300 hover:border-white/20"
                    }`}
                  >
                    <div
                      className="w-6 h-6 rounded-full border border-white/20 shrink-0 shadow-inner"
                      style={{ backgroundColor: tone.color }}
                    />
                    <span className="truncate">{tone.label}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-cyan-400 ml-auto" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* SECTION 3: HAIR STYLE & HAIR COLOR */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <Scissors className="w-4 h-4 text-purple-400" />
              <span>3. Zamonaviy Soch Turmagi & Rangi:</span>
            </label>

            {/* Hair Styles */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
              {HAIR_STYLES.map((style) => {
                const isSelected = avatar.hairStyle === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setAvatar({ ...avatar, hairStyle: style.id })}
                    className={`p-2.5 rounded-2xl border flex items-center gap-2 text-xs font-bold transition-all ${
                      isSelected
                        ? "bg-purple-500/15 border-purple-400 text-purple-300 shadow-[0_0_12px_rgba(168,85,247,0.3)]"
                        : "bg-[#0c0c10] border-white/5 text-slate-300 hover:border-white/20 hover:text-white"
                    }`}
                  >
                    <span className="text-base">{style.icon}</span>
                    <span className="truncate">{style.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Hair Colors */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] text-slate-400 mr-1 font-semibold">Soch rangi:</span>
              {HAIR_COLORS.map((hc) => (
                <button
                  key={hc.id}
                  type="button"
                  onClick={() => setAvatar({ ...avatar, hairColor: hc.id })}
                  className={`w-7 h-7 rounded-xl transition-all flex items-center justify-center border border-white/20 ${
                    avatar.hairColor === hc.id
                      ? "scale-110 ring-2 ring-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.5)]"
                      : "hover:scale-105 opacity-80 hover:opacity-100"
                  }`}
                  style={{ backgroundColor: hc.color }}
                  title={hc.label}
                >
                  {avatar.hairColor === hc.id && <Check className="w-3.5 h-3.5 text-white" />}
                </button>
              ))}
            </div>
          </div>

          {/* SECTION 4: REAL-LIFE CLOTHING OUTFITS & COLORS */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <Shirt className="w-4 h-4 text-emerald-400" />
              <span>4. Real Hayot Kiyimlari (Kurtka, Hoodie & Shimlar):</span>
            </label>

            {/* Outfit Types */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
              {OUTFITS.map((outfit) => {
                const isSelected = avatar.outfit === outfit.id;
                return (
                  <button
                    key={outfit.id}
                    type="button"
                    onClick={() => setAvatar({ ...avatar, outfit: outfit.id })}
                    className={`p-3 rounded-2xl border text-left flex items-start gap-2.5 transition-all ${
                      isSelected
                        ? "bg-emerald-500/10 border-emerald-400 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.25)]"
                        : "bg-[#0c0c10] border-white/5 text-slate-300 hover:border-white/20"
                    }`}
                  >
                    <span className="text-xl shrink-0 mt-0.5">{outfit.icon}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white leading-tight">{outfit.label}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5 leading-tight">{outfit.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Jacket Color Palettes */}
            <div className="mb-2">
              <span className="text-[11px] text-slate-400 block mb-1.5 font-semibold">Kurtka / Hoodie rangi:</span>
              <div className="flex flex-wrap gap-2">
                {JACKET_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() =>
                      setAvatar({
                        ...avatar,
                        jacketColor: color,
                        torsoColor: color,
                        leftArmColor: color,
                        rightArmColor: color,
                      })
                    }
                    className={`w-8 h-8 rounded-xl transition-all flex items-center justify-center shadow-md ${
                      avatar.jacketColor === color
                        ? "scale-110 ring-2 ring-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                        : "hover:scale-105"
                    }`}
                    style={{ backgroundColor: color }}
                  >
                    {avatar.jacketColor === color && <Check className="w-3.5 h-3.5 text-white drop-shadow" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Pants Color Palettes */}
            <div>
              <span className="text-[11px] text-slate-400 block mb-1.5 font-semibold">Shim rangi:</span>
              <div className="flex flex-wrap gap-2">
                {PANTS_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setAvatar({ ...avatar, pantsColor: color, legsColor: color })}
                    className={`w-8 h-8 rounded-xl transition-all flex items-center justify-center shadow-md ${
                      avatar.pantsColor === color
                        ? "scale-110 ring-2 ring-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.5)]"
                        : "hover:scale-105"
                    }`}
                    style={{ backgroundColor: color }}
                  >
                    {avatar.pantsColor === color && <Check className="w-3.5 h-3.5 text-white drop-shadow" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* SECTION 5: ACCESSORIES */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <Glasses className="w-4 h-4 text-sky-400" />
              <span>5. Aksessuarlar va Ko'zoynaklar:</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {ACCESSORIES.map((item) => {
                const isSelected = avatar.hat === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setAvatar({ ...avatar, hat: item.id })}
                    className={`p-2.5 rounded-2xl border flex items-center gap-2 text-xs font-bold transition-all ${
                      isSelected
                        ? "bg-sky-500/15 border-sky-400 text-sky-300 shadow-[0_0_10px_rgba(56,189,248,0.25)]"
                        : "bg-[#0c0c10] border-white/5 text-slate-300 hover:bg-[#111116] hover:text-white"
                    }`}
                  >
                    <span className="text-base">{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* SECTION 6: SUPERPOWER CLASS */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-cyan-400" />
              <span>6. Super Qobiliyat Sinifini Tanlang:</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {SUPERPOWER_CLASSES.map((cls) => {
                const isSelected = selectedPower === cls.id;
                return (
                  <button
                    key={cls.id}
                    type="button"
                    onClick={() => {
                      setSelectedPower(cls.id);
                      sounds.playFriendChime();
                    }}
                    className={`p-3 rounded-2xl border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                      isSelected
                        ? "bg-[#111116] border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)] ring-1 ring-cyan-400/40"
                        : "bg-[#0c0c10] border-white/5 hover:border-white/15"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-black text-white">{cls.uzbekName}</span>
                      {isSelected && <Check className="w-4 h-4 text-cyan-400" />}
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug line-clamp-2">{cls.tagline}</p>
                    <div className="mt-2 text-[10px] font-mono text-cyan-400 font-semibold">
                      Q, E, R, F maxsus zarbalar
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-white/10 bg-[#020203]/90 flex items-center justify-between">
          <div className="text-xs text-slate-400 hidden sm:block">
            Tanlangan nom: <span className="text-cyan-400 font-bold">{displayName || "Temur_Legend"}</span>
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-[#111116] hover:bg-[#16161e] border border-white/10 text-slate-300 rounded-xl text-xs font-semibold transition-colors"
            >
              Bekor qilish
            </button>

            <button
              id="btn-save-avatar-settings"
              onClick={handleSave}
              className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 rounded-xl text-xs font-black shadow-[0_0_20px_rgba(6,182,212,0.4)] active:scale-95 transition-all flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              <span>O'zgarishlarni Saqlash</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
