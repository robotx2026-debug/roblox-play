import React, { useState } from "react";
import {
  X,
  Play,
  ThumbsUp,
  Users,
  Award,
  ShoppingBag,
  Server,
  CheckCircle,
  Clock,
  Sparkles,
  Zap,
  Coins,
  Star,
  Layers,
  Info,
} from "lucide-react";
import { RobloxGame, GameServer } from "../types";

interface RobloxExperienceModalProps {
  game: RobloxGame;
  onClose: () => void;
  onPlay: (game: RobloxGame, server?: GameServer) => void;
  userRobux?: number;
  onBuyGamepass?: (passName: string, price: number) => void;
}

export const RobloxExperienceModal: React.FC<RobloxExperienceModalProps> = ({
  game,
  onClose,
  onPlay,
  userRobux = 450,
  onBuyGamepass,
}) => {
  const [activeTab, setActiveTab] = useState<"about" | "store" | "servers">("about");
  const [selectedServer, setSelectedServer] = useState<GameServer>(game.servers[0]);
  const [hasPurchasedPass, setHasPurchasedPass] = useState<Record<string, boolean>>({});

  const handlePurchase = (passId: string, passName: string, price: number) => {
    if (onBuyGamepass) {
      onBuyGamepass(passName, price);
    }
    setHasPurchasedPass((prev) => ({ ...prev, [passId]: true }));
  };

  return (
    <div
      id="roblox-experience-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        id="roblox-experience-modal-content"
        className="bg-[#111116] border border-white/15 w-full max-w-4xl max-h-[90vh] rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.9)] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Hero Banner */}
        <div
          className={`relative h-56 sm:h-64 bg-gradient-to-r ${game.bannerGradient} p-5 sm:p-7 flex flex-col justify-between overflow-hidden`}
        >
          {/* Ambient Overlay Pattern */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#111116] via-black/40 to-transparent pointer-events-none" />

          {/* Top Bar Actions */}
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 text-xs font-black text-white uppercase tracking-wider">
                {game.genre}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/30 text-xs font-bold text-emerald-300 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                3D Jonli Tajriba
              </span>
            </div>

            <button
              id="close-experience-modal-btn"
              onClick={onClose}
              className="w-9 h-9 rounded-2xl bg-black/60 hover:bg-black/80 border border-white/15 text-slate-300 hover:text-white flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Hero Title & Creator */}
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-3">
                <span className="text-4xl sm:text-5xl drop-shadow-xl select-none">{game.iconEmoji}</span>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight drop-shadow-md">
                    {game.title}
                  </h1>
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-200">
                    <span>Muallif:</span>
                    <span className="font-bold text-white flex items-center gap-1">
                      {game.creator}
                      <CheckCircle className="w-4 h-4 text-sky-400 fill-sky-400/20" />
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Big Green Roblox PLAY Button */}
            <div className="flex items-center gap-3">
              <button
                id="modal-play-primary-btn"
                onClick={() => onPlay(game, selectedServer)}
                className="px-8 py-3.5 bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-black font-black text-base rounded-2xl flex items-center gap-3 shadow-[0_0_25px_rgba(16,185,129,0.5)] transition-all hover:scale-105 active:scale-95"
              >
                <div className="w-7 h-7 rounded-full bg-black/20 flex items-center justify-center">
                  <Play className="w-4 h-4 text-black fill-current ml-0.5" />
                </div>
                <span>O'YNASH</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick Stats Strip */}
        <div className="bg-[#18181f] border-y border-white/10 px-6 py-3 flex flex-wrap items-center justify-between gap-4 text-xs font-semibold text-slate-300">
          <div className="flex items-center gap-6 flex-wrap">
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-emerald-400" />
              <span className="text-white font-bold">{game.activePlayers.toLocaleString()}</span>
              <span className="text-slate-400">faol o'yinchi</span>
            </div>

            <div className="flex items-center gap-1.5">
              <ThumbsUp className="w-4 h-4 text-sky-400" />
              <span className="text-white font-bold">{game.rating}%</span>
              <span className="text-slate-400">ijobiy baho</span>
            </div>

            <div className="flex items-center gap-1.5">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span className="text-white font-bold">{game.visits}</span>
              <span className="text-slate-400">tashriflar</span>
            </div>

            <div className="flex items-center gap-1.5">
              <Server className="w-4 h-4 text-indigo-400" />
              <span className="text-white font-bold">Max {game.maxPlayers || 16}</span>
              <span className="text-slate-400">server hajmi</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400">Server:</span>
            <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-cyan-300 font-bold text-[11px]">
              {selectedServer.name} ({selectedServer.ping}ms)
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 border-b border-white/10 bg-[#14141a] flex items-center gap-3">
          <button
            onClick={() => setActiveTab("about")}
            className={`py-3 px-4 text-sm font-extrabold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === "about"
                ? "border-emerald-400 text-emerald-400"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <Info className="w-4 h-4" />
            <span>Haqida</span>
          </button>

          <button
            onClick={() => setActiveTab("store")}
            className={`py-3 px-4 text-sm font-extrabold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === "store"
                ? "border-emerald-400 text-emerald-400"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Do'kon & Gamepasslar ({game.gamepasses?.length || 0})</span>
          </button>

          <button
            onClick={() => setActiveTab("servers")}
            className={`py-3 px-4 text-sm font-extrabold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === "servers"
                ? "border-emerald-400 text-emerald-400"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <Server className="w-4 h-4" />
            <span>Serverlar ({game.servers.length})</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-[#0d0d12]">
          {/* TAB 1: ABOUT */}
          {activeTab === "about" && (
            <div className="space-y-6">
              {/* Description */}
              <div className="bg-[#15151c] border border-white/10 rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  O'yin Tavsifi
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">{game.description}</p>
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {game.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-lg bg-black/40 border border-white/10 text-xs font-semibold text-slate-300"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Game Badges */}
              {game.badges && game.badges.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <Award className="w-4 h-4 text-yellow-400" />
                    Rasmiy Roblox Yutuqlari (Badges)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {game.badges.map((badge) => (
                      <div
                        key={badge.id}
                        className="bg-[#15151c] border border-white/10 rounded-2xl p-4 flex items-center gap-3.5 hover:border-amber-400/40 transition-colors"
                      >
                        <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-400/30 flex items-center justify-center text-2xl shrink-0">
                          {badge.icon}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">{badge.name}</p>
                          <p className="text-[11px] text-slate-400 line-clamp-2">{badge.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Technical Information */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-[#15151c] border border-white/10 rounded-2xl p-4 text-center">
                  <p className="text-[11px] text-slate-400">Yosh toifasi</p>
                  <p className="text-sm font-black text-white mt-1">Barcha (All Ages)</p>
                </div>
                <div className="bg-[#15151c] border border-white/10 rounded-2xl p-4 text-center">
                  <p className="text-[11px] text-slate-400">Dvigatel</p>
                  <p className="text-sm font-black text-cyan-400 mt-1">WebGL 3D Engine</p>
                </div>
                <div className="bg-[#15151c] border border-white/10 rounded-2xl p-4 text-center">
                  <p className="text-[11px] text-slate-400">Skriptlar</p>
                  <p className="text-sm font-black text-emerald-400 mt-1">Lua Kod Qabul Qilinadi</p>
                </div>
                <div className="bg-[#15151c] border border-white/10 rounded-2xl p-4 text-center">
                  <p className="text-[11px] text-slate-400">Fizika Turi</p>
                  <p className="text-sm font-black text-purple-400 mt-1">{game.mapType.toUpperCase()} Base</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: STORE / GAMEPASSES */}
          {activeTab === "store" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-gradient-to-r from-amber-500/15 via-transparent to-transparent border border-amber-500/30 rounded-2xl p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center">
                    <Coins className="w-5 h-5 text-amber-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Sizning Balansingiz</p>
                    <p className="text-base font-black text-amber-300">R$ {userRobux.toLocaleString()} Robux</p>
                  </div>
                </div>
                <span className="text-xs text-emerald-400 font-semibold">Do'kon Ochiq</span>
              </div>

              {game.gamepasses && game.gamepasses.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {game.gamepasses.map((pass) => {
                    const isBought = hasPurchasedPass[pass.id];
                    return (
                      <div
                        key={pass.id}
                        className="bg-[#15151c] border border-white/10 rounded-2xl p-4 flex flex-col justify-between hover:border-amber-400/40 transition-colors"
                      >
                        <div className="flex items-start gap-3.5 mb-4">
                          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-3xl shrink-0">
                            {pass.icon}
                          </div>
                          <div>
                            <h4 className="text-sm font-black text-white">{pass.name}</h4>
                            <p className="text-xs text-slate-400 mt-0.5">{pass.perk}</p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-white/10">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-black text-amber-400">R$</span>
                            <span className="text-sm font-black text-white">{pass.price}</span>
                          </div>

                          <button
                            disabled={isBought}
                            onClick={() => handlePurchase(pass.id, pass.name, pass.price)}
                            className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
                              isBought
                                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-default"
                                : "bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-extrabold active:scale-95 shadow-[0_0_15px_rgba(245,158,11,0.3)]"
                            }`}
                          >
                            {isBought ? "Sotib Olindi ✔" : "Sotib Olish"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400">
                  <p className="text-sm">Ushbu tajriba uchun maxsus passlar mavjud emas.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: SERVERS */}
          {activeTab === "servers" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2">
                <p className="text-xs text-slate-400">
                  Eng kam kechikishli (low ping) serverni tanlang va darhol do'stlaringiz bilan qo'shiling:
                </p>
              </div>

              <div className="space-y-2.5">
                {game.servers.map((srv) => {
                  const isSelected = selectedServer.id === srv.id;
                  const isFull = srv.playersCount >= srv.maxPlayers;
                  return (
                    <div
                      key={srv.id}
                      className={`p-4 rounded-2xl border transition-all flex items-center justify-between ${
                        isSelected
                          ? "bg-cyan-950/20 border-cyan-400/50"
                          : "bg-[#15151c] border-white/10 hover:border-white/20"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                            srv.ping < 20
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                              : "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                          }`}
                        >
                          <Server className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold text-white">{srv.name}</p>
                            {isSelected && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-black bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                                Tanlangan
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400">
                            Mintaqa: {srv.region} • Ping:{" "}
                            <span className="text-emerald-400 font-bold">{srv.ping}ms (A'lo)</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="text-xs font-bold text-white">
                            {srv.playersCount} / {srv.maxPlayers}
                          </p>
                          <p className="text-[10px] text-slate-400">O'yinchilar</p>
                        </div>

                        <button
                          onClick={() => {
                            setSelectedServer(srv);
                            onPlay(game, srv);
                          }}
                          className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
                            isSelected
                              ? "bg-emerald-500 hover:bg-emerald-400 text-black shadow-[0_0_15px_rgba(16,185,129,0.4)]"
                              : "bg-[#202028] hover:bg-[#282834] text-white border border-white/10"
                          }`}
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Qo'shilish</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
