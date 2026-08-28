import React from "react";
import {
  Gamepad2,
  Users,
  Code2,
  Palette,
  Volume2,
  VolumeX,
  Search,
  Sparkles,
  Server,
  Zap,
  Edit3,
  UserCheck,
} from "lucide-react";
import { RobloxGame, GamePlayer } from "../types";

interface RobloxNavBarProps {
  currentGame: RobloxGame;
  localPlayer?: GamePlayer;
  onOpenGamesCatalog: () => void;
  onOpenFriends: () => void;
  onOpenScripts: () => void;
  onOpenAvatar: () => void;
  onOpenServers: () => void;
  unreadFriendsCount: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onlinePlayersCount: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const RobloxNavBar: React.FC<RobloxNavBarProps> = ({
  currentGame,
  localPlayer,
  onOpenGamesCatalog,
  onOpenFriends,
  onOpenScripts,
  onOpenAvatar,
  onOpenServers,
  unreadFriendsCount,
  isMuted,
  onToggleMute,
  onlinePlayersCount,
  searchQuery,
  onSearchChange,
}) => {
  return (
    <header className="h-14 bg-[#08080a]/90 backdrop-blur-xl border-b border-white/10 px-4 flex items-center justify-between z-30 shrink-0 select-none">
      {/* Brand & Active Experience */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 cursor-pointer group" onClick={onOpenGamesCatalog}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 via-sky-600 to-blue-600 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.35)] group-hover:scale-105 transition-transform">
            <div className="w-4 h-4 bg-white rotate-45 rounded-[3px] shadow-sm" />
          </div>
          <div className="hidden sm:block">
            <div className="flex items-center gap-1.5 leading-none">
              <span className="font-extrabold text-base tracking-tight text-white">BloxVerse</span>
              <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                3D Ultra
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium truncate max-w-[160px] md:max-w-[200px]">
              {currentGame.title}
            </p>
          </div>
        </div>

        {/* 1,000 Games Catalog Button */}
        <button
          id="btn-nav-games-catalog"
          onClick={onOpenGamesCatalog}
          className="ml-2 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#111116] hover:bg-[#16161e] border border-white/10 hover:border-cyan-500/40 text-slate-200 hover:text-white text-xs font-semibold transition-all active:scale-95"
        >
          <Gamepad2 className="w-3.5 h-3.5 text-cyan-400" />
          <span>O'yinlar</span>
          <span className="bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 text-[10px] font-bold px-2 py-0.2 rounded-full">
            1,000+
          </span>
        </button>
      </div>

      {/* Center Search Input */}
      <div className="hidden md:flex items-center relative max-w-xs w-full mx-4">
        <Search className="w-4 h-4 absolute left-3 text-slate-400 pointer-events-none" />
        <input
          id="input-nav-search"
          type="text"
          placeholder="1000 ta Roblox o'yinlarini qidirish..."
          value={searchQuery}
          onChange={(e) => {
            onSearchChange(e.target.value);
            if (e.target.value.trim()) {
              onOpenGamesCatalog();
            }
          }}
          className="w-full bg-[#020203]/80 border border-white/10 rounded-full pl-9 pr-4 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 transition-all"
        />
      </div>

      {/* Right Navigation & Tools */}
      <div className="flex items-center gap-2">
        {/* Friends / Druzi Button with Notification Badge */}
        <button
          id="btn-nav-friends"
          onClick={onOpenFriends}
          className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#111116] hover:bg-[#16161e] border border-white/10 hover:border-emerald-500/40 text-slate-200 hover:text-white text-xs font-semibold transition-all active:scale-95"
          title="Do'stlar va Druzi takliflari"
        >
          <Users className="w-4 h-4 text-emerald-400" />
          <span className="hidden sm:inline">Do'stlar</span>
          {unreadFriendsCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 bg-rose-500 text-white text-[10px] font-black rounded-full flex items-center justify-center animate-bounce shadow-[0_0_8px_rgba(244,63,94,0.6)]">
              {unreadFriendsCount}
            </span>
          )}
        </button>

        {/* Lua Script Executor Button */}
        <button
          id="btn-nav-scripts"
          onClick={onOpenScripts}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#111116] hover:bg-[#16161e] border border-white/10 hover:border-purple-500/40 text-slate-200 hover:text-white text-xs font-semibold transition-all active:scale-95"
          title="Roblox Lua Skriptlar va VFX Executor"
        >
          <Code2 className="w-4 h-4 text-purple-400" />
          <span className="hidden sm:inline">Skriptlar</span>
          <span className="text-[9px] px-1 py-0.2 bg-purple-500/10 text-purple-300 border border-purple-500/20 rounded font-mono font-bold">
            Lua
          </span>
        </button>

        {/* Custom Character Name & Real Person Studio trigger */}
        {localPlayer && (
          <button
            id="btn-nav-player-custom-name"
            onClick={onOpenAvatar}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500/10 via-sky-500/10 to-blue-500/10 hover:from-cyan-500/20 hover:to-blue-500/20 border border-cyan-500/30 hover:border-cyan-400 text-white text-xs font-bold transition-all shadow-[0_0_10px_rgba(6,182,212,0.15)] group"
            title="Qahramon ismini o'zgartirish va personajni sozlash"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)] shrink-0" />
            <span className="truncate max-w-[100px] sm:max-w-[130px] text-cyan-200 group-hover:text-white">
              {localPlayer.displayName}
            </span>
            <Edit3 className="w-3 h-3 text-cyan-400 opacity-70 group-hover:opacity-100 shrink-0" />
          </button>
        )}

        {/* Avatar Studio / Real Person Customizer */}
        <button
          id="btn-nav-avatar"
          onClick={onOpenAvatar}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#111116] hover:bg-[#16161e] border border-white/10 hover:border-amber-500/40 text-slate-200 hover:text-white text-xs font-semibold transition-all active:scale-95"
          title="Qahramon (Inson) va Superpower sozlash"
        >
          <Palette className="w-4 h-4 text-amber-400" />
          <span className="hidden sm:inline">Qahramon</span>
        </button>

        {/* Server List Browser */}
        <button
          id="btn-nav-servers"
          onClick={onOpenServers}
          className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#0c0c10] hover:bg-[#14141a] border border-white/5 text-slate-300 text-xs font-medium transition-all"
          title="Serverlar ro'yxati"
        >
          <Server className="w-3.5 h-3.5 text-slate-400" />
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.7)]" />
            <span>{onlinePlayersCount} online</span>
          </span>
        </button>

        {/* Sound FX Toggle */}
        <button
          id="btn-nav-sound-toggle"
          onClick={onToggleMute}
          className="p-2 rounded-xl bg-[#111116] hover:bg-[#16161e] border border-white/10 text-slate-300 hover:text-white transition-colors"
          title={isMuted ? "Ovozni yoqish" : "Ovozni o'chirish"}
        >
          {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
        </button>
      </div>
    </header>
  );
};
