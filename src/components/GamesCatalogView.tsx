import React, { useState, useMemo } from "react";
import {
  Gamepad2,
  Search,
  Users,
  ThumbsUp,
  Play,
  Server,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Flame,
  Zap,
  Filter,
  X,
  CheckCircle,
  Eye,
  Star,
  Info,
} from "lucide-react";
import { RobloxGame, GameServer } from "../types";
import { ALL_ROBLOX_GAMES, searchGames } from "../data/gamesDatabase";
import { sounds } from "../services/soundEngine";
import { RobloxExperienceModal } from "./RobloxExperienceModal";

interface GamesCatalogViewProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectGame: (game: RobloxGame, server?: GameServer) => void;
  currentGameId: string;
  initialQuery?: string;
  userRobux?: number;
  onBuyGamepass?: (passName: string, price: number) => void;
}

const CATEGORIES = [
  { id: "All", label: "Barchasi", icon: "🎮" },
  { id: "Roleplay", label: "Brookhaven & RP", icon: "🏡" },
  { id: "Blade Ball", label: "Blade Ball", icon: "⚔️" },
  { id: "Anime", label: "Blox Fruits & Anime", icon: "🍎" },
  { id: "Obby", label: "Tower of Hell & Obby", icon: "🪜" },
  { id: "Simulator", label: "Pet Simulator 99", icon: "🐾" },
  { id: "Survival", label: "Tabiiy Ofatlar (Disaster)", icon: "🌋" },
  { id: "Superpower", label: "Battlegrounds PvP", icon: "💥" },
  { id: "Horror", label: "DOORS Horror", icon: "🚪" },
  { id: "FPS", label: "Arsenal FPS", icon: "🎯" },
];

export const GamesCatalogView: React.FC<GamesCatalogViewProps> = ({
  isOpen,
  onClose,
  onSelectGame,
  currentGameId,
  initialQuery = "",
  userRobux = 450,
  onBuyGamepass,
}) => {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [page, setPage] = useState(1);
  const [detailedGame, setDetailedGame] = useState<RobloxGame | null>(null);
  const [heroIndex, setHeroIndex] = useState(0);

  const limit = 20;

  const { games, total, totalPages } = useMemo(() => {
    return searchGames(searchQuery, selectedGenre, page, limit);
  }, [searchQuery, selectedGenre, page, limit]);

  // Featured top real Roblox games for hero banner
  const featuredSpotlights = useMemo(() => {
    return ALL_ROBLOX_GAMES.slice(0, 6);
  }, []);

  const currentHero = featuredSpotlights[heroIndex] || featuredSpotlights[0];

  if (!isOpen) return null;

  const handlePlayGame = (game: RobloxGame, server?: GameServer) => {
    sounds.playJump();
    onSelectGame(game, server);
    onClose();
  };

  return (
    <div
      id="roblox-catalog-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-[#0a0a0e]/90 backdrop-blur-2xl animate-fade-in select-none"
    >
      <div
        id="roblox-catalog-container"
        className="bg-[#111116] border border-white/10 w-full max-w-7xl rounded-3xl shadow-[0_0_80px_rgba(0,0,0,0.95)] overflow-hidden flex flex-col h-[92vh]"
      >
        {/* Top Roblox Discover Header */}
        <div className="p-4 md:p-5 border-b border-white/10 bg-[#16161d] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 text-black flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.4)]">
              <Gamepad2 className="w-6 h-6 text-black" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black text-white tracking-tight">Kashf Etish (Roblox Discover)</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 uppercase tracking-wider">
                  Haqiqiy Roblox O'yinlari
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                O'zbek tilidagi eng mashhur Roblox tajribalari, 3D bazalar va multiplayer serverlar
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-80">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                id="input-catalog-search"
                type="text"
                placeholder="Brookhaven, Blade Ball, Blox Fruits qidirish..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                className="w-full bg-[#0d0d12] border border-white/10 rounded-2xl pl-10 pr-9 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 transition-all font-medium"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-3 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              id="btn-close-games-catalog"
              onClick={onClose}
              className="w-10 h-10 rounded-2xl bg-[#1c1c24] hover:bg-[#252530] border border-white/10 text-slate-400 hover:text-white flex items-center justify-center transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="px-5 py-3 bg-[#13131a] border-b border-white/10 flex items-center gap-2 overflow-x-auto custom-scrollbar shrink-0">
          {CATEGORIES.map((cat) => {
            const isSelected = selectedGenre === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  setSelectedGenre(cat.id);
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  isSelected
                    ? "bg-emerald-500 text-black font-black shadow-[0_0_15px_rgba(16,185,129,0.4)] scale-102"
                    : "bg-[#1c1c24] text-slate-300 hover:bg-[#252530] hover:text-white border border-white/5"
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Main Scrollable Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 custom-scrollbar bg-[#0b0b0f] space-y-6">
          {/* 1. Hero Featured Spotlight Carousel (Roblox Homepage Style) */}
          {!searchQuery && page === 1 && currentHero && (
            <div
              id="roblox-hero-spotlight"
              className={`relative rounded-3xl overflow-hidden border border-white/15 bg-gradient-to-r ${currentHero.bannerGradient} p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-[0_0_40px_rgba(0,0,0,0.6)] min-h-[220px]`}
            >
              {/* Dark Overlay Gradient */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/50 to-transparent pointer-events-none" />

              <div className="relative z-10 space-y-2.5 max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500 text-black font-black text-[11px] uppercase tracking-wider">
                    Eng Ommabop Tajriba
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-black/60 border border-white/10 text-white font-bold text-xs">
                    {currentHero.genre}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-4xl sm:text-5xl select-none drop-shadow-md">{currentHero.iconEmoji}</span>
                  <div>
                    <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight drop-shadow-md">
                      {currentHero.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-200 flex items-center gap-1.5 mt-0.5">
                      <span>Muallif:</span>
                      <strong className="text-white flex items-center gap-1">
                        {currentHero.creator}
                        <CheckCircle className="w-3.5 h-3.5 text-sky-400 fill-sky-400/20" />
                      </strong>
                    </p>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-300 line-clamp-2 leading-relaxed">
                  {currentHero.description}
                </p>

                <div className="flex items-center gap-5 pt-1 text-xs text-white font-bold">
                  <span className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-emerald-400" />
                    <span>{currentHero.activePlayers.toLocaleString()} o'ynayapti</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <ThumbsUp className="w-4 h-4 text-sky-400" />
                    <span>{currentHero.rating}%</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                    <span>{currentHero.visits}</span>
                  </span>
                </div>
              </div>

              {/* Action Buttons & Carousel Dots */}
              <div className="relative z-10 flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
                <button
                  id="btn-hero-play"
                  onClick={() => handlePlayGame(currentHero)}
                  className="w-full sm:w-auto px-7 py-3.5 bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-black font-black text-sm rounded-2xl flex items-center justify-center gap-2.5 shadow-[0_0_25px_rgba(16,185,129,0.5)] transition-all hover:scale-105 active:scale-95"
                >
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                  <span>O'YNASH</span>
                </button>

                <button
                  id="btn-hero-details"
                  onClick={() => setDetailedGame(currentHero)}
                  className="w-full sm:w-auto px-5 py-3.5 bg-white/10 hover:bg-white/20 text-white font-extrabold text-sm rounded-2xl border border-white/20 flex items-center justify-center gap-2 backdrop-blur-md transition-all active:scale-95"
                >
                  <Info className="w-4 h-4" />
                  <span>Batafsil</span>
                </button>

                {/* Switcher Dots */}
                <div className="flex md:flex-col items-center gap-1.5 mt-2 md:mt-0">
                  {featuredSpotlights.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setHeroIndex(idx)}
                      className={`w-2.5 h-2.5 rounded-full transition-all ${
                        heroIndex === idx ? "bg-white w-6 md:w-2.5 md:h-6" : "bg-white/30 hover:bg-white/60"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 2. Experiences Grid Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white tracking-tight flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-400" />
                {selectedGenre === "All" ? "Barcha Ommabop Tajribalar" : `${selectedGenre} Tajribalari`}
              </h3>
              <span className="text-xs text-slate-400 font-medium">
                Jami: <strong className="text-white">{total.toLocaleString()}</strong> ta o'yin
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {games.map((game) => {
                const isCurrent = game.id === currentGameId;
                return (
                  <div
                    key={game.id}
                    onClick={() => setDetailedGame(game)}
                    className={`bg-[#14141a] border rounded-2xl overflow-hidden flex flex-col justify-between hover:border-emerald-500/60 hover:shadow-[0_0_30px_rgba(16,185,129,0.2)] transition-all group cursor-pointer ${
                      isCurrent ? "border-emerald-400 ring-2 ring-emerald-500/30" : "border-white/10"
                    }`}
                  >
                    {/* Card Thumbnail / Header */}
                    <div
                      className={`h-36 bg-gradient-to-tr ${game.bannerGradient} p-3 flex flex-col justify-between relative overflow-hidden`}
                    >
                      <div className="flex items-center justify-between z-10">
                        <span className="text-3xl drop-shadow-lg group-hover:scale-110 transition-transform">
                          {game.iconEmoji}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md border border-white/10 text-[9px] font-black text-white uppercase tracking-wider">
                          {game.genre}
                        </span>
                      </div>

                      {/* Quick Play Triangle Button on Hover */}
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20 bg-black/40">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePlayGame(game);
                          }}
                          className="w-12 h-12 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.6)] transform scale-90 group-hover:scale-100 transition-all active:scale-95"
                          title="Darhol O'ynash"
                        >
                          <Play className="w-6 h-6 fill-current ml-0.5" />
                        </button>
                      </div>

                      <div className="z-10 flex items-center justify-between text-[11px] text-white/95 font-black">
                        <span className="flex items-center gap-1 bg-black/50 px-2 py-0.5 rounded-md border border-white/10">
                          <ThumbsUp className="w-3 h-3 text-emerald-400" />
                          <span>{game.rating}%</span>
                        </span>
                        <span className="flex items-center gap-1 bg-black/50 px-2 py-0.5 rounded-md border border-white/10">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          <span>{(game.activePlayers / 1000).toFixed(0)}K</span>
                        </span>
                      </div>

                      {/* Gradient Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#14141a] via-transparent to-transparent opacity-85" />
                    </div>

                    {/* Card Body */}
                    <div className="p-3 flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="text-xs font-black text-white group-hover:text-emerald-400 transition-colors line-clamp-1">
                          {game.title}
                        </h4>
                        <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <span>By</span>
                          <span className="font-bold text-slate-200 truncate">{game.creator}</span>
                          <CheckCircle className="w-3 h-3 text-sky-400 fill-sky-400/20 shrink-0" />
                        </p>
                      </div>

                      {/* Footer Actions */}
                      <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between gap-1.5">
                        <span className="text-[10px] text-slate-400 font-semibold">{game.visits} o'yin</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePlayGame(game);
                          }}
                          className={`py-1 px-3 rounded-lg text-[11px] font-black transition-all flex items-center gap-1 ${
                            isCurrent
                              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                              : "bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold shadow-sm active:scale-95"
                          }`}
                        >
                          <Play className="w-2.5 h-2.5 fill-current" />
                          <span>{isCurrent ? "O'ynamoqdasiz" : "O'ynash"}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Pagination Bar */}
        <div className="p-3.5 border-t border-white/10 bg-[#16161d] flex items-center justify-between px-6 text-xs text-slate-400 shrink-0">
          <span>
            Jami: <strong className="text-white">{total.toLocaleString()}</strong> ta Roblox tajribasi (Sahifa{" "}
            {page} / {totalPages})
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-2 rounded-xl bg-[#20202a] hover:bg-[#282836] border border-white/10 disabled:opacity-40 disabled:pointer-events-none text-white transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="font-mono text-emerald-400 px-2 font-black">{page}</span>

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="p-2 rounded-xl bg-[#20202a] hover:bg-[#282836] border border-white/10 disabled:opacity-40 disabled:pointer-events-none text-white transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Full Authentic Roblox Experience Details Modal */}
      {detailedGame && (
        <RobloxExperienceModal
          game={detailedGame}
          userRobux={userRobux}
          onBuyGamepass={onBuyGamepass}
          onClose={() => setDetailedGame(null)}
          onPlay={(g, srv) => {
            setDetailedGame(null);
            handlePlayGame(g, srv);
          }}
        />
      )}
    </div>
  );
};

