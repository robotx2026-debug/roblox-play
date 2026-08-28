import React, { useState } from "react";
import {
  X,
  UserPlus,
  Play,
  Swords,
  Trophy,
  Zap,
  Flame,
  Atom,
  Shield,
  Snowflake,
  MessageSquare,
  Check,
  Server,
  Gamepad2,
} from "lucide-react";
import { GamePlayer } from "../types";
import { sounds } from "../services/soundEngine";

interface PlayerProfileModalProps {
  player: GamePlayer | null;
  isOpen: boolean;
  onClose: () => void;
  onJoinPlayerGame: (gameId: string, serverId: string) => void;
  onSendFriendRequest: (username: string) => void;
  isAlreadyFriend: boolean;
}

export const PlayerProfileModal: React.FC<PlayerProfileModalProps> = ({
  player,
  isOpen,
  onClose,
  onJoinPlayerGame,
  onSendFriendRequest,
  isAlreadyFriend,
}) => {
  const [requestSent, setRequestSent] = useState(false);

  if (!isOpen || !player) return null;

  const handleSendFriend = () => {
    onSendFriendRequest(player.username);
    sounds.playFriendChime();
    setRequestSent(true);
  };

  const getPowerIcon = (power: string) => {
    switch (power) {
      case "thunder":
        return <Zap className="w-4 h-4 text-sky-400" />;
      case "pyro":
        return <Flame className="w-4 h-4 text-orange-400" />;
      case "void":
        return <Atom className="w-4 h-4 text-purple-400" />;
      case "kinetic":
        return <Shield className="w-4 h-4 text-green-400" />;
      default:
        return <Snowflake className="w-4 h-4 text-cyan-400" />;
    }
  };

  const powerTitle =
    player.powerClass === "thunder"
      ? "Chaqmoq Hukmdori"
      : player.powerClass === "pyro"
      ? "Alangali Ajdaho"
      : player.powerClass === "void"
      ? "Fazoviy Qora Teshik"
      : player.powerClass === "kinetic"
      ? "Kinetik Titan"
      : "Muz Qiroli";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020203]/85 backdrop-blur-xl animate-fade-in select-none">
      <div className="bg-[#08080a] border border-white/10 w-full max-w-md rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col">
        {/* Banner Header */}
        <div className="h-28 bg-gradient-to-r from-cyan-600 via-blue-700 to-indigo-900 relative p-4 flex justify-between items-start">
          <div className="px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/10 text-[11px] font-bold text-white flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
            <span>Online</span>
          </div>

          <button
            id="btn-close-player-profile"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 border border-white/10 text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Profile Details Container */}
        <div className="p-5 pt-0 -mt-12 relative flex-1 flex flex-col">
          {/* Avatar Icon */}
          <div className="flex items-end justify-between mb-3">
            <div
              className="w-22 h-22 rounded-2xl border-4 border-[#08080a] shadow-2xl flex items-center justify-center text-white text-3xl font-black relative"
              style={{ backgroundColor: player.avatarColor || "#0284c7" }}
            >
              {player.displayName?.[0] || player.username?.[0] || "P"}
              <div className="absolute -bottom-1 -right-1 p-1 bg-[#08080a] rounded-full border border-white/10">
                {getPowerIcon(player.powerClass)}
              </div>
            </div>

            <div className="text-right">
              <span className="px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 font-bold text-xs inline-flex items-center gap-1">
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
                <span>Level {player.level || 50}</span>
              </span>
            </div>
          </div>

          {/* Player Names */}
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-black text-white">{player.displayName}</h3>
              {isAlreadyFriend && (
                <span className="text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-bold px-2 py-0.5 rounded-full">
                  ⭐ Do'stingiz
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 font-mono">@{player.username}</p>
          </div>

          {/* Status Bio */}
          <div className="mt-3 p-2.5 rounded-xl bg-[#020203] border border-white/5 text-xs text-slate-300 italic">
            "{player.statusText || "BloxVerse dunyosida g'alaba qozonish uchun kurashyapman!"}"
          </div>

          {/* Currently Playing Game Card with One-Click JOIN */}
          <div className="mt-3.5 p-3.5 rounded-2xl bg-[#0c0c10] border border-cyan-500/30 shadow-[0_0_20px_rgba(6,182,212,0.15)]">
            <div className="flex items-center justify-between text-[11px] text-cyan-400 font-bold mb-1">
              <span className="flex items-center gap-1.5">
                <Gamepad2 className="w-3.5 h-3.5" />
                <span>Hozir o'ynayotgan o'yini:</span>
              </span>
              <span className="flex items-center gap-1 text-slate-400 font-mono text-[10px]">
                <Server className="w-3 h-3" />
                {player.currentServerName || "Tashkent Server #1"}
              </span>
            </div>
            <h4 className="text-sm font-black text-white truncate">
              {player.currentGameTitle || "Superpower Heroes Battle Arena 3D"}
            </h4>

            {/* Direct Join Button */}
            <button
              id="btn-join-this-player-game"
              onClick={() => {
                onJoinPlayerGame(
                  player.currentGameId || "superpower_arena",
                  player.currentServerId || "srv_tashkent_1"
                );
                onClose();
              }}
              className="mt-2.5 w-full py-2.5 px-4 bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(6,182,212,0.35)] active:scale-98 transition-all"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>U o'ynayotgan o'yinga kirish (Birga o'ynash)</span>
            </button>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-3 gap-2 mt-3 text-center">
            <div className="p-2 rounded-xl bg-[#020203] border border-white/5">
              <p className="text-[10px] text-slate-400 uppercase font-semibold">Qobiliyati</p>
              <p className="text-xs font-bold text-cyan-400 mt-0.5 truncate">{powerTitle}</p>
            </div>
            <div className="p-2 rounded-xl bg-[#020203] border border-white/5">
              <p className="text-[10px] text-slate-400 uppercase font-semibold">G'alabalar</p>
              <p className="text-xs font-bold text-amber-400 mt-0.5">{player.wins || 140}</p>
            </div>
            <div className="p-2 rounded-xl bg-[#020203] border border-white/5">
              <p className="text-[10px] text-slate-400 uppercase font-semibold">Kills</p>
              <p className="text-xs font-bold text-rose-400 mt-0.5">{player.kills || 580}</p>
            </div>
          </div>

          {/* Actions: Send Friend Request */}
          <div className="mt-4 flex gap-2">
            {!isAlreadyFriend ? (
              <button
                id="btn-send-friend-request-profile"
                onClick={handleSendFriend}
                disabled={requestSent}
                className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95 ${
                  requestSent
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                    : "bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold shadow-[0_0_12px_rgba(6,182,212,0.3)]"
                }`}
              >
                {requestSent ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-300" />
                    <span>Taklif yuborildi!</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>Do'stlik taklifi yuborish (Druzi)</span>
                  </>
                )}
              </button>
            ) : (
              <div className="flex-1 py-2.5 px-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-bold flex items-center justify-center gap-1.5">
                <Check className="w-4 h-4" />
                <span>Sizning do'stingiz</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
