import { RobloxGame, GameServer } from "../types";

// Base featured authentic Roblox hits with rich, unique 3D interactive mechanics & bases
const FEATURED_GAMES: RobloxGame[] = [
  {
    id: "brookhaven",
    title: "Brookhaven 🏡 RP",
    description: "Shaharda orzuingizdagi hashamatli uyga ega bo'ling, sport avtomobillarini haydang, supermarket va do'konlarga boring va boshqa o'yinchilar bilan do'stlashib hayot kechiring!",
    genre: "Roleplay",
    rating: 98,
    visits: "16.4B+",
    activePlayers: 320000,
    creator: "Wolfpaq",
    verifiedCreator: true,
    tags: ["Roleplay", "Town & City", "Driveable Cars", "Houses", "Social"],
    bannerGradient: "from-emerald-500 via-teal-600 to-cyan-800",
    iconEmoji: "🏡",
    isPlayable3D: true,
    mapType: "city",
    maxPlayers: 20,
    badges: [
      { id: "b_house", name: "Uy Egasi", icon: "🔑", description: "Brookhavenda birinchi shaxsiy villangizni sotib oldingiz!" },
      { id: "b_car", name: "Sportkar Haydovchisi", icon: "🏎️", description: "Shaharda sport avtomobilini boshqardingiz!" },
      { id: "b_vip", name: "Shaharning Mashhuri", icon: "⭐", description: "Barcha xizmatlar va uylardan foydalandingiz!" },
    ],
    gamepasses: [
      { id: "gp_landlord", name: "VIP Villa Pass", price: 250, icon: "🏰", perk: "Eksklyuziv 3 qavatli hashamatli villa" },
      { id: "gp_supercars", name: "Supercar Garage", price: 400, icon: "🏎️", perk: "Lamborghini va Bugatti avtomobillari" },
      { id: "gp_nitro", name: "Nitro Boost", price: 150, icon: "🔥", perk: "Mashinalar uchun 2x tezlik va olovli truba" },
    ],
    servers: [
      { id: "srv_brook_1", name: "Tashkent Central City #1", region: "UZ Central", ping: 9, playersCount: 18, maxPlayers: 20, scriptsAllowed: true },
      { id: "srv_brook_2", name: "Samarkand Boulevard #2", region: "UZ West", ping: 15, playersCount: 14, maxPlayers: 20, scriptsAllowed: true },
      { id: "srv_brook_3", name: "Global Roleplay #1", region: "EU Frankfurt", ping: 42, playersCount: 19, maxPlayers: 20, scriptsAllowed: true },
    ],
  },
  {
    id: "blade_ball",
    title: "Blade Ball ⚔️ [Season 8]",
    description: "Uchib kelayotgan o'ta tezkor qizil olov to'pini qilichingiz bilan o'z vaqtida daf (parry) qiling! Har zarbada to'p tezlashadi. Oxirgi tirik qolgan jangchi g'olib!",
    genre: "Blade Ball",
    rating: 99,
    visits: "5.8B+",
    activePlayers: 215000,
    creator: "Wavedash Games",
    verifiedCreator: true,
    tags: ["Blade Ball", "Reflexes", "Sword", "PvP", "Survival"],
    bannerGradient: "from-red-600 via-rose-700 to-amber-700",
    iconEmoji: "⚔️",
    isPlayable3D: true,
    mapType: "blade_ball",
    maxPlayers: 16,
    badges: [
      { id: "b_first_parry", name: "Birinchi Daf Qilish", icon: "🛡️", description: "Olovli sharni to'g'ri vaqtda qaytardingiz!" },
      { id: "b_combo_master", name: "10x Ultra Combo", icon: "⚡", description: "Ketma-ket 10 marta to'pni daf qildingiz!" },
      { id: "b_champion", name: "Stadion Chempioni", icon: "🏆", description: "Raundda yagona tirik qolgan qahramon!" },
    ],
    gamepasses: [
      { id: "gp_katana", name: "Cyber Katana FX", price: 300, icon: "🗡️", perk: "Elektr effektli qadimiy katana qilichi" },
      { id: "gp_infinity", name: "Infinity Ability", price: 500, icon: "🌌", perk: "To'pni vaqtinchalik muzlatish kuchi" },
      { id: "gp_telekinesis", name: "Telekinesis", price: 350, icon: "🔮", perk: "To'pni uzoqdan yo'naltirish qobiliyati" },
    ],
    servers: [
      { id: "srv_blade_1", name: "Blade Masters Tashkent #1", region: "UZ Central", ping: 11, playersCount: 15, maxPlayers: 16, scriptsAllowed: true },
      { id: "srv_blade_2", name: "Ranked Duels #2", region: "UZ West", ping: 16, playersCount: 12, maxPlayers: 16, scriptsAllowed: true },
      { id: "srv_blade_3", name: "Global Championship #1", region: "EU Frankfurt", ping: 44, playersCount: 16, maxPlayers: 16, scriptsAllowed: true },
    ],
  },
  {
    id: "blox_fruits",
    title: "Blox Fruits 🍎 [Update 21]",
    description: "Buyuk dengizlar qaroqchisiga aylaning! Afsonaviy Ibtidoiy Meva (Flame, Light, Ice, Magma) kuchlarini o'rganing, kemalarda suzing va dushmanlarni zabt eting!",
    genre: "Anime",
    rating: 99,
    visits: "14.9B+",
    activePlayers: 360000,
    creator: "Gamer Robot Inc",
    verifiedCreator: true,
    tags: ["Anime", "Pirates", "Devil Fruits", "Open World", "RPG"],
    bannerGradient: "from-blue-600 via-teal-600 to-emerald-800",
    iconEmoji: "🍎",
    isPlayable3D: true,
    mapType: "island",
    maxPlayers: 18,
    badges: [
      { id: "b_fruit_master", name: "Meva Ustasi", icon: "🔥", description: "Birinchi Ibtidoiy Meva kuchini uyg'otdingiz!" },
      { id: "b_bounty_hunter", name: "1M Bounty", icon: "☠️", description: "Bosh sovriningiz 1,000,000 ga yetdi!" },
      { id: "b_sea_beast", name: "Dengiz Qiroli", icon: "🐉", description: "Dengiz maxluqini mag'lub etdingiz!" },
    ],
    gamepasses: [
      { id: "gp_2x_mastery", name: "2x Mastery", price: 450, icon: "⚡", perk: "Barcha mevalar va qilichlar 2 barobar tez o'sadi" },
      { id: "gp_fruit_notifier", name: "Fruit Notifier", price: 600, icon: "🧭", perk: "Xaritada yangi meva paydo bo'lganda bildiradi" },
      { id: "gp_fast_boats", name: "Fast Galleon Boat", price: 200, icon: "⛵", perk: "Dengizdagi eng tezkor 3x kema" },
    ],
    servers: [
      { id: "srv_pirate_1", name: "Sea 3 Tashkent Realm #1", region: "UZ Central", ping: 12, playersCount: 16, maxPlayers: 18, scriptsAllowed: true },
      { id: "srv_pirate_2", name: "Marine Fortress #2", region: "UZ West", ping: 17, playersCount: 14, maxPlayers: 18, scriptsAllowed: true },
      { id: "srv_pirate_3", name: "Pirate Grand Fleet #3", region: "EU Frankfurt", ping: 45, playersCount: 18, maxPlayers: 18, scriptsAllowed: true },
    ],
  },
  {
    id: "neon_obby",
    title: "Tower of Hell 🪜 [Speedrun Obby]",
    description: "8 daqiqa ichida hech qanday checkpointlarsiz eng tepaga chiqing! Rang-barang neon platformalari, aylanuvchi lazerlar va sakrash sinovlari.",
    genre: "Obby",
    rating: 96,
    visits: "4.5B+",
    activePlayers: 125000,
    creator: "YXG Studio",
    verifiedCreator: true,
    tags: ["Obby", "Parkour", "Tower of Hell", "Speedrun", "Difficulty"],
    bannerGradient: "from-fuchsia-600 via-pink-600 to-rose-700",
    iconEmoji: "🪜",
    isPlayable3D: true,
    mapType: "obby",
    maxPlayers: 24,
    badges: [
      { id: "b_top_reached", name: "Cho'qqi Zabt Etildi", icon: "🏆", description: "Minoraning 25-bosqichiga chiqib kubokni oldingiz!" },
      { id: "b_speedrunner", name: "Tezkor Yuguruvchi", icon: "⚡", description: "Minorani 2 daqiqadan tezroq bosib o'tdingiz!" },
      { id: "b_no_fall", name: "Qaqshatqich Muvozanat", icon: "⭐", description: "Hech yiqilmasdan 15 ta bosqichni o'tdingiz!" },
    ],
    gamepasses: [
      { id: "gp_speed_coil", name: "Speed Coil", price: 200, icon: "🌀", perk: "+70% yugurish tezligi beradi" },
      { id: "gp_gravity_coil", name: "Gravity Coil", price: 250, icon: "🪶", perk: "Balandroq va sekin tushadigan sakrash" },
      { id: "gp_invincibility", name: "Lava Shield", price: 350, icon: "🛡️", perk: "Lazer va xavflardan 1 marotaba himoya" },
    ],
    servers: [
      { id: "srv_obby_1", name: "Tower Speedrun UZ #1", region: "UZ Central", ping: 10, playersCount: 20, maxPlayers: 24, scriptsAllowed: true },
      { id: "srv_obby_2", name: "Pro Climbers #2", region: "UZ West", ping: 16, playersCount: 17, maxPlayers: 24, scriptsAllowed: true },
    ],
  },
  {
    id: "disaster_survival",
    title: "Natural Disaster Survival 🌋",
    description: "Zilzila, meteoritlar yog'ilishi, sunami, kislotali yomg'ir va tornadolar! Har raundda o'zgaruvchan tabiiy ofatlardan xavfsiz boshpana topib omon qoling!",
    genre: "Survival",
    rating: 97,
    visits: "3.8B+",
    activePlayers: 89000,
    creator: "Stickmasterluke",
    verifiedCreator: true,
    tags: ["Disaster", "Physics", "Survival", "Multiplayer", "Destruction"],
    bannerGradient: "from-orange-600 via-red-700 to-stone-900",
    iconEmoji: "🌋",
    isPlayable3D: true,
    mapType: "disaster",
    maxPlayers: 20,
    badges: [
      { id: "b_survivor_1", name: "Birinchi Omon Qolish", icon: "🛡️", description: "Dahshatli ofatdan tirik qoldingiz!" },
      { id: "b_meteor_hero", name: "Meteoritdan Qochuvchi", icon: "☄️", description: "Meteorit yomg'iri ostida omon qoldingiz!" },
      { id: "b_high_ground", name: "Cho'qqidagi Boshpana", icon: "🏢", description: "Minora ustida sunamini kutib oldingiz!" },
    ],
    gamepasses: [
      { id: "gp_balloon", name: "Green Balloon", price: 180, icon: "🎈", perk: "Yiqilganda sekin qulaydi va sakrashni oshiradi" },
      { id: "gp_compass", name: "Disaster Radar", price: 150, icon: "🧭", perk: "Ofat boshlanishidan oldin uning turini aytadi" },
    ],
    servers: [
      { id: "srv_disaster_1", name: "Disaster Island UZ #1", region: "UZ Central", ping: 12, playersCount: 16, maxPlayers: 20, scriptsAllowed: true },
      { id: "srv_disaster_2", name: "Survival Grounds #2", region: "EU Frankfurt", ping: 46, playersCount: 18, maxPlayers: 20, scriptsAllowed: true },
    ],
  },
  {
    id: "pet_simulator",
    title: "Pet Simulator 99! 🐾 [Eggs & Coins]",
    description: "Oltin tangalarni sindiring, tuxumlardan mushukcha, kuchukcha va afsonaviy Huge Dragon uy hayvonlarini oching! Hayvonlar orqangizdan ergashadi va boylik to'playdi.",
    genre: "Simulator",
    rating: 98,
    visits: "7.2B+",
    activePlayers: 280000,
    creator: "BIG Games Pets",
    verifiedCreator: true,
    tags: ["Simulator", "Pets", "Eggs", "Huge Pets", "Coins"],
    bannerGradient: "from-amber-400 via-orange-500 to-pink-600",
    iconEmoji: "🐾",
    isPlayable3D: true,
    mapType: "pet_sim",
    maxPlayers: 18,
    badges: [
      { id: "b_egg_hatch", name: "Birinchi Tuxum", icon: "🥚", description: "Birinchi uy hayvoningizni ochdingiz!" },
      { id: "b_gold_pet", name: "Oltin Mushukcha", icon: "🐱", description: "Noyob oltin uy hayvoniga ega bo'ldingiz!" },
      { id: "b_huge_dragon", name: "Huge Titan Dragon", icon: "🐲", description: "Afsonaviy bahaybat ajdarni qo'lga kiritdingiz!" },
    ],
    gamepasses: [
      { id: "gp_auto_hatch", name: "Auto Hatch", price: 200, icon: "⚡", perk: "Avtomatik tarzda tuxumlarni ochish imkoniyati" },
      { id: "gp_magic_eggs", name: "Magic Golden Eggs", price: 350, icon: "✨", perk: "Oltin va kamyob hayvonlar chiqish ehtimoli 3x" },
      { id: "gp_pet_slots", name: "+4 Pet Equip Slots", price: 300, icon: "🐾", perk: "Bir vaqtning o'zida 8 ta hayvon ergashtirish" },
    ],
    servers: [
      { id: "srv_pet_1", name: "Pet Paradise Tashkent #1", region: "UZ Central", ping: 11, playersCount: 15, maxPlayers: 18, scriptsAllowed: true },
      { id: "srv_pet_2", name: "Diamond Mine #2", region: "UZ West", ping: 18, playersCount: 13, maxPlayers: 18, scriptsAllowed: true },
    ],
  },
  {
    id: "superpower_arena",
    title: "The Strongest Battlegrounds 💥",
    description: "Haqiqiy anime PvP janglari! Saitama, Garou va Genos uslubidagi epik zarbalar, havodagi kombinatsiyalar va uyg'onish (Awakening) kuchi.",
    genre: "Superpower",
    rating: 98,
    visits: "6.3B+",
    activePlayers: 190000,
    creator: "Yielding Arts",
    verifiedCreator: true,
    tags: ["Battlegrounds", "Anime", "PvP", "Combos", "Awakening"],
    bannerGradient: "from-amber-600 via-red-600 to-zinc-900",
    iconEmoji: "💥",
    isPlayable3D: true,
    mapType: "arena",
    maxPlayers: 16,
    badges: [
      { id: "b_first_blood", name: "Birinchi Zafar", icon: "🥊", description: "Arenada birinchi raqibingizni mag'lub etdingiz!" },
      { id: "b_awakening", name: "Uyg'onish Kuchi", icon: "🔥", description: "Ultimate Awakening rejimini faollashtirdingiz!" },
    ],
    gamepasses: [
      { id: "gp_early_access", name: "VIP Character Access", price: 300, icon: "👑", perk: "Barcha yangi qahramonlar darhol ochiladi" },
    ],
    servers: [
      { id: "srv_tsb_1", name: "Ranked 1v1 Tashkent #1", region: "UZ Central", ping: 10, playersCount: 14, maxPlayers: 16, scriptsAllowed: true },
      { id: "srv_tsb_2", name: "Public Chaos #2", region: "UZ West", ping: 15, playersCount: 12, maxPlayers: 16, scriptsAllowed: true },
    ],
  },
  {
    id: "doors_horror",
    title: "DOORS 👁️ [Hotel Floor 100]",
    description: "Sirli dahshatli mehmonxonaning 100 ta xonasidan o'ting! Rush, Ambush va Figure maxluqlaridan shkaflarda yashirining va qochish kalitlarini toping.",
    genre: "Horror",
    rating: 97,
    visits: "4.8B+",
    activePlayers: 110000,
    creator: "LSPLASH",
    verifiedCreator: true,
    tags: ["Horror", "Escape", "Hotel", "Mystery", "Puzzle"],
    bannerGradient: "from-yellow-900 via-amber-950 to-stone-950",
    iconEmoji: "🚪",
    isPlayable3D: true,
    mapType: "arena",
    maxPlayers: 4,
    servers: [
      { id: "srv_doors_1", name: "Hotel Floor 100 #1", region: "UZ Central", ping: 14, playersCount: 4, maxPlayers: 4, scriptsAllowed: false },
    ],
  },
  {
    id: "arsenal_fps",
    title: "Arsenal 🎯 [Competitive Gunfight]",
    description: "Har safar dushmanni yengganingizda qurolingiz o'zgaradi! Eng chaqqon nishonga olish va oltin pichoq bilan chempionlik qozoning.",
    genre: "FPS",
    rating: 96,
    visits: "5.9B+",
    activePlayers: 85000,
    creator: "ROLVe Community",
    verifiedCreator: true,
    tags: ["FPS", "Guns", "Shooter", "Competitive", "Action"],
    bannerGradient: "from-red-600 via-zinc-800 to-black",
    iconEmoji: "🎯",
    isPlayable3D: true,
    mapType: "arena",
    maxPlayers: 16,
    servers: [
      { id: "srv_arsenal_1", name: "Arsenal Competitive #1", region: "UZ Central", ping: 11, playersCount: 15, maxPlayers: 16, scriptsAllowed: true },
    ],
  },
  {
    id: "bedwars_legends",
    title: "Bedwars 🛏️ [Sky Squad 4v4]",
    description: "Osmon orolchalarida o'z karavotingizni himoya qiling, dushman orollariga temir yo'llar quring va to'shaklarini yakson qiling!",
    genre: "Survival",
    rating: 95,
    visits: "7.1B+",
    activePlayers: 140000,
    creator: "Easy.gg",
    verifiedCreator: true,
    tags: ["Bedwars", "PVP", "Building", "Strategy", "Teams"],
    bannerGradient: "from-cyan-600 via-blue-700 to-indigo-900",
    iconEmoji: "🛏️",
    isPlayable3D: true,
    mapType: "arena",
    maxPlayers: 16,
    servers: [
      { id: "srv_bedwars_1", name: "Sky Squad 4v4 #1", region: "UZ Central", ping: 13, playersCount: 16, maxPlayers: 16, scriptsAllowed: true },
    ],
  },
];

// Generator to produce all 1000 Roblox games
const GENRE_TEMPLATES: {
  genre: RobloxGame["genre"];
  prefixes: string[];
  bases: string[];
  suffixes: string[];
  emojis: string[];
  mapTypes: RobloxGame["mapType"][];
}[] = [
  {
    genre: "Superpower",
    prefixes: ["Superpower", "Elemental", "Anime", "Titan", "Mythic", "Dragon", "Chaos", "Quantum", "Shadow"],
    bases: ["Training Simulator", "Battlegrounds", "Awakening", "Hero Clash", "Forces", "Universe", "Destiny", "Impact"],
    suffixes: ["3D", "X", "Ultra", "Reborn", "Evolution", "Online", "Championship"],
    emojis: ["⚡", "🔥", "🔮", "💥", "🌌", "⚔️", "🌪️"],
    mapTypes: ["arena", "island"],
  },
  {
    genre: "Obby",
    prefixes: ["Tower of", "Mega", "Impossible", "Rainbow", "Escape The", "Neon", "Lava", "Gravity", "Parkour"],
    bases: ["Hell", "Obby", "Parkour Challenge", "Speedrun", "Prison", "Skyline", "Dungeon", "Dimension"],
    suffixes: ["Stages", "Remastered", "3D", "Hardcore", "Climb", "Unlimited"],
    emojis: ["🏃", "🪜", "🌈", "🧗", "⭐", "🚩"],
    mapTypes: ["obby"],
  },
  {
    genre: "Blade Ball",
    prefixes: ["Blade Ball", "Hyper", "Laser", "Phantom", "Thunder", "Inferno", "Cyber"],
    bases: ["Champions", "Arena", "Deflect League", "Smash", "Striker", "Duels"],
    suffixes: ["3D", "Pro", "Ranked", "Masters", "Legends"],
    emojis: ["⚔️", "🎾", "⚡", "🔴", "🛡️"],
    mapTypes: ["blade_ball", "arena"],
  },
  {
    genre: "Anime",
    prefixes: ["Grand", "Demon", "Ninja", "Jujutsu", "Dragon", "Chainsaw", "Hunter", "Pirate"],
    bases: ["Piece", "Slayer", "Chronicles", "Adventures", "Legacy", "World", "Frontier"],
    suffixes: ["Online", "V2", "Awakened", "3D", "RPG", "Max"],
    emojis: ["🗡️", "🌀", "🥋", "🏮", "✨"],
    mapTypes: ["island", "arena"],
  },
  {
    genre: "Roleplay",
    prefixes: ["Metro", "Ultra", "Dream", "Sunset", "Paradise", "Royal", "High School", "Hospital"],
    bases: ["City RP", "Haven", "Life Simulator", "Mansion", "Island Resort", "Neighborhood"],
    suffixes: ["Story", "3D", "Roleplay", "Living", "Remake"],
    emojis: ["🏡", "🚗", "🏙️", "🌴", "👑", "☕"],
    mapTypes: ["city"],
  },
  {
    genre: "Survival",
    prefixes: ["Extreme", "Disaster", "Apocalypse", "Island", "Zombie", "Bunker", "Nuclear"],
    bases: ["Survival", "Outbreak", "Wasteland", "Raft", "Underground", "Catastrophe"],
    suffixes: ["Hardcore", "3D", "Multiplayer", "Nightmare"],
    emojis: ["🌋", "☣️", "🌊", "🧟", "🏕️"],
    mapTypes: ["disaster", "arena"],
  },
  {
    genre: "Horror",
    prefixes: ["The", "Midnight", "Haunted", "Shadow", "Forsaken", "Creepy", "Dark"],
    bases: ["Rooms", "Entity", "Asylum", "Labyrinth", "Forest", "Nightmare", "Corridor"],
    suffixes: ["Chapter 2", "Horror 3D", "Tape", "Incident"],
    emojis: ["🚪", "👻", "🕯️", "👁️", "🏚️"],
    mapTypes: ["arena"],
  },
  {
    genre: "Simulator",
    prefixes: ["Pet", "Muscle", "Mining", "Strongman", "Sword", "Rebirth", "Clicker", "Weapon"],
    bases: ["Simulator", "Empire", "Tycoon", "Forge", "Ascension", "Universe"],
    suffixes: ["99", "X", "3D", "Ultra", "Max"],
    emojis: ["🐾", "💪", "⛏️", "💰", "💎"],
    mapTypes: ["arena", "obby"],
  },
  {
    genre: "FPS",
    prefixes: ["Combat", "Tactical", "Phantom", "Frontline", "Rogue", "Sniper", "Special"],
    bases: ["Forces", "Ops", "Strike", "Warfare", "Arena", "Gunfight", "Skirmish"],
    suffixes: ["3D", "Competitive", "Reloaded", "V3"],
    emojis: ["🎯", "🔫", "🎖️", "💣", "🛡️"],
    mapTypes: ["arena"],
  },
  {
    genre: "Tycoon",
    prefixes: ["Theme Park", "Space Station", "Super Hero", "Military", "Car Factory", "Airport"],
    bases: ["Tycoon", "Enterprise", "Kingdom", "Mega Build", "Conglomerate"],
    suffixes: ["3D", "2 Player", "Deluxe", "Infinite"],
    emojis: ["🏗️", "🚀", "🏭", "💵", "⚙️"],
    mapTypes: ["city", "arena"],
  },
];

// Generate 1000 games dynamically with deterministic seeds
function generate1000Games(): RobloxGame[] {
  const games: RobloxGame[] = [...FEATURED_GAMES];
  let idCounter = 11;

  for (let i = games.length; i < 1000; i++) {
    const tIndex = i % GENRE_TEMPLATES.length;
    const template = GENRE_TEMPLATES[tIndex];

    const prefix = template.prefixes[(i * 3 + 7) % template.prefixes.length];
    const base = template.bases[(i * 5 + 11) % template.bases.length];
    const suffix = template.suffixes[(i * 7 + 13) % template.suffixes.length];
    const emoji = template.emojis[(i + 2) % template.emojis.length];
    const mapType = template.mapTypes[i % template.mapTypes.length];

    const title = `${prefix} ${base} ${suffix}`;
    const visitsCount = ((i * 17) % 900 + 50) / 10;
    const visits = visitsCount > 100 ? `${(visitsCount / 100).toFixed(1)}B` : `${visitsCount.toFixed(0)}M`;
    const rating = 88 + (i % 12);
    const activePlayers = Math.floor(1200 + ((i * 491) % 185000));

    const gradientColors = [
      "from-blue-600 via-indigo-700 to-purple-900",
      "from-emerald-600 via-teal-700 to-slate-900",
      "from-amber-600 via-red-700 to-slate-950",
      "from-purple-600 via-pink-700 to-rose-950",
      "from-cyan-600 via-sky-700 to-blue-950",
      "from-rose-600 via-orange-700 to-amber-950",
    ];

    games.push({
      id: `game_${idCounter++}`,
      title,
      description: `${title} - Roblox olamidagi eng ommabop ${template.genre.toLowerCase()} o'yinlaridan biri. Do'stlaringiz bilan birga o'ynang, yangi qobiliyatlarni sinang va reyting cho'qqisiga chiqing!`,
      genre: template.genre,
      rating,
      visits,
      activePlayers,
      creator: `BloxStudio_${(i % 45) + 1}`,
      tags: [template.genre, "Multiplayer", "3D", "Roblox", "Online"],
      bannerGradient: gradientColors[i % gradientColors.length],
      iconEmoji: emoji,
      isPlayable3D: true,
      mapType,
      servers: [
        {
          id: `srv_${i}_1`,
          name: `${title.slice(0, 16)} Server #1`,
          region: i % 2 === 0 ? "UZ Central" : "EU Frankfurt",
          ping: 12 + (i % 38),
          playersCount: 8 + (i % 8),
          maxPlayers: 16,
          scriptsAllowed: true,
        },
        {
          id: `srv_${i}_2`,
          name: `${title.slice(0, 16)} Server #2`,
          region: "Asia East",
          ping: 35 + (i % 25),
          playersCount: 4 + (i % 12),
          maxPlayers: 16,
          scriptsAllowed: true,
        },
      ],
    });
  }

  return games;
}

export const ALL_ROBLOX_GAMES: RobloxGame[] = generate1000Games();

export function getGameById(id: string): RobloxGame {
  return ALL_ROBLOX_GAMES.find((g) => g.id === id) || ALL_ROBLOX_GAMES[0];
}

export function searchGames(
  query: string = "",
  genre: string = "All",
  page: number = 1,
  limit: number = 24
): { games: RobloxGame[]; total: number; totalPages: number } {
  let filtered = ALL_ROBLOX_GAMES;

  if (genre && genre !== "All") {
    filtered = filtered.filter((g) => g.genre.toLowerCase() === genre.toLowerCase());
  }

  if (query.trim()) {
    const q = query.toLowerCase();
    filtered = filtered.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q) ||
        g.creator.toLowerCase().includes(q) ||
        g.tags.some((t) => t.toLowerCase().includes(q))
    );
  }

  const total = filtered.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const games = filtered.slice(start, start + limit);

  return { games, total, totalPages };
}
