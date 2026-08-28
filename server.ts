import express from "express";
import http from "http";
import path from "path";
import { WebSocketServer, WebSocket } from "ws";
import { createServer as createViteServer } from "vite";

interface ConnectedClient {
  ws: WebSocket;
  id: string;
  username: string;
  displayName: string;
  gameId: string;
  serverId: string;
  powerClass: string;
  avatarColor: string;
  position: { x: number; y: number; z: number };
  rotation: number;
  health: number;
  energy: number;
  animation: string;
  isHost?: boolean;
}

const PORT = 3000;
const app = express();
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

// In-memory server state
const clients = new Map<string, ConnectedClient>();

// Simulated Active Universe Players (Roblox-style Friends & Competitors)
interface UniversePlayer {
  id: string;
  username: string;
  displayName: string;
  avatarColor: string;
  avatarHat: string;
  level: number;
  powerClass: string;
  gameId: string;
  gameTitle: string;
  serverId: string;
  serverName: string;
  isOnline: boolean;
  statusText: string;
  wins: number;
  kills: number;
}

let universePlayers: UniversePlayer[] = [
  {
    id: "bot_1",
    username: "UzbekGamer_Pro",
    displayName: "Temur_Warrior",
    avatarColor: "#0ea5e9",
    avatarHat: "ninja_hood",
    level: 78,
    powerClass: "thunder",
    gameId: "superpower_arena",
    gameTitle: "Superpower Heroes Battle Arena 3D",
    serverId: "srv_tashkent_1",
    serverName: "Tashkent PvP Ultra #1",
    isOnline: true,
    statusText: "Superpower arenada jang qilyapman! Kel birga o'ynaymiz!",
    wins: 342,
    kills: 1280,
  },
  {
    id: "bot_2",
    username: "ShadowNinja_07",
    displayName: "ShadowX",
    avatarColor: "#a855f7",
    avatarHat: "demon_horns",
    level: 95,
    powerClass: "void",
    gameId: "superpower_arena",
    gameTitle: "Superpower Heroes Battle Arena 3D",
    serverId: "srv_tashkent_1",
    serverName: "Tashkent PvP Ultra #1",
    isOnline: true,
    statusText: "Qora teshik kuchi bilan hamma dushmanlarni yengamiz.",
    wins: 512,
    kills: 2490,
  },
  {
    id: "bot_3",
    username: "CyberQueen_X",
    displayName: "Malika_VFX",
    avatarColor: "#ec4899",
    avatarHat: "crown_gold",
    level: 64,
    powerClass: "pyro",
    gameId: "blade_ball",
    gameTitle: "Blade Ball Hyper Champions 3D",
    serverId: "srv_blade_1",
    serverName: "Blade Ball Pro Stadium #1",
    isOnline: true,
    statusText: "Blade Ball tezligini oshirib rekord o'rnatyapman!",
    wins: 189,
    kills: 840,
  },
  {
    id: "bot_4",
    username: "NoobSlayer2026",
    displayName: "Bobur_Rex",
    avatarColor: "#22c55e",
    avatarHat: "military_cap",
    level: 52,
    powerClass: "kinetic",
    gameId: "neon_obby",
    gameTitle: "Neon Cyber Obby & Parkour 3D",
    serverId: "srv_obby_1",
    serverName: "Neon Obby Speedrun #1",
    isOnline: true,
    statusText: "Tower of Hell 50-bosqichiga yetib bordim!",
    wins: 95,
    kills: 310,
  },
  {
    id: "bot_5",
    username: "IceEmperor_UZ",
    displayName: "Sardor_Frost",
    avatarColor: "#06b6d4",
    avatarHat: "frost_tiara",
    level: 81,
    powerClass: "frost",
    gameId: "blox_fruits",
    gameTitle: "Blox Fruits: Grand Pirate Seas 3D",
    serverId: "srv_pirate_1",
    serverName: "Pirate Sea Realm #1",
    isOnline: true,
    statusText: "Yangi muz mevasini topdim, orolga kelinglar!",
    wins: 420,
    kills: 1670,
  },
  {
    id: "bot_6",
    username: "Tashkent_Drifter",
    displayName: "Javohir_RP",
    avatarColor: "#eab308",
    avatarHat: "fedora",
    level: 43,
    powerClass: "thunder",
    gameId: "brookhaven",
    gameTitle: "Brookhaven Ultra City RP 3D",
    serverId: "srv_city_1",
    serverName: "Brookhaven Metro City #1",
    isOnline: true,
    statusText: "Yangi sportkarim bilan shaharni aylanmoqdaman.",
    wins: 62,
    kills: 140,
  },
];

// Friends storage (in-memory for live multiplayer)
interface FriendRequest {
  id: string;
  fromId: string;
  fromUsername: string;
  fromDisplayName: string;
  fromAvatarColor: string;
  toId: string;
  status: "pending" | "accepted" | "declined";
  createdAt: number;
}

let friendRequests: FriendRequest[] = [
  {
    id: "req_preset_1",
    fromId: "bot_1",
    fromUsername: "UzbekGamer_Pro",
    fromDisplayName: "Temur_Warrior",
    fromAvatarColor: "#0ea5e9",
    toId: "me",
    status: "pending",
    createdAt: Date.now() - 120000,
  },
  {
    id: "req_preset_2",
    fromId: "bot_3",
    fromUsername: "CyberQueen_X",
    fromDisplayName: "Malika_VFX",
    fromAvatarColor: "#ec4899",
    toId: "me",
    status: "pending",
    createdAt: Date.now() - 360000,
  },
];

let myFriends: string[] = ["bot_2"]; // bot_2 is already a friend by default

// Simulated bot movements in the active game rooms
setInterval(() => {
  // Move bots slightly in their virtual game space and send updates to connected clients
  const now = Date.now();
  universePlayers.forEach((bot, index) => {
    // Random status shifts or movement oscillation
    const angle = (now / 1500) + index;
    const radius = 8 + (index % 3) * 5;
    const x = Math.sin(angle) * radius;
    const z = Math.cos(angle) * radius;

    // Broadcast bot positions to rooms matching bot's game & server
    const botPayload = {
      type: "player_move",
      player: {
        id: bot.id,
        username: bot.username,
        displayName: bot.displayName,
        powerClass: bot.powerClass,
        avatarColor: bot.avatarColor,
        avatarHat: bot.avatarHat,
        gameId: bot.gameId,
        serverId: bot.serverId,
        position: { x, y: 0, z },
        rotation: angle + Math.PI / 2,
        health: 100,
        energy: 100,
        animation: Math.sin(angle * 2) > 0 ? "walk" : "idle",
        isBot: true,
      },
    };

    clients.forEach((c) => {
      if (c.ws.readyState === WebSocket.OPEN && c.gameId === bot.gameId && c.serverId === bot.serverId) {
        c.ws.send(JSON.stringify(botPayload));
      }
    });
  });
}, 200);

// API Endpoints
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", activePlayers: clients.size + universePlayers.length });
});

app.get("/api/universe/players", (req, res) => {
  res.json({ players: universePlayers });
});

app.get("/api/friends", (req, res) => {
  const friendsDetails = universePlayers.filter((p) => myFriends.includes(p.id));
  res.json({
    friends: friendsDetails,
    requests: friendRequests.filter((r) => r.status === "pending"),
  });
});

app.post("/api/friends/request", (req, res) => {
  const { targetUsername, fromUser } = req.body;
  const target = universePlayers.find(
    (p) => p.username.toLowerCase() === targetUsername.toLowerCase()
  );

  if (!target) {
    // Create new friend request if target is recognized or synthetic
    const newReq: FriendRequest = {
      id: `req_${Date.now()}`,
      fromId: fromUser?.id || "me",
      fromUsername: fromUser?.username || "Player_1",
      fromDisplayName: fromUser?.displayName || "Player",
      fromAvatarColor: fromUser?.avatarColor || "#3b82f6",
      toId: targetUsername,
      status: "pending",
      createdAt: Date.now(),
    };
    friendRequests.push(newReq);
    return res.json({ success: true, message: `Do'stlik taklifi ${targetUsername} ga yuborildi!` });
  }

  // If it's a known bot, auto accept after 3 seconds for instant gratification!
  const newReq: FriendRequest = {
    id: `req_${Date.now()}`,
    fromId: fromUser?.id || "me",
    fromUsername: fromUser?.username || "Player_1",
    fromDisplayName: fromUser?.displayName || "Player",
    fromAvatarColor: fromUser?.avatarColor || "#3b82f6",
    toId: target.id,
    status: "pending",
    createdAt: Date.now(),
  };
  friendRequests.push(newReq);

  setTimeout(() => {
    if (!myFriends.includes(target.id)) {
      myFriends.push(target.id);
    }
  }, 2500);

  res.json({ success: true, message: `${target.displayName} (@${target.username}) ga do'stlik taklifi muvaffaqiyatli yuborildi!` });
});

app.post("/api/friends/respond", (req, res) => {
  const { requestId, action } = req.body; // 'accept' | 'decline'
  const reqItem = friendRequests.find((r) => r.id === requestId);
  if (!reqItem) {
    return res.status(404).json({ error: "Taklif topilmadi" });
  }

  if (action === "accept") {
    reqItem.status = "accepted";
    if (!myFriends.includes(reqItem.fromId)) {
      myFriends.push(reqItem.fromId);
    }
    return res.json({ success: true, message: "Do'stlik taklifi qabul qilindi!" });
  } else {
    reqItem.status = "declined";
    return res.json({ success: true, message: "Do'stlik taklifi rad etildi." });
  }
});

// WebSocket Handler
wss.on("connection", (ws: WebSocket) => {
  const clientId = `user_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  let currentRoom = { gameId: "superpower_arena", serverId: "srv_tashkent_1" };

  // Initial welcome message
  ws.send(
    JSON.stringify({
      type: "init",
      clientId,
      onlinePlayersCount: clients.size + 1 + universePlayers.length,
      friends: universePlayers.filter((p) => myFriends.includes(p.id)),
      requests: friendRequests.filter((r) => r.status === "pending"),
    })
  );

  ws.on("message", (raw: string) => {
    try {
      const data = JSON.parse(raw.toString());

      switch (data.type) {
        case "join_game": {
          currentRoom.gameId = data.gameId || "superpower_arena";
          currentRoom.serverId = data.serverId || "srv_tashkent_1";

          const clientData: ConnectedClient = {
            ws,
            id: clientId,
            username: data.username || `Player_${clientId.slice(-4)}`,
            displayName: data.displayName || "Blox Hero",
            gameId: currentRoom.gameId,
            serverId: currentRoom.serverId,
            powerClass: data.powerClass || "thunder",
            avatarColor: data.avatarColor || "#3b82f6",
            position: data.position || { x: 0, y: 0, z: 0 },
            rotation: 0,
            health: 100,
            energy: 100,
            animation: "idle",
          };
          clients.set(clientId, clientData);

          // Broadcast join event to same room
          broadcastToRoom(currentRoom.gameId, currentRoom.serverId, {
            type: "player_joined",
            player: {
              id: clientData.id,
              username: clientData.username,
              displayName: clientData.displayName,
              powerClass: clientData.powerClass,
              avatarColor: clientData.avatarColor,
              position: clientData.position,
              rotation: clientData.rotation,
              health: clientData.health,
              energy: clientData.energy,
            },
          });

          // Send current other players in room
          const othersInRoom: any[] = [];
          clients.forEach((c, id) => {
            if (id !== clientId && c.gameId === currentRoom.gameId && c.serverId === currentRoom.serverId) {
              othersInRoom.push({
                id: c.id,
                username: c.username,
                displayName: c.displayName,
                powerClass: c.powerClass,
                avatarColor: c.avatarColor,
                position: c.position,
                rotation: c.rotation,
                health: c.health,
                energy: c.energy,
                animation: c.animation,
              });
            }
          });

          // Add bots in this room
          universePlayers.forEach((bot) => {
            if (bot.gameId === currentRoom.gameId && bot.serverId === currentRoom.serverId) {
              othersInRoom.push({
                id: bot.id,
                username: bot.username,
                displayName: bot.displayName,
                powerClass: bot.powerClass,
                avatarColor: bot.avatarColor,
                avatarHat: bot.avatarHat,
                position: { x: (Math.random() - 0.5) * 20, y: 0, z: (Math.random() - 0.5) * 20 },
                rotation: 0,
                health: 100,
                energy: 100,
                animation: "idle",
                isBot: true,
              });
            }
          });

          ws.send(
            JSON.stringify({
              type: "room_state",
              players: othersInRoom,
            })
          );
          break;
        }

        case "player_update": {
          const client = clients.get(clientId);
          if (client) {
            client.position = data.position || client.position;
            client.rotation = data.rotation ?? client.rotation;
            client.animation = data.animation || client.animation;
            client.health = data.health ?? client.health;
            client.energy = data.energy ?? client.energy;
            if (data.powerClass) client.powerClass = data.powerClass;

            broadcastToRoom(
              client.gameId,
              client.serverId,
              {
                type: "player_move",
                player: {
                  id: client.id,
                  username: client.username,
                  displayName: client.displayName,
                  powerClass: client.powerClass,
                  avatarColor: client.avatarColor,
                  position: client.position,
                  rotation: client.rotation,
                  health: client.health,
                  energy: client.energy,
                  animation: client.animation,
                },
              },
              clientId
            );
          }
          break;
        }

        case "ability_cast": {
          const client = clients.get(clientId);
          if (client) {
            broadcastToRoom(client.gameId, client.serverId, {
              type: "ability_effect",
              casterId: clientId,
              casterName: client.username,
              powerClass: client.powerClass,
              abilityIndex: data.abilityIndex,
              abilityName: data.abilityName,
              origin: data.origin,
              target: data.target,
              vfxType: data.vfxType,
              impactDamage: data.damage,
            });
          }
          break;
        }

        case "chat_message": {
          const client = clients.get(clientId);
          if (client) {
            broadcastToRoom(client.gameId, client.serverId, {
              type: "chat_broadcast",
              senderId: clientId,
              senderName: client.displayName || client.username,
              text: data.text,
              color: client.avatarColor,
              timestamp: Date.now(),
            });
          }
          break;
        }

        case "execute_script": {
          const client = clients.get(clientId);
          if (client) {
            broadcastToRoom(client.gameId, client.serverId, {
              type: "script_executed",
              executorId: clientId,
              executorName: client.displayName || client.username,
              scriptName: data.scriptName,
              code: data.code,
              effectType: data.effectType,
              parameters: data.parameters,
            });
          }
          break;
        }

        case "send_friend_request_ingame": {
          const targetPlayerId = data.targetId;
          const client = clients.get(clientId);
          const fromUser = {
            id: clientId,
            username: client?.username || "Player",
            displayName: client?.displayName || "Player",
            avatarColor: client?.avatarColor || "#3b82f6",
          };

          // Find target client or bot
          const targetClient = clients.get(targetPlayerId);
          if (targetClient && targetClient.ws.readyState === WebSocket.OPEN) {
            targetClient.ws.send(
              JSON.stringify({
                type: "friend_request_received",
                fromUser,
              })
            );
          }

          // If target is a bot, simulate an enthusiastic response!
          const targetBot = universePlayers.find((b) => b.id === targetPlayerId);
          if (targetBot) {
            setTimeout(() => {
              if (ws.readyState === WebSocket.OPEN) {
                ws.send(
                  JSON.stringify({
                    type: "friend_request_accepted",
                    friend: targetBot,
                    message: `${targetBot.displayName} sizning do'stlik taklifingizni qabul qildi!`,
                  })
                );
              }
              if (!myFriends.includes(targetBot.id)) {
                myFriends.push(targetBot.id);
              }
            }, 1800);
          }
          break;
        }
      }
    } catch (err) {
      console.error("WS Parse error:", err);
    }
  });

  ws.on("close", () => {
    const client = clients.get(clientId);
    if (client) {
      broadcastToRoom(client.gameId, client.serverId, {
        type: "player_left",
        playerId: clientId,
        username: client.username,
      });
      clients.delete(clientId);
    }
  });
});

function broadcastToRoom(gameId: string, serverId: string, payload: any, excludeId?: string) {
  const msg = JSON.stringify(payload);
  clients.forEach((client, id) => {
    if (id !== excludeId && client.gameId === gameId && client.serverId === serverId) {
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(msg);
      }
    }
  });
}

// Vite middleware in dev or static serving in production
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`BloxVerse server running on http://0.0.0.0:${PORT}`);
  });
}

start();
