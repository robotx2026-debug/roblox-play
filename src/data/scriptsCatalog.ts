import { LuaScript } from "../types";

export const LUA_SCRIPTS_CATALOG: LuaScript[] = [
  {
    id: "script_speed_boost",
    name: "SonicSpeed_Booster_v4.lua",
    category: "Mobility",
    description: "O'yinchining WalkSpeed ko'rsatkichini 120 ga ko'taradi va ortida sonik zarba aurasini yaratadi.",
    author: "KRNL_BloxDev",
    icon: "Zap",
    effectType: "speed",
    parameters: { speedMultiplier: 3.5, auraColor: "#38bdf8" },
    code: `-- BloxVerse Engine Executor v4.2
local Player = game.Players.LocalPlayer
local Character = Player.Character or Player.CharacterAdded:Wait()
local Humanoid = Character:WaitForChild("Humanoid")

-- Tezlikni 120 ga oshirish
Humanoid.WalkSpeed = 120
print("[BloxScript] WalkSpeed muvaffaqiyatli 120 ga o'rnatildi!")

-- Sonik audio va vizual effektlarni ulash
local SparkAura = Instance.new("ParticleEmitter")
SparkAura.Texture = "rbxassetid://sonic_spark_vfx"
SparkAura.Color = ColorSequence.new(Color3.fromRGB(56, 189, 248))
SparkAura.Rate = 80
SparkAura.Speed = NumberRange.new(8, 14)
SparkAura.Parent = Character.HumanoidRootPart`,
  },
  {
    id: "script_fly_noclip",
    name: "SuperFlight_NoClip_v2.lua",
    category: "Mobility",
    description: "Gravitatsiyani bekor qilib, barcha to'siqlar va devorlar orasidan erkin uchish rejimini faollashtiradi.",
    author: "Synapse_Roblox",
    icon: "Wind",
    effectType: "jump",
    parameters: { flySpeed: 25, noclip: true },
    code: `-- NoClip va Parvoz Skripti
local RunService = game:GetService("RunService")
local Player = game.Players.LocalPlayer
local Character = Player.Character

-- To'siqlar to'qnashuvini o'chirish (Noclip)
RunService.Stepped:Connect(function()
    for _, part in pairs(Character:GetDescendants()) do
        if part:IsA("BasePart") and part.CanCollide == true then
            part.CanCollide = false
        end
    end
end)

-- Havoda erkin suzish quvvati
local BodyVelocity = Instance.new("BodyVelocity")
BodyVelocity.Velocity = Vector3.new(0, 30, 0)
BodyVelocity.MaxForce = Vector3.new(0, math.huge, 0)
BodyVelocity.Parent = Character.HumanoidRootPart
print("[BloxScript] Parvoz va devorlarni kesib o'tish faollashdi!")`,
  },
  {
    id: "script_chroma_aura",
    name: "RGB_ChromaAura_Matrix.lua",
    category: "Visual FX",
    description: "Qahramon atrofida kamalak rangida tovlanuvchi afsonaviy gologramma zarrachalar aurasini yoqadi.",
    author: "VFX_Master",
    icon: "Sparkles",
    effectType: "aura",
    parameters: { rgbSpeed: 2.0 },
    code: `-- Neon RGB Rang Almashinuvchi Aura
local TweenService = game:GetService("TweenService")
local Character = game.Players.LocalPlayer.Character
local Root = Character:WaitForChild("HumanoidRootPart")

local AuraLight = Instance.new("PointLight")
AuraLight.Range = 24
AuraLight.Brightness = 6
AuraLight.Parent = Root

local colors = {
    Color3.fromRGB(255, 0, 80),
    Color3.fromRGB(0, 220, 255),
    Color3.fromRGB(0, 255, 120),
    Color3.fromRGB(255, 220, 0),
    Color3.fromRGB(180, 0, 255)
}

print("[BloxScript] RGB Afsonaviy Aura serverga yuklandi!")`,
  },
  {
    id: "script_meteor_rain",
    name: "MeteorRain_ServerEvent.lua",
    category: "World Events",
    description: "Butun server xaritasi bo'ylab alangali meteorit yomg'irini chaqiradi. Hamma o'yinchilarda ko'rinadi!",
    author: "ServerAdmin_UZ",
    icon: "Flame",
    effectType: "meteors",
    parameters: { meteorCount: 15, blastRadius: 18 },
    code: `-- Butun Server Uchun Meteorit Yomg'iri Hodisasi
local Workspace = game:GetService("Workspace")
local ServerStorage = game:GetService("ServerStorage")

print("[Server Script] Meteorit yomg'iri boshlandi! Barcha o'yinchilar ehtiyot bo'ling!")

for i = 1, 15 do
    task.wait(0.3)
    local dropX = math.random(-60, 60)
    local dropZ = math.random(-60, 60)
    
    local Meteor = Instance.new("Part")
    Meteor.Shape = Enum.PartType.Ball
    Meteor.Size = Vector3.new(6, 6, 6)
    Meteor.BrickColor = BrickColor.new("Bright red")
    Meteor.Material = Enum.Material.Neon
    Meteor.CFrame = CFrame.new(dropX, 100, dropZ)
    Meteor.Parent = Workspace
    
    -- Portlash effekti
    local Explosion = Instance.new("Explosion")
    Explosion.BlastRadius = 18
    Explosion.Position = Vector3.new(dropX, 1, dropZ)
end`,
  },
  {
    id: "script_matrix_slow",
    name: "Matrix_TimeDilation.lua",
    category: "World Events",
    description: "Server fizikasini 50% ga sekinlashtirib, filmlardagidek sekinlashtirilgan harakat (bullet-time) rejimiga o'tkazadi.",
    author: "ChronoTech",
    icon: "Clock",
    effectType: "freeze",
    parameters: { timeScale: 0.5 },
    code: `-- Matrix Bullet-Time Sekinlashtirish
local RunService = game:GetService("RunService")
print("[BloxScript] Matrix Time Dilation faollashtirildi! Vaqt tezligi 0.5x!")

game.Workspace.Gravity = 98.2 * 0.4
for _, player in pairs(game.Players:GetPlayers()) do
    if player.Character and player.Character:FindFirstChild("Humanoid") then
        player.Character.Humanoid.WalkSpeed = 10
    end
end`,
  },
  {
    id: "script_god_shield",
    name: "Invincible_ForceField.lua",
    category: "Combat",
    description: "Buzilmas geksagonal kuch maydoni qalqonini yaratadi va har qanday hujumlardan 100% himoya qiladi.",
    author: "TitanShield_Dev",
    icon: "ShieldCheck",
    effectType: "shield",
    parameters: { duration: 15, reflectDamage: true },
    code: `-- O'lmaslik Qalqoni (Forcefield)
local Character = game.Players.LocalPlayer.Character
local ForceField = Instance.new("ForceField")
ForceField.Visible = true
ForceField.Parent = Character

print("[BloxScript] O'lmaslik qalqoni faollashtirildi! Dushman hujumlari qaytariladi.")
task.wait(15)
ForceField:Destroy()`,
  },
];
