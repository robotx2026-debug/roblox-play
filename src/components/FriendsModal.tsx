import React, { useState } from "react";
import {
  Users,
  UserPlus,
  Inbox,
  Play,
  Check,
  X,
  Search,
  ExternalLink,
  ShieldAlert,
  Sparkles,
  MessageSquare,
} from "lucide-react";
import { FriendRequest, GamePlayer, RobloxGame } from "../types";
import { sounds } from "../services/soundEngine";

interface FriendsModalProps {
  isOpen: boolean;
  onClose: () => void;
  friends: GamePlayer[];
  incomingRequests: FriendRequest[];
  onAcceptRequest: (reqId: string) => void;
  onDeclineRequest: (reqId: string) => void;
  onSendFriendRequest: (username: string) => void;
  onJoinFriendGame: (gameId: string, serverId: string) => void;
  onViewPlayerProfile: (player: GamePlayer) => void;
  allUniversePlayers: GamePlayer[];
}

export const FriendsModal: React.FC<FriendsModalProps> = ({
  isOpen,
  onClose,
  friends,
  incomingRequests,
  onAcceptRequest,
  onDeclineRequest,
  onSendFriendRequest,
  onJoinFriendGame,
  onViewPlayerProfile,
  allUniversePlayers,
}) => {
  const [activeTab, setActiveTab] = useState<"friends" | "inbox" | "send">("friends");
  const [searchTarget, setSearchTarget] = useState("");
  const [searchFilter, setSearchFilter] = useState("");
  const [sentSuccessMsg, setSentSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTarget.trim()) return;
    onSendFriendRequest(searchTarget.trim());
    sounds.playFriendChime();
    setSentSuccessMsg(`"${searchTarget.trim()}" foydalanuvchisiga do'stlik taklifi muvaffaqiyatli yuborildi!`);
    setSearchTarget("");
    setTimeout(() => setSentSuccessMsg(null), 4000);
  };

  const filteredFriends = friends.filter(
    (f) =>
      f.username.toLowerCase().includes(searchFilter.toLowerCase()) ||
      f.displayName.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020203]/85 backdrop-blur-xl animate-fade-in select-none">
      <div className="bg-[#08080a] border border-white/10 w-full max-w-2xl rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-4 border-b border-white/10 bg-[#020203]/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 flex items-center justify-center shadow-[0_0_12px_rgba(6,182,212,0.2)]">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white leading-none">Do'stlar Tizimi (Roblox Druzi)</h2>
              <p className="text-xs text-slate-400 mt-0.5">Do'stlar ro'yxati, takliflar va birga o'ynash markazi</p>
            </div>
          </div>
          <button
            id="btn-close-friends-modal"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-[#111116] hover:bg-[#16161e] border border-white/10 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-white/10 bg-[#020203]/50 px-4 pt-2 gap-2">
          <button
            id="tab-friends-list"
            onClick={() => setActiveTab("friends")}
            className={`pb-2.5 px-3 text-xs font-bold transition-all relative flex items-center gap-2 ${
              activeTab === "friends"
                ? "text-cyan-400 border-b-2 border-cyan-500"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Do'stlarim</span>
            <span className="bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 text-[10px] px-1.5 py-0.2 rounded-full">
              {friends.length}
            </span>
          </button>

          <button
            id="tab-friends-inbox"
            onClick={() => setActiveTab("inbox")}
            className={`pb-2.5 px-3 text-xs font-bold transition-all relative flex items-center gap-2 ${
              activeTab === "inbox"
                ? "text-cyan-400 border-b-2 border-cyan-500"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Inbox className="w-3.5 h-3.5" />
            <span>Druzi olish joyi</span>
            {incomingRequests.length > 0 && (
              <span className="bg-rose-500 text-white text-[10px] px-1.5 py-0.2 rounded-full animate-pulse font-bold shadow-[0_0_8px_rgba(244,63,94,0.6)]">
                {incomingRequests.length}
              </span>
            )}
          </button>

          <button
            id="tab-friends-send"
            onClick={() => setActiveTab("send")}
            className={`pb-2.5 px-3 text-xs font-bold transition-all relative flex items-center gap-2 ${
              activeTab === "send"
                ? "text-cyan-400 border-b-2 border-cyan-500"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Druzi tashlash joyi</span>
          </button>
        </div>

        {/* Tab Contents */}
        <div className="p-4 overflow-y-auto flex-1 custom-scrollbar bg-[#020203]/40">
          {/* TAB 1: Friends List with Join Game Button */}
          {activeTab === "friends" && (
            <div className="space-y-3">
              {/* Search Filter */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Do'stlarni qidirish..."
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  className="w-full bg-[#020203] border border-white/10 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/70"
                />
              </div>

              {filteredFriends.length === 0 ? (
                <div className="text-center py-10">
                  <Users className="w-10 h-10 text-slate-600 mx-auto mb-2 opacity-40" />
                  <p className="text-sm font-semibold text-slate-300">Hozircha do'stlar yo'q</p>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                    "Druzi tashlash joyi" orqali do'stlaringizga taklif yuboring yoki o'yin ichidagi o'yinchilar ustiga bosing!
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {filteredFriends.map((friend) => (
                    <div
                      key={friend.id}
                      className="bg-[#0c0c10] border border-white/10 rounded-2xl p-3 flex flex-col justify-between gap-3 hover:border-cyan-500/30 transition-all group shadow-md"
                    >
                      <div className="flex items-center gap-3">
                        {/* Avatar square */}
                        <div
                          className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-base shadow-md cursor-pointer relative"
                          style={{ backgroundColor: friend.avatarColor || "#0284c7" }}
                          onClick={() => onViewPlayerProfile(friend)}
                        >
                          {friend.displayName?.[0] || friend.username?.[0] || "P"}
                          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#0c0c10] shadow-[0_0_6px_rgba(16,185,129,0.8)]" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="text-xs font-bold text-white truncate cursor-pointer hover:text-cyan-400 transition-colors"
                              onClick={() => onViewPlayerProfile(friend)}
                            >
                              {friend.displayName}
                            </span>
                            <span className="text-[10px] text-slate-500 truncate">@{friend.username}</span>
                          </div>

                          {/* Currently playing tag */}
                          <div className="mt-1 flex items-center gap-1.5 text-[11px] text-cyan-400 font-medium truncate">
                            <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_6px_rgba(6,182,212,0.8)]" />
                            <span className="truncate">
                              {friend.currentGameTitle || "Superpower Heroes Arena 3D"}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 font-mono">
                            Server: {friend.currentServerName || "Tashkent #1"}
                          </span>
                        </div>
                      </div>

                      {/* Action buttons: Join Game & Profile */}
                      <div className="flex items-center gap-2 pt-1 border-t border-white/5">
                        <button
                          id={`btn-join-friend-${friend.id}`}
                          onClick={() => {
                            onJoinFriendGame(
                              friend.currentGameId || "superpower_arena",
                              friend.currentServerId || "srv_tashkent_1"
                            );
                            onClose();
                          }}
                          className="flex-1 py-1.5 px-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-[0_0_12px_rgba(6,182,212,0.3)] active:scale-95 transition-all"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>Birga o'ynash</span>
                        </button>
                        <button
                          id={`btn-profile-friend-${friend.id}`}
                          onClick={() => onViewPlayerProfile(friend)}
                          className="px-2.5 py-1.5 bg-[#111116] hover:bg-[#16161e] border border-white/10 text-slate-200 rounded-xl text-xs font-medium transition-colors"
                          title="Profilni ko'rish"
                        >
                          Profil
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Incoming Requests (Druzi olish joyi) */}
          {activeTab === "inbox" && (
            <div className="space-y-3">
              <div className="bg-[#0c0c10] p-3 rounded-2xl border border-white/10 mb-3 text-xs text-slate-400 flex items-center gap-2">
                <Inbox className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>
                  Sizga boshqa o'yinchilardan kelgan do'stlik takliflari. Qabul qilsangiz, birgalikda istalgan o'yinda qatnashishingiz mumkin.
                </span>
              </div>

              {incomingRequests.length === 0 ? (
                <div className="text-center py-10">
                  <Inbox className="w-10 h-10 text-slate-600 mx-auto mb-2 opacity-40" />
                  <p className="text-sm font-semibold text-slate-300">Yangi do'stlik takliflari yo'q</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Boshqa o'yinchilar sizga do'stlik yuborganda shu yerda paydo bo'ladi.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {incomingRequests.map((req) => (
                    <div
                      key={req.id}
                      className="bg-[#0c0c10] border border-white/10 rounded-2xl p-3.5 flex items-center justify-between gap-3 hover:border-cyan-500/30 transition-colors shadow-md"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shadow-md"
                          style={{ backgroundColor: req.fromAvatarColor || "#3b82f6" }}
                        >
                          {req.fromDisplayName?.[0] || req.fromUsername?.[0] || "P"}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-white">{req.fromDisplayName}</span>
                            <span className="text-[10px] text-slate-400 font-mono">@{req.fromUsername}</span>
                          </div>
                          <p className="text-[11px] text-cyan-400 font-medium mt-0.5">
                            Do'stlik taklifi yubordi
                          </p>
                        </div>
                      </div>

                      {/* Accept / Decline */}
                      <div className="flex items-center gap-2">
                        <button
                          id={`btn-accept-req-${req.id}`}
                          onClick={() => {
                            onAcceptRequest(req.id);
                            sounds.playFriendChime();
                          }}
                          className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-bold flex items-center gap-1 shadow-[0_0_10px_rgba(16,185,129,0.3)] transition-all active:scale-95"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Qabul qilish</span>
                        </button>
                        <button
                          id={`btn-decline-req-${req.id}`}
                          onClick={() => onDeclineRequest(req.id)}
                          className="px-2.5 py-1.5 bg-[#111116] hover:bg-[#16161e] border border-white/10 text-slate-300 rounded-xl text-xs font-medium transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Send Friend Request (Druzi tashlash joyi) */}
          {activeTab === "send" && (
            <div className="space-y-4">
              <form onSubmit={handleSend} className="bg-[#0c0c10] p-4 rounded-2xl border border-white/10 space-y-3 shadow-md">
                <label className="block text-xs font-bold text-slate-200">
                  O'yinchi foydalanuvchi nomini (Username) kiriting:
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <UserPlus className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                    <input
                      id="input-send-friend-username"
                      type="text"
                      placeholder="Masalan: UzbekGamer_Pro, ShadowNinja_07..."
                      value={searchTarget}
                      onChange={(e) => setSearchTarget(e.target.value)}
                      className="w-full bg-[#020203] border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <button
                    id="btn-submit-friend-request"
                    type="submit"
                    className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-extrabold rounded-xl shadow-[0_0_12px_rgba(6,182,212,0.3)] flex items-center gap-1.5 transition-all active:scale-95 shrink-0"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Druzi Tashlash</span>
                  </button>
                </div>

                {sentSuccessMsg && (
                  <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-xs text-cyan-300 flex items-center gap-2 animate-fade-in">
                    <Check className="w-4 h-4 text-cyan-400" />
                    <span>{sentSuccessMsg}</span>
                  </div>
                )}
              </form>

              {/* Recommended Universe Players to Add */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Tavsiya etilgan faol Roblox o'yinchilari:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {allUniversePlayers.map((player) => (
                    <div
                      key={player.id}
                      className="p-2.5 rounded-2xl bg-[#0c0c10] border border-white/10 flex items-center justify-between gap-2 hover:border-cyan-500/30 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-xs shrink-0"
                          style={{ backgroundColor: player.avatarColor || "#3b82f6" }}
                        >
                          {player.displayName?.[0] || "P"}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">{player.displayName}</p>
                          <p className="text-[10px] text-slate-400 truncate">@{player.username}</p>
                        </div>
                      </div>

                      <button
                        id={`btn-quick-add-${player.id}`}
                        onClick={() => {
                          onSendFriendRequest(player.username);
                          sounds.playFriendChime();
                          setSentSuccessMsg(`${player.displayName} ga do'stlik taklifi yuborildi!`);
                        }}
                        className="px-2.5 py-1 bg-[#111116] hover:bg-cyan-500 hover:text-slate-950 border border-white/10 text-slate-200 rounded-xl text-[11px] font-bold transition-all active:scale-95 shrink-0"
                      >
                        + Taklif
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
