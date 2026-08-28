import React, { useState } from "react";
import {
  Zap,
  Flame,
  Atom,
  Shield,
  Snowflake,
  MessageSquare,
  Users,
  Send,
  Sparkles,
  Trophy,
  Smile,
  Check,
  ChevronDown,
  ChevronUp,
  Edit2,
  X,
  Eye,
  User,
  ArrowUp,
  RotateCcw,
} from "lucide-react";
import { GamePlayer, SuperpowerClass, Ability, ChatMessage } from "../types";
import { SUPERPOWER_CLASSES } from "../data/superpowers";

interface InGameHUDProps {
  localPlayer: GamePlayer;
  remotePlayers: GamePlayer[];
  activeSuperpower: SuperpowerClass;
  cooldowns: { [key: string]: number }; // percentage or seconds
  onCastAbility: (index: number) => void;
  chatMessages: ChatMessage[];
  onSendMessage: (text: string) => void;
  onSelectPlayer: (player: GamePlayer) => void;
  onOpenAvatar?: () => void;
  onUpdatePlayerName?: (newName: string) => void;
}

const QUICK_CHATS = [
  "Salom hammaga!",
  "Kim jang qiladi?",
  "Menga do'stlik taklifi yuboring!",
  "Super qobiliyatlar zo'r ekan!",
  "Blade Ballga o'tamizmi?",
  "G'alaba bizniki! 🏆",
];

export const InGameHUD: React.FC<InGameHUDProps> = ({
  localPlayer,
  remotePlayers,
  activeSuperpower,
  cooldowns,
  onCastAbility,
  chatMessages,
  onSendMessage,
  onSelectPlayer,
  onOpenAvatar,
  onUpdatePlayerName,
}) => {
  const [chatOpen, setChatOpen] = useState(true);
  const [chatText, setChatText] = useState("");
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [showQuickChat, setShowQuickChat] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(localPlayer.displayName || "");

  const handleSaveNameInline = () => {
    const trimmed = nameInput.trim();
    if (trimmed && onUpdatePlayerName) {
      onUpdatePlayerName(trimmed);
    }
    setIsEditingName(false);
  };

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatText.trim()) return;
    onSendMessage(chatText.trim());
    setChatText("");
    setShowQuickChat(false);
  };

  const getAbilityIcon = (vfxType: string) => {
    switch (vfxType) {
      case "lightning_dash":
      case "thunder_strike":
        return <Zap className="w-5 h-5 text-sky-400" />;
      case "fireball":
      case "fire_pillar":
        return <Flame className="w-5 h-5 text-orange-400" />;
      case "void_warp":
      case "chrono_freeze":
      case "black_hole":
        return <Atom className="w-5 h-5 text-purple-400" />;
      case "kinetic_push":
      case "rock_barrage":
        return <Shield className="w-5 h-5 text-emerald-400" />;
      default:
        return <Snowflake className="w-5 h-5 text-cyan-400" />;
    }
  };

  const allPlayers = [localPlayer, ...remotePlayers];

  return (
    <div className="absolute inset-0 pointer-events-none z-10 flex flex-col justify-between p-3 md:p-4 select-none overflow-hidden">
      {/* TOP ROW: Left Stats & Right Leaderboard */}
      <div className="flex items-start justify-between w-full">
        {/* Left: Player Status Card & Chat */}
        <div className="flex flex-col gap-2 pointer-events-auto max-w-xs md:max-w-sm">
          {/* Health & Energy */}
          <div className="bg-[#08080a]/90 backdrop-blur-xl border border-white/10 rounded-2xl p-2.5 shadow-[0_0_20px_rgba(0,0,0,0.8)] flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-lg font-black shadow-md shrink-0 relative"
              style={{ backgroundColor: localPlayer.avatarColor || "#0284c7" }}
            >
              {localPlayer.displayName?.[0] || "P"}
              <div className="absolute -bottom-1 -right-1 p-0.5 bg-[#08080a] rounded-full">
                {getAbilityIcon(activeSuperpower.abilities[0]?.vfxType || "")}
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1 gap-1">
                {isEditingName ? (
                  <div className="flex items-center gap-1 w-full">
                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSaveNameInline();
                        if (e.key === "Escape") setIsEditingName(false);
                      }}
                      autoFocus
                      maxLength={24}
                      className="bg-[#020203] text-white text-xs font-bold px-2 py-0.5 rounded border border-cyan-400 focus:outline-none w-full"
                      placeholder="O'z ismingiz..."
                    />
                    <button
                      onClick={handleSaveNameInline}
                      className="p-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded shrink-0 transition-colors"
                      title="Saqlash"
                    >
                      <Check className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => setIsEditingName(false)}
                      className="p-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded shrink-0 transition-colors"
                      title="Bekor qilish"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-xs font-black text-white truncate max-w-[110px]">
                        {localPlayer.displayName}
                      </span>
                      <button
                        onClick={() => {
                          setNameInput(localPlayer.displayName || "");
                          setIsEditingName(true);
                        }}
                        className="p-0.5 hover:bg-white/10 rounded text-slate-400 hover:text-cyan-300 transition-colors shrink-0"
                        title="O'z nomingizni qo'yish (Ismni o'zgartirish)"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-cyan-400 shrink-0">
                      {activeSuperpower.uzbekName}
                    </span>
                  </>
                )}
              </div>

              {/* Health Bar */}
              <div className="space-y-1">
                <div className="w-full bg-[#020203] rounded-full h-2 overflow-hidden border border-white/5">
                  <div
                    className="bg-emerald-500 h-full rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(16,185,129,0.5)]"
                    style={{ width: `${localPlayer.health || 100}%` }}
                  />
                </div>
                {/* Energy Bar */}
                <div className="w-full bg-[#020203] rounded-full h-1.5 overflow-hidden border border-white/5">
                  <div
                    className="bg-cyan-400 h-full rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(6,182,212,0.5)]"
                    style={{ width: `${localPlayer.energy || 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Collapsible Chat Box */}
          <div className="bg-[#08080a]/90 backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_0_20px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col transition-all">
            <div
              onClick={() => setChatOpen(!chatOpen)}
              className="p-2 px-3 bg-[#020203]/70 border-b border-white/5 flex items-center justify-between cursor-pointer text-xs font-bold text-slate-300 hover:text-white"
            >
              <div className="flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
                <span>O'yin Chati</span>
              </div>
              {chatOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </div>

            {chatOpen && (
              <div className="p-2.5 flex flex-col h-36">
                {/* Messages stream */}
                <div className="flex-1 overflow-y-auto space-y-1.5 text-[11px] custom-scrollbar pr-1">
                  {chatMessages.length === 0 ? (
                    <p className="text-slate-500 italic text-[10px]">Hech kim yozmadi. Birinchi bo'lib yozing!</p>
                  ) : (
                    chatMessages.map((msg) => (
                      <div key={msg.id} className="leading-tight">
                        <span className="font-bold text-cyan-400 mr-1.5">{msg.senderName}:</span>
                        <span className="text-slate-200">{msg.text}</span>
                      </div>
                    ))
                  )}
                </div>

                {/* Quick chat bubbles */}
                {showQuickChat && (
                  <div className="flex flex-wrap gap-1 py-1.5 border-t border-white/5">
                    {QUICK_CHATS.map((q, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          onSendMessage(q);
                          setShowQuickChat(false);
                        }}
                        className="px-2 py-0.5 rounded-full bg-[#111116] hover:bg-cyan-500/20 hover:text-cyan-300 border border-white/5 text-[10px] text-slate-300 transition-colors"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}

                {/* Input form */}
                <form onSubmit={handleSend} className="mt-2 flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowQuickChat(!showQuickChat)}
                    className="p-1.5 bg-[#111116] hover:bg-[#16161e] border border-white/10 text-slate-300 rounded-xl"
                    title="Tezkor xabarlar"
                  >
                    <Smile className="w-3.5 h-3.5" />
                  </button>
                  <input
                    type="text"
                    placeholder="Xabar yozing..."
                    value={chatText}
                    onChange={(e) => setChatText(e.target.value)}
                    className="flex-1 bg-[#020203] border border-white/10 rounded-xl px-2.5 py-1 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30"
                  />
                  <button
                    type="submit"
                    className="p-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl transition-colors shadow-[0_0_10px_rgba(6,182,212,0.3)]"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* Center: Real Hayot Grafikasi & Human Character Status */}
        <div className="hidden md:flex items-center gap-2 pointer-events-auto">
          <div className="px-3 py-1.5 rounded-2xl bg-[#08080a]/85 backdrop-blur-xl border border-white/10 flex items-center gap-2 shadow-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
            <span className="text-xs font-bold text-slate-200">Real Hayot Grafikasi</span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-bold">
              Ultra 3D
            </span>
          </div>
          {onOpenAvatar && (
            <button
              onClick={onOpenAvatar}
              className="px-3 py-1.5 rounded-2xl bg-[#08080a]/85 hover:bg-[#121218] border border-white/10 hover:border-cyan-500/40 text-slate-300 hover:text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-lg"
              title="Qahramon (Inson) va nomni o'zgartirish"
            >
              <User className="w-3.5 h-3.5 text-cyan-400" />
              <span>Odam Qahramon</span>
            </button>
          )}
        </div>

        {/* Right: Leaderboard Drawer (Click on players to view profile & add friends) */}
        <div className="pointer-events-auto flex flex-col items-end">
          <button
            id="btn-toggle-leaderboard"
            onClick={() => setLeaderboardOpen(!leaderboardOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#08080a]/90 backdrop-blur-xl border border-white/10 text-xs font-bold text-slate-200 hover:text-white shadow-[0_0_20px_rgba(0,0,0,0.8)] transition-all"
          >
            <Users className="w-3.5 h-3.5 text-emerald-400" />
            <span>O'yinchilar ({allPlayers.length})</span>
            {leaderboardOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>

          {leaderboardOpen && (
            <div className="mt-2 w-64 bg-[#08080a]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_0_25px_rgba(0,0,0,0.9)] p-2.5 animate-fade-in">
              <div className="text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-2 px-1 flex justify-between">
                <span>O'yinchi (Profilga bosing)</span>
                <span>Kuch</span>
              </div>
              <div className="space-y-1 max-h-56 overflow-y-auto custom-scrollbar">
                {allPlayers.map((p) => {
                  const isMe = p.id === localPlayer.id;
                  return (
                    <button
                      key={p.id}
                      id={`btn-player-row-${p.id}`}
                      onClick={() => !isMe && onSelectPlayer(p)}
                      className={`w-full text-left p-1.5 px-2 rounded-xl flex items-center justify-between text-xs transition-all ${
                        isMe
                          ? "bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-bold"
                          : "hover:bg-[#111116] text-slate-200 cursor-pointer"
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                          style={{ backgroundColor: p.avatarColor || "#0284c7" }}
                        >
                          {p.displayName?.[0] || "P"}
                        </div>
                        <span className="truncate text-[11px]">{p.displayName}</span>
                        {p.isFriend && <span className="text-[10px]">⭐</span>}
                      </div>

                      <span className="text-[10px] uppercase font-mono text-slate-400 shrink-0">
                        {p.powerClass}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[9px] text-slate-500 mt-2 text-center">
                O'yinchi ustiga bosib profiliga kiring va durizi tashlang!
              </p>
            </div>
          )}
        </div>
      </div>

      {/* BOTTOM ROW: Superpower Ability Hotbar (Q, E, R, F) */}
      <div className="w-full flex flex-col items-center gap-2 pointer-events-auto">
        <div className="bg-[#08080a]/90 backdrop-blur-xl border border-white/10 p-2 md:p-3 rounded-2xl shadow-[0_0_30px_rgba(0,0,0,0.9)] flex items-center gap-2 md:gap-3">
          {activeSuperpower.abilities.map((ability, idx) => {
            const cd = cooldowns[ability.id] || 0;
            const isOnCd = cd > 0;

            return (
              <button
                key={ability.id}
                id={`btn-ability-${ability.key.toLowerCase()}`}
                onClick={() => onCastAbility(idx)}
                disabled={isOnCd}
                className={`relative w-14 h-14 md:w-16 md:h-16 rounded-xl border flex flex-col items-center justify-center transition-all group overflow-hidden ${
                  isOnCd
                    ? "bg-[#020203]/90 border-white/5 opacity-50 cursor-not-allowed"
                    : "bg-[#020203] hover:bg-[#111116] active:scale-95 hover:border-cyan-400 border-white/10 shadow-lg"
                }`}
                style={{
                  borderColor: !isOnCd ? ability.color : undefined,
                  boxShadow: !isOnCd ? `0 0 14px ${ability.color}40` : undefined,
                }}
              >
                {/* Keybind hint (Q, E, R, F) */}
                <span className="absolute top-1 left-1.5 px-1 py-0.2 bg-[#111116]/90 border border-white/10 text-[10px] font-mono font-bold text-cyan-300 rounded">
                  {ability.key}
                </span>

                {/* Ability Icon */}
                <div className="group-hover:scale-110 transition-transform">
                  {getAbilityIcon(ability.vfxType)}
                </div>

                {/* Ability Uzbek Name */}
                <span className="text-[9px] font-bold text-slate-300 truncate max-w-[50px] md:max-w-[56px] mt-0.5">
                  {ability.uzbekName}
                </span>

                {/* Cooldown Overlay */}
                {isOnCd && (
                  <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
                    <span className="text-xs font-mono font-bold text-white">
                      {cd.toFixed(1)}s
                    </span>
                  </div>
                )}
              </button>
            );
          })}

          <div className="h-10 w-px bg-white/10 mx-1" />

          {/* Jump / Double-Jump Action Button (Works for both click/touch and Space key) */}
          <button
            id="btn-trigger-jump"
            onClick={() => window.dispatchEvent(new CustomEvent("player_trigger_jump"))}
            className="relative w-14 h-14 md:w-16 md:h-16 rounded-xl border border-sky-500/50 bg-gradient-to-b from-sky-950/80 to-[#020203] hover:from-sky-900 hover:to-[#08080a] active:scale-95 flex flex-col items-center justify-center transition-all group shadow-[0_0_16px_rgba(56,189,248,0.35)] cursor-pointer"
            title="Sakrash / 2x Sakrash (Space)"
          >
            <span className="absolute top-1 left-1.5 px-1 py-0.2 bg-[#111116]/90 border border-white/10 text-[9px] font-mono font-bold text-sky-300 rounded">
              SPACE
            </span>
            <ArrowUp className="w-5 h-5 text-sky-400 group-hover:-translate-y-0.5 transition-transform" />
            <span className="text-[9px] font-bold text-sky-200 mt-0.5">
              Sakrash
            </span>
          </button>

          {/* Quick Respawn Button */}
          <button
            id="btn-trigger-respawn"
            onClick={() => window.dispatchEvent(new CustomEvent("player_trigger_respawn"))}
            className="relative w-10 h-14 md:w-12 md:h-16 rounded-xl border border-white/10 bg-[#08080a] hover:bg-[#121218] hover:border-red-500/40 active:scale-95 flex flex-col items-center justify-center transition-all group cursor-pointer"
            title="Boshlang'ich joyga qaytish (Respawn)"
          >
            <RotateCcw className="w-4 h-4 text-slate-400 group-hover:text-red-400 group-hover:rotate-180 transition-all" />
            <span className="text-[8px] font-bold text-slate-400 group-hover:text-slate-200 mt-0.5">
              Qayta
            </span>
          </button>
        </div>

        {/* Keyboard and touch instructions banner */}
        <div className="bg-[#08080a]/90 backdrop-blur-md border border-white/10 rounded-full px-4 py-1.5 text-[11px] text-slate-300 font-medium flex items-center gap-3 shadow-lg flex-wrap justify-center">
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-[10px] font-mono text-white">WASD</kbd> Harakat
          </span>
          <span>•</span>
          <span className="flex items-center gap-1 text-sky-300 font-semibold">
            <kbd className="px-1.5 py-0.5 bg-sky-500/20 border border-sky-500/40 rounded text-[10px] font-mono text-sky-200">Space</kbd> Sakrash & 2x Sakrash
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-[10px] font-mono text-white">Q E R F</kbd> Super Qobiliyatlar
          </span>
          <span>•</span>
          <span className="flex items-center gap-1 text-amber-300 font-medium">
            🪙 Oltin Tangalarni yig'ing!
          </span>
        </div>
      </div>
    </div>
  );
};
