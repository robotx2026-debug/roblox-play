import React, { useState, useEffect, useRef, useCallback } from "react";
import { GameCanvas3D } from "./components/GameCanvas3D";
import { RobloxNavBar } from "./components/RobloxNavBar";
import { FriendsModal } from "./components/FriendsModal";
import { PlayerProfileModal } from "./components/PlayerProfileModal";
import { ScriptExecutorModal } from "./components/ScriptExecutorModal";
import { GamesCatalogView } from "./components/GamesCatalogView";
import { AvatarCustomizerModal } from "./components/AvatarCustomizerModal";
import { InGameHUD } from "./components/InGameHUD";
import { ALL_ROBLOX_GAMES, getGameById } from "./data/gamesDatabase";
import { SUPERPOWER_CLASSES } from "./data/superpowers";
import { sounds } from "./services/soundEngine";
import {
  GamePlayer,
  RobloxGame,
  GameServer,
  FriendRequest,
  ChatMessage,
  NotificationItem,
  LuaScript,
  PowerClassType,
  PlayerAvatar,
} from "./types";
import { Check, Info, Bell, Users, Zap } from "lucide-react";

export default function App() {
  // 1. Current Active Game and Server
  const [currentGame, setCurrentGame] = useState<RobloxGame>(ALL_ROBLOX_GAMES[0]);
  const [currentServer, setCurrentServer] = useState<GameServer>(ALL_ROBLOX_GAMES[0].servers[0]);

  // 2. Local Player Profile & Avatar (Realistic Human Character)
  const [localPlayer, setLocalPlayer] = useState<GamePlayer>(() => {
    let initialName = "Temur_Legend";
    try {
      const saved = localStorage.getItem("roblox_player_custom_name");
      if (saved && saved.trim()) initialName = saved.trim();
    } catch (e) {}

    return {
      id: `player_${Math.floor(1000 + Math.random() * 9000)}`,
      username: initialName.toLowerCase().replace(/\s+/g, "_"),
      displayName: initialName,
      powerClass: "thunder",
      avatar: {
        gender: "male",
        skinTone: "#f3cfb3",
        hairStyle: "fade",
        hairColor: "#171717",
        outfit: "casual_hoodie",
        jacketColor: "#1e3a8a",
        pantsColor: "#1f2937",
        shoesColor: "#f8fafc",
        headColor: "#f3cfb3",
        torsoColor: "#1e3a8a",
        leftArmColor: "#1e3a8a",
        rightArmColor: "#1e3a8a",
        legsColor: "#1f2937",
        hat: "sunglasses",
        aura: "electric_sparks",
        face: "confident",
      },
      level: 65,
      wins: 148,
      kills: 620,
      position: { x: 0, y: 0, z: 0 },
      rotation: 0,
      health: 100,
      maxHealth: 100,
      energy: 100,
      maxEnergy: 100,
      animation: "idle",
      isOnline: true,
      currentGameId: ALL_ROBLOX_GAMES[0].id,
      currentGameTitle: ALL_ROBLOX_GAMES[0].title,
      currentServerId: ALL_ROBLOX_GAMES[0].servers[0].id,
      currentServerName: ALL_ROBLOX_GAMES[0].servers[0].name,
      statusText: "Roblox olamidagi eng zo'r super qobiliyat egasi!",
    };
  });

  // 3. Remote Players in Current Server Room
  const [remotePlayers, setRemotePlayers] = useState<GamePlayer[]>([]);

  // 4. Friends & Friend Requests State
  const [friendsList, setFriendsList] = useState<GamePlayer[]>([]);
  const [incomingRequests, setIncomingRequests] = useState<FriendRequest[]>([]);
  const [universePlayers, setUniversePlayers] = useState<GamePlayer[]>([]);

  // 5. Active Modals & Views
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const [isFriendsOpen, setIsFriendsOpen] = useState(false);
  const [isScriptsOpen, setIsScriptsOpen] = useState(false);
  const [isAvatarOpen, setIsAvatarOpen] = useState(false);
  const [selectedProfilePlayer, setSelectedProfilePlayer] = useState<GamePlayer | null>(null);

  // 6. Navigation Search query
  const [searchQuery, setSearchQuery] = useState("");

  // 7. Chat Messages
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "msg_init_1",
      senderId: "system",
      senderName: "Server",
      text: "Xush kelibsiz! Roblox 3D Superpower Universe'ga ulandingiz.",
      color: "#38bdf8",
      timestamp: Date.now(),
      isSystem: true,
    },
    {
      id: "msg_init_2",
      senderId: "bot_1",
      senderName: "UzbekGamer_Pro",
      text: "Salom yangi do'stlar! Kim arena markazida kuchini sinab ko'radi?",
      color: "#0ea5e9",
      timestamp: Date.now() - 30000,
    },
  ]);

  // 8. Notifications & Alerts
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const addNotification = (title: string, message: string, type: NotificationItem["type"] = "info" as any) => {
    const newItem: NotificationItem = {
      id: `notif_${Date.now()}_${Math.random()}`,
      title,
      message,
      type: (type as any) || "success",
      timestamp: Date.now(),
    };
    setNotifications((prev) => [...prev.slice(-4), newItem]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== newItem.id));
    }, 4500);
  };

  // 9. VFX and Script Effects State for 3D Canvas
  const [executedScriptEffect, setExecutedScriptEffect] = useState<{ script: LuaScript; timestamp: number } | null>(null);
  const [incomingVfx, setIncomingVfx] = useState<{
    vfxType: string;
    origin: { x: number; y: number; z: number };
    target: { x: number; y: number; z: number };
    timestamp: number;
  } | null>(null);

  // 10. Ability Cooldowns
  const [cooldowns, setCooldowns] = useState<{ [key: string]: number }>({});
  const activeClassConfig = SUPERPOWER_CLASSES.find((c) => c.id === localPlayer.powerClass) || SUPERPOWER_CLASSES[0];

  // 11. Audio Mute State
  const [isMuted, setIsMuted] = useState(false);

  // Local physics tracking refs to avoid 10Hz whole-tree re-renders
  const localPosRef = useRef({ x: 0, y: 0, z: 0 });
  const localRotRef = useRef(0);
  const cooldownsRef = useRef<{ [key: string]: number }>({});
  cooldownsRef.current = cooldowns;

  // WebSocket Reference
  const wsRef = useRef<WebSocket | null>(null);

  // Initialize WebSocket Connection
  useEffect(() => {
    let ws: WebSocket;
    let isMounted = true;

    function connect() {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const host = window.location.host || "localhost:3000";
      ws = new WebSocket(`${protocol}//${host}`);
      wsRef.current = ws;

      ws.onopen = () => {
        // Send join game payload
        ws.send(
          JSON.stringify({
            type: "join_game",
            gameId: currentGame.id,
            serverId: currentServer.id,
            username: localPlayer.username,
            displayName: localPlayer.displayName,
            powerClass: localPlayer.powerClass,
            avatarColor: localPlayer.avatar.torsoColor,
            position: localPlayer.position,
          })
        );
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          switch (data.type) {
            case "init": {
              if (data.friends) setFriendsList(data.friends);
              if (data.requests) setIncomingRequests(data.requests);
              break;
            }

            case "room_state": {
              if (data.players) {
                setRemotePlayers(data.players);
              }
              break;
            }

            case "player_joined": {
              if (data.player && data.player.id !== localPlayer.id) {
                setRemotePlayers((prev) => {
                  if (prev.some((p) => p.id === data.player.id)) return prev;
                  return [...prev, data.player];
                });
                addNotification("O'yinchi kirdi", `${data.player.displayName} serverga qo'shildi!`, "combat");
              }
              break;
            }

            case "player_move": {
              if (data.player && data.player.id !== localPlayer.id) {
                setRemotePlayers((prev) =>
                  prev.map((p) => (p.id === data.player.id ? { ...p, ...data.player } : p))
                );
              }
              break;
            }

            case "player_left": {
              setRemotePlayers((prev) => prev.filter((p) => p.id !== data.playerId));
              break;
            }

            case "ability_effect": {
              setIncomingVfx({
                vfxType: data.vfxType,
                origin: data.origin,
                target: data.target,
                timestamp: Date.now(),
              });
              break;
            }

            case "chat_broadcast": {
              setChatMessages((prev) => [
                ...prev.slice(-30),
                {
                  id: `chat_${Date.now()}_${Math.random()}`,
                  senderId: data.senderId,
                  senderName: data.senderName,
                  text: data.text,
                  color: data.color || "#38bdf8",
                  timestamp: data.timestamp || Date.now(),
                },
              ]);
              break;
            }

            case "script_executed": {
              setExecutedScriptEffect({
                script: {
                  id: "exec_remote",
                  name: data.scriptName,
                  category: "World Events",
                  description: "",
                  author: data.executorName,
                  icon: "Zap",
                  code: data.code,
                  effectType: data.effectType,
                },
                timestamp: Date.now(),
              });
              addNotification(
                "Maxsus Skript Faollashdi",
                `${data.executorName}: ${data.scriptName} serverda ishga tushirildi!`,
                "script"
              );
              break;
            }

            case "friend_request_received": {
              sounds.playFriendChime();
              setIncomingRequests((prev) => [
                ...prev,
                {
                  id: `req_${Date.now()}`,
                  fromId: data.fromUser.id,
                  fromUsername: data.fromUser.username,
                  fromDisplayName: data.fromUser.displayName,
                  fromAvatarColor: data.fromUser.avatarColor,
                  toId: localPlayer.id,
                  status: "pending",
                  createdAt: Date.now(),
                },
              ]);
              addNotification(
                "Yangi Do'stlik Taklifi (Druzi)",
                `${data.fromUser.displayName} (@${data.fromUser.username}) sizga do'stlik yubordi!`,
                "friend"
              );
              break;
            }

            case "friend_request_accepted": {
              sounds.playFriendChime();
              setFriendsList((prev) => {
                if (prev.some((f) => f.id === data.friend.id)) return prev;
                return [...prev, data.friend];
              });
              addNotification("Do'stlik Qabul Qilindi", data.message, "friend");
              break;
            }
          }
        } catch (err) {
          console.error("WS message parse error:", err);
        }
      };

      ws.onclose = () => {
        if (isMounted) {
          setTimeout(connect, 3000);
        }
      };
    }

    connect();

    // Fetch initial universe players and friends
    fetch("/api/universe/players")
      .then((res) => res.json())
      .then((data) => {
        if (data.players) setUniversePlayers(data.players);
      })
      .catch(() => {});

    fetch("/api/friends")
      .then((res) => res.json())
      .then((data) => {
        if (data.friends) setFriendsList(data.friends);
        if (data.requests) setIncomingRequests(data.requests);
      })
      .catch(() => {});

    return () => {
      isMounted = false;
      if (ws) ws.close();
    };
  }, [currentGame.id, currentServer.id, localPlayer.displayName, localPlayer.id, localPlayer.powerClass, localPlayer.username]);

  // Cooldown countdown timer loop
  useEffect(() => {
    const timer = setInterval(() => {
      setCooldowns((prev) => {
        const next: { [key: string]: number } = {};
        let changed = false;
        for (const [key, val] of Object.entries(prev)) {
          const num = Number(val);
          if (num > 0.1) {
            next[key] = num - 0.1;
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    }, 100);
    return () => clearInterval(timer);
  }, []);

  // Handle Ability Cast from Hotbar or Q/E/R/F keys
  const handleCastAbility = useCallback(
    (index: number, aimTarget?: { x: number; y: number; z: number }) => {
      const ability = activeClassConfig.abilities[index];
      if (!ability) return;

      if ((cooldownsRef.current[ability.id] || 0) > 0) return; // on cooldown

      // Set cooldown
      setCooldowns((prev) => ({ ...prev, [ability.id]: ability.cooldown }));

      const origin = localPosRef.current;
      const rot = localRotRef.current;
      const target = aimTarget || {
        x: origin.x + Math.sin(rot) * 16,
        y: origin.y,
        z: origin.z + Math.cos(rot) * 16,
      };

      // Trigger local VFX
      setIncomingVfx({
        vfxType: ability.vfxType,
        origin,
        target,
        timestamp: Date.now(),
      });

      // Broadcast to server WebSocket
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: "ability_cast",
            abilityIndex: index,
            abilityName: ability.name,
            origin,
            target,
            vfxType: ability.vfxType,
            damage: ability.damage,
          })
        );
      }
    },
    [activeClassConfig.abilities]
  );

  // Throttled local position sync (does not trigger App re-renders)
  const handleUpdatePosition = useCallback(
    (pos: { x: number; y: number; z: number }, rot: number, anim: string) => {
      localPosRef.current = pos;
      localRotRef.current = rot;

      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: "player_update",
            position: pos,
            rotation: rot,
            animation: anim,
            powerClass: localPlayer.powerClass,
          })
        );
      }
    },
    [localPlayer.powerClass]
  );

  // Handle player selection
  const handleSelectPlayer = useCallback((player: GamePlayer) => {
    setSelectedProfilePlayer(player);
  }, []);

  // Send In-Game Chat Message
  const handleSendMessage = (text: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: "chat_message",
          text,
        })
      );
    }
  };

  // Send In-Game Friend Request to any player
  const handleSendFriendRequest = (targetUsername: string) => {
    // Send to API
    fetch("/api/friends/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetUsername,
        fromUser: {
          id: localPlayer.id,
          username: localPlayer.username,
          displayName: localPlayer.displayName,
          avatarColor: localPlayer.avatar.torsoColor,
        },
      }),
    })
      .then((r) => r.json())
      .then((data) => {
        addNotification("Do'stlik Taklifi", data.message || `Taklif yuborildi!`, "friend");
      });

    // Also send via WebSocket
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      const targetPlayer = remotePlayers.find(
        (p) => p.username.toLowerCase() === targetUsername.toLowerCase()
      );
      if (targetPlayer) {
        wsRef.current.send(
          JSON.stringify({
            type: "send_friend_request_ingame",
            targetId: targetPlayer.id,
          })
        );
      }
    }
  };

  // Accept Friend Request
  const handleAcceptRequest = (reqId: string) => {
    fetch("/api/friends/respond", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requestId: reqId, action: "accept" }),
    })
      .then((r) => r.json())
      .then(() => {
        const req = incomingRequests.find((r) => r.id === reqId);
        if (req) {
          setFriendsList((prev) => [
            ...prev,
            {
              id: req.fromId,
              username: req.fromUsername,
              displayName: req.fromDisplayName,
              avatarColor: req.fromAvatarColor,
              avatar: {
                headColor: "#fcd34d",
                torsoColor: req.fromAvatarColor,
                leftArmColor: req.fromAvatarColor,
                rightArmColor: req.fromAvatarColor,
                legsColor: "#1e293b",
                hat: "ninja_hood",
                aura: "flame_aura",
                face: "confident",
              },
              powerClass: "pyro",
              level: 50,
              wins: 90,
              kills: 320,
              position: { x: 0, y: 0, z: 0 },
              rotation: 0,
              health: 100,
              maxHealth: 100,
              energy: 100,
              maxEnergy: 100,
              animation: "idle",
              isOnline: true,
              currentGameId: currentGame.id,
              currentServerId: currentServer.id,
              isFriend: true,
            },
          ]);
          setIncomingRequests((prev) => prev.filter((r) => r.id !== reqId));
          addNotification("Do'st Qo'shildi", `${req.fromDisplayName} bilan do'st bo'ldingiz!`, "friend");
        }
      });
  };

  // Decline Friend Request
  const handleDeclineRequest = (reqId: string) => {
    fetch("/api/friends/respond", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requestId: reqId, action: "decline" }),
    }).then(() => {
      setIncomingRequests((prev) => prev.filter((r) => r.id !== reqId));
    });
  };

  // Join Friend's Game & Server (ONE-CLICK TELEPORT TO WHAT FRIEND IS PLAYING)
  const handleJoinFriendGame = (gameId: string, serverId: string) => {
    const targetGame = getGameById(gameId);
    const targetServer = targetGame.servers.find((s) => s.id === serverId) || targetGame.servers[0];

    sounds.playVoidWarp();
    setCurrentGame(targetGame);
    setCurrentServer(targetServer);

    setLocalPlayer((prev) => ({
      ...prev,
      currentGameId: targetGame.id,
      currentGameTitle: targetGame.title,
      currentServerId: targetServer.id,
      currentServerName: targetServer.name,
    }));

    addNotification(
      "O'yinga Ulanildi",
      `"${targetGame.title}" (${targetServer.name}) serveriga muvaffaqiyatli kirdingiz!`,
      "combat"
    );

    // Notify server of room change
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: "join_game",
          gameId: targetGame.id,
          serverId: targetServer.id,
          username: localPlayer.username,
          displayName: localPlayer.displayName,
          powerClass: localPlayer.powerClass,
          avatarColor: localPlayer.avatar.torsoColor,
          position: { x: 0, y: 0, z: 0 },
        })
      );
    }
  };

  // Execute Roblox Lua Script
  const handleExecuteScript = (script: LuaScript, code: string, isServerScope: boolean) => {
    setExecutedScriptEffect({ script, timestamp: Date.now() });

    if (isServerScope && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: "execute_script",
          scriptName: script.name,
          code,
          effectType: script.effectType,
          parameters: script.parameters,
        })
      );
    }

    addNotification(
      "Skript Ishga Tushirildi",
      `"${script.name}" muvaffaqiyatli bajarildi (${isServerScope ? "Serverda" : "Lokal"})!`,
      "script"
    );
  };

  // Update Player Name directly (from HUD inline edit or profile)
  const handleUpdatePlayerName = (newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setLocalPlayer((prev) => ({
      ...prev,
      displayName: trimmed,
      username: trimmed.toLowerCase().replace(/\s+/g, "_"),
    }));
    try {
      localStorage.setItem("roblox_player_custom_name", trimmed);
    } catch (e) {}
    addNotification("Nom O'zgartirildi", `Qahramon nomi: "${trimmed}" qilib saqlandi!`, "combat");

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: "player_update",
          displayName: trimmed,
          username: trimmed.toLowerCase().replace(/\s+/g, "_"),
        })
      );
    }
  };

  // Save Avatar, Superpower & Name settings
  const handleSaveAvatar = (newAvatar: PlayerAvatar, newPowerClass: PowerClassType, newDisplayName?: string) => {
    const finalName = newDisplayName?.trim() || localPlayer.displayName;
    setLocalPlayer((prev) => ({
      ...prev,
      displayName: finalName,
      username: finalName.toLowerCase().replace(/\s+/g, "_"),
      avatar: newAvatar,
      powerClass: newPowerClass,
    }));

    try {
      localStorage.setItem("roblox_player_custom_name", finalName);
    } catch (e) {}

    addNotification("Qahramon Saqlandi", `Nom: "${finalName}", Superpower: ${newPowerClass.toUpperCase()} saqlandi!`, "success");

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: "player_update",
          displayName: finalName,
          powerClass: newPowerClass,
          avatarColor: newAvatar.jacketColor || newAvatar.torsoColor,
        })
      );
    }
  };

  const handleToggleMute = () => {
    const muted = sounds.toggleMute();
    setIsMuted(muted);
  };

  // Listen to in-game 3D events (coin pickups, checkpoints, obby victory)
  useEffect(() => {
    const handleCoinCollected = (e: any) => {
      const val = e.detail?.value || 25;
      setLocalPlayer((prev) => ({ ...prev, robux: (prev.robux || 0) + val }));
      addNotification("Oltin Tanga! 🪙", `+${val} Robux hisobingizga qo'shildi!`, "success");
    };

    const handleCheckpointReached = (e: any) => {
      const stage = e.detail?.stage || 1;
      addNotification("Checkpoint!", `${stage}-bosqich belgilandi!`, "combat");
    };

    const handleStageCompleted = (e: any) => {
      const reward = e.detail?.coins || 250;
      setLocalPlayer((prev) => ({
        ...prev,
        robux: (prev.robux || 0) + reward,
        wins: (prev.wins || 0) + 1,
      }));
      addNotification("G'ALABA! 🏆", `Cho'qqi zabt etildi! +${reward} Robux va +1 G'alaba!`, "success");
    };

    window.addEventListener("coin_collected", handleCoinCollected);
    window.addEventListener("stage_checkpoint_reached", handleCheckpointReached);
    window.addEventListener("player_stage_completed", handleStageCompleted);

    return () => {
      window.removeEventListener("coin_collected", handleCoinCollected);
      window.removeEventListener("stage_checkpoint_reached", handleCheckpointReached);
      window.removeEventListener("player_stage_completed", handleStageCompleted);
    };
  }, []);

  return (
    <div className="flex flex-col h-screen w-screen bg-[#020203] text-slate-100 overflow-hidden select-none">
      {/* 1. Top Roblox Navigation Bar */}
      <RobloxNavBar
        currentGame={currentGame}
        localPlayer={localPlayer}
        onOpenGamesCatalog={() => setIsCatalogOpen(true)}
        onOpenFriends={() => setIsFriendsOpen(true)}
        onOpenScripts={() => setIsScriptsOpen(true)}
        onOpenAvatar={() => setIsAvatarOpen(true)}
        onOpenServers={() => setIsCatalogOpen(true)}
        unreadFriendsCount={incomingRequests.length}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        onlinePlayersCount={remotePlayers.length + 1}
        searchQuery={searchQuery}
        onSearchChange={(q) => setSearchQuery(q)}
      />

      {/* 2. 3D Game Canvas Area */}
      <main className="relative flex-1 w-full h-full overflow-hidden">
        <GameCanvas3D
          currentGame={currentGame}
          localPlayer={localPlayer}
          remotePlayers={remotePlayers}
          activeSuperpower={localPlayer.powerClass}
          onSelectPlayer={handleSelectPlayer}
          onCastAbility={handleCastAbility}
          onUpdatePosition={handleUpdatePosition}
          executedScriptEffect={executedScriptEffect}
          incomingVfx={incomingVfx}
        />

        {/* In-Game HUD Overlay (Abilities, Chat, Leaderboard) */}
        <InGameHUD
          localPlayer={localPlayer}
          remotePlayers={remotePlayers}
          activeSuperpower={activeClassConfig}
          cooldowns={cooldowns}
          onCastAbility={handleCastAbility}
          chatMessages={chatMessages}
          onSendMessage={handleSendMessage}
          onSelectPlayer={(player) => setSelectedProfilePlayer(player)}
          onOpenAvatar={() => setIsAvatarOpen(true)}
          onUpdatePlayerName={handleUpdatePlayerName}
        />

        {/* Toast Notifications */}
        <div className="absolute top-4 right-4 z-40 flex flex-col gap-2 pointer-events-none max-w-sm">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              className="p-3 bg-[#08080a]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_0_25px_rgba(0,0,0,0.8)] flex items-start gap-2.5 animate-slide-in pointer-events-auto"
            >
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  notif.type === "friend"
                    ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                    : notif.type === "script"
                    ? "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                    : notif.type === "combat"
                    ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                    : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                }`}
              >
                {notif.type === "friend" ? (
                  <Users className="w-4 h-4" />
                ) : notif.type === "script" ? (
                  <Zap className="w-4 h-4" />
                ) : (
                  <Bell className="w-4 h-4" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white leading-tight">{notif.title}</p>
                <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">{notif.message}</p>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* 3. 1000+ Games Catalog Modal */}
      <GamesCatalogView
        isOpen={isCatalogOpen}
        onClose={() => setIsCatalogOpen(false)}
        onSelectGame={(game, server) => {
          sounds.playJump();
          setCurrentGame(game);
          if (server) setCurrentServer(server);
          else setCurrentServer(game.servers[0]);

          addNotification("O'yin Yuklandi", `"${game.title}" 3D olamiga ulandiz!`, "combat");

          if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(
              JSON.stringify({
                type: "join_game",
                gameId: game.id,
                serverId: server ? server.id : game.servers[0].id,
                username: localPlayer.username,
                displayName: localPlayer.displayName,
                powerClass: localPlayer.powerClass,
                avatarColor: localPlayer.avatar.torsoColor,
              })
            );
          }
        }}
        currentGameId={currentGame.id}
        initialQuery={searchQuery}
        userRobux={localPlayer.robux}
        onBuyGamepass={(passName, price) => {
          if (localPlayer.robux >= price) {
            setLocalPlayer((prev) => ({ ...prev, robux: prev.robux - price }));
            sounds.playCoinPickup();
            addNotification(
              "Gamepass Sotib Olindi",
              `"${passName}" uchun R$ ${price} sarflandi!`,
              "level"
            );
          } else {
            addNotification(
              "Robux Yetarli Emas",
              `Ushbu gamepass uchun yana R$ ${price - localPlayer.robux} Robux kerak!`,
              "combat"
            );
          }
        }}
      />

      {/* 4. Friends & Druzi Modal ("Druzi tashlash joyi", "Druzi olish joyi", "Birga o'ynash") */}
      <FriendsModal
        isOpen={isFriendsOpen}
        onClose={() => setIsFriendsOpen(false)}
        friends={friendsList}
        incomingRequests={incomingRequests}
        onAcceptRequest={handleAcceptRequest}
        onDeclineRequest={handleDeclineRequest}
        onSendFriendRequest={handleSendFriendRequest}
        onJoinFriendGame={handleJoinFriendGame}
        onViewPlayerProfile={(player) => setSelectedProfilePlayer(player)}
        allUniversePlayers={universePlayers}
      />

      {/* 5. Player Profile Modal (Click on any 3D player or friend to view profile, send in-game friend request, & join their game) */}
      <PlayerProfileModal
        player={selectedProfilePlayer}
        isOpen={!!selectedProfilePlayer}
        onClose={() => setSelectedProfilePlayer(null)}
        onJoinPlayerGame={handleJoinFriendGame}
        onSendFriendRequest={handleSendFriendRequest}
        isAlreadyFriend={
          selectedProfilePlayer
            ? friendsList.some((f) => f.id === selectedProfilePlayer.id)
            : false
        }
      />

      {/* 6. Roblox Lua Scripts & VFX Executor Modal */}
      <ScriptExecutorModal
        isOpen={isScriptsOpen}
        onClose={() => setIsScriptsOpen(false)}
        onExecuteScript={handleExecuteScript}
      />

      {/* 7. Avatar Studio & Superpower Customizer Modal */}
      <AvatarCustomizerModal
        isOpen={isAvatarOpen}
        onClose={() => setIsAvatarOpen(false)}
        player={localPlayer}
        onSaveAvatar={handleSaveAvatar}
      />
    </div>
  );
}
