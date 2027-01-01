import { PACKS, PACK_UNLOCK_AT } from "../data/packs.js";
// Treasure hunt ("寻宝"): the location stays hidden and the user tracks it
// down from clues. One hunt every 24h (the "random draw" names in the code
// and API date from the retired open draw, which revealed the card for 3x
// XP). See userController.buildHuntClues / drawRandomLocation and
// checkinController.
export const RANDOM_DRAW_WINDOW_MS = 24 * 60 * 60 * 1000;

// One hunt since 2026-10-29, merging the old clue hunt and hardcore hunt
// (user's call), built on the hardcore hunt's exploring: the player mostly
// walks by a rough distance and a hot-and-cold hint. Clues that are card
// attributes (labels, rarity, quarter, district) are filters on the Explore
// page and the map, where every locked card shows its labels and distance,
// so they come late and one at a time.
//
// Reworked 2026-10-31 (user's call, for the thrill of a treasure slowly
// giving itself away): the clues come in a fixed order (HUNT_CLUE_ORDER),
// all within the last 3 km, nothing before. Walking brings the next one for
// free at each distance in HUNT_FREE_CLUE_AT: the river bank within 3 km,
// the district within 1 km, the quarter within 500 m, and within 300 m the
// label or the rarity, 50/50 (a label is any of the card's labels, each as
// likely: the luck is part of the game). The other of the two can only be
// bought. Buying a clue gets the next one in the order early, whatever the
// distance; a clue already had is not given again when walking reaches it.
// There is no bought direction: the direction only comes with a miss.
//
// The multiplier ladder: a clue moves one rung down, a miss two (10 → 3
// → 1: without clues only two presses pay a bonus, so a press is a real
// gamble). It never goes below 1x (the card's plain XP), and misses never
// end the hunt; only the 24h window does.
export const HUNT_MULTIPLIERS = [10, 5, 3, 2, 1];
export const HUNT_MISS_STEPS = 2;
export const HUNT_CLUE_STEPS = 1;
// A press within this distance of the treasure finds it. The button works
// anywhere; a miss tells which way the treasure lies from the pressed spot.
export const HIDDEN_DRAW_HIT_M = 100;
// The clue order. 'close' is the label or the rarity, whichever is drawn
// first (HUNT_CLOSE_KEYS, 50/50), 'other' the one left.
export const HUNT_CLUE_ORDER = ['side', 'district', 'quarter', 'close', 'other'];
export const HUNT_CLOSE_KEYS = ['label', 'rarity'];
// Where walking in brings each clue of HUNT_CLUE_ORDER for free (by index;
// the last one is never free).
export const HUNT_FREE_CLUE_AT = [3000, 1000, 500, 300];
// A new treasure is at least this far from where the player starts the hunt
// (when anything that far is left), so a hunt is always a walk.
export const HUNT_MIN_START_M = 4000;
// Hot and cold: every HUNT_TREND_STEP_M walked the player is told whether
// they got closer or farther (no figure, no direction); a change under
// HUNT_TREND_SAME_M reads as "about the same". It fixed the old hardcore
// hunt's blind opening, a whole kilometre walked before a wrong heading
// showed. Within HUNT_TREND_MAX_M it stops (user's call, 2026-10-31): there
// the clues are enough, and a verdict every 100 m in a 300 m circle would
// point the way, which only a miss should do.
export const HUNT_TREND_STEP_M = 100;
export const HUNT_TREND_SAME_M = 40;
export const HUNT_TREND_MAX_M = 500;

/** Where on HUNT_MULTIPLIERS a hunt stands, from its misses and clues taken. */
export function huntStep(misses, clues) {
  return Math.min(misses * HUNT_MISS_STEPS + clues * HUNT_CLUE_STEPS, HUNT_MULTIPLIERS.length - 1);
}

/** Presses that missed so far (a leftover "skipped" entry is not a press). */
export function huntMissCount(draw) {
  return (draw?.misses || []).filter(m => !m.skipped).length;
}

/**
 * A hunt's current step on HUNT_MULTIPLIERS: bought clues count, free ones
 * don't (old skipped guesses count as clues).
 */
export function huntStepOf(draw) {
  const skipped = (draw?.misses || []).length - huntMissCount(draw);
  const bought = (draw?.clues || []).filter(c => !c.free).length;
  return huntStep(huntMissCount(draw), bought + skipped);
}

/** XP for collecting a treasure at ladder step `step`. */
export function huntXp(xpReward, step) {
  return Math.round(xpReward * HUNT_MULTIPLIERS[step]);
}

// The distance clue, always shown and deliberately coarse: an exact distance
// plus Explore's card distances picks out the treasure, and two readings a
// short walk apart triangulate it. Rounded to the nearest km from 3 km out
// (5.8 and 6.4 km both read "about 6 km"), to the nearest 0.5 km from 3 km
// down to 1 km, then only the bands 500 m–1 km, 300–500 m and "within
// 300 m" (user's call, 2026-10-31). There is deliberately no "within
// 100 m" (the hit radius): with it a press could never miss (dropped
// 2026-10-29).
export function huntReading(d) {
  if (d < 300) return { within: 300 };
  if (d < 500) return { band: [300, 500] };
  if (d < 1000) return { band: [500, 1000] };
  if (d < 2750) return { about: Math.round(d / 500) * 500 };
  return { about: Math.round(d / 1000) * 1000 };
}

// The first clue besides a label: which side of the Vltava the treasure is
// on (2026-10-15; it replaced the direction from Old Town Square, which with
// the fine-grained era/style labels narrowed guess 1 to a handful of cards).
// Every katastrální území with a hunt card lies wholly on one bank, so the
// side comes from the card's `quarter`. These are the left-bank ("castle
// side") quarters; every other Prague quarter is on the right bank ("Old
// Town side"). Left/right, not west/east: in the north the river runs
// east-west, with Holešovice and Bubeneč on the left bank facing Troja.
export const LEFT_BANK_QUARTERS = new Set([
  'Malá Strana', 'Hradčany', 'Smíchov', 'Holešovice', 'Bubeneč', 'Dejvice', 'Střešovice',
  'Břevnov', 'Vokovice', 'Veleslavín', 'Liboc', 'Ruzyně', 'Řepy', 'Zličín', 'Sobín',
  'Třebonice', 'Stodůlky', 'Jinonice', 'Radlice', 'Košíře', 'Motol', 'Hlubočepy',
  'Slivenec', 'Holyně', 'Řeporyje', 'Lochkov', 'Velká Chuchle', 'Malá Chuchle', 'Radotín',
  'Lahovice', 'Lipence', 'Zbraslav', 'Sedlec', 'Suchdol', 'Lysolaje', 'Nebušice',
  'Přední Kopanina', 'Zadní Kopanina',
]);
// Cards that are on neither bank (bridges over the Vltava, the statues on
// Charles Bridge, the islands and what stands on them, the Old Town Weir, the
// Podbaba ferry) can't be hunted: the side clue would mislead (user's call,
// 2026-10-15). Bridges over other water (Nusle Bridge, the Hlubočepy
// viaducts) and bridge towers on a bank stay in.
export const HUNT_EXCLUDED_SLUGS = [
  // bridges over the Vltava and what stands on them
  'charles-bridge', 'socha-svateho-jana-nepomuckeho', 'socha-sv-ludmily-karluv-most', 'kalvarie-karluv-most',
  'socha-sv-vojtecha-karluv-most', 'cechuv-most', 'sochy-geniu-cechuv-most', 'most-legii',
  'manesuv-most', 'jiraskuv-most', 'palackeho-most', 'stefanikuv-most', 'hlavkuv-most',
  'stvanicka-lavka-holka', 'negrelliho-viadukt', 'libensky-most', 'most-barikadniku',
  'trojsky-most', 'trojska-lavka', 'novy-most-cisarsky-ostrov', 'vysehrad-railway-bridge',
  'dvorecky-most', 'branicky-most', 'barrandovsky-most', 'radotinsky-most', 'most-zavodu-miru',
  // islands and what stands on them
  'museum-kampa-1782563427306', 'liechtenstein-palace-on-kampa-1782495483416', 'werichova-vila', 'miminka-kampa',
  'strelecky-ostrov', 'slovansky-ostrov', 'palac-zofin', 'galerie-manes', 'cisarsky-ostrov',
  'vodni-elektrarna-stvanice', 'fuchs2', 'detsky-ostrov', 'socha-vltavy',
  // across the river
  'staromestsky-jez', 'privoz-podbaba-podhori',
];
export function riverSideOf(quarter) {
  if (!quarter) return null;
  return LEFT_BANK_QUARTERS.has(quarter) ? 'castle' : 'oldTown';
}
// A card with any of these counts as a "historical location" for the
// History Fan achievement: the era and architectural-style labels that
// replaced the old catch-all "historical" label (2026-10-15).
export const HISTORY_LABELS = new Set([
  'communism',
  'prehistory', 'medieval', 'early-modern', 'national-revival', 'world-wars',
  'romanesque', 'gothic', 'renaissance', 'baroque', 'classicism', 'historicism',
  'art-nouveau', 'cubism', 'functionalism', 'brutalism',
]);

// 100 levels (2026-11-02, user's call): the thresholds of levels 1-60 are
// unchanged; 61-100 climb from 40,000 to 100,000 XP. The titles follow
// one path through Prague's history: newcomer and street trades, guilds,
// scholars, town offices, knights and nobles, the kingdom's high offices
// up to king, emperors, legends, the city's keepers, and its soul.
export const LEVELS = [
  { level: 1, title: "Newcomer at the Gate", title_cz: "Příchozí u brány", title_zh: "城门外的来客", title_de: "Neuankömmling am Tor", xpRequired: 0 },
  { level: 2, title: "Pilgrim", title_cz: "Poutník", title_zh: "朝圣者", title_de: "Pilger", xpRequired: 80 },
  { level: 3, title: "Market-Goer", title_cz: "Návštěvník trhu", title_zh: "赶集的人", title_de: "Marktgänger", xpRequired: 240 },
  { level: 4, title: "Water Carrier", title_cz: "Nosič vody", title_zh: "挑水夫", title_de: "Wasserträger", xpRequired: 450 },
  { level: 5, title: "Ferryman's Helper", title_cz: "Převozníkův pomocník", title_zh: "摆渡人的帮手", title_de: "Gehilfe des Fährmanns", xpRequired: 700 },
  { level: 6, title: "Messenger", title_cz: "Posel", title_zh: "信使", title_de: "Bote", xpRequired: 980 },
  { level: 7, title: "Lamplighter", title_cz: "Lampář", title_zh: "点灯人", title_de: "Laternenanzünder", xpRequired: 1310 },
  { level: 8, title: "Night Watchman", title_cz: "Ponocný", title_zh: "守夜人", title_de: "Nachtwächter", xpRequired: 1660 },
  { level: 9, title: "Bridge Toll Collector", title_cz: "Mostný", title_zh: "桥头收税人", title_de: "Brückenzöllner", xpRequired: 2040 },
  { level: 10, title: "Burgher", title_cz: "Měšťan", title_zh: "市民", title_de: "Bürger", xpRequired: 2450 },
  { level: 11, title: "Apprentice", title_cz: "Učeň", title_zh: "学徒", title_de: "Lehrling", xpRequired: 2880 },
  { level: 12, title: "Journeyman", title_cz: "Tovaryš", title_zh: "帮工", title_de: "Geselle", xpRequired: 3340 },
  { level: 13, title: "Brewer", title_cz: "Sládek", title_zh: "酿酒师", title_de: "Bierbrauer", xpRequired: 3820 },
  { level: 14, title: "Glassmaker", title_cz: "Sklář", title_zh: "玻璃匠", title_de: "Glasmacher", xpRequired: 4330 },
  { level: 15, title: "Goldsmith of Golden Lane", title_cz: "Zlatník ze Zlaté uličky", title_zh: "黄金巷的金匠", title_de: "Goldschmied im Goldenen Gässchen", xpRequired: 4850 },
  { level: 16, title: "Bell-Founder", title_cz: "Zvonař", title_zh: "铸钟匠", title_de: "Glockengießer", xpRequired: 5400 },
  { level: 17, title: "Printer", title_cz: "Knihtiskař", title_zh: "印刷匠", title_de: "Buchdrucker", xpRequired: 5970 },
  { level: 18, title: "Clockmaker", title_cz: "Hodinář", title_zh: "钟表匠", title_de: "Uhrmacher", xpRequired: 6560 },
  { level: 19, title: "Stonemason of St Vitus", title_cz: "Kameník svatovítské huti", title_zh: "圣维特教堂的石匠", title_de: "Steinmetz am Veitsdom", xpRequired: 7160 },
  { level: 20, title: "Guild Master", title_cz: "Cechmistr", title_zh: "行会会长", title_de: "Zunftmeister", xpRequired: 7790 },
  { level: 21, title: "Student of the Karolinum", title_cz: "Student Karolina", title_zh: "卡罗林学院的学生", title_de: "Student am Karolinum", xpRequired: 8430 },
  { level: 22, title: "Bachelor", title_cz: "Bakalář", title_zh: "学士", title_de: "Baccalaureus", xpRequired: 9100 },
  { level: 23, title: "Master of Arts", title_cz: "Mistr svobodných umění", title_zh: "文科硕士", title_de: "Magister der freien Künste", xpRequired: 9780 },
  { level: 24, title: "Scribe", title_cz: "Písař", title_zh: "书记员", title_de: "Schreiber", xpRequired: 10470 },
  { level: 25, title: "Town Clerk", title_cz: "Městský písař", title_zh: "市政书记", title_de: "Stadtschreiber", xpRequired: 11190 },
  { level: 26, title: "Chronicler", title_cz: "Kronikář", title_zh: "编年史家", title_de: "Chronist", xpRequired: 11920 },
  { level: 27, title: "Alchemist at Rudolf's Court", title_cz: "Alchymista na Rudolfově dvoře", title_zh: "鲁道夫宫廷的炼金术士", title_de: "Alchemist am Hof Rudolfs", xpRequired: 12660 },
  { level: 28, title: "Kepler's Assistant", title_cz: "Keplerův pomocník", title_zh: "开普勒的助手", title_de: "Keplers Gehilfe", xpRequired: 13430 },
  { level: 29, title: "Court Astronomer", title_cz: "Dvorní astronom", title_zh: "宫廷天文学家", title_de: "Hofastronom", xpRequired: 14210 },
  { level: 30, title: "Rector", title_cz: "Rektor", title_zh: "大学校长", title_de: "Rektor", xpRequired: 15000 },
  { level: 31, title: "Alderman", title_cz: "Konšel", title_zh: "议员", title_de: "Ratsherr", xpRequired: 15750 },
  { level: 32, title: "Town Judge", title_cz: "Rychtář", title_zh: "城镇法官", title_de: "Stadtrichter", xpRequired: 16510 },
  { level: 33, title: "Sworn Juror", title_cz: "Přísežný", title_zh: "陪审", title_de: "Geschworener", xpRequired: 17270 },
  { level: 34, title: "Burgomaster of the Lesser Town", title_cz: "Purkmistr Malé Strany", title_zh: "小城市长", title_de: "Bürgermeister der Kleinseite", xpRequired: 18040 },
  { level: 35, title: "Burgomaster of the New Town", title_cz: "Purkmistr Nového Města", title_zh: "新城市长", title_de: "Bürgermeister der Neustadt", xpRequired: 18810 },
  { level: 36, title: "Burgomaster of the Old Town", title_cz: "Purkmistr Starého Města", title_zh: "老城市长", title_de: "Bürgermeister der Altstadt", xpRequired: 19590 },
  { level: 37, title: "Keeper of the Town Seal", title_cz: "Strážce městské pečeti", title_zh: "城市印信保管人", title_de: "Hüter des Stadtsiegels", xpRequired: 20370 },
  { level: 38, title: "Captain of the Town Guard", title_cz: "Hejtman městské stráže", title_zh: "城防队长", title_de: "Hauptmann der Stadtwache", xpRequired: 21160 },
  { level: 39, title: "Defender of the Bridge Tower", title_cz: "Obránce mostecké věže", title_zh: "桥塔守卫者", title_de: "Verteidiger des Brückenturms", xpRequired: 21960 },
  { level: 40, title: "Hussite Captain", title_cz: "Husitský hejtman", title_zh: "胡斯军统领", title_de: "Hussitenhauptmann", xpRequired: 22760 },
  { level: 41, title: "Squire", title_cz: "Panoš", title_zh: "侍从", title_de: "Knappe", xpRequired: 23570 },
  { level: 42, title: "Herald", title_cz: "Herold", title_zh: "传令官", title_de: "Herold", xpRequired: 24380 },
  { level: 43, title: "Knight", title_cz: "Rytíř", title_zh: "骑士", title_de: "Ritter", xpRequired: 25200 },
  { level: 44, title: "Vladyka", title_cz: "Vladyka", title_zh: "乡绅", title_de: "Wladyka", xpRequired: 26020 },
  { level: 45, title: "Castellan", title_cz: "Kastelán", title_zh: "城堡主管", title_de: "Kastellan", xpRequired: 26850 },
  { level: 46, title: "Burgrave of Vyšehrad", title_cz: "Purkrabí vyšehradský", title_zh: "维谢赫拉德城堡伯爵", title_de: "Burggraf von Vyšehrad", xpRequired: 27690 },
  { level: 47, title: "Burgrave of Prague Castle", title_cz: "Purkrabí Pražského hradu", title_zh: "布拉格城堡伯爵", title_de: "Burggraf der Prager Burg", xpRequired: 28530 },
  { level: 48, title: "Lord", title_cz: "Pán", title_zh: "领主", title_de: "Herr", xpRequired: 29380 },
  { level: 49, title: "Baron", title_cz: "Svobodný pán", title_zh: "男爵", title_de: "Freiherr", xpRequired: 30230 },
  { level: 50, title: "Count", title_cz: "Hrabě", title_zh: "伯爵", title_de: "Graf", xpRequired: 31090 },
  { level: 51, title: "Royal Chamberlain", title_cz: "Královský komoří", title_zh: "王室内侍", title_de: "Königlicher Kämmerer", xpRequired: 31960 },
  { level: 52, title: "Supreme Scribe", title_cz: "Nejvyšší písař", title_zh: "王国最高书记", title_de: "Oberster Landschreiber", xpRequired: 32830 },
  { level: 53, title: "Supreme Judge", title_cz: "Nejvyšší sudí", title_zh: "王国最高法官", title_de: "Oberster Landrichter", xpRequired: 33710 },
  { level: 54, title: "Supreme Chancellor", title_cz: "Nejvyšší kancléř", title_zh: "王国最高大法官", title_de: "Oberster Kanzler", xpRequired: 34590 },
  { level: 55, title: "Supreme Burgrave", title_cz: "Nejvyšší purkrabí", title_zh: "王国最高城堡伯爵", title_de: "Oberstburggraf", xpRequired: 35480 },
  { level: 56, title: "Margrave", title_cz: "Markrabě", title_zh: "藩侯", title_de: "Markgraf", xpRequired: 36370 },
  { level: 57, title: "Duke", title_cz: "Vévoda", title_zh: "公爵", title_de: "Herzog", xpRequired: 37270 },
  { level: 58, title: "Prince", title_cz: "Kníže", title_zh: "亲王", title_de: "Fürst", xpRequired: 38180 },
  { level: 59, title: "Elector", title_cz: "Kurfiřt", title_zh: "选帝侯", title_de: "Kurfürst", xpRequired: 39090 },
  { level: 60, title: "King of Bohemia", title_cz: "Král český", title_zh: "波希米亚国王", title_de: "König von Böhmen", xpRequired: 40000 },
  { level: 61, title: "Keeper of the Crown Jewels", title_cz: "Strážce korunovačních klenotů", title_zh: "王冠珍宝守护人", title_de: "Hüter der Kronjuwelen", xpRequired: 41200 },
  { level: 62, title: "Holder of the Seven Keys", title_cz: "Držitel sedmi klíčů", title_zh: "七把钥匙的持有者", title_de: "Träger der sieben Schlüssel", xpRequired: 42420 },
  { level: 63, title: "King of the Romans", title_cz: "Římský král", title_zh: "罗马人的国王", title_de: "Römischer König", xpRequired: 43650 },
  { level: 64, title: "Holy Roman Emperor", title_cz: "Římský císař", title_zh: "神圣罗马皇帝", title_de: "Römischer Kaiser", xpRequired: 44890 },
  { level: 65, title: "Founder of the New Town", title_cz: "Zakladatel Nového Města", title_zh: "新城的缔造者", title_de: "Gründer der Neustadt", xpRequired: 46150 },
  { level: 66, title: "Builder of the Stone Bridge", title_cz: "Stavitel kamenného mostu", title_zh: "石桥的建造者", title_de: "Erbauer der Steinernen Brücke", xpRequired: 47430 },
  { level: 67, title: "Founder of the University", title_cz: "Zakladatel univerzity", title_zh: "大学的创立者", title_de: "Gründer der Universität", xpRequired: 48720 },
  { level: 68, title: "Lord of Karlštejn", title_cz: "Pán Karlštejna", title_zh: "卡尔什泰因之主", title_de: "Herr von Karlštejn", xpRequired: 50030 },
  { level: 69, title: "The Iron and Golden King", title_cz: "Král železný a zlatý", title_zh: "铁与金之王", title_de: "Der eiserne und goldene König", xpRequired: 51350 },
  { level: 70, title: "Heir of the Přemyslids", title_cz: "Dědic Přemyslovců", title_zh: "普热米斯尔王朝的继承人", title_de: "Erbe der Přemysliden", xpRequired: 52690 },
  { level: 71, title: "Heir of Přemysl the Ploughman", title_cz: "Dědic Přemysla Oráče", title_zh: "农夫普热米斯尔的传人", title_de: "Erbe Přemysls des Pflügers", xpRequired: 54050 },
  { level: 72, title: "Libuše's Seer", title_cz: "Libušin věštec", title_zh: "莉布谢的先知", title_de: "Libušes Seher", xpRequired: 55420 },
  { level: 73, title: "Keeper of the Orloj", title_cz: "Strážce orloje", title_zh: "天文钟守护者", title_de: "Hüter der Rathausuhr", xpRequired: 56800 },
  { level: 74, title: "Rabbi Loew's Pupil", title_cz: "Žák rabiho Löwa", title_zh: "罗威拉比的弟子", title_de: "Schüler des Rabbi Löw", xpRequired: 58200 },
  { level: 75, title: "Master of the Golem", title_cz: "Pán golema", title_zh: "魔像之主", title_de: "Meister des Golem", xpRequired: 59620 },
  { level: 76, title: "Bruncvík's Sword-Bearer", title_cz: "Bruncvíkův zbrojnoš", title_zh: "布伦茨维克的持剑侍从", title_de: "Bruncvíks Schwertträger", xpRequired: 61050 },
  { level: 77, title: "Knight of Blaník", title_cz: "Blanický rytíř", title_zh: "布拉尼克骑士", title_de: "Ritter vom Blaník", xpRequired: 62490 },
  { level: 78, title: "Guardian of Vyšehrad", title_cz: "Strážce Vyšehradu", title_zh: "维谢赫拉德守护者", title_de: "Wächter des Vyšehrad", xpRequired: 63950 },
  { level: 79, title: "Companion of St Wenceslas", title_cz: "Druh svatého Václava", title_zh: "圣瓦茨拉夫的同伴", title_de: "Gefährte des heiligen Wenzel", xpRequired: 65430 },
  { level: 80, title: "Heir to the Crown of St Wenceslas", title_cz: "Dědic Svatováclavské koruny", title_zh: "圣瓦茨拉夫王冠的继承者", title_de: "Erbe der Wenzelskrone", xpRequired: 66920 },
  { level: 81, title: "Keeper of a Hundred Spires", title_cz: "Strážce sta věží", title_zh: "百塔守护者", title_de: "Hüter der hundert Türme", xpRequired: 68430 },
  { level: 82, title: "Master of the Bridges", title_cz: "Pán mostů", title_zh: "众桥之主", title_de: "Herr der Brücken", xpRequired: 69950 },
  { level: 83, title: "Lord of the Seven Hills", title_cz: "Pán sedmi pahorků", title_zh: "七丘之主", title_de: "Herr der sieben Hügel", xpRequired: 71490 },
  { level: 84, title: "Keeper of the Vltava", title_cz: "Strážce Vltavy", title_zh: "伏尔塔瓦河守护者", title_de: "Hüter der Moldau", xpRequired: 73050 },
  { level: 85, title: "Witness of Three Defenestrations", title_cz: "Svědek tří defenestrací", title_zh: "三次抛窗的见证者", title_de: "Zeuge dreier Fensterstürze", xpRequired: 74620 },
  { level: 86, title: "Living Atlas of Prague", title_cz: "Živý atlas Prahy", title_zh: "布拉格活地图", title_de: "Wandelnder Stadtplan", xpRequired: 76200 },
  { level: 87, title: "Wanderer of All Bohemia", title_cz: "Poutník celých Čech", title_zh: "走遍波希米亚的人", title_de: "Wanderer durch ganz Böhmen", xpRequired: 77800 },
  { level: 88, title: "Grandmaster of the Hunt", title_cz: "Velmistr hledání pokladů", title_zh: "寻宝宗师", title_de: "Großmeister der Schatzsuche", xpRequired: 79420 },
  { level: 89, title: "Keeper of Every Card", title_cz: "Strážce všech karet", title_zh: "万卡守护者", title_de: "Hüter aller Karten", xpRequired: 81050 },
  { level: 90, title: "Guardian of Golden Prague", title_cz: "Strážce Zlaté Prahy", title_zh: "金色布拉格守护者", title_de: "Wächter des Goldenen Prag", xpRequired: 82690 },
  { level: 91, title: "Voice of the Bells", title_cz: "Hlas zvonů", title_zh: "钟声", title_de: "Stimme der Glocken", xpRequired: 84350 },
  { level: 92, title: "Memory of the Old Town", title_cz: "Paměť Starého Města", title_zh: "老城的记忆", title_de: "Gedächtnis der Altstadt", xpRequired: 86030 },
  { level: 93, title: "Spirit of the Lesser Town", title_cz: "Duch Malé Strany", title_zh: "小城之灵", title_de: "Geist der Kleinseite", xpRequired: 87720 },
  { level: 94, title: "Spirit of the Vltava", title_cz: "Duch Vltavy", title_zh: "伏尔塔瓦之灵", title_de: "Geist der Moldau", xpRequired: 89430 },
  { level: 95, title: "Heart of Bohemia", title_cz: "Srdce Čech", title_zh: "波希米亚之心", title_de: "Herz Böhmens", xpRequired: 91150 },
  { level: 96, title: "Living Chronicle", title_cz: "Živá kronika", title_zh: "活着的编年史", title_de: "Lebende Chronik", xpRequired: 92890 },
  { level: 97, title: "Prague's Last Secret", title_cz: "Poslední tajemství Prahy", title_zh: "布拉格最后的秘密", title_de: "Prags letztes Geheimnis", xpRequired: 94650 },
  { level: 98, title: "Darling of the Mother of Cities", title_cz: "Miláček matky měst", title_zh: "万城之母的宠儿", title_de: "Liebling der Mutter der Städte", xpRequired: 96420 },
  { level: 99, title: "Legend of Prague", title_cz: "Pražská legenda", title_zh: "布拉格传奇", title_de: "Prager Legende", xpRequired: 98200 },
  { level: 100, title: "Soul of Prague", title_cz: "Duše Prahy", title_zh: "布拉格之魂", title_de: "Seele Prags", xpRequired: 100000 },
];

// Trimmed to three on 2026-11-02 (user's call: the rest were outdated, too easy,
// near impossible or dull); three new ones by the user added the same day.
//
// Each achievement: name and `flavor` (the one-line description shown in the
// list, Steam style), `description` (the exact requirement, shown in the
// detail), `icon`, `check(stats)` (unlocked?) and `progress(stats)`, which
// returns { current, target } and, for "check in at these places" ones, the
// `slugs` involved (the controller adds which are done); "any N of these"
// ones put each such list in `picks: [{ need, slugs, label? }]`, with `slugs`
// left for the places that are required, so the detail can list them apart
// (`label` names a group, { en, cz, zh }, when there is more than one). Stats come from
// buildAchievementStats (services/achievementStats.js).
// Zličín's terminal card is IKEA Zličín (next to the station); the Letňany
// card's slug really does keep the ň.
const CITY_RARITIES = ["common", "rare", "superior", "epic", "mythic", "legend"];
// Decked in Jewels' checklist: each city rarity, each Expedition frame
// (`step`: 60 silver, 120 amber, 180 platinum) and Secret.
const jewelBoxItems = ({ rarityCount = {}, expeditionSteps = {} }) => [
  ...CITY_RARITIES.map((r) => ({ rarity: r, done: (rarityCount[r] || 0) > 0 })),
  ...[60, 120, 180].map((step) => ({ rarity: "expedition", step, done: (expeditionSteps[step] || 0) > 0 })),
  { rarity: "secret", done: (rarityCount.secret || 0) > 0 },
];
// Angel in White: nine hospitals (user's list, 2026-11-02).
const HOSPITAL_SLUGS = [
  "nemocnice-motol", "nemocnice-krc", "porodnice-podoli", "porodnice-apolinar",
  "nemocnice-na-frantisku", "italian-hospital-1782409426667", "nemocnice-milosrdnych-sester",
  "fakultni-nemocnice-bulovka", "psychiatricka-nemocnice-bohnice",
];
// Straight-A Student (学霸): nine universities and libraries (user's list, 2026-11-02).
const SCHOOL_SLUGS = [
  "kampus-albertov", "karolinum", "cvut", "narodni-technicka-knihovna", "dum-u-lazara", "vse-praha",
  "czech-university-of-life-sciences-prague-1782583672397", "national-library-czech-republic",
  "akademie-vytvarnych-umeni",
];
// Local: one administrative district (Praha 1-22) fully collected; only
// districts, not quarters, since many quarters hold a single card (user's
// call, 2026-11-02). Progress shows the district the user is closest to
// finishing (highest share, then fewest cards left).
function LOCAL_PROGRESS({ districtCount = {}, districtTotal = {} }) {
  let best = null;
  for (const [name, total] of Object.entries(districtTotal)) {
    const current = Math.min(districtCount[name] || 0, total);
    const share = total ? current / total : 0;
    if (!best || share > best.share || (share === best.share && total - current < best.total - best.current)) {
      best = { name, current, total, share };
    }
  }
  if (!best) return { current: 0, target: 1 };
  return { current: best.current, target: best.total, district: best.name };
}

// Mind the Window: the three defenestration sites (1419 New Town Hall,
// 1618 Old Royal Palace, and the obelisk where Slavata landed).
const WINDOW_SLUGS = ["novomestska-radnice", "old-royal-palace", "slavatuv-obelisk"];
// May the Chalice Be With You: the user's seven Hussite places plus St Martin
// in the Wall (first Utraquist communion, 1414) and Our Lady of the Snows
// (Jan Želivský's church, start of the 1419 march to the New Town Hall),
// and the New Town Hall itself (user's addition, 2026-11-02).
const CHALICE_SLUGS = [
  "tyn-church", "pamatnik-jana-husa", "bethlehem-chapel", "kostel-sv-martina-ve-zdi",
  "kostel-panny-marie-snezne", "zizkov-horse-statue", "kostel-nejsvetejsiho-srdce-pane",
  "husuv-sbor-vrsovice", "husuv-sbor-vinohrady", "novomestska-radnice",
];
// 20th-century and composer/writer achievements (2026-11-02, ahead of the
// timeline reaching those eras; names drafted by Claude, user to confirm).
// Metamorphosis: Kafka's Prague, from his birthplace and school to his grave.
const KAFKA_SLUGS = [
  "kafkuv-dum",
  "palac-goltz-kinskych",
  "golden-lane",
  "kafka-museum",
  "kafka-statue",
  "kafka-rotating-head",
  "new-jewish-cemetery-1782861254358",
  "delnicka-urazova-pojistovna-na-porici",
  // The InterContinental stands where the house U Lodi was, the Kafkas' home
  // 1907–1913, where he wrote The Metamorphosis (added 2026-11-16, user's call).
  "fairmont-golden-prague",
  // Raised to Gold on 2026-11-19 (user's call) with the rest of his life's
  // addresses: the House at the Minute (home 1889-1896), Sixt House (1888-89)
  // and the Three Kings (1896-1907) in Celetná, the Hrzán Palace there (his
  // parents' shop 1906-1912), the Generali Palace (his first job, 1907-08)
  // and Schönborn Palace (his flat in 1917).
  "dum-u-minuty",
  "sixtuv-dum",
  "dum-u-tri-kralu",
  "palac-hrzanu-celetna",
  "palac-generali",
  "schnborn-palace-embassy-of-the-us-1782396405461",
];
// Plus any 2 of his haunts: Café Louvre, Berta Fanta's salon in the House at
// the Stone Ram, and Hotel Evropa, where he read The Judgement in 1912.
// The Children of Prague (布拉格的孩子们, 2026-12-26): Prague in the First World
// War. Five places in town, then two groups: the memorials the old villages
// built for their own men (far apart, so any 2 of 4), and the legions and the
// wounded (any 3 of 7).
const WAR_CHILDREN_SLUGS = [
  "ulice-28-pluku", "praha-hlavni-nadrazi", "pomnik-praha-svym-viteznym-synum",
  "obelisk-prague-castle", "vitkov-national-memorial",
];
const WAR_CHILDREN_VILLAGES = [
  "pomnik-padlym-prvni-svetove-valky-stresovice", "kostel-nanebevzeti-panny-marie-klanovice",
  "pomnik-obetem-1-svetove-valky-zbraslav", "monument-to-the-legionnaires-fallen-in-the-world-war-1783377752694",
];
const WAR_CHILDREN_RETURNED = [
  "most-legii", "muzeum-ceskoslovenskych-legii", "armadni-muzeum-zizkov",
  "czechoslovak-legion-bank-palace-archa-1782602584041", "invalidovna-1782562891060",
  "galerie-josefa-sudka", "hasek-memorial",
];
const WAR_CHILDREN = ({ checkedSlugs = [] }) => {
  const had = (slugs) => slugs.filter((slug) => checkedSlugs.includes(slug)).length;
  return {
    current: had(WAR_CHILDREN_SLUGS) + Math.min(2, had(WAR_CHILDREN_VILLAGES)) + Math.min(3, had(WAR_CHILDREN_RETURNED)),
    target: WAR_CHILDREN_SLUGS.length + 5,
    slugs: WAR_CHILDREN_SLUGS,
    picks: [
      { need: 2, slugs: WAR_CHILDREN_VILLAGES, label: { en: "Memorials put up by the neighbours", cz: "Pomníky od sousedů", zh: "街坊立的碑", de: "Denkmäler der Nachbarn" } },
      { need: 3, slugs: WAR_CHILDREN_RETURNED, label: { en: "The legions and the wounded", cz: "Legie a ranění", zh: "军团与伤兵", de: "Die Legionen und die Verwundeten" } },
    ],
  };
};
// Made in Prague (布拉格制造, 2026-12-27): one old factory for each product. Six big
// names, then any 3 of 6 smaller or farther ones.
const FACTORY_SLUGS = [
  "koh-i-noor", "pragovka-art-district", "kolbenova", "ringhofferovy-zavody",
  "walter-praguecast-1783288126626", "forum-karlin",
];
const FACTORY_MORE = [
  "josef-inwald-glassworks-and-refinery-meetfactory-1783289159503", "dynamitka-bohnice",
  "plynarna-michle", "nuselska-mlekarna", "byvala-tovarna-janka", "cukrovar-vysocany",
];
const FACTORY_MORE_NEED = 3;
const FACTORIES = ({ checkedSlugs = [] }) => {
  const had = (slugs) => slugs.filter((slug) => checkedSlugs.includes(slug)).length;
  return {
    current: had(FACTORY_SLUGS) + Math.min(FACTORY_MORE_NEED, had(FACTORY_MORE)),
    target: FACTORY_SLUGS.length + FACTORY_MORE_NEED,
    slugs: FACTORY_SLUGS,
    picks: [{ need: FACTORY_MORE_NEED, slugs: FACTORY_MORE, label: { en: "From dynamite to smoked cheese", cz: "Od dynamitu po uzený sýr", zh: "从炸药到烟熏奶酪", de: "Vom Dynamit bis zum Räucherkäse" } }],
  };
};
const KAFKA_HAUNTS = ["palac-louvre", "dum-u-bileho-jednorozce", "hotel-evropa-1783748217364"];
const KAFKA_HAUNTS_NEED = 2;
const KAFKA = ({ checkedSlugs = [] }) => ({
  current: KAFKA_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length
    + Math.min(KAFKA_HAUNTS_NEED, KAFKA_HAUNTS.filter((slug) => checkedSlugs.includes(slug)).length),
  target: KAFKA_SLUGS.length + KAFKA_HAUNTS_NEED,
  slugs: KAFKA_SLUGS,
  picks: [{ need: KAFKA_HAUNTS_NEED, slugs: KAFKA_HAUNTS }],
});
// My Praguers Understand Me: Dvořák, Smetana, Mozart and Beethoven in Prague
// (Beethoven's lodging of 1796 added 2026-12-23, user's call).
const MUSIC_SLUGS = [
  "muzeum-antonina-dvoraka",
  "rudolfinum",
  "smetana-museum",
  "pomnik-bedricha-smetany",
  "national-theatre",
  "municipal-house",
  "vysehrad-cemetery",
  "bertramka-villa-1782603107689",
  "estates-theatre",
  "dum-u-zlateho-jednorozce-lazenska",
];
// Into Battle: the resistance at home from 1939 (students, clerks, a writer, the
// radio men). The paratroopers of 1942 are Operation Anthropoid, the rising of
// 1945 Barricades in May. Add new cards of the occupation when they fit (user, 2026-12-29).
const HOME_RESISTANCE_SLUGS = [
  "hlavkova-kolej",
  "svehlova-kolej",
  "pamatnik-opletala-a-sedlacka",
  "kampus-albertov",
  "kasarna-ruzyne",
  "palac-ymca",
  "ministerstvo-financi",
  "dum-casopisu-v-boj",
  "pomnik-hrdinum-jinonickeho-akcizu",
  "vila-vladislava-vancury",
  "svedske-velvyslanectvi",
  "petschek-palace-1782567720752",
  "pankrc-prison-1782564726175",
  "na-valech-1782498423159",
  "memorial-of-the-second-resistance-movement-1782425088643",
];
// Operation Anthropoid (1942): the landing, the people who hid them, the attack, the crypt, the Gestapo and the reprisals.
const ANTHROPOID_SLUGS = [
  "kostel-svateho-vaclava-nehvizdy",
  "pametni-deska-biskupcova-4",
  "pametni-deska-biskupcova-7",
  "heydrich-assassination-site",
  "divka-s-kolem",
  "cathedral-cyril-methodius",
  "petschek-palace-1782567720752",
  "-1782584125681",
  "pankrc-prison-1782564726175",
  "zamek-panenske-brezany",
];
// Celebrities in Your Wallet (user's idea, 2026-12-25): the six people on the
// Czech banknotes, in the order of value. Comenius is
// Bílek's group in front of the Bílek Villa, Emmy Destinn her bust on the
// Kaiserstein Palace, where she lived.
const BANKNOTE_SLUGS = [
  "monument-to-charles-iv-1783353104539",
  "komensky-se-louci-s-vlasti",
  "pomnik-bozeny-nemcove",
  "pomnik-frantiska-palackeho",
  "pametni-deska-emy-destinnove",
  "pamatnik-tg-masaryka",
];
// A Hundred Days of Constitution: Prague in 1848, from the meeting at the baths
// (11 March) to the surrender (17 June), in the order of the events.
const REVOLUTION_1848_SLUGS = [
  "dum-u-zlate-vahy",
  "hotel-ambassador-zlata-husa",
  "kostel-sv-vaclava-na-zderaze",
  "palac-zofin",
  "pomnik-frantiska-palackeho",
  "dum-u-zlateho-andela-celetna",
  "pomnik-sv-vaclava",
  "palac-pachtu-celetna",
  "national-library-czech-republic",
  "novomestska-radnice",
  "havlickovo-namesti",
];
// Barricades in May: the Prague Uprising of 5-9 May 1945. The radio and the
// command, then Pankrac, Nusle and Podoli, the Troja bridge, the Old Town, the graves.
const UPRISING_SLUGS = [
  "czech-radio-building-1782668063575",
  "busta-karla-kutlvasra",
  "statni-bezpecnost-bartolomejska",
  "husuv-sbor-vinohrady",
  "pankrc-prison-1782564726175",
  "obeti-6-kvetna",
  "pomnik-obetem-prazskeho-povstani-doudlebska",
  "pomnik-padlym-v-kvetnu-1945-michelska",
  "nedvedovo-namesti",
  "pomnik-ruske-osvobozenecke-armady-reporyje",
  "namesti-generala-kutlvasra",
  "stanice-metra-prazskeho-povstani",
  "socha-barikadniku",
  "pomnik-padlych-barikadniku",
  "most-barikadniku",
  "old-town-hall",
  "valecny-hrbitov-olsany",
];
// Prague Spring: 1968, the invasion and Jan Palach.
// Wenceslas Square's card was retired into its pack (2026-11-10); the museum
// and the Palach memorial on it stay.
const SPRING_SLUGS = [
  "czech-radio-building-1782668063575",
  "national-museum",
  "pomnik-marie-charouskove",
  "pamatnik-palacha-zajice",
  "pamatnik-jana-palacha-sousosi",
  "faculty-of-arts-uk",
  "olsanske-hrbitovy",
];
// Jingling Keys: the Velvet Revolution of November 1989.
const VELVET_SLUGS = [
  "kampus-albertov",
  "pamatnik-sametove-revoluce",
  "melantrich",
  "letn-plain-1782906159291",
  "lavicka-vaclava-havla",
  "srdce-pro-vaclava-havla",
  "kaple-sv-vaclava-vinohradsky-hrbitov",
];
// Behind the Iron Curtain: 1948, the show trials, the StB and the wall of John Lennon.
const IRON_CURTAIN_SLUGS = [
  "palac-goltz-kinskych",
  "stara-celnice",
  "memorial-to-the-victims-of-communism-1782565714871",
  "statni-bezpecnost-bartolomejska",
  "namesti-hrdinu",
  "pankrc-prison-1782564726175",
  "ruzyn-prison-1782570848316",
  "dablicky-hrbitov",
  "letna-park",
  "john-lennon-wall",
];
// Never Forget: the occupation and the Holocaust. The Pinkas Synagogue's
// walls of names, the station Winton's trains left from, the Gestapo HQ,
// and two places outside Prague (Lidice, Terezín), which make it the first
// "extreme" achievement (user's call, 2026-11-02).
// Eighty Thousand Names: the Holocaust in Prague (the id is older than the name).
const NEVER_FORGET_SLUGS = [
  "pinkas-synagogue", "praha-bubny-station", "pametni-deska-zidovskych-transportu", "ulice-nicholase-wintona", "hagibor", "praha-hlavni-nadrazi",
  "pamatnik-rozlouceni", "socha-nicholase-wintona", "koncentracni-tabor-terezin",
];
// Eighty-Two Children: Lidice, split out of the above on 2026-11-05.
const LIDICE_SLUGS = [
  "pamatnik-detskych-obeti-valky", "hromadny-hrob-lidice", "muzeum-pamatniku-lidice",
  "pamatnik-lidickych-zen-zena-s-ruzi", "lidice",
];
// Charles IV (user's list, 2026-11-02), in the order he founded them:
// Emmaus and Our Lady of the Snows (1347), the university (1348),
// Karlštejn (1348, outside Prague), the bridge (1357), the Hunger Wall
// (1360-62, added 2026-11-10) and his 1848 statue at the bridge's Old Town end.
const CHARLES_SLUGS = [
  "emmaus-monastery-1782494564055", "kostel-panny-marie-snezne", "karolinum",
  "karlstejn-castle", "charles-bridge", "hunger-wall-1782410203381",
  "monument-to-charles-iv-1783353104539",
];
// ── Helpers for the 2026-11-02 "how, when, what kind" achievements ──────
const ERA_LABELS = ["prehistory", "medieval", "early-modern", "national-revival", "world-wars", "communism"];
const STYLE_LABELS = ["romanesque", "gothic", "renaissance", "baroque", "classicism", "historicism",
  "art-nouveau", "cubism", "functionalism", "brutalism", "contemporary"];

// Namesakes: which saint a church card is dedicated to, read from its Czech
// name (St John of Nepomuk and St John the Baptist are two different saints;
// every church of Our Lady counts as one).
const SAINTS = [
  { key: "maria", rx: /panny marie|matky bozi|sv(\.|at[a-z]*) marie/, en: "Our Lady", cz: "Panna Maria", zh: "圣母", de: "Muttergottes" },
  { key: "vaclav", rx: /sv(\.|at[a-z]*) vaclava/, en: "St Wenceslas", cz: "sv. Václav", zh: "圣瓦茨拉夫", de: "hl. Wenzel" },
  { key: "jan_nepomuk", rx: /jana nepomuck/, en: "St John of Nepomuk", cz: "sv. Jan Nepomucký", zh: "圣约翰·内波穆克", de: "hl. Johannes von Nepomuk" },
  { key: "jan_krtitel", rx: /jana krtitele/, en: "St John the Baptist", cz: "sv. Jan Křtitel", zh: "施洗约翰", de: "hl. Johannes der Täufer" },
  { key: "petr_pavel", rx: /sv(\.|at[a-z]*) petra/, en: "St Peter (and Paul)", cz: "sv. Petr (a Pavel)", zh: "圣彼得（与圣保罗）", de: "hl. Petrus (und Paulus)" },
  { key: "jakub", rx: /sv(\.|at[a-z]*) jakuba/, en: "St James", cz: "sv. Jakub", zh: "圣雅各", de: "hl. Jakobus" },
  { key: "mikulas", rx: /sv(\.|at[a-z]*) mikulase/, en: "St Nicholas", cz: "sv. Mikuláš", zh: "圣尼古拉", de: "hl. Nikolaus" },
  { key: "anna", rx: /sv(\.|at[a-z]*) anny/, en: "St Anne", cz: "sv. Anna", zh: "圣安妮", de: "hl. Anna" },
  { key: "michael", rx: /sv(\.|at[a-z]*) michal|archandela michaela/, en: "St Michael", cz: "sv. Michael", zh: "圣米迦勒", de: "hl. Michael" },
  { key: "jiri", rx: /sv(\.|at[a-z]*) jiri/, en: "St George", cz: "sv. Jiří", zh: "圣乔治", de: "hl. Georg" },
  { key: "ludmila", rx: /sv(\.|at[a-z]*) ludmil/, en: "St Ludmila", cz: "sv. Ludmila", zh: "圣卢德米拉", de: "hl. Ludmila" },
  { key: "vojtech", rx: /sv(\.|at[a-z]*) vojtech/, en: "St Adalbert", cz: "sv. Vojtěch", zh: "圣沃伊捷赫", de: "hl. Adalbert" },
  { key: "prokop", rx: /sv(\.|at[a-z]*) prokop/, en: "St Procopius", cz: "sv. Prokop", zh: "圣普罗科普", de: "hl. Prokop" },
  { key: "martin", rx: /sv(\.|at[a-z]*) martin/, en: "St Martin", cz: "sv. Martin", zh: "圣马丁", de: "hl. Martin" },
  { key: "havel", rx: /sv(\.|at[a-z]*) havl/, en: "St Gall", cz: "sv. Havel", zh: "圣加卢斯", de: "hl. Gallus" },
  { key: "krize", rx: /sv(\.|at[a-z]*) kriz/, en: "the Holy Cross", cz: "sv. Kříž", zh: "圣十字", de: "Heiliges Kreuz" },
];
const fold = (s) => (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export function saintOf(location) {
  const name = fold(location.localizedNames?.cz || location.name);
  return SAINTS.find((s) => s.rx.test(name))?.key || null;
}
const SAINT_TARGET = 5;
function SAINT_PROGRESS({ saintCount = {} }) {
  const [key, n] = Object.entries(saintCount).sort((a, b) => b[1] - a[1])[0] || [];
  const saint = SAINTS.find((s) => s.key === key);
  return {
    current: n || 0,
    target: SAINT_TARGET,
    ...(saint ? { note: { en: saint.en, cz: saint.cz, zh: saint.zh, de: saint.de } } : {}),
  };
}

// A share of the city cards (Quarter Local, Half the City, The Last Mile).
const cityShare = (share) => ({ cityCheckins, cityTotal }) => ({
  current: cityCheckins || 0,
  target: Math.max(1, Math.ceil((cityTotal || 0) * share)),
});
const labelChecklist = (list) => ({ labelSet = [] }) => ({
  current: list.filter((l) => labelSet.includes(l)).length,
  target: list.length,
  labels: list.map((label) => ({ label, done: labelSet.includes(label) })),
});
const done = (p) => p.current >= p.target;

// Places plus label counts (New Faces in an Old Town, The Other Side of
// Prague): every listed place, and at least N cards of each listed label.
// Progress adds up the places done and each label count up to its target;
// `slugs` gives the place checklist, `counts` one small bar per label.
const placesAndLabels = (slugs, counts) => ({ checkedSlugs = [], labelCount = {} }) => {
  const placesDone = slugs.filter((slug) => checkedSlugs.includes(slug)).length;
  const bars = counts.map(([label, target]) => ({ label, current: labelCount[label] || 0, target }));
  return {
    current: placesDone + bars.reduce((n, b) => n + Math.min(b.current, b.target), 0),
    target: slugs.length + bars.reduce((n, b) => n + b.target, 0),
    slugs,
    counts: bars,
  };
};
const NEW_FACES = placesAndLabels(["dancing-house", "city-tower-prague"], [["contemporary", 15]]);
// The Coast of Bohemia: ten Waterbody cards, four of them required (user's
// list, 2026-11-04). Named after the coast Shakespeare gave landlocked
// Bohemia in The Winter's Tale.
const COAST_OF_BOHEMIA = placesAndLabels(
  ["rudolfuv-rybnik", "prokopske-jezirko", "hostiva-reservoir-1783430212752", "meandry-botice"],
  [["waterbody", 10]]);
const OTHER_SIDE = placesAndLabels(["haje", "dum-zelenohorska", "budova-centrotex"], [["brutalism", 5], ["communism", 5]]);

// Seven Bridges: the seven central Vltava bridges, a walk from Štefánik
// Bridge down to Palacký Bridge (user asked for the famous ones, nothing
// remote, about six or seven).
const BRIDGE_SLUGS = [
  "stefanikuv-most", "cechuv-most", "manesuv-most", "charles-bridge",
  "most-legii", "jiraskuv-most", "palackeho-most",
];
// City of a Hundred Spires (2026-11-17, the user's fifteen plus four of
// Claude's: Jindřišská, Dalibor, the St Nicholas bell tower and Žižkov): gates,
// belfries, water towers, lookouts and high-rises, all of them.
const TOWER_SLUGS = [
  "powder-tower", "staromestska-mostecka-vez", "malostranska-mostecka-vez", "jindrisska-vez",
  "dalibor-tower", "svatomikulasska-zvonice", "velka-jizni-vez-katedraly", "astronomicka-vez-klementina",
  "staromestska-vodarenska-vez", "malostranska-vodarenska-vez", "sitkova-water-tower", "novomlysnska-water-tower",
  "vodarenska-vez-letna", "michelska-vodarenska-vez", "maidens-castles-dvn-1783211067574", "petrin-tower",
  "zizkov-tv-tower", "grand-hotel-prague-towers", "city-tower-prague",
];
// Castaway: the four islands in the centre (Štvanice has no card yet). Kampa's
// own card was retired into its pack (2026-11-10, user's call), so any card on
// Kampa counts for it.
const ISLAND_SLUGS = ["strelecky-ostrov", "slovansky-ostrov", "detsky-ostrov"];
const KAMPA_SLUGS = [
  "museum-kampa-1782563427306", "liechtenstein-palace-on-kampa-1782495483416", "werichova-vila",
  "miminka-kampa", "certovka",
];
function CASTAWAY({ checkedSlugs = [] }) {
  const onKampa = KAMPA_SLUGS.some((slug) => checkedSlugs.includes(slug)) ? 1 : 0;
  return {
    current: ISLAND_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length + onKampa,
    target: ISLAND_SLUGS.length + 1,
    slugs: ISLAND_SLUGS,
    picks: [{ need: 1, slugs: KAMPA_SLUGS, label: { en: "Kampa", cz: "Kampa", zh: "坎帕岛", de: "Kampa" } }],
  };
}

// Trainspotter: seven railway stations (user's list, 2026-11-02).
const STATION_SLUGS = [
  "praha-hlavni-nadrazi", "masarykovo-nadrazi", "praha-holesovice-nadrazi", "smichovske-nadrazi",
  "praha-bubny-station", "praha-liben-nadrazi", "nadrazi-praha-podbaba",
];
// A share of one quarter's cards plus some places that must be among them
// (The Manchester of Prague: half of Smíchov, including the brewery, the
// distillery and the station). Progress adds the places done and the
// quarter's cards up to the share; the detail shows both.
const quarterShareWith = (quarter, share, slugs) => ({ checkedSlugs = [], quarterCount = {}, quarterTotal = {} }) => {
  const target = Math.max(1, Math.ceil((quarterTotal[quarter] || 0) * share));
  const have = quarterCount[quarter] || 0;
  return {
    current: slugs.filter((slug) => checkedSlugs.includes(slug)).length + Math.min(have, target),
    target: slugs.length + target,
    slugs,
    quarter: { name: quarter, current: have, target },
  };
};
const MANCHESTER = quarterShareWith("Smíchov", 0.5,
  ["staropramen-navstevnicke-centrum", "lihovar", "smichovske-nadrazi"]);

// Batch of 2026-11-02 evening (user's list, Claude's names where the user
// left them open): area shares with must-visit places, single-place easter
// eggs and the White Mountain trio.
const placesOnly = (slugs) => ({ checkedSlugs = [] }) => ({
  current: slugs.filter((slug) => checkedSlugs.includes(slug)).length,
  target: slugs.length,
  slugs,
});
// The Prokopské Valley's own card was retired into its pack (2026-11-10, user's
// call), so any card of the pack counts for the valley.
const PROKOP_VALLEY_SLUGS = PACKS.find((p) => p.slug === "prokopske-valley").members;
const WILD_PRAGUE_BASE = placesAndLabels(
  ["divoka-sarka", "krucifix-motol", "modranska-rokle", "viewpoint-dobeka-1782864480282", "rozhledna-cibulka"],
  [["nature", 25]]);
function WILD_PRAGUE(stats) {
  const base = WILD_PRAGUE_BASE(stats);
  const inValley = PROKOP_VALLEY_SLUGS.some((slug) => (stats.checkedSlugs || []).includes(slug)) ? 1 : 0;
  return {
    ...base,
    current: base.current + inValley,
    target: base.target + 1,
    picks: [{ need: 1, slugs: PROKOP_VALLEY_SLUGS, label: { en: "Prokopské Valley", cz: "Prokopské údolí", zh: "普罗科普斯克峡谷", de: "Prokoptal" } }],
  };
}
const ZIZKOV = quarterShareWith("Žižkov", 0.5, ["zizkov-tv-tower", "zizkov-horse-statue"]);
// Nusle: the valley's old nickname Jamrtál (Jammertal, valley of laments)
// comes from the Swedish guns of 1639 and 1648; the valley card is required
// next to the bridge so the name reads as that history, not as the bridge's
// sad reputation.
// Little Poland: half of the Bohnice cards, with the housing estate (its
// streets are named after Polish cities), the Krakov shopping centre (its
// card lies just over the line in Troja) and the psychiatric hospital, whose
// grounds host the Mezi ploty festival. User's idea, 2026-11-04.
const BOHNICE = quarterShareWith("Bohnice", 0.5, ["bohnice", "oc-krakov", "psychiatricka-nemocnice-bohnice"]);
// The Valley of Laments became a pack achievement on 2026-11-20 (user's call),
// when the one-point Nusle Valley card was retired into its pack.
const NUSLE_VALLEY_PACK = "nuselske-udoli";
const VYSEHRAD = quarterShareWith("Vyšehrad", 0.8, ["sousosi-premysl-a-libuse"]);
// The Spanish Synagogue's card was "josefov" until 2026-11-16, when the
// Josefov card pack took that slug.
const JOSEFOV = quarterShareWith("Josefov", 0.8, ["old-new-synagogue-1782601630704", "spanelska-synagoga"]);
// City of Silver: Kutná Hora and its four big sights (user's list, 2026-11-03).
const SILVER_CITY = placesOnly(["kutna-hora", "vlassky-dvur", "kostel-svate-barbory", "kostnice-sedlec", "sedlecky-klaster"]);
const PHO = placesOnly(["sapa-praha"]);
// The Ex: the Slovak Embassy, and the New Building of the National Museum,
// once the Federal Assembly, which voted Czechoslovakia out of existence on
// 25 November 1992 (user's idea, 2026-11-04; Silver for the second place).
// The statue of Štefánik, the Slovak among the founders, joined on 2026-12-27
// (user's call): the beginning of the marriage beside its end.
// To be linked to the Velvet Divorce event once the timeline gets there.
const THE_EX = placesOnly(["socha-milana-rastislava-stefanika", "velvyslanectvi-slovenske-republiky", "nova-budova-narodniho-muzea"]);
// Where Two Rivers Meet: the Berounka flows into the Vltava at Lahovice.
// One card, but out of the way, hence Silver (user's call, 2026-11-04).
const CONFLUENCE = placesOnly(["soutok-berounky-vltavy"]);
// From the Vltava to the Elbe: any two of four places on the Elbe (user's
// list and call, 2026-11-04: the point is the Elbe, so no stricter rule).
const ELBE_SLUGS = ["zamek-brandys-nad-labem", "melnik-stare-mesto", "zamek-melnik", "stara-boleslav"];
function ELBE({ checkedSlugs = [] }) {
  return { current: Math.min(2, ELBE_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length), target: 2, slugs: [], picks: [{ need: 2, slugs: ELBE_SLUGS }] };
}
// They Glow at Night: cards of Epic rarity or higher, Expedition included.
const GLOWING_RARITIES = ["epic", "mythic", "legend", "expedition", "secret"];
const glowingCount = ({ rarityCount = {} }) => GLOWING_RARITIES.reduce((n, r) => n + (rarityCount[r] || 0), 0);
// Highs and Lows: Teleček, the city's highest point (399 m), and Praha-Sedlec
// station on the Vltava, standing in for the lowest point (about 177 m, where
// the river leaves the city at Suchdol; there is no exact point). User's
// design, 2026-11-04.
const HIGHS_AND_LOWS = placesOnly(["telecek-nejvyssi-bod-prahy", "nadrazi-praha-sedlec"]);
const KUNRATICE_KING = placesOnly(["new-castle-ruins-near-kunratice-1783003399902"]);
const WHITE_MOUNTAIN = placesOnly([
  "mohyla-bile-hory", "hvezda-game-reserve",
  "the-pilgrimage-site-of-our-lady-of-victory-on-white-mountain-1783352113593",
]);

// No Tourists Here: cards in Prague 8-22, away from the visitors' centre
// (Prague 7, Letná and Holešovice, still sees plenty of them; user's call).
const OUTER_DISTRICT_CARDS = (districtCount) =>
  Object.entries(districtCount).filter(([d]) => +d.replace("Praha ", "") >= 8).reduce((n, [, c]) => n + c, 0);

// A number of cards in one quarter, some places among them (Troy Is Not in
// Greece: five Troja cards including the Trojan Horse).
const quarterCountWith = (quarter, count, slugs) => ({ checkedSlugs = [], quarterCount = {} }) => {
  const have = quarterCount[quarter] || 0;
  return {
    current: slugs.filter((slug) => checkedSlugs.includes(slug)).length + Math.min(have, count),
    target: slugs.length + count,
    slugs,
    quarter: { name: quarter, current: have, target: count },
  };
};
const TROJA = quarterCountWith("Troja", 5, ["trojsky-kun"]);
// Neutral Fan: both sides of the Prague derby (Slavia's Fortuna Arena,
// Sparta's epet ARENA), the O2 Arena and the Great Strahov Stadium.
const STADIUMS = placesOnly(["fortuna-arena", "epet-arena", "o2-arena", "strahov-stadium", "stadion-juliska", "dolicek", "stadion-viktoria-zizkov"]);
// The Fridge Magnet Four (冰箱贴四件套; the id keeps "trio"): the four sights nearly every visitor sees first.
const TOURIST_TRIO = placesOnly(["tyn-church", "astronomical-clock", "charles-bridge", "st-vitus-cathedral"]);
// A Good Place to Live: Říčany, first in the Czech quality-of-life index.
const RICANY = placesOnly(["ricany"]);
// St Ludmila's Veil: Beroun, Králův Dvůr and the castle at Tetín, where she was killed in 921.
const LUDMILA_VEIL = placesOnly(["beroun", "kraluv-dvur", "zricenina-hradu-tetin"]);
// Down the Vltava (一路向北; the user's first name 溯游北上 means upstream, but north of Prague the river flows north).
const DOWN_THE_VLTAVA = placesOnly(["zamek-stredoceskeho-muzea-roztoky", "roztoky-u-prahy", "levy-hradec", "libehrad",
  "kostel-nanebevzeti-p-marie-a-sv-vaclava-kralupy", "zamek-nelahozeves", "zamek-veltrusy"]);
// Eiffel's Little Brother (埃菲尔铁塔的弟弟): Petřín Tower and the funicular, plus the Rose Garden or the
// Mirror Maze (Bronze, 2026-11-04).
function LITTLE_EIFFEL({ checkedSlugs = [] }) {
  const must = ["petrin-tower", "lanova-draha-petrin"];
  const pick = ["ruzovy-sad-petrin", "mirror-maze-petrin"];
  return {
    current: must.filter((slug) => checkedSlugs.includes(slug)).length + (pick.some((slug) => checkedSlugs.includes(slug)) ? 1 : 0),
    target: 3,
    slugs: must,
    picks: [{ need: 1, slugs: pick }],
  };
}
// Two Horses: St Wenceslas on Wenceslas Square, and David Černý's version
// in the Lucerna passage, riding an upside-down dead horse.
const TWO_HORSES = placesOnly(["pomnik-sv-vaclava", "kino-lucerna"]);
// Starter Pack (新手村, Bronze): the five landmarks of Old Town Square, plus
// any four of the other fourteen cards on and right around it (within about
// 130 m of its centre; the next ring, Celetná and Melantrichova, is left
// out). Four, not ten, so one walk round the square does it (user's call,
// 2026-11-04).
const OLD_TOWN_SQUARE_MUST = ["tyn-church", "mariansky-sloup", "old-town-hall", "astronomical-clock", "pamatnik-jana-husa"];
const OLD_TOWN_SQUARE_SLUGS = [
  "27-krizu-staromestske-namesti", "palac-goltz-kinskych", "stone-bell-house",
  "dum-u-bileho-jednorozce", "storch-house", "dum-u-lazara", "schieruv-dum", "park-u-staromestskeho-namesti",
  "prazska-mestska-pojistovna", "dum-u-clovicku", "dum-zlaty-kriz", "kostel-sv-mikulase-stare-mesto",
  "dum-u-zlateho-slona", "dum-u-minuty",
];
function STARTING_ZONE({ checkedSlugs = [] }) {
  const must = OLD_TOWN_SQUARE_MUST.filter((slug) => checkedSlugs.includes(slug)).length;
  const n = OLD_TOWN_SQUARE_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length;
  return {
    current: must + Math.min(n, 4),
    target: OLD_TOWN_SQUARE_MUST.length + 4,
    slugs: OLD_TOWN_SQUARE_MUST,
    picks: [{ need: 4, slugs: OLD_TOWN_SQUARE_SLUGS }],
  };
}

// Batch of 2026-11-04 (user's ideas, names partly Claude's).
// Truth Prevails: the motto's story from Hus to the First Republic.
// Raised to Gold on 2026-11-04 (user's call: it is the national motto),
// following the motto's own story: Hus ("the truth of the Lord prevails"),
// the revival (its men and houses, Vyšehrad Cemetery where many of them lie)
// and the First Republic, which put it on the presidential standard in 1920
// (Masaryk, and Lány, where he died and is buried); 20 National Revival cards.
// Božena Němcová's statue on Slavonic Island added 2026-12-25 (user's idea).
const TRUTH_PREVAILS = placesAndLabels(
  ["pamatnik-jana-husa", "pomnik-frantiska-palackeho", "pomnik-josefa-jungmanna", "pomnik-bozeny-nemcove", "national-museum",
    "national-theatre", "vysehrad-cemetery", "pamatnik-tg-masaryka", "zamek-lany"],
  [["national-revival", 20]]);
// Alma Mater (2026-11-23, user's idea): Charles University across the city,
// an exception to packs being one walkable area, so an achievement instead.
// Every place on the list is required (Gold; user's call the same day, it was
// Silver with the Karolinum, the Faculty of Arts and Albertov plus any 6). Hlávka College (17 November 1939) is left out: it belongs to
// the Hlávka foundation and Czech Technical University runs it.
const CHARLES_UNI_MUST = ["karolinum", "faculty-of-arts-uk", "kampus-albertov"];
const CHARLES_UNI_SLUGS = [
  "hollar", "pravnicka-fakulta-uk-knihovna", "prvni-lekarska-fakulta-uk", "prirodovedecka-fakulta-uk",
  "mff-uk-ke-karlovu", "profesni-dum", "kampus-troja-uk", "pedagogicka-fakulta-uk",
  "husitska-teologicka-fakulta-uk", "ftvs-uk", "kampus-hybernska", "botanicka-zahrada-prf-uk",
  // Added the same day (user's call): the first home of Charles College (1366–83)
  // and the palace on Celetná the university has held since 1990.
  "dum-u-lazara", "millesimovsky-palac",
];
const CHARLES_UNI = placesOnly([...CHARLES_UNI_MUST, ...CHARLES_UNI_SLUGS]);
// Generalissimo: Wallenstein's palace in the Lesser Town and what belongs to it.
const WALLENSTEIN = placesOnly([
  "wallenstein-palace", "wallenstein-garden-1783750953785", "valdstejnska-jizdarna",
  "herkulova-fontana-valdstejnska-zahrada", "artificial-stalactite-wall-1783751377817",
]);
// AEIOU: the Habsburgs from Ferdinand I to Karl I, in order of time (Rudolf II
// has his own, Cabinet of Curiosities). All eight places in Prague, plus one
// of the two chateaux out of town: Konopiště (Franz Ferdinand) or Brandýs
// (Karl and Zita). The trip makes it Gold.
const HABSBURG_SLUGS = [
  "zpivajici-fontana", "queen-annes-summer-palace-1782584407663", "hvezda-game-reserve",
  "micovna-prazskeho-hradu", "new-royal-palace", "socha-marie-terezie",
  "kranners-fountain-1782495170501", "vejir-zofie-chotkove",
];
const HABSBURG_CHATEAUX = ["zamek-konopiste", "zamek-brandys-nad-labem"];
const HABSBURG = ({ checkedSlugs = [] }) => ({
  current: HABSBURG_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length
    + (HABSBURG_CHATEAUX.some((slug) => checkedSlugs.includes(slug)) ? 1 : 0),
  target: HABSBURG_SLUGS.length + 1,
  slugs: HABSBURG_SLUGS,
  picks: [{ need: 1, slugs: HABSBURG_CHATEAUX, label: { en: "The last heirs' chateaux", cz: "Zámky posledních následníků", zh: "末代皇储的城堡", de: "Die Schlösser der letzten Thronfolger" } }],
});
const RUDOLF = placesOnly([
  "new-royal-palace", "golden-lane", "jeleni-prikop", "rudolfova-stola", "rudolfuv-rybnik",
  "speculum-alchemiae", "tycho-brahe-kepler-monument",
]);
// Aula Regia: Zbraslav, where the Cistercian monastery (now the chateau)
// buried Wenceslas II. St James's church, where his remains are, is not
// required: it can only be entered with a ticket (user's call, 2026-11-04);
// its card still counts toward the 80%.
const ZBRASLAV = quarterShareWith("Zbraslav", 0.8, ["zbraslavsky-zamek"]);
// Amateur Geologist (地理爱好者; the id keeps Barrande): Barrandov is named after the geologist Joachim Barrande.
const BARRANDE = placesAndLabels(
  ["barrandovske-skaly", "brank-rock-cliff-1783427336440", "tramvajova-zastavka-geologicka",
    "podol-profile-1783209955360", "letensky-profil", "prazsky-zlom"],
  [["geology", 15]]);
const OLD_TOWN = quarterShareWith("Staré Město", 0.9, []);
const LESSER_TOWN = quarterShareWith("Malá Strana", 0.9, []);
// Virginia Creeper: one card on each of the city's ten hills. Each entry is
// a hill's cards, the first one the one shown while none is done.
const HILLS = [
  ["petrin-tower", "ruzovy-sad-petrin", "lanova-draha-petrin", "mirror-maze-petrin"],
  ["vitkov-national-memorial", "vinicni-svah-vitkov"],
  ["basilika-sv-petra-pavla", "vysehrad-cemetery", "rotunda-sv-martina", "kaple-sv-ludmily",
    "stare-purkrabstvi", "sousosi-premysl-a-libuse", "vysehrad-wall-walkway", "libusina-lazen",
    "kaple-panny-marie-sancovske", "taborska-brana", "cihelna-brana", "vysehrad-leopold-gate",
    "pracharna-goticky-sklep", "v-pevnosti-street-in-the-fortness-1783208618265", "brana-spicka",
    "nove-dekanstvi-vysehrad", "romansky-most-vysehrad"],
  ["vyhlidka-na-letne", "letn-plain-1782906159291", "letna-park", "letensky-zamecek",
    "letenske-jezirko", "the-letn-carousel--1783352292475"],
  ["dvn-hillfort-ruins-1783473947717", "maidens-castles-dvn-1783211067574"],
  ["geodeticka-vez-ladvi"],
  ["mohyla-bile-hory", "the-pilgrimage-site-of-our-lady-of-victory-on-white-mountain-1783352113593"],
  ["parukarka"],
  ["tyrsuv-vrch"],
  ["televizni-stredisko-kavci-hory", "residence-building-kav-hory-1782866857630"],
];
// Knight Errant: any three of eight great Bohemian castles (user's list,
// 2026-11-04; Točník and Žebrák share one card). Kost and Trosky belong to
// Paradise Found instead, so the two lists don't overlap.
const CASTLE_TOUR_SLUGS = [
  "karlstejn-castle", "krivoklat-castle", "zamek-konopiste", "hrad-cesky-sternberk",
  "bezdez-castle", "zamek-orlik", "zvikov-castle", "hrady-tocnik-a-zebrak",
];
// Paradise Found: any three of five places in the heart of the Bohemian
// Paradise (Český ráj); three is what a day trip without a car manages
// (user's call, 2026-11-04).
const PARADISE_SLUGS = ["hrad-trosky", "kost-castle", "hrad-valdstejn", "hruboskalsko", "zricenina-hradu-rotstejn"];
function PARADISE({ checkedSlugs = [] }) {
  return { current: Math.min(3, PARADISE_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length), target: 3, slugs: [], picks: [{ need: 3, slugs: PARADISE_SLUGS }] };
}
// City Villages (城中村, user's list, 2026-11-05): old village centres the city grew around.
const CITY_VILLAGE_SLUGS = [
  "stare-stodulky", "stara-hostivar", "stary-zlicin", "velka-chuchle", "old-hluboepy-town-1783210594463",
  "holyne", "lipence", "klukovice", "ujezd-nad-lesy", "sobin", "trebonice", "zadni-kopanina", "komorany",
  "cholupice", "sterboholy", "dolni-mecholupy", "tocna", "psnice-1783428724036", "benice-praha", "hostavice",
  "miskovice", "nedvezi-u-rican", "hajek-u-uhrinevsi", "kolovraty", "brezineves", "v-sedlci",
];
const CITY_VILLAGES_NEEDED = 12;
function CITY_VILLAGES({ checkedSlugs }) {
  const current = CITY_VILLAGE_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length;
  return { current: Math.min(CITY_VILLAGES_NEEDED, current), target: CITY_VILLAGES_NEEDED, slugs: [], picks: [{ need: CITY_VILLAGES_NEEDED, slugs: CITY_VILLAGE_SLUGS }] };
}
function CASTLE_TOUR({ checkedSlugs = [] }) {
  return { current: Math.min(3, CASTLE_TOUR_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length), target: 3, slugs: [], picks: [{ need: 3, slugs: CASTLE_TOUR_SLUGS }] };
}
// One place that must be done plus any one of the others (The Emperor's
// Spring: Karlovy Vary and one more in West Bohemia; Rose of the South:
// Český Krumlov and one more in South Bohemia). Two places, so a day trip
// without a car manages it (user's call, 2026-11-04).
const anchorPlusOne = (main, others) => ({ checkedSlugs = [] }) => ({
  current: (checkedSlugs.includes(main) ? 1 : 0) + (others.some((slug) => checkedSlugs.includes(slug)) ? 1 : 0),
  target: 2,
  slugs: [main],
  picks: [{ need: 1, slugs: others }],
});
const WEST_SPA = anchorPlusOne("karlovy-vary", ["loket-castle", "jachymov", "cheb", "cheb-castle"]);
const SOUTH_ROSE = anchorPlusOne("cesky-krumlov", [
  "hrad-rozmberk", "klaster-zlata-koruna", "zamek-hluboka-nad-vltavou", "ceske-budejovice", "trebon", "jindrichuv-hradec",
]);
// The Iron and Golden King: Otakar II's tomb in St Vitus, plus at least
// one castle or monastery and one town he founded or built (2026-11-04,
// user's design: the castle builder and the town founder). Only his own
// foundations: towns he merely made royal (Jihlava, Ústí) and Houska were
// tried and dropped (user's call). Vysoké Mýto is there as his statue's card.
const OTAKAR_CASTLES = ["bezdez-castle", "zvikov-castle", "klaster-zlata-koruna"];
const OTAKAR_TOWNS = ["ceske-budejovice", "pisek", "nymburk", "caslav", "socha-premysla-otakara-ii"];
function OTAKAR({ checkedSlugs = [] }) {
  const has = (list) => (list.some((slug) => checkedSlugs.includes(slug)) ? 1 : 0);
  return {
    current: (checkedSlugs.includes("st-vitus-cathedral") ? 1 : 0) + has(OTAKAR_CASTLES) + has(OTAKAR_TOWNS),
    target: 3,
    slugs: ["st-vitus-cathedral"],
    picks: [
      { need: 1, slugs: OTAKAR_CASTLES, label: { en: "Castles or monastery", cz: "Hrady nebo klášter", zh: "城堡或修道院", de: "Burgen oder Kloster" } },
      { need: 1, slugs: OTAKAR_TOWNS, label: { en: "Towns", cz: "Města", zh: "城市", de: "Städte" } },
    ],
  };
}
// Art Lover: the Barrandov Film Studios (film has no other card), one place
// for each other art, picked from a group (user's call, 2026-11-04: the
// achievement is about covering the arts, not a fixed list), plus 50 cards
// with either art label (one bar). The Mucha Museum is the old museum's
// card, not Savarin Palace (user's call).
const ART_GROUPS = [
  { slugs: ["mucha-museum", "veletrzni-palace", "museum-kampa-1782563427306", "klaster-sv-anezky-ceske", "dox-centre"],
    label: { en: "Galleries", cz: "Galerie", zh: "美术馆", de: "Galerien" } },
  { slugs: ["rudolfinum", "state-opera", "muzeum-antonina-dvoraka", "smetana-museum"],
    label: { en: "Music", cz: "Hudba", zh: "音乐", de: "Musik" } },
  { slugs: ["national-theatre", "estates-theatre"],
    label: { en: "Theatre", cz: "Divadlo", zh: "戏剧", de: "Theater" } },
  { slugs: ["kafka-rotating-head", "musoleum-david-cerny", "miminka-kampa", "curajici-postavy-david-cerny", "quo-vadis-trabant", "josef-manes-monument-1782932267279"],
    label: { en: "Sculpture", cz: "Sochařství", zh: "雕塑", de: "Bildhauerei" } },
];
function ART_PROGRESS({ checkedSlugs = [], artCount = 0 }) {
  const film = checkedSlugs.includes("filmove-ateliery-barrandov") ? 1 : 0;
  const groupsDone = ART_GROUPS.filter((g) => g.slugs.some((slug) => checkedSlugs.includes(slug))).length;
  return {
    current: film + groupsDone + Math.min(artCount, 50),
    target: 1 + ART_GROUPS.length + 50,
    slugs: ["filmove-ateliery-barrandov"],
    picks: ART_GROUPS.map((g) => ({ need: 1, slugs: g.slugs, label: g.label })),
    counts: [{ label: "sculpture|cultural", current: artCount, target: 50 }],
  };
}
function HILLS_PROGRESS({ checkedSlugs = [] }) {
  const slugs = HILLS.map((hill) => hill.find((slug) => checkedSlugs.includes(slug)) || hill[0]);
  return { current: slugs.filter((slug) => checkedSlugs.includes(slug)).length, target: HILLS.length, slugs };
}

const METRO_TERMINALS = ["nemocnice-motol", "depo-hostivar", "haje", "letňany", "cerny-most", "ikea-zlicin"];

// Castle Conqueror: these seven places plus 60% of the Hradčany cards.
// Progress counts the places done plus the Hradčany cards up to the 60%
// mark, so the bar only fills when both parts are complete.
const CASTLE_SLUGS = [
  "st-vitus-cathedral", "new-royal-palace", "old-royal-palace", "st-georges-basilica",
  "zpivajici-fontana", "strahov-monastery", "queen-annes-summer-palace-1782584407663",
];
const CASTLE_QUARTER = "Hradčany";
const CASTLE_QUARTER_SHARE = 0.6;
function CASTLE_PROGRESS({ checkedSlugs, quarterCount = {}, quarterTotal = {} }) {
  const places = CASTLE_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length;
  const qTarget = Math.max(1, Math.ceil((quarterTotal[CASTLE_QUARTER] || 0) * CASTLE_QUARTER_SHARE));
  const qCurrent = Math.min(quarterCount[CASTLE_QUARTER] || 0, qTarget);
  return {
    current: places + qCurrent,
    target: CASTLE_SLUGS.length + qTarget,
    slugs: CASTLE_SLUGS,
    quarter: { name: CASTLE_QUARTER, current: quarterCount[CASTLE_QUARTER] || 0, target: qTarget },
  };
}


// Card pack achievements (2026-11-13, user's list). Hitting the Streets: the
// packs that follow one street. Any 4 of them; a new street pack joins this
// list (user's call), the target stays at 4.
export const STREET_PACK_SLUGS = ["na-prikope", "narodni-trida", "evropska-trida", "plzenska-ulice", "ujezd", "mostecka", "vlasska", "nerudova", "jindrisska", "celetna", "parizska", "dlouha", "jungmannova"];
const STREET_PACKS_NEED = 4;
// La Dolce Vita (2026-11-18): both packs complete plus the embassy card.
const LITTLE_ITALY_PACKS = ["florenc", "vlasska"];
const ITALIAN_EMBASSY = "thun-hohenstejnsky-palac";
// Böhmische Dörfer (2026-11-18, the user's design): Czechs and Germans in
// Prague. The user's five places plus Claude's three (the State Opera, once the
// New German Theatre; the Slavonic House, once the German Casino; the Berlin
// Wall fragment), and the Poříčí pack, the 12th-century German settlement.
// Heydrich's sites were left out on purpose: they belong to Operation
// Anthropoid, and this one is about living side by side (user agreed).
const GERMAN_SLUGS = [
  "saxon-house-1782424496089", "slovansky-dum", "state-opera", "exilove-sidlo-spd-karlin", "maly-berlin", "socha-edvarda-benese",
  "lobkovick-palace-german-embassy-1782395580834", "quo-vadis-trabant",
  "fragment-berlinske-zdi-strasnice", "goethe-institut-prag",
];
const GERMAN_PACKS = ["porici"];
const packNames = (lang) => STREET_PACK_SLUGS
  .map((s) => PACKS.find((p) => p.slug === s))
  .map((p) => (lang === "en" ? p.name : p.localizedNames[lang] ?? p.name))
  .join(lang === "zh" ? "、" : ", ");
const packCount = (list) => (list || []).length;

export const ACHIEVEMENTS = [
  {
    id: "first_step",
    icon: "👣",
    name: "First Step",
    name_cz: "První krok",
    name_zh: "第一步",
    name_de: "Erster Schritt",
    flavor: "A journey of a thousand miles begins with a single card.",
    flavor_cz: "I cesta dlouhá tisíc mil začíná jedinou kartou.",
    flavor_zh: "千里之行，始于第一张卡。",
    flavor_de: "Auch die längste Reise beginnt mit einer einzigen Karte.",
    description: "Collect your first card.",
    description_cz: "Sesbírejte svou první kartu.",
    description_zh: "收集第一张卡。",
    description_de: "Sammle deine erste Karte.",
    difficulty: "easy",
    check: ({ totalCheckins }) => (totalCheckins || 0) >= 1,
    progress: ({ totalCheckins }) => ({ current: totalCheckins || 0, target: 1 }),
  },
  // Early Bronze steps (2026-11-04, user's call: new players got nothing
  // between their first card and the 54th).
  {
    id: "small_harvest",
    icon: "🧺",
    name: "A Small Harvest",
    name_cz: "Malá úroda",
    name_zh: "小有收获",
    name_de: "Eine kleine Ernte",
    flavor: "Ten cards in, and the deck is starting to feel heavy in your pocket.",
    flavor_cz: "Deset karet a balíček už začíná v kapse vážit.",
    flavor_zh: "十张卡片到手，口袋里的这副牌开始有点分量了。",
    flavor_de: "Zehn Karten, und der Stapel in deiner Tasche wird langsam schwer.",
    description: "Collect 10 cards.",
    description_cz: "Sesbírejte 10 karet.",
    description_zh: "收集10张卡片。",
    description_de: "Sammle 10 Karten.",
    difficulty: "easy",
    check: ({ totalCheckins }) => (totalCheckins || 0) >= 10,
    progress: ({ totalCheckins }) => ({ current: totalCheckins || 0, target: 10 }),
  },
  {
    id: "getting_the_hang",
    icon: "🧭",
    name: "Getting the Hang of It",
    name_cz: "Už to jde",
    name_zh: "渐入佳境",
    name_de: "Langsam wird's",
    flavor: "Twenty-five cards, and you've stopped checking the map every five minutes.",
    flavor_cz: "Pětadvacet karet a už se nedíváte do mapy každých pět minut.",
    flavor_zh: "二十五张卡片，你已经不用每五分钟看一次地图了。",
    flavor_de: "Fünfundzwanzig Karten, und du schaust nicht mehr alle fünf Minuten auf den Stadtplan.",
    description: "Collect 25 cards.",
    description_cz: "Sesbírejte 25 karet.",
    description_zh: "收集25张卡片。",
    description_de: "Sammle 25 Karten.",
    difficulty: "easy",
    check: ({ totalCheckins }) => (totalCheckins || 0) >= 25,
    progress: ({ totalCheckins }) => ({ current: totalCheckins || 0, target: 25 }),
  },
  {
    id: "tourist_trio",
    icon: "🧲",
    name: "The Fridge Magnet Four",
    name_cz: "Magnetky na lednici",
    name_zh: "冰箱贴四件套",
    name_de: "Die Kühlschrankmagnet-Vier",
    flavor: "Týn, the clock, the bridge, the cathedral: the four on every fridge magnet in town. Now you've seen the real ones.",
    flavor_cz: "Týn, orloj, most, katedrála: ta čtveřice z každé magnetky ve městě. Teď jste viděli i ty skutečné.",
    flavor_zh: "泰恩教堂、天文钟、查理大桥、圣维特大教堂，城里每块冰箱贴上都是这四样。现在你见过真的了。",
    flavor_de: "Týn, Uhr, Brücke, Dom: die vier auf jedem Kühlschrankmagneten der Stadt. Jetzt hast du die echten gesehen.",
    description: "Check in at the Church of Our Lady before Týn, the Astronomical Clock, Charles Bridge and St. Vitus Cathedral.",
    description_cz: "Přihlaste se v chrámu Matky Boží před Týnem, u orloje, na Karlově mostě a v katedrále svatého Víta.",
    description_zh: "打卡泰恩前的圣母教堂、天文钟、查理大桥和圣维特大教堂。",
    description_de: "Checke in der Teynkirche, an der Astronomischen Uhr, auf der Karlsbrücke und im Veitsdom ein.",
    difficulty: "easy",
    check: (stats) => done(TOURIST_TRIO(stats)),
    progress: TOURIST_TRIO,
  },
  {
    id: "starter_pack",
    icon: "🗺️",
    name: "Starter Pack",
    name_cz: "Startovní balíček",
    name_zh: "新手村",
    name_de: "Starterpaket",
    flavor: "Every adventurer in Prague starts here: a clock, a column, two spires, and a crowd that never leaves.",
    flavor_cz: "Každý pražský dobrodruh začíná tady: orloj, sloup, dvě věže a dav, který nikdy neodejde.",
    flavor_zh: "每个布拉格冒险者都从这里出发：一座钟、一根柱子、两座尖塔，还有永远散不去的人群。",
    flavor_de: "Jedes Prager Abenteuer beginnt hier: eine Uhr, eine Säule, zwei Türme und eine Menschenmenge, die nie nach Hause geht.",
    description: "Check in at the Church of Our Lady before Týn, the Marian Column, the Old Town Hall, the Astronomical Clock and the Jan Hus Monument, and at any 4 of the other 14 places on and around the square.",
    description_cz: "Přihlaste se v chrámu Matky Boží před Týnem, u Mariánského sloupu, na Staroměstské radnici, u orloje a u Pomníku mistra Jana Husa a na libovolných 4 z dalších 14 míst na náměstí a kolem něj.",
    description_zh: "打卡泰恩前的圣母教堂、圣母柱、老城市政厅、天文钟和扬·胡斯纪念碑，再在广场及周边的其余14个地点中任选4个打卡。",
    description_de: "Checke in der Teynkirche, an der Mariensäule, am Altstädter Rathaus, an der Astronomischen Uhr und am Jan-Hus-Denkmal ein, außerdem an 4 beliebigen der 14 übrigen Orte am und um den Platz.",
    difficulty: "easy",
    check: (stats) => done(STARTING_ZONE(stats)),
    progress: STARTING_ZONE,
  },
  {
    id: "both_banks",
    icon: "🌉",
    name: "Both Banks",
    name_cz: "Na obou březích",
    name_zh: "此岸彼岸",
    name_de: "Beide Ufer",
    flavor: "Castle side, Old Town side: you've stood on both, and the Vltava kept flowing in between.",
    flavor_cz: "Hradní strana, staroměstská strana: stáli jste na obou a Vltava mezi nimi klidně tekla dál.",
    flavor_zh: "城堡这边、老城那边，你都站过了，伏尔塔瓦河在中间照常流。",
    flavor_de: "Burgseite, Altstadtseite: Du hast auf beiden gestanden, und dazwischen floss einfach die Moldau weiter.",
    description: "Collect a card on each bank of the Vltava (cards on bridges and islands don't count).",
    description_cz: "Seberte kartu na každém břehu Vltavy (karty na mostech a ostrovech se nepočítají).",
    description_zh: "在伏尔塔瓦河两岸各收集一张卡片（桥上和岛上的卡片不算）。",
    description_de: "Sammle eine Karte an jedem Ufer der Moldau (Karten auf Brücken und Inseln zählen nicht).",
    difficulty: "easy",
    check: ({ banksVisited }) => (banksVisited || 0) >= 2,
    progress: ({ banksVisited }) => ({ current: banksVisited || 0, target: 2 }),
  },
  {
    id: "little_eiffel",
    icon: "🗼",
    name: "Eiffel's Little Brother",
    name_cz: "Mladší bratr Eiffelovky",
    name_zh: "埃菲尔铁塔的弟弟",
    name_de: "Eiffels kleiner Bruder",
    flavor: "A fifth of the height of the Eiffel Tower, but it stands on a hill.",
    flavor_cz: "Pětina výšky Eiffelovy věže, ale zato stojí na kopci.",
    flavor_zh: "只有埃菲尔铁塔的五分之一高，但人家站在山上。",
    flavor_de: "Ein Fünftel so hoch wie der Eiffelturm, aber dafür steht er auf einem Hügel.",
    description: "Check in at Petřín Observation Tower and the Petřín Funicular, and at the Petřín Rose Garden or the Mirror Maze.",
    description_cz: "Přihlaste se u Rozhledny na Petříně a u Lanové dráhy na Petřín a v Růžovém sadu nebo v Zrcadlovém bludišti.",
    description_zh: "打卡佩特任瞭望塔和佩特任缆车，再打卡佩特任玫瑰园或镜子迷宫中的一处。",
    description_de: "Checke am Aussichtsturm auf dem Petřín und an der Petřín-Standseilbahn ein, außerdem im Rosengarten auf dem Petřín oder im Spiegellabyrinth.",
    difficulty: "easy",
    check: (stats) => done(LITTLE_EIFFEL(stats)),
    progress: LITTLE_EIFFEL,
  },
  {
    id: "two_horses",
    icon: "🐴",
    name: "Two Horses",
    name_cz: "Dva koně",
    name_zh: "两匹马",
    name_de: "Zwei Pferde",
    flavor: "One rides proudly. The other hangs upside down.",
    flavor_cz: "Jeden hrdě cválá. Druhý visí hlavou dolů.",
    flavor_zh: "一匹威风凛凛，一匹倒挂着。",
    flavor_de: "Der eine reitet stolz. Der andere hängt kopfüber.",
    description: "Check in at the St. Wenceslas Statue and at Lucerna Palace.",
    description_cz: "Přihlaste se u Pomníku svatého Václava a v paláci Lucerna.",
    description_zh: "打卡圣瓦茨拉夫骑马雕像和卢采尔纳宫。",
    description_de: "Checke am Wenzelsdenkmal und im Lucerna-Palast ein.",
    difficulty: "easy",
    check: (stats) => done(TWO_HORSES(stats)),
    progress: TWO_HORSES,
  },
  {
    id: "see_you_tomorrow",
    icon: "🌅",
    name: "See You Tomorrow",
    name_cz: "Zítra zase",
    name_zh: "明天见",
    name_de: "Bis morgen",
    flavor: "You came back the next day. Prague noticed.",
    flavor_cz: "Druhý den jste se vrátili. Praha si toho všimla.",
    flavor_zh: "第二天你又来了，布拉格都看在眼里。",
    flavor_de: "Du bist am nächsten Tag wiedergekommen. Prag hat es bemerkt.",
    description: "Collect at least one new card on two days in a row (Prague time).",
    description_cz: "Seberte alespoň jednu novou kartu ve dvou po sobě jdoucích dnech (podle pražského času).",
    description_zh: "连续两天（布拉格时间）每天至少收集一张新卡片。",
    description_de: "Sammle an zwei aufeinanderfolgenden Tagen jeweils mindestens eine neue Karte (Prager Zeit).",
    difficulty: "easy",
    check: ({ longestStreak }) => (longestStreak || 0) >= 2,
    progress: ({ longestStreak }) => ({ current: Math.min(longestStreak || 0, 2), target: 2 }),
  },
  {
    id: "turning_the_page",
    icon: "📖",
    name: "Turning the Page",
    name_cz: "Obracíme list",
    name_zh: "翻开史书",
    name_de: "Umblättern",
    flavor: "The legends are behind you. Real history starts here.",
    flavor_cz: "Pověsti máte za sebou. Tady začínají skutečné dějiny.",
    flavor_zh: "传说翻过去了，真正的历史从这里开始。",
    flavor_de: "Die Sagen liegen hinter dir. Hier beginnt die echte Geschichte.",
    description: "Reach the second era of the History Timeline, reading on or jumping there from the contents.",
    description_cz: "Dostaňte se na Časové ose k druhému období, ať už čtením, nebo skokem z obsahu.",
    description_zh: "在历史时间线中读到第二个时代，顺着读下去或从目录跳过去都算。",
    description_de: "Erreiche die zweite Epoche der Stadtgeschichte, ob du weiterliest oder über das Inhaltsverzeichnis hinspringst.",
    difficulty: "easy",
    check: ({ historyEraReached }) => (historyEraReached || 0) >= 2,
    progress: ({ historyEraReached }) => ({ current: (historyEraReached || 0) >= 2 ? 1 : 0, target: 1 }),
  },
  {
    id: "know_the_area",
    icon: "🧭",
    name: "Know Your Way Around",
    name_cz: "Vyznám se tu",
    name_zh: "门儿清",
    name_de: "Hier kennst du dich aus",
    flavor: "A few tram stops, and you know the place inside out.",
    flavor_cz: "Pár zastávek tramvají a víte, kde co je.",
    flavor_zh: "几站电车的工夫，就把这片地方摸得门儿清。",
    flavor_de: "Ein paar Straßenbahnhaltestellen, und du kennst die Gegend in- und auswendig.",
    description: "Open the guides to 10 different districts or quarters and get to know their history and everyday life.",
    description_cz: "Otevřete průvodce k 10 různým obvodům nebo čtvrtím a poznejte jejich historii i všední život.",
    description_zh: "打开10个不同行政区或地籍区的简介，了解它们的历史和日常。",
    description_de: "Öffne die Gebietsführer zu 10 verschiedenen Bezirken oder Vierteln und lerne ihre Geschichte und ihren Alltag kennen.",
    difficulty: "easy",
    check: ({ areaGuidesRead }) => (areaGuidesRead || 0) >= 10,
    progress: ({ areaGuidesRead }) => ({ current: areaGuidesRead || 0, target: 10 }),
  },
  {
    id: "century",
    icon: "💯",
    name: "Prague Century",
    name_cz: "Pražské století",
    name_zh: "布拉格百景",
    name_de: "Prager Hundert",
    flavor: "A hundred stories, and Prague still has more.",
    flavor_cz: "Sto příběhů, a Praha jich má pořád víc.",
    flavor_zh: "一百个故事，布拉格还有更多。",
    flavor_de: "Hundert Geschichten, und Prag hat noch mehr auf Lager.",
    description: "Collect 100 cards.",
    description_cz: "Sesbírejte 100 karet.",
    description_zh: "收集100张卡片。",
    description_de: "Sammle 100 Karten.",
    difficulty: "hard",
    // Every card counts, user-added ones too (2026-11-04, user's call: no
    // more "preset locations"; was presetCheckins).
    check: ({ totalCheckins }) => (totalCheckins || 0) >= 100,
    progress: ({ totalCheckins }) => ({ current: totalCheckins || 0, target: 100 }),
  },
  {
    id: "subway_maniac",
    icon: "🚇",
    name: "Subway Surfer",
    name_cz: "Metró maniak",
    name_zh: "地铁跑酷",
    name_de: "Subway Surfer",
    flavor: "End of the line. Six times.",
    flavor_cz: "Konečná stanice. Šestkrát.",
    flavor_zh: "终点站，到了六次。",
    flavor_de: "Endstation. Sechsmal.",
    description:
      "Ride the metro to the end of all three lines and check in at all six terminal stations: Nemocnice Motol, Depo Hostivař, Háje, Letňany, Černý Most and Zličín.",
    description_cz:
      "Dojeďte metrem na konec všech tří linek a přihlaste se na všech šesti konečných stanicích: Nemocnice Motol, Depo Hostivař, Háje, Letňany, Černý Most a Zličín.",
    description_zh:
      "坐地铁到三条线路的尽头，在全部六个终点站打卡：Nemocnice Motol、Depo Hostivař、Háje、Letňany、Černý Most、Zličín。",
    description_de:
      "Fahre mit der Metro ans Ende aller drei Linien und checke an allen sechs Endstationen ein: Nemocnice Motol, Depo Hostivař, Háje, Letňany, Černý Most und Zličín.",
    difficulty: "hard",
    check: ({ checkedSlugs }) => METRO_TERMINALS.every((slug) => checkedSlugs.includes(slug)),
    progress: ({ checkedSlugs }) => ({
      current: METRO_TERMINALS.filter((slug) => checkedSlugs.includes(slug)).length,
      target: METRO_TERMINALS.length,
      slugs: METRO_TERMINALS,
    }),
  },
  {
    id: "southern-pole",
    icon: "🐧",
    name: "Why are there no penguins in southern pole?",
    name_cz: "Proč nejsou tučňáci na jižním pólu?",
    name_zh: "为什么南极没有企鹅？",
    name_de: "Warum gibt es am Südpol keine Pinguine?",
    flavor: "Prague has a South Pole. Nobody has told the penguins.",
    flavor_cz: "Praha má jižní pól. Tučňákům to zatím nikdo neřekl.",
    flavor_zh: "布拉格有个南极，只是没人通知企鹅。",
    flavor_de: "Prag hat einen Südpol. Den Pinguinen hat es nur keiner gesagt.",
    description: "Check in at the South Pole of Prague.",
    description_cz: "Přihlaste se na Jižním pólu Prahy.",
    description_zh: "打卡布拉格南极。",
    description_de: "Checke am Prager Südpol ein.",
    difficulty: "easy",
    check: ({ checkedSlugs }) => checkedSlugs.includes("jizni-pol-prahy"),
    progress: ({ checkedSlugs }) => ({
      current: checkedSlugs.includes("jizni-pol-prahy") ? 1 : 0,
      target: 1,
      slugs: ["jizni-pol-prahy"],
    }),
  },
  {
    id: "highs_and_lows",
    icon: "🏔️",
    name: "Highs and Lows",
    name_cz: "Nahoře i dole",
    name_zh: "跌宕起伏",
    name_de: "Höhen und Tiefen",
    flavor: "From a field at 399 metres to the river at about 177: all of Prague's ups and downs in two stops.",
    flavor_cz: "Z pole ve výšce 399 metrů k řece ve výšce asi 177: všechna pražská nahoru a dolů na dvou zastávkách.",
    flavor_zh: "从海拔399米的田野到约177米的河边，布拉格所有的起起落落，两站就走完了。",
    flavor_de: "Von einem Feld auf 399 Metern bis an den Fluss auf etwa 177: alle Höhen und Tiefen Prags in zwei Stationen.",
    description: "Check in at Teleček, the highest point of Prague, and at Praha-Sedlec station by the lowest. Prague has no exact lowest point: it lies roughly where the Vltava leaves the city at Suchdol, and the station stands for it.",
    description_cz: "Přihlaste se na Telečku, nejvyšším bodě Prahy, a na nádraží Praha-Sedlec u toho nejnižšího. Přesný nejnižší bod Praha nemá: leží zhruba tam, kde Vltava opouští město u Suchdola, a nádraží ho zastupuje.",
    description_zh: "打卡布拉格最高点泰莱切克，以及最低点附近的布拉格-塞德莱茨火车站。布拉格没有一个确切的最低点，它大致在伏尔塔瓦河流出城市的苏赫多尔一带，这座火车站就代表那里。",
    description_de: "Checke auf dem Teleček ein, dem höchsten Punkt Prags, und am Bahnhof Praha-Sedlec beim tiefsten. Prag hat keinen genauen tiefsten Punkt: Er liegt ungefähr dort, wo die Moldau bei Suchdol die Stadt verlässt, und der Bahnhof steht stellvertretend dafür.",
    difficulty: "medium",
    check: (stats) => done(HIGHS_AND_LOWS(stats)),
    progress: HIGHS_AND_LOWS,
  },
  {
    id: "bounty_hunter",
    icon: "🎯",
    name: "Bounty Hunter",
    name_cz: "Lovec odměn",
    name_zh: "赏金猎人",
    name_de: "Kopfgeldjäger",
    flavor: "No clues bought, no second guess, ten times the bounty.",
    flavor_cz: "Žádná koupená nápověda, žádný druhý pokus, desetinásobná odměna.",
    flavor_zh: "不买线索，一猜即中，十倍赏金。",
    flavor_de: "Kein Hinweis gekauft, kein zweiter Versuch, zehnfache Beute.",
    description: "Find a treasure on the Treasure Hunt page for 10x XP (the first press hits and no clue was bought).",
    description_cz: "Najděte poklad na stránce hledání pokladu za desetinásobek XP (trefa hned prvním stiskem, bez koupené nápovědy).",
    description_zh: "在寻宝页面找到宝藏，并获得10倍经验（第一次按下就猜中，且没有买过线索）。",
    description_de: "Finde auf der Schatzsuche-Seite einen Schatz für 10-fache XP (der erste Versuch trifft, und kein Hinweis wurde gekauft).",
    difficulty: "medium",
    check: ({ huntTenX }) => (huntTenX || 0) >= 1,
    progress: ({ huntTenX }) => ({ current: huntTenX || 0, target: 1 }),
  },
  {
    id: "half_the_city",
    icon: "🗺️",
    name: "Half the City",
    name_cz: "Půl města v kapse",
    name_zh: "半数囊中",
    name_de: "Die halbe Stadt",
    flavor: "Half of Prague in your pocket. The other half knows you're coming.",
    flavor_cz: "Půl Prahy v kapse. Ta druhá polovina už ví, že přijdete.",
    flavor_zh: "半个布拉格已经到手，另一半知道你要来了。",
    flavor_de: "Halb Prag in der Tasche. Die andere Hälfte weiß schon, dass du kommst.",
    description: "Collect half of the cards inside Prague (cards outside the city don't count). Once earned it stays, even when new cards are added.",
    description_cz: "Sesbírejte polovinu karet v Praze (karty mimo město se nepočítají). Jednou získaný úspěch zůstane, i když přibudou nové karty.",
    description_zh: "收集布拉格市内一半的地点卡片（城外的卡片不算）。一旦达成就永久保留，以后新增卡片也不会收回。",
    description_de: "Sammle die Hälfte der Karten innerhalb Prags (Karten außerhalb der Stadt zählen nicht). Einmal verdient, bleibt der Erfolg, auch wenn neue Karten hinzukommen.",
    difficulty: "extreme",
    // Achievements are stored once earned, so new cards never take it back.
    check: ({ cityCheckins, cityTotal }) => cityTotal > 0 && (cityCheckins || 0) * 2 >= cityTotal,
    progress: ({ cityCheckins, cityTotal }) => ({ current: cityCheckins || 0, target: Math.max(1, Math.ceil((cityTotal || 0) / 2)) }),
  },
  {
    id: "hradcany_conqueror",
    icon: "🏰",
    name: "Castle Conqueror",
    name_cz: "Dobyvatel hradu",
    name_zh: "城堡征服者",
    name_de: "Burgeroberer",
    flavor: "The castle has surrendered, and most of Hradčany with it.",
    flavor_cz: "Hrad se vzdal, a s ním většina Hradčan.",
    flavor_zh: "城堡投降了，城堡区也降了大半。",
    flavor_de: "Die Burg hat kapituliert und mit ihr der größte Teil von Hradčany.",
    description: "Check in at St Vitus Cathedral, the New Royal Palace, the Old Royal Palace, St George's Basilica, the Singing Fountain in the Royal Garden, Strahov Monastery and Queen Anne's Summer Palace, and collect at least 60% of the cards in Hradčany.",
    description_cz: "Přihlaste se v katedrále sv. Víta, Novém královském paláci, Starém královském paláci, bazilice sv. Jiří, u Zpívající fontány v Královské zahradě, ve Strahovském klášteře a Letohrádku královny Anny a sesbírejte alespoň 60 % karet na Hradčanech.",
    description_zh: "打卡圣维特大教堂、新皇宫、旧皇宫、圣乔治圣殿、皇家花园的歌唱喷泉、斯特拉霍夫修道院和安娜皇后夏宫，并且收集城堡区（Hradčany）至少60%的卡片。",
    description_de: "Checke im Veitsdom, im Neuen Königspalast, im Alten Königspalast, in der Georgsbasilika, an der Singenden Fontäne im Königsgarten, im Kloster Strahov und im Lustschloss der Königin Anna ein, und sammle mindestens 60 % der Karten in Hradčany.",
    difficulty: "hard",
    check: (stats) => {
      const p = CASTLE_PROGRESS(stats);
      return p.current >= p.target;
    },
    progress: (stats) => CASTLE_PROGRESS(stats),
  },
  {
    id: "out_of_town",
    icon: "🧳",
    name: "Out of Town",
    name_cz: "Za humna",
    name_zh: "出城去",
    name_de: "Raus aus der Stadt",
    flavor: "Prague is lovely. So is the rest of the country.",
    flavor_cz: "Praha je krásná. Zbytek země taky.",
    flavor_zh: "布拉格很好，城外也不赖。",
    flavor_de: "Prag ist schön. Der Rest des Landes auch.",
    description: "Collect one Expedition card (a place outside Prague).",
    description_cz: "Sesbírejte jednu kartu Výprava (místo mimo Prahu).",
    description_zh: "收集一张“远征”卡（布拉格以外的地点）。",
    description_de: "Sammle eine Expeditionskarte (ein Ort außerhalb Prags).",
    difficulty: "easy",
    check: ({ expeditionCheckins }) => (expeditionCheckins || 0) >= 1,
    progress: ({ expeditionCheckins }) => ({ current: expeditionCheckins || 0, target: 1 }),
  },
  {
    // Secret cards (rarityMap.js SECRET_SLUGS, 2026-11-15, user's idea): one
    // is enough. They are found only through the History Timeline, so this is
    // the reward for reading and then going there. Gold (user's call: Silver
    // paid too little for the trip; every one is far out, over 50 km).
    id: "by_the_book",
    icon: "📜",
    name: "By the Book",
    name_cz: "Podle knihy",
    name_zh: "按图索骥",
    name_de: "Wie im Buche",
    flavor: "Some places turn up only in the history books.",
    flavor_cz: "Některá místa najdete jen v dějepise.",
    flavor_zh: "有些地方，只在史书里才找得到。",
    flavor_de: "Manche Orte tauchen nur in den Geschichtsbüchern auf.",
    description: "Collect one Secret card (a place you can only find on the History page).",
    description_cz: "Sesbírejte jednu kartu Tajné (místo, které najdete jen na stránce Historie).",
    description_zh: "收集一张“秘藏”卡（只能在“城史”里找到的地点）。",
    description_de: "Sammle eine Geheimkarte (ein Ort, den du nur auf der Geschichtsseite findest).",
    difficulty: "hard",
    check: ({ secretCheckins }) => (secretCheckins || 0) >= 1,
    progress: ({ secretCheckins }) => ({ current: secretCheckins || 0, target: 1 }),
  },
  {
    id: "devout_believer",
    icon: "⛪",
    name: "God Be With You",
    name_cz: "Pánbůh s vámi",
    name_zh: "愿主保佑",
    name_de: "Grüß Gott",
    flavor: "Forty churches, and you still look up every time you walk in.",
    flavor_cz: "Čtyřicet kostelů, a pořád se pokaždé po vstupu podíváte nahoru.",
    flavor_zh: "四十座教堂，每次进门，你还是会抬头看。",
    flavor_de: "Vierzig Kirchen, und du schaust trotzdem jedes Mal nach oben, wenn du hineingehst.",
    description: "Collect 40 cards with the “church” label.",
    description_cz: "Sesbírejte 40 karet se štítkem „Kostel“.",
    description_zh: "收集40张带“教堂”标签的卡片。",
    description_de: "Sammle 40 Karten mit der Kategorie „Kirche & Dom“.",
    difficulty: "hard",
    check: ({ labelCount }) => (labelCount.church || 0) >= 40,
    progress: ({ labelCount }) => ({ current: labelCount.church || 0, target: 40, countsLabel: "church" }),
  },
  {
    id: "veni_vidi_vici",
    icon: "🏛️",
    name: "Veni, Vidi, Vici",
    name_cz: "Přišel jsem, viděl jsem, zvítězil jsem",
    name_zh: "我来，我见，我征服",
    name_de: "Veni, Vidi, Vici",
    flavor: "Every legend in the city, down to the last one.",
    flavor_cz: "Všechny legendy města, do jedné.",
    flavor_zh: "全城的传说，一个不落。",
    flavor_de: "Jede Legende der Stadt, bis zur letzten.",
    description: "Collect every Legendary card. Once earned it stays, even when new Legendary cards are added.",
    description_cz: "Sesbírejte všechny karty vzácnosti Legendární. Jednou získaný úspěch zůstane, i když přibudou nové.",
    description_zh: "收集所有“传说”稀有度的卡片。一旦达成就永久保留，以后新增传说卡也不会收回。",
    description_de: "Sammle alle legendären Karten. Einmal verdient, bleibt der Erfolg, auch wenn neue legendäre Karten hinzukommen.",
    difficulty: "extreme",
    // A new id would be cleaner, but nobody ever earned the old landmark
    // version (it needed exactly 14 landmark cards and only 12 existed).
    check: ({ checkedSlugs, legendSlugs = [] }) =>
      legendSlugs.length > 0 && legendSlugs.every((slug) => checkedSlugs.includes(slug)),
    progress: ({ checkedSlugs, legendSlugs = [] }) => ({
      current: legendSlugs.filter((slug) => checkedSlugs.includes(slug)).length,
      target: Math.max(1, legendSlugs.length),
      slugs: legendSlugs,
    }),
  },
  {
    id: "all_the_colours",
    icon: "🎨",
    name: "All the Colours",
    name_cz: "Všechny barvy",
    name_zh: "五颜六色",
    name_de: "Alle Farben",
    flavor: "White, blue, green, purple, red and gold: one of each.",
    flavor_cz: "Bílá, modrá, zelená, fialová, červená a zlatá: od každé jedna.",
    flavor_zh: "白、蓝、绿、紫、红、金，每种来一张。",
    flavor_de: "Weiß, Blau, Grün, Lila, Rot und Gold: von jeder eine.",
    description: "Collect at least one card of each city rarity: Common, Rare, Superior, Epic, Mythic and Legendary (Expedition doesn't count).",
    description_cz: "Sesbírejte alespoň jednu kartu od každé městské vzácnosti: Běžné, Vzácné, Výjimečné, Epické, Mýtické a Legendární (Výprava se nepočítá).",
    description_zh: "每种稀有度至少收集一张卡：常见、稀有、卓越、史诗、神话、传说（远征不算）。",
    description_de: "Sammle mindestens eine Karte jeder Stadt-Seltenheit: Häufig, Selten, Erlesen, Episch, Mythisch und Legendär (Expedition zählt nicht).",
    difficulty: "easy",
    check: ({ rarityCount = {} }) => CITY_RARITIES.every((r) => (rarityCount[r] || 0) > 0),
    progress: ({ rarityCount = {} }) => ({
      current: CITY_RARITIES.filter((r) => (rarityCount[r] || 0) > 0).length,
      target: CITY_RARITIES.length,
      rarities: CITY_RARITIES.map((r) => ({ rarity: r, done: (rarityCount[r] || 0) > 0 })),
    }),
  },
  {
    // Every card material (user's idea, 2026-11-16): the six city rarities,
    // the three Expedition frames (silver 60, amber 120, platinum 180 and up)
    // and Secret's obsidian, ten in all. The expedition steps go by the
    // card's XP, as the frame does (expeditionGem on the client).
    id: "jewel_box",
    icon: "💍",
    name: "Decked in Jewels",
    name_cz: "Samé drahokamy",
    name_zh: "珠光宝气",
    name_de: "Mit Juwelen behängt",
    flavor: "Silver, amber, platinum, obsidian: your album is turning into a jewellery box.",
    flavor_cz: "Stříbro, jantar, platina, obsidián: z vašeho alba se stává šperkovnice.",
    flavor_zh: "白银、琥珀、铂金、黑曜石……你的卡册快成首饰盒了。",
    flavor_de: "Silber, Bernstein, Platin, Obsidian: Dein Album wird langsam zur Schmuckschatulle.",
    description: "Collect at least one card of every rarity: the six city rarities, each of the three Expedition frames (silver, 60 XP; amber, 120 XP; platinum, 180 XP and up) and a Secret card.",
    description_cz: "Sesbírejte alespoň jednu kartu od každé vzácnosti: šest městských, každý ze tří rámů Výpravy (stříbrný, 60 XP; jantarový, 120 XP; platinový, 180 XP a víc) a kartu Tajné.",
    description_zh: "每种稀有度至少收集一张卡：城内六种稀有度，远征卡的三种卡框（白银，60经验；琥珀，120经验；铂金，180经验及以上），再加一张秘藏卡。",
    description_de: "Sammle mindestens eine Karte jeder Seltenheit: die sechs Stadt-Seltenheiten, jeden der drei Expeditionsrahmen (Silber, 60 XP; Bernstein, 120 XP; Platin, ab 180 XP) und eine Geheimkarte.",
    difficulty: "extreme",
    check: (stats) => jewelBoxItems(stats).every((it) => it.done),
    progress: (stats) => {
      const items = jewelBoxItems(stats);
      return { current: items.filter((it) => it.done).length, target: items.length, rarities: items };
    },
  },
  {
    id: "hidden_depths",
    icon: "🔮",
    name: "Hidden Depths",
    name_cz: "Tichá voda",
    name_zh: "深藏不露",
    name_de: "Verborgene Tiefen",
    flavor: "Mythic cards hide in the deepest corners of the city. You dug out twenty.",
    flavor_cz: "Mýtické karty se schovávají v nejhlubších koutech města. Vy jste jich vyhrabali dvacet.",
    flavor_zh: "神话卡总藏在城市最深的角落，你却挖出了二十张。",
    flavor_de: "Mythische Karten verstecken sich in den tiefsten Winkeln der Stadt. Du hast zwanzig ausgegraben.",
    description: "Collect 20 cards of Mythic rarity.",
    description_cz: "Sesbírejte 20 karet vzácnosti Mýtické.",
    description_zh: "收集20张“神话”稀有度的卡片。",
    description_de: "Sammle 20 Karten der Seltenheit Mythisch.",
    difficulty: "hard",
    check: ({ rarityCount = {} }) => (rarityCount.mythic || 0) >= 20,
    progress: ({ rarityCount = {} }) => ({ current: rarityCount.mythic || 0, target: 20, countsRarity: "mythic" }),
  },
  {
    id: "angel_in_white",
    icon: "🏥",
    name: "Doctor's Orders",
    name_cz: "Velká vizita",
    name_zh: "白衣天使",
    name_de: "Ärztliche Anordnung",
    flavor: "Nine hospitals, and luckily you only came for the card.",
    flavor_cz: "Devět nemocnic, a naštěstí jen kvůli kartě.",
    flavor_zh: "九家医院走了个遍，幸好只是来打卡的。",
    flavor_de: "Neun Krankenhäuser, und zum Glück warst du nur wegen der Karte da.",
    description: "Check in at nine Prague hospitals: Motol, Thomayer, the Podolí and Apolinář maternity hospitals, Na Františku, the Italian Hospital, the Sisters of Mercy of St Charles Borromeo, Bulovka and the Bohnice Psychiatric Hospital.",
    description_cz: "Přihlaste se v devíti pražských nemocnicích: Nemocnice Motol, Fakultní Thomayerova nemocnice, Porodnice Podolí, Porodnice Apolinář, Nemocnice Na Františku, Vlašský špitál, Nemocnice Milosrdných sester sv. Karla Boromejského, Fakultní nemocnice Bulovka a Psychiatrická nemocnice Bohnice.",
    description_zh: "打卡布拉格的九家医院：莫托尔大学医院、托马耶大学医院、波多利产科医院、阿波利纳日妇产医院、弗朗西斯医院、意大利医院、圣博罗梅乌仁慈姐妹医院、布洛夫卡大学医院和波赫尼采精神病院。",
    description_de: "Checke in neun Prager Krankenhäusern ein: Motol, Thomayer, die Geburtskliniken Podolí und Apolinář, Na Františku, das Italienische Krankenhaus, die Barmherzigen Schwestern vom hl. Karl Borromäus, Bulovka und die Psychiatrische Klinik Bohnice.",
    difficulty: "hard",
    check: ({ checkedSlugs }) => HOSPITAL_SLUGS.every((slug) => checkedSlugs.includes(slug)),
    progress: ({ checkedSlugs }) => ({
      current: HOSPITAL_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length,
      target: HOSPITAL_SLUGS.length,
      slugs: HOSPITAL_SLUGS,
    }),
  },
  {
    id: "top_of_the_class",
    icon: "🎓",
    name: "Straight-A Student",
    name_cz: "Premiant",
    name_zh: "学霸",
    name_de: "Klassenbester",
    flavor: "Nine schools and libraries, and not a single exam.",
    flavor_cz: "Devět škol a knihoven, a ani jedna zkouška.",
    flavor_zh: "九所学府走了一圈，一场考试都不用考。",
    flavor_de: "Neun Schulen und Bibliotheken, und keine einzige Prüfung.",
    description: "Check in at Albertov Campus, the Karolinum, the Czech Technical University, the National Technical Library, the House at the Lazarus, the Prague University of Economics and Business, the Czech University of Life Sciences, the Klementinum (National Library) and the Academy of Fine Arts.",
    description_cz: "Přihlaste se na místech Kampus Albertov, Karolinum, ČVUT v Praze, Národní technická knihovna, Dům U Lazara, Vysoká škola ekonomická v Praze, Česká zemědělská univerzita v Praze, Klementinum (Národní knihovna České republiky) a Akademie výtvarných umění v Praze.",
    description_zh: "打卡阿尔贝托夫校区、卡罗利努姆、布拉格捷克技术大学、国家技术图书馆、拉扎尔之家、布拉格经济大学、布拉格生命科学大学、克莱门特学院（捷克国家图书馆）和布拉格美术学院。",
    description_de: "Checke an diesen Orten ein: Campus Albertov, Karolinum, Tschechische Technische Universität, Nationale Technische Bibliothek, Haus zum Lazarus, Wirtschaftsuniversität Prag, Tschechische Agraruniversität, Klementinum (Nationalbibliothek) und Akademie der Bildenden Künste.",
    difficulty: "hard",
    check: ({ checkedSlugs }) => SCHOOL_SLUGS.every((slug) => checkedSlugs.includes(slug)),
    progress: ({ checkedSlugs }) => ({
      current: SCHOOL_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length,
      target: SCHOOL_SLUGS.length,
      slugs: SCHOOL_SLUGS,
    }),
  },
  {
    id: "spoilt_for_choice",
    icon: "⚡",
    name: "Spoilt for Choice",
    name_cz: "Kam se podívám",
    name_zh: "应接不暇",
    name_de: "Qual der Wahl",
    flavor: "Ten cards in five minutes. Some corners of Prague are just that crowded.",
    flavor_cz: "Deset karet za pět minut. Některé kouty Prahy jsou prostě tak nabité.",
    flavor_zh: "五分钟，十张卡。布拉格有些角落，就是这么挤。",
    flavor_de: "Zehn Karten in fünf Minuten. Manche Ecken Prags sind einfach so voll.",
    description: "Check in at 10 places within 5 minutes.",
    description_cz: "Přihlaste se na 10 místech během 5 minut.",
    description_zh: "在五分钟内打卡10个地点。",
    description_de: "Checke innerhalb von 5 Minuten an 10 Orten ein.",
    difficulty: "medium",
    check: ({ burst5min }) => (burst5min || 0) >= 10,
    progress: ({ burst5min }) => ({ current: burst5min || 0, target: 10 }),
  },
  {
    id: "local",
    icon: "🏠",
    name: "Local",
    name_cz: "Místňák",
    name_zh: "本地人",
    name_de: "Einheimischer",
    flavor: "Every card in one district. The neighbours have started to nod at you.",
    flavor_cz: "Všechny karty v jednom obvodu. Sousedé vás už začínají zdravit.",
    flavor_zh: "一个区的卡全收齐了，街坊邻居都开始跟你点头打招呼了。",
    flavor_de: "Jede Karte in einem Bezirk. Die Nachbarn nicken dir schon zu.",
    description: "Collect every card in any one of Prague's administrative districts (Prague 1 to 22).",
    description_cz: "Sesbírejte všechny karty v kterémkoli pražském správním obvodu (Praha 1 až 22).",
    description_zh: "收集布拉格任意一个行政区（布拉格1区到22区）的全部卡片。",
    description_de: "Sammle alle Karten in einem beliebigen Prager Verwaltungsbezirk (Prag 1 bis 22).",
    difficulty: "medium",
    check: (stats) => {
      const p = LOCAL_PROGRESS(stats);
      return p.target > 0 && p.current >= p.target;
    },
    progress: (stats) => LOCAL_PROGRESS(stats),
  },
  {
    id: "mind_the_window",
    icon: "🪟",
    name: "Mind the Window",
    name_cz: "Pozor na okna",
    name_zh: "别看窗户",
    name_de: "Vorsicht am Fenster",
    flavor: "Prague has an old tradition for settling disagreements.",
    flavor_cz: "Praha má na řešení sporů jednu starou tradici.",
    flavor_zh: "布拉格人解决分歧，有一个老传统。",
    flavor_de: "Prag hat eine alte Tradition, Meinungsverschiedenheiten beizulegen.",
    description: "Check in at the New Town Hall, the Old Royal Palace and the Slavata Obelisk.",
    description_cz: "Přihlaste se u Novoměstské radnice, Starého královského paláce a Slavatova obelisku.",
    description_zh: "打卡新城市政厅、旧皇宫和斯拉瓦塔方尖碑。",
    description_de: "Checke am Neustädter Rathaus, im Alten Königspalast und am Slavata-Obelisken ein.",
    difficulty: "easy",
    check: ({ checkedSlugs }) => WINDOW_SLUGS.every((slug) => checkedSlugs.includes(slug)),
    progress: ({ checkedSlugs }) => ({
      current: WINDOW_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length,
      target: WINDOW_SLUGS.length,
      slugs: WINDOW_SLUGS,
    }),
  },
  {
    id: "chalice_be_with_you",
    icon: "🍷",
    name: "May the Chalice Be With You",
    name_cz: "Kalich buď s tebou",
    name_zh: "圣杯与我同在",
    name_de: "Der Kelch sei mit dir",
    flavor: "From the pulpit of the Bethlehem Chapel to the rider on Vítkov hill, following the chalice all the way.",
    flavor_cz: "Od kazatelny Betlémské kaple až k jezdci na Vítkově, celou cestu za kalichem.",
    flavor_zh: "从伯利恒礼拜堂的讲坛，到维特科夫山上的骑士，一路追随圣杯。",
    flavor_de: "Von der Kanzel der Bethlehemskapelle bis zum Reiter auf dem Vítkov: immer dem Kelch nach.",
    description: "Check in at ten Hussite places: the Týn Church, the Jan Hus Monument, the Bethlehem Chapel, St Martin in the Wall, Our Lady of the Snows, the New Town Hall, the Jan Žižka Monument, the Church of the Sacred Heart on Jiřího z Poděbrad Square and the Hussite congregations in Vršovice and Vinohrady.",
    description_cz: "Přihlaste se na deseti husitských místech: Chrám Matky Boží před Týnem, Památník Jana Husa, Betlémská kaple, kostel sv. Martina ve zdi, kostel Panny Marie Sněžné, Novoměstská radnice, Pomník Jana Žižky, kostel Nejsvětějšího Srdce Páně na náměstí Jiřího z Poděbrad, Husův sbor ve Vršovicích a Husův sbor Vinohrady.",
    description_zh: "打卡十处胡斯派地点：泰恩前的圣母教堂、扬·胡斯纪念碑、伯利恒礼拜堂、墙中圣马丁教堂、雪地圣母教堂、新城市政厅、扬·杰式卡纪念像、伊日广场上的至圣耶稣圣心教堂，以及弗尔绍维采和维诺赫拉迪的胡斯集会堂。",
    description_de: "Checke an zehn hussitischen Orten ein: Teynkirche, Jan-Hus-Denkmal, Bethlehemskapelle, St. Martin in der Mauer, Maria Schnee, Neustädter Rathaus, Jan-Žižka-Denkmal, Herz-Jesu-Kirche am Platz Jiřího z Poděbrad sowie die hussitischen Gemeinden in Vršovice und Vinohrady.",
    difficulty: "hard",
    check: ({ checkedSlugs }) => CHALICE_SLUGS.every((slug) => checkedSlugs.includes(slug)),
    progress: ({ checkedSlugs }) => ({
      current: CHALICE_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length,
      target: CHALICE_SLUGS.length,
      slugs: CHALICE_SLUGS,
    }),
  },
  {
    id: "metamorphosis",
    icon: "🪲",
    name: "Metamorphosis",
    name_cz: "Proměna",
    name_zh: "变形记",
    name_de: "Die Verwandlung",
    flavor: "One morning you woke up to find yourself transformed into a Kafka fan.",
    flavor_cz: "Jednoho rána jste se probudili a zjistili, že jste se proměnili v obdivovatele Kafky.",
    flavor_zh: "一天早上醒来，你发现自己变成了一个卡夫卡迷。",
    flavor_de: "Als du eines Morgens aus unruhigen Träumen erwachtest, fandest du dich zu einem Kafka-Fan verwandelt.",
    description: "Check in at these 15 places: Kafka's House, House at the Minute, Sixt House, House at the Three Kings, Hrzán Palace (Celetná), Goltz-Kinský Palace, Generali Palace, the Workers' Accident Insurance Institute on Na Poříčí, Fairmont Golden Prague (former InterContinental), Schönborn Palace (Embassy of the U.S.), Golden Lane, Kafka Museum, Franz Kafka Statue, Kafka's Rotating Head (Quadrio) and New Jewish Cemetery, plus any 2 of his haunts: Louvre Palace (Café Louvre), House at the Stone Ram and Hotel Evropa.",
    description_cz: "Přihlaste se na těchto 15 místech: Kafkův dům, Dům U Minuty, Sixtův dům, Dům U Tří králů, Palác Hrzánů z Harasova, Palác Goltz-Kinských, Palác Generali, Dělnická úrazová pojišťovna Na Poříčí, Fairmont Golden Prague (bývalý InterContinental), Schönbornský palác (velvyslanectví USA), Zlatá ulička, Muzeum Franze Kafky, Socha Franze Kafky, Kafkova točící se hlava a Nový židovský hřbitov, a k tomu na libovolných 2 z jeho oblíbených míst: Palác Louvre (Café Louvre), Dům U Kamenného beránka a Hotel Evropa.",
    description_zh: "打卡以下15个地点：卡夫卡故居、一分钟之家、西克斯特之家、三王之家、赫尔赞宫（采列特纳街）、戈尔兹-金斯基宫、忠利宫、波日奇街的工人意外保险局、费尔蒙金色布拉格酒店（原洲际酒店）、舍恩博恩宫（美国大使馆）、黄金巷、卡夫卡博物馆、卡夫卡雕像、卡夫卡旋转头像和新犹太公墓，另外在他常去的3个地方中任选2个：卢浮宫咖啡馆、石羊之家和欧罗巴大饭店。",
    description_de: "Checke an diesen 15 Orten ein: Kafkas Haus, Haus zur Minute, Sixt-Haus, Haus zu den drei Königen, Palais Hrzán (Celetná), Palais Goltz-Kinsky, Palais Generali, Arbeiter-Unfall-Versicherungs-Anstalt in der Na Poříčí, Fairmont Golden Prague (ehemals InterContinental), Palais Schönborn (Botschaft der USA), Goldenes Gässchen, Kafka-Museum, Franz-Kafka-Denkmal, Kafkas rotierender Kopf (Quadrio) und Neuer Jüdischer Friedhof, außerdem an 2 beliebigen seiner Stammlokale: Palais Louvre (Café Louvre), Haus zum Steinernen Widder und Hotel Evropa.",
    difficulty: "hard",
    check: (stats) => done(KAFKA(stats)),
    progress: KAFKA,
  },
  {
    id: "prague_understands_me",
    icon: "🎼",
    name: "My Praguers Understand Me",
    name_cz: "Moji Pražané mi rozumějí",
    name_zh: "知音",
    name_de: "Meine Prager verstehen mich",
    flavor: "Mozart is said to have written, \"My Praguers understand me.\" Now you understand them too.",
    flavor_cz: "Mozart prý napsal: „Moji Pražané mi rozumějí.“ Teď rozumíte i vy jim.",
    flavor_zh: "相传莫扎特说过：“我的布拉格人懂我。”现在，你也懂他们了。",
    flavor_de: "Mozart soll geschrieben haben: „Meine Prager verstehen mich.“ Jetzt verstehst du sie auch.",
    description: "Check in at these 10 places: Antonín Dvořák Museum, Rudolfinum, Smetana Museum, Bedřich Smetana Monument, National Theatre, Municipal House, Vyšehrad Cemetery, Bertramka Villa, Estates Theatre and House at the Golden Unicorn (Beethoven's Lodging).",
    description_cz: "Přihlaste se na těchto 10 místech: Muzeum Antonína Dvořáka, Rudolfinum, Muzeum Bedřicha Smetany, Pomník Bedřicha Smetany, Národní divadlo, Obecní dům, Vyšehradský hřbitov, Bertramka, Stavovské divadlo a Dům U Zlatého jednorožce (Beethovenův pobyt).",
    description_zh: "打卡以下10个地点：安东宁·德沃夏克博物馆、鲁道夫音乐厅、斯美塔那博物馆、斯美塔那纪念像、国家剧院、布拉格市民会馆、维谢赫拉德公墓、贝尔特拉姆卡别墅、庄园剧院和金独角兽之家（贝多芬故居）。",
    description_de: "Checke an diesen 10 Orten ein: Antonín-Dvořák-Museum, Rudolfinum, Smetana-Museum, Bedřich-Smetana-Denkmal, Nationaltheater, Gemeindehaus, Vyšehrader Friedhof, Villa Bertramka, Ständetheater und Haus zum Goldenen Einhorn (Beethovens Quartier).",
    difficulty: "medium",
    check: ({ checkedSlugs }) => MUSIC_SLUGS.every((slug) => checkedSlugs.includes(slug)),
    progress: ({ checkedSlugs }) => ({
      current: MUSIC_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length,
      target: MUSIC_SLUGS.length,
      slugs: MUSIC_SLUGS,
    }),
  },
  {
    id: "children_of_prague",
    icon: "🎖️",
    name: "The Children of Prague",
    name_cz: "Pražské děti",
    name_zh: "布拉格的孩子们",
    name_de: "Die Prager Kinder",
    flavor: "They went off singing that they didn't know why. The city carved their names in stone.",
    flavor_cz: "Odcházeli s písní, že nevědí proč. Město vytesalo jejich jména do kamene.",
    flavor_zh: "他们唱着“不知道为什么”出征。后来，城市把他们的名字刻在了石头上。",
    flavor_de: "Sie zogen singend los und wussten nicht, warum. Die Stadt meißelte ihre Namen in Stein.",
    description: "Check in at these 5 places: 28th Regiment Street, Prague Main Station, the Monument to Prague's Victorious Sons, the Obelisk at Prague Castle and the Vítkov National Memorial. Add any 2 of the 4 local memorials in Střešovice, Klánovice, Zbraslav and Kunratice, and any 3 of these 7: Legion Bridge, Museum of the Czechoslovak Legions, Army Museum Žižkov, Palace Archa (Legion Bank), Invalidovna, Josef Sudek Gallery and Jaroslav Hašek Memorial.",
    description_cz: "Přihlaste se na těchto 5 místech: Ulice 28. pluku, Praha hlavní nádraží, Pomník Praha svým vítězným synům, Obelisk na Pražském hradě a Národní památník na Vítkově. K tomu na libovolných 2 ze 4 místních pomníků ve Střešovicích, Klánovicích, na Zbraslavi a v Kunraticích a na libovolných 3 z těchto 7 míst: Most Legií, Muzeum československých legií, Armádní muzeum Žižkov, Palác Archa (Legiobanka), Invalidovna, Galerie Josefa Sudka a Pamětní deska J. Haška.",
    description_zh: "打卡以下5个地点：第28团街、布拉格主火车站、布拉格献给胜利的儿子们纪念碑、布拉格城堡方尖碑和维特科夫国家纪念碑；再从什特雷绍维采、克拉诺维采、兹布拉斯拉夫和昆拉蒂采的4座当地纪念碑中任选2座，并从军团桥、捷克斯洛伐克军团博物馆、日什科夫军事博物馆、阿尔哈宫（军团银行大楼）、布拉格荣军院、约瑟夫·苏德克画廊和哈谢克纪念碑这7处中任选3处。",
    description_de: "Checke an diesen 5 Orten ein: Straße des 28. Regiments, Prager Hauptbahnhof, Denkmal „Prag seinen siegreichen Söhnen“, Obelisk auf der Prager Burg und Nationaldenkmal auf dem Vítkov. Dazu an 2 beliebigen der 4 örtlichen Denkmäler in Střešovice, Klánovice, Zbraslav und Kunratice und an 3 beliebigen dieser 7 Orte: Legionenbrücke, Museum der Tschechoslowakischen Legionen, Armeemuseum Žižkov, Palais Archa (Legiobank), Invalidenhaus, Josef-Sudek-Galerie und Jaroslav-Hašek-Denkmal.",
    difficulty: "hard",
    check: (stats) => done(WAR_CHILDREN(stats)),
    progress: WAR_CHILDREN,
  },
  {
    id: "into_battle",
    icon: "📰",
    name: "Into Battle",
    name_cz: "V boj",
    name_zh: "投入战斗",
    name_de: "In den Kampf",
    flavor: "They had a duplicator, a transmitter, and neighbours who kept quiet.",
    flavor_cz: "Měli cyklostyl, vysílačku a sousedy, kteří mlčeli.",
    flavor_zh: "他们有一台油印机、一部电台，和守口如瓶的邻居。",
    flavor_de: "Sie hatten einen Vervielfältiger, ein Funkgerät und Nachbarn, die schwiegen.",
    description: "Check in at these 15 places: Hlávka College, Švehla Dormitory, Opletal and Sedláček Memorial, Albertov Campus, Ruzyně Barracks, YMCA Palace, Ministry of Finance, Birthplace of the Magazine V boj, Monument to the Heroes of the Jinonice Excise House, Vladislav Vančura Villa, Swedish Embassy, Petschek Palace, Pankrác Prison, Czech Ministry of Defence Building and Memorial of the Second Resistance Movement.",
    description_cz: "Přihlaste se na těchto 15 místech: Hlávkova kolej, Švehlova kolej, Památník Jana Opletala a Václava Sedláčka, Kampus Albertov, Kasárna Ruzyně, Palác YMCA, Ministerstvo financí, Dům časopisu V boj, Pomník hrdinům z jinonického akcízu, Vila Vladislava Vančury, Švédské velvyslanectví, Petschkův palác, Vazební věznice Praha Pankrác, Budova Ministerstva obrany ČR a Památník obětí a vítězů druhého odboje na Klárově.",
    description_zh: "打卡以下15个地点：赫拉夫卡学生公寓、什韦赫拉学生公寓、奥普莱塔尔与塞德拉切克纪念碑、阿尔贝托夫校区、鲁济涅兵营、YMCA宫、财政部、《投入战斗》杂志诞生地、伊诺尼采关税站英雄纪念碑、瓦迪斯拉夫·万楚拉别墅、瑞典大使馆、佩切克宫(前布拉格盖世太保总部)、潘克拉茨监狱、捷克国防部大楼和二战抵抗运动纪念碑。",
    description_de: "Checke an diesen 15 Orten ein: Hlávka-Kolleg, Švehla-Studentenheim, Denkmal für Jan Opletal und Václav Sedláček, Campus Albertov, Kaserne Ruzyně, Palais YMCA, Finanzministerium, Geburtshaus der Zeitschrift V boj, Denkmal für die Helden des Akzisehauses Jinonice, Vladislav-Vančura-Villa, Schwedische Botschaft, Palais Petschek, Gefängnis Pankratz, Verteidigungsministerium und Denkmal des Zweiten Widerstands.",
    difficulty: "hard",
    check: ({ checkedSlugs }) => HOME_RESISTANCE_SLUGS.every((slug) => checkedSlugs.includes(slug)),
    progress: ({ checkedSlugs }) => ({
      current: HOME_RESISTANCE_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length,
      target: HOME_RESISTANCE_SLUGS.length,
      slugs: HOME_RESISTANCE_SLUGS,
    }),
  },
  {
    id: "operation_anthropoid",
    icon: "🪂",
    name: "Operation Anthropoid",
    name_cz: "Operace Anthropoid",
    name_zh: "类人猿行动",
    name_de: "Operation Anthropoid",
    flavor: "Seven paratroopers, one church crypt, and a story that must not be forgotten.",
    flavor_cz: "Sedm parašutistů, jedna kostelní krypta a příběh, na který se nesmí zapomenout.",
    flavor_zh: "七名伞兵，一座教堂的地下室，和一段不该被遗忘的故事。",
    flavor_de: "Sieben Fallschirmspringer, eine Kirchengruft und eine Geschichte, die nicht vergessen werden darf.",
    description: "Check in at these 10 places: Church of St Wenceslas in Nehvizdy, where the paratroopers first found help, Memorial Plaque at 4 Biskupcova Street and Memorial Plaque at 7 Biskupcova Street, for three families who took them in, Reinhard Heydrich Assassination Site, Girl with a Bicycle Memorial, for the fourteen-year-old who fetched a parachutist's bicycle, Cathedral of Saints Cyril and Methodius, Petschek Palace, Kobylisy Shooting Range, Pankrác Prison and Panenské Břežany Upper Castle, now a memorial, in the village where Heydrich lived.",
    description_cz: "Přihlaste se na těchto 10 místech: Kostel svatého Václava v Nehvizdech, kde parašutisté našli první pomoc, Pamětní deska v Biskupcově ulici 4 a Pamětní deska v Biskupcově ulici 7 na tři rodiny, které je ukryly, Místo atentátu na Heydricha, Dívka s kolem, památník čtrnáctileté dívky, která odvedla kolo jednoho z parašutistů, Katedrála sv. Cyrila a Metoděje, Petschkův palác, Památník protifašistického odboje Střelnice Kobylisy, Vazební věznice Praha Pankrác a Horní zámek Panenské Břežany, dnes památník, v obci, kde Heydrich bydlel.",
    description_zh: "打卡以下10个地点：伞兵最早得到帮助的内赫维兹迪圣瓦茨拉夫堂区教堂、纪念三户收留他们的人家的比斯库普佐瓦街4号纪念牌和7号纪念牌、海德里希暗杀地点、推自行车的女孩纪念碑（纪念替伞兵推走自行车的十四岁女孩）、圣西里尔与美多德大教堂、佩切克宫(前布拉格盖世太保总部)、科比利西射击场(反法西斯抵抗运动纪念碑)、潘克拉茨监狱和帕内内斯凯布热扎尼上城堡（今天的纪念馆，海德里希当年就住在这个村子里）。",
    description_de: "Checke an diesen 10 Orten ein: St.-Wenzels-Kirche in Nehvizdy, wo die Fallschirmspringer zuerst Hilfe fanden, Gedenktafel in der Biskupcova-Straße 4 und Gedenktafel in der Biskupcova-Straße 7 für drei Familien, die sie aufnahmen, Ort des Attentats auf Reinhard Heydrich, Denkmal Mädchen mit Fahrrad für die Vierzehnjährige, die das Fahrrad eines Fallschirmspringers holte, Kathedrale St. Kyrill und Method, Petschek-Palais, Schießplatz Kobylisy, Gefängnis Pankrác und Oberes Schloss Panenské Břežany, heute Gedenkstätte, in dem Dorf, in dem Heydrich wohnte.",
    difficulty: "hard",
    check: ({ checkedSlugs }) => ANTHROPOID_SLUGS.every((slug) => checkedSlugs.includes(slug)),
    progress: ({ checkedSlugs }) => ({
      current: ANTHROPOID_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length,
      target: ANTHROPOID_SLUGS.length,
      slugs: ANTHROPOID_SLUGS,
    }),
  },
  {
    id: "wallet_celebrities",
    icon: "👛",
    name: "Celebrities in Your Wallet",
    name_cz: "Celebrity v peněžence",
    name_zh: "钱包里的名人",
    name_de: "Promis im Portemonnaie",
    flavor: "Six faces, 8,800 crowns in all. Unfortunately you can't spend any of it.",
    flavor_cz: "Šest tváří, dohromady 8 800 korun. Utratit se z toho bohužel nedá nic.",
    flavor_zh: "六张脸，一共八千八百克朗。可惜一分也花不出去。",
    flavor_de: "Sechs Gesichter, zusammen 8.800 Kronen. Ausgeben kann man davon leider nichts.",
    description: "Find the six people on the Czech banknotes: Charles IV (100) at the Monument to Charles IV, Comenius (200) at Comenius Bids Farewell to His Homeland by the Bílek Villa, Božena Němcová (500) at her statue, František Palacký (1000) at the Palacký Monument, Emmy Destinn (2000) at her memorial bust on the Kaiserstein Palace and T. G. Masaryk (5000) at the T. G. Masaryk Memorial.",
    description_cz: "Najděte šest osobností z českých bankovek: Karla IV. (100) u Pomníku Karla IV., Komenského (200) u sousoší Komenský se loučí s vlastí před Bílkovou vilou, Boženu Němcovou (500) u jejího pomníku, Františka Palackého (1000) u Pomníku Františka Palackého, Emu Destinnovou (2000) u pamětní desky s bustou na Kaiserštejnském paláci a T. G. Masaryka (5000) u Památníku Tomáše Garrigua Masaryka.",
    description_zh: "找到捷克钞票上的六个人：查理四世（100）在查理四世纪念碑，夸美纽斯（200）在比尔克别墅前的群像《夸美纽斯告别祖国》，鲍日娜·聂姆佐娃（500）在她的铜像，帕拉茨基（1000）在帕拉茨基纪念碑，埃米·德斯汀（2000）在凯撒斯坦宫墙上的纪念胸像，马萨里克（5000）在托马斯·马萨里克纪念像。",
    description_de: "Finde die sechs Menschen auf den tschechischen Banknoten: Karl IV. (100) am Karl-IV.-Denkmal, Comenius (200) an der Figurengruppe Comenius nimmt Abschied von der Heimat vor der Bílek-Villa, Božena Němcová (500) an ihrem Denkmal, František Palacký (1000) am Palacký-Denkmal, Emmy Destinn (2000) an ihrer Büste am Palais Kaiserstein und T. G. Masaryk (5000) am T.-G.-Masaryk-Denkmal.",
    difficulty: "medium",
    check: ({ checkedSlugs }) => BANKNOTE_SLUGS.every((slug) => checkedSlugs.includes(slug)),
    progress: ({ checkedSlugs }) => ({
      current: BANKNOTE_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length,
      target: BANKNOTE_SLUGS.length,
      slugs: BANKNOTE_SLUGS,
    }),
  },
  {
    id: "hundred_days_of_constitution",
    icon: "📜",
    name: "A Hundred Days of Constitution",
    name_cz: "Sto dní konstituce",
    name_zh: "一百天的宪法",
    name_de: "Hundert Tage Konstitution",
    flavor: "In March 1848 Praguers met in the rain to ask for a constitution. About a hundred days later, the cannons replied.",
    flavor_cz: "V březnu 1848 se Pražané sešli v dešti, aby žádali o konstituci. Asi za sto dní jim odpověděla děla.",
    flavor_zh: "1848年3月，布拉格人冒着雨开会，要一部宪法。大约一百天以后，大炮答复了他们。",
    flavor_de: "Im März 1848 trafen sich die Prager im Regen, um eine Verfassung zu fordern. Etwa hundert Tage später antworteten die Kanonen.",
    description: "Check in at these 11 places of 1848: House at the Golden Scales (U Váhy Pub), Hotel Ambassador Zlatá Husa, Church of St. Wenceslas at Zderaz, Palác Žofín, Palacký Monument, House at the Golden Angel, St. Wenceslas Statue, Pachta Palace (New Mint), Klementinum, New Town Hall and Havlíčkovo náměstí.",
    description_cz: "Přihlaste se na těchto 11 místech roku 1848: Dům U Zlaté váhy (hostinec U Váhy), Hotel Ambassador Zlatá Husa, Kostel sv. Václava na Zderaze, Palác Žofín, Pomník Františka Palackého, Dům U Zlatého anděla, Pomník svatého Václava, Palác Pachtů z Rájova (Nová mincovna), Klementinum, Novoměstská radnice a Havlíčkovo náměstí.",
    description_zh: "打卡1848年的11个地点：金秤之家（U Váhy酒馆）、大使金鹅酒店、泽德拉兹圣瓦茨拉夫教堂、若菲因宫、帕拉茨基纪念碑、金天使之家、圣瓦茨拉夫骑马雕像、帕赫塔宫（新铸币厂）、克莱门特学院、新城市政厅和哈夫利切科广场。",
    description_de: "Checke an diesen 11 Orten des Jahres 1848 ein: Haus Zur Goldenen Waage (Gasthaus U Váhy), Hotel Ambassador Zlatá Husa, St. Wenzel am Zderaz, Palais Žofín, Palacký-Denkmal, Haus zum Goldenen Engel, St.-Wenzels-Denkmal, Palais Pachta (Neue Münze), Klementinum, Neustädter Rathaus und Havlíček-Platz.",
    difficulty: "hard",
    check: ({ checkedSlugs }) => REVOLUTION_1848_SLUGS.every((slug) => checkedSlugs.includes(slug)),
    progress: ({ checkedSlugs }) => ({
      current: REVOLUTION_1848_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length,
      target: REVOLUTION_1848_SLUGS.length,
      slugs: REVOLUTION_1848_SLUGS,
    }),
  },
  {
    id: "may_barricades",
    icon: "🧱",
    name: "Barricades in May",
    name_cz: "Květnové barikády",
    name_zh: "五月的街垒",
    name_de: "Barrikaden im Mai",
    flavor: "In May 1945, Praguers tore up the cobblestones and built barricades.",
    flavor_cz: "V květnu 1945 Pražané vytrhali dlažbu a postavili barikády.",
    flavor_zh: "1945年5月，布拉格人撬起路上的石块，筑起了街垒。",
    flavor_de: "Im Mai 1945 rissen die Prager das Kopfsteinpflaster auf und bauten Barrikaden.",
    description: "Check in at these 17 places: Czech Radio Building, Bust of Karel Kutlvašr, State Security (StB) Headquarters, Hussite Congregation Vinohrady, Pankrác Prison, Obětí 6. května Street, Memorial to the Victims of the Prague Uprising (Doudlebská), Memorial to the Fallen of May 1945 (Michelská), Nedvěd Square and Monument to the Fighters in the Prague May Uprising, Monument to the Russian Liberation Army, General Kutlvašr Square, Pražského povstání Metro Station, Monument to the Prague Barricade Fighters, Memorial to the Fallen of Barikádníků Bridge, Barikádníků Bridge, Old Town Hall and War Cemetery for the Victims of World War II.",
    description_cz: "Přihlaste se na těchto 17 místech: Český rozhlas, Busta Karla Kutlvašra, Sídlo Státní bezpečnosti (StB), Husův sbor Vinohrady, Vazební věznice Praha Pankrác, Ulice Obětí 6. května, Pomník obětem Pražského povstání (Doudlebská), Pomník padlým v květnu 1945 (Michelská), Nedvědovo náměstí a Pomník bojovníkům v pražském květnovém povstání, Pomník Ruské osvobozenecké armádě, Náměstí Generála Kutlvašra, Stanice metra Pražského povstání, Pomník pražských barikádníků, Pomník padlým v květnu 1945 u mostu Barikádníků, Most Barikádníků, Staroměstská radnice a Válečný hřbitov obětem 2. světové války.",
    description_zh: "打卡以下17个地点：捷克广播电台总部大楼、卡雷尔·库特尔瓦什尔胸像、国家安全局（StB）总部、维诺赫拉迪胡斯兄弟会、潘克拉茨监狱、5月6日遇难者街、布拉格起义遇难者纪念碑（杜德莱布斯卡街）、1945年5月阵亡者纪念碑（米赫莱街）、内德维德广场和布拉格五月起义战士纪念碑、俄罗斯解放军纪念碑、库特尔瓦什尔将军广场、布拉格起义地铁站、布拉格街垒战士纪念碑、街垒战士桥阵亡者纪念碑、街垒战士桥、老城市政厅和二战遇难者战争公墓。",
    description_de: "Checke an diesen 17 Orten ein: Gebäude des Tschechischen Rundfunks, Büste von Karel Kutlvašr, Hauptquartier der Staatssicherheit (StB), Hussitische Gemeinde Vinohrady, Gefängnis Pankratz, Straße der Opfer des 6. Mai, Denkmal für die Opfer des Prager Aufstands (Doudlebská), Denkmal für die Gefallenen vom Mai 1945 (Michelská), Nedvěd-Platz und Denkmal für die Kämpfer des Prager Maiaufstands, Denkmal der Russischen Befreiungsarmee, General-Kutlvašr-Platz, Metrostation Pražského povstání, Denkmal der Prager Barrikadenkämpfer, Denkmal für die Gefallenen an der Barikádníků-Brücke, Barikádníků-Brücke, Altstädter Rathaus und Kriegsfriedhof für die Opfer des Zweiten Weltkriegs.",
    difficulty: "hard",
    check: ({ checkedSlugs }) => UPRISING_SLUGS.every((slug) => checkedSlugs.includes(slug)),
    progress: ({ checkedSlugs }) => ({
      current: UPRISING_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length,
      target: UPRISING_SLUGS.length,
      slugs: UPRISING_SLUGS,
    }),
  },
  {
    id: "prague_spring",
    icon: "🌱",
    name: "Tanks and Spring",
    name_cz: "Tanky a jaro",
    name_zh: "坦克与春天",
    name_de: "Panzer und Frühling",
    flavor: "The spring was short. The tanks came in August.",
    flavor_cz: "Jaro bylo krátké. Tanky přijely v srpnu.",
    flavor_zh: "春天很短，八月，坦克就来了。",
    flavor_de: "Der Frühling war kurz. Im August kamen die Panzer.",
    description: "Check in at these 7 places: Czech Radio Building, National Museum, Memorial to Marie Charousková, Jan Palach and Jan Zajíc Memorial, Jan Palach Memorial — House of the Son and House of the Mother, Charles University Faculty of Arts and Olšany Cemeteries.",
    description_cz: "Přihlaste se na těchto 7 místech: Český rozhlas, Národní muzeum, Pomník Marie Charouskové, Památník Jana Palacha a Jana Zajíce, Památník Jana Palacha — sousoší Dům syna a Dům matky, Filozofická fakulta UK a Olšanské hřbitovy.",
    description_zh: "打卡以下7个地点：捷克广播电台总部大楼、国家博物馆、玛丽·哈鲁斯科娃纪念碑、帕拉赫与扎伊茨纪念碑、扬·帕拉赫纪念碑——子之家与母之家、查理大学文学系大楼和奥尔萨内公墓。",
    description_de: "Checke an diesen 7 Orten ein: Gebäude des Tschechischen Rundfunks, Nationalmuseum, Denkmal für Marie Charousková, Denkmal für Jan Palach und Jan Zajíc, Jan-Palach-Denkmal (Haus des Sohnes und Haus der Mutter), Philosophische Fakultät der Karlsuniversität und Olšaner Friedhöfe.",
    difficulty: "medium",
    check: ({ checkedSlugs }) => SPRING_SLUGS.every((slug) => checkedSlugs.includes(slug)),
    progress: ({ checkedSlugs }) => ({
      current: SPRING_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length,
      target: SPRING_SLUGS.length,
      slugs: SPRING_SLUGS,
    }),
  },
  {
    id: "jingling_keys",
    icon: "🔑",
    name: "Jingling Keys",
    name_cz: "Cinkání klíčů",
    name_zh: "钥匙叮当响",
    name_de: "Klirrende Schlüssel",
    flavor: "In November 1989, hundreds of thousands jingled their keys: time to go home.",
    flavor_cz: "V listopadu 1989 zacinkaly statisíce klíčů: je čas jít domů.",
    flavor_zh: "1989年11月，几十万人一起摇响钥匙：该走的，可以走了。",
    flavor_de: "Im November 1989 klimperten Hunderttausende mit ihren Schlüsseln: Zeit, nach Hause zu gehen.",
    description: "Check in at these 7 places: Albertov Campus, Velvet Revolution Memorial, Melantrich, Letná Plain, Václav Havel's Bench, Heart for Václav Havel and the Chapel of St. Wenceslas (Vinohrady Cemetery), where Havel is buried.",
    description_cz: "Přihlaste se na těchto 7 místech: Kampus Albertov, Památník sametové revoluce 17. listopadu 1989, Palác Hvězda (Melantrich), Letenská pláň, Lavička Václava Havla, Srdce pro Václava Havla a Kaple sv. Václava (Vinohradský hřbitov), kde je Havel pohřben.",
    description_zh: "打卡以下7个地点：阿尔贝托夫校区、天鹅绒革命纪念碑（1989年11月17日）、梅兰特里赫大楼（星辰宫）、莱特纳广场、瓦茨拉夫·哈维尔长椅、哈维尔之心和哈维尔长眠的圣瓦茨拉夫小教堂（维诺赫拉迪公墓）。",
    description_de: "Checke an diesen 7 Orten ein: Campus Albertov, Denkmal der Samtenen Revolution, Melantrich, Letná-Ebene, Václav-Havel-Bank, Herz für Václav Havel und Wenzelskapelle (Friedhof Vinohrady), wo Havel begraben liegt.",
    difficulty: "medium",
    check: ({ checkedSlugs }) => VELVET_SLUGS.every((slug) => checkedSlugs.includes(slug)),
    progress: ({ checkedSlugs }) => ({
      current: VELVET_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length,
      target: VELVET_SLUGS.length,
      slugs: VELVET_SLUGS,
    }),
  },
  {
    id: "behind_the_iron_curtain",
    icon: "⛓️",
    name: "Behind the Iron Curtain",
    name_cz: "Za železnou oponou",
    name_zh: "铁幕之下",
    name_de: "Hinter dem Eisernen Vorhang",
    flavor: "In those years some were locked up, and others wrote freedom on a wall.",
    flavor_cz: "V těch letech jedny zavírali do vězení a jiní psali svobodu na zeď.",
    flavor_zh: "那些年，有人被关进监狱，有人在墙上写下自由。",
    flavor_de: "In jenen Jahren wurden die einen eingesperrt, und die anderen schrieben Freiheit an eine Wand.",
    description: "Check in at these 10 places: Goltz-Kinský Palace, Old Customs House (Museum of Communism), Memorial to the Victims of Communism, State Security (StB) Headquarters, Heroes' Square and Milada Horáková Memorial, Pankrác Prison, Ruzyně Prison, Ďáblice Cemetery, Letná Prague Metronome and John Lennon Wall.",
    description_cz: "Přihlaste se na těchto 10 místech: Palác Goltz-Kinských, Stará celnice (Muzeum komunismu), Pomník obětem komunismu, Sídlo Státní bezpečnosti (StB), Náměstí Hrdinů a památník Milady Horákové, Vazební věznice Praha Pankrác, Vazební věznice Praha Ruzyně, Ďáblický hřbitov, Letenské Pražský metronom a Lennonova zeď.",
    description_zh: "打卡以下10个地点：戈尔兹-金斯基宫、老海关大楼(共产主义博物馆)、共产主义受害者纪念碑、国家安全局（StB）总部、英雄广场和米拉达·霍拉科娃博士纪念碑、潘克拉茨监狱、鲁济涅监狱、达布利采公墓、莱特纳节拍器和列侬墙。",
    description_de: "Checke an diesen 10 Orten ein: Palais Goltz-Kinsky, Altes Zollhaus (Museum des Kommunismus), Denkmal für die Opfer des Kommunismus, Zentrale der Staatssicherheit (StB), Platz der Helden und Milada-Horáková-Denkmal, Gefängnis Pankrác, Gefängnis Ruzyně, Friedhof Ďáblice, Metronom auf der Letná und John-Lennon-Mauer.",
    difficulty: "hard",
    check: ({ checkedSlugs }) => IRON_CURTAIN_SLUGS.every((slug) => checkedSlugs.includes(slug)),
    progress: ({ checkedSlugs }) => ({
      current: IRON_CURTAIN_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length,
      target: IRON_CURTAIN_SLUGS.length,
      slugs: IRON_CURTAIN_SLUGS,
    }),
  },
  {
    id: "never_forget",
    icon: "🕯️",
    name: "Eighty Thousand Names",
    name_cz: "Osmdesát tisíc jmen",
    name_zh: "八万个名字",
    name_de: "Achtzigtausend Namen",
    flavor: "Nearly 80,000 names on the walls of a synagogue, and the small station they left from. Remember them.",
    flavor_cz: "Téměř 80 000 jmen na zdech synagogy a malé nádraží, odkud odjížděli. Pamatujte na ně.",
    flavor_zh: "一座会堂墙上近八万个名字，一座他们离开时的小车站。记住他们。",
    flavor_de: "Fast 80.000 Namen an den Wänden einer Synagoge, und der kleine Bahnhof, von dem sie abfuhren. Erinnere dich an sie.",
    description: "Check in at these 9 places, one of them outside Prague: Pinkas Synagogue, Praha-Bubny Station, Memorial to the Jewish Transports, Nicholas Winton Street, Hagibor, Prague Main Station, Farewell Memorial, Nicholas Winton Statue and Terezín Concentration Camp.",
    description_cz: "Přihlaste se na těchto 9 místech, z nichž jedno je mimo Prahu: Pinkasova synagoga, nádraží Praha-Bubny, Pamětní deska židovských transportů, Ulice Nicholase Wintona, Hagibor, Praha hlavní nádraží, Památník rozloučení, Socha Nicholase Wintona a Koncentrační tábor Terezín.",
    description_zh: "打卡以下9个地点，其中一处在布拉格以外：平卡斯犹太会堂、布布尼车站、犹太人运送纪念牌、尼古拉斯·温顿街、哈吉博、布拉格主火车站、告别纪念碑、尼古拉斯·温顿雕像和特雷津集中营。",
    description_de: "Checke an diesen 9 Orten ein, einer davon außerhalb Prags: Pinkas-Synagoge, Bahnhof Praha-Bubny, Gedenktafel für die jüdischen Transporte, Nicholas-Winton-Straße, Hagibor, Prager Hauptbahnhof, Denkmal des Abschieds, Nicholas-Winton-Statue und Konzentrationslager Theresienstadt.",
    difficulty: "extreme",
    check: ({ checkedSlugs }) => NEVER_FORGET_SLUGS.every((slug) => checkedSlugs.includes(slug)),
    progress: ({ checkedSlugs }) => ({
      current: NEVER_FORGET_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length,
      target: NEVER_FORGET_SLUGS.length,
      slugs: NEVER_FORGET_SLUGS,
    }),
  },
  {
    id: "eighty_two_children",
    icon: "🌹",
    name: "Eighty-Two Children",
    name_cz: "Dvaaosmdesát dětí",
    name_zh: "八十二个孩子",
    name_de: "Zweiundachtzig Kinder",
    flavor: "On 10 June 1942 a village was wiped off the map. Eighty-two of its children never came home.",
    flavor_cz: "10. června 1942 zmizela z mapy jedna vesnice. Dvaaosmdesát jejích dětí se už nevrátilo domů.",
    flavor_zh: "1942年6月10日，一座村庄被从地图上抹去。村里八十二个孩子再也没有回家。",
    flavor_de: "Am 10. Juni 1942 wurde ein Dorf von der Landkarte getilgt. Zweiundachtzig seiner Kinder kamen nie nach Hause.",
    description: "Check in at these 5 places in Lidice, outside Prague: Memorial to the Child Victims of War, Mass Grave of the Lidice Men, Lidice Memorial Museum, Memorial to the Lidice Women (Woman with a Rose) and Lidice, the village built again after the war.",
    description_cz: "Přihlaste se na těchto 5 místech v Lidicích mimo Prahu: Památník dětských obětí války, Hromadný hrob zavražděných lidických mužů, Muzeum Památníku Lidice, Památník lidických žen (socha Žena s růží) a Lidice, obec znovu postavená po válce.",
    description_zh: "打卡布拉格以外利迪策的以下5个地点：二战儿童受难者纪念碑、利迪策遇难男性集体墓、利迪策纪念馆博物馆、利迪策妇女纪念碑（“持玫瑰的女人”雕像）和战后重建的村子利迪策。",
    description_de: "Checke an diesen 5 Orten in Lidice ein, außerhalb Prags: Denkmal für die Kinderopfer des Krieges, Massengrab der Männer von Lidice, Gedenkmuseum Lidice, Denkmal für die Frauen von Lidice (Frau mit Rose) und Lidice, das nach dem Krieg neu gebaute Dorf.",
    difficulty: "hard",
    check: ({ checkedSlugs }) => LIDICE_SLUGS.every((slug) => checkedSlugs.includes(slug)),
    progress: ({ checkedSlugs }) => ({
      current: LIDICE_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length,
      target: LIDICE_SLUGS.length,
      slugs: LIDICE_SLUGS,
    }),
  },
  {
    id: "charles_iv",
    icon: "👑",
    name: "Father of the Country",
    name_cz: "Otec vlasti",
    name_zh: "查理大帝",
    name_de: "Vater des Vaterlandes",
    flavor: "The old emperor on the 100-crown note? That's him.",
    flavor_cz: "Ten starý císař na stokorunové bankovce? To je on.",
    flavor_zh: "100克朗纸币上的那个老皇帝，就是他。",
    flavor_de: "Der alte Kaiser auf dem 100-Kronen-Schein? Das ist er.",
    description: "Check in at these 7 places, one of them outside Prague: Emmaus Monastery, Church of Our Lady of the Snows, Karolinum, Karlštejn Castle, Charles Bridge, Hunger Wall and Monument to Charles IV.",
    description_cz: "Přihlaste se na těchto 7 místech, z nichž jedno je mimo Prahu: Emauzské opatství, Kostel Panny Marie Sněžné, Karolinum, Hrad Karlštejn, Karlův most, Hladová zeď a Pomník Karla IV.",
    description_zh: "打卡以下7个地点，其中一处在布拉格以外：艾玛乌斯修道院、雪地圣母教堂、卡罗利努姆、卡尔什泰因城堡、查理大桥、饥饿之墙和查理四世纪念碑。",
    description_de: "Checke an diesen 7 Orten ein, einer davon außerhalb Prags: Emmauskloster, Kirche Maria Schnee, Karolinum, Burg Karlštejn, Karlsbrücke, Hungermauer und Denkmal Karls IV.",
    difficulty: "hard",
    check: ({ checkedSlugs }) => CHARLES_SLUGS.every((slug) => checkedSlugs.includes(slug)),
    progress: ({ checkedSlugs }) => ({
      current: CHARLES_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length,
      target: CHARLES_SLUGS.length,
      slugs: CHARLES_SLUGS,
    }),
  },
  {
    id: "early_bird",
    icon: "🐦",
    name: "Early Bird",
    name_cz: "Ranní ptáče",
    name_zh: "早起的鸟儿",
    name_de: "Frühaufsteher",
    flavor: "The early bird catches the card. Before seven, Prague is all yours.",
    flavor_cz: "Ranní ptáče dál doskáče. Před sedmou je Praha jen vaše.",
    flavor_zh: "早起的鸟儿有卡打。七点之前，布拉格是你一个人的。",
    flavor_de: "Der frühe Vogel fängt die Karte. Vor sieben gehört Prag ganz dir.",
    description: "Check in anywhere between 4:00 and 7:00 in the morning (Prague time). A late night out doesn't count.",
    description_cz: "Přihlaste se kdekoli mezi čtvrtou a sedmou ráno (pražského času). Ponocování se nepočítá.",
    description_zh: "在早上4点到7点之间（布拉格时间）打卡一次。熬夜到凌晨不算。",
    description_de: "Checke irgendwo zwischen 4:00 und 7:00 Uhr morgens ein (Prager Zeit). Eine durchfeierte Nacht zählt nicht.",
    difficulty: "medium",
    check: ({ earlyBird }) => (earlyBird || 0) >= 1,
    progress: ({ earlyBird }) => ({ current: earlyBird || 0, target: 1 }),
  },
  {
    id: "north_to_south",
    icon: "🧭",
    name: "From North to South",
    name_cz: "Ze severu na jih",
    name_zh: "南来北往",
    name_de: "Von Nord nach Süd",
    flavor: "North in the morning, south by the afternoon. Prague isn't that big after all.",
    flavor_cz: "Ráno na severu, odpoledne na jihu. Praha zas tak velká není.",
    flavor_zh: "早上在城北，下午在城南，布拉格也就这么大。",
    flavor_de: "Morgens im Norden, nachmittags im Süden. So groß ist Prag dann auch wieder nicht.",
    description: "On one day, check in at two places in Prague at least 15 km apart.",
    description_cz: "Během jednoho dne se přihlaste na dvou místech v Praze vzdálených od sebe alespoň 15 km.",
    description_zh: "在同一天里，打卡布拉格城内两个相距至少15公里的地点。",
    description_de: "Checke an einem Tag an zwei Orten in Prag ein, die mindestens 15 km auseinanderliegen.",
    difficulty: "medium",
    check: ({ dayMaxKm }) => (dayMaxKm || 0) >= 15,
    progress: ({ dayMaxKm }) => ({ current: Math.floor(dayMaxKm || 0), target: 15, unit: "km" }),
  },
  {
    id: "dropping_by",
    icon: "🚋",
    name: "Dropping By",
    name_cz: "Na návštěvě",
    name_zh: "串门儿",
    name_de: "Auf einen Sprung",
    flavor: "Five districts in one day. The postman would be proud.",
    flavor_cz: "Pět obvodů za jeden den. Pošťák by na vás byl hrdý.",
    flavor_zh: "一天串了五个区的门，比邮递员还勤快。",
    flavor_de: "Fünf Bezirke an einem Tag. Der Briefträger wäre stolz.",
    description: "On one day, check in in 5 different districts (Prague 1 to 22).",
    description_cz: "Během jednoho dne se přihlaste v 5 různých obvodech (Praha 1 až 22).",
    description_zh: "在同一天里，在5个不同的行政区（布拉格1区到22区）打卡。",
    description_de: "Checke an einem Tag in 5 verschiedenen Bezirken ein (Prag 1 bis 22).",
    difficulty: "medium",
    check: ({ dayMaxDistricts }) => (dayMaxDistricts || 0) >= 5,
    progress: ({ dayMaxDistricts }) => ({ current: dayMaxDistricts || 0, target: 5 }),
  },
  {
    id: "a_mere_twenty_two",
    icon: "🗺️",
    name: "A Mere Twenty-Two",
    name_cz: "Pouhých dvaadvacet",
    name_zh: "区区二十二",
    name_de: "Bloß zweiundzwanzig",
    flavor: "A mere twenty-two districts, and you missed none of them.",
    flavor_cz: "Pouhých dvaadvacet obvodů, a ani jeden jste nevynechali.",
    flavor_zh: "区区二十二个区，一个都没落下。",
    flavor_de: "Bloß zweiundzwanzig Bezirke, und du hast keinen ausgelassen.",
    description: "Check in at least once in each of the 22 districts (Prague 1 to 22).",
    description_cz: "Přihlaste se alespoň jednou v každém z 22 obvodů (Praha 1 až 22).",
    description_zh: "在布拉格1区到22区的每个区都至少打卡一次。",
    description_de: "Checke in jedem der 22 Bezirke mindestens einmal ein (Prag 1 bis 22).",
    difficulty: "extreme",
    check: ({ districtsVisited }) => (districtsVisited || 0) >= 22,
    progress: ({ districtsVisited }) => ({ current: districtsVisited || 0, target: 22 }),
  },
  {
    id: "time_traveller",
    icon: "⏳",
    name: "Time Traveller",
    name_cz: "Cestovatel časem",
    name_zh: "穿越时空",
    name_de: "Zeitreisender",
    flavor: "From the age of legends to the Iron Curtain: one card from each of six eras.",
    flavor_cz: "Od doby pověstí po železnou oponu: jedna karta z každé ze šesti epoch.",
    flavor_zh: "从传说时代到铁幕，六个时代，各留一张卡。",
    flavor_de: "Vom Zeitalter der Sagen bis zum Eisernen Vorhang: eine Karte aus jeder der sechs Epochen.",
    description: "Collect a card from each era: Prehistory, Middle Ages, Early Modern, National Revival, World Wars and Communism.",
    description_cz: "Sesbírejte kartu z každé epochy: pravěk, středověk, raný novověk, národní obrození, světové války a komunismus.",
    description_zh: "每个时代各收集一张卡：史前、中世纪、近代早期、民族复兴、世界大战和共产主义时期。",
    description_de: "Sammle eine Karte aus jeder Epoche: Vorgeschichte, Mittelalter, Frühe Neuzeit, Nationale Wiedergeburt, Weltkriege und Kommunismus.",
    difficulty: "medium",
    check: (stats) => done(labelChecklist(ERA_LABELS)(stats)),
    progress: labelChecklist(ERA_LABELS),
  },
  {
    id: "architect",
    icon: "📐",
    name: "Architect",
    name_cz: "Architekt",
    name_zh: "建筑学家",
    name_de: "Architekt",
    flavor: "Romanesque to Brutalism: eleven styles, and now you can tell them apart at a glance.",
    flavor_cz: "Od románského slohu po brutalismus: jedenáct slohů a teď je rozeznáte na první pohled.",
    flavor_zh: "从罗马式到粗野主义，十一种风格，你现在一眼就能认出来。",
    flavor_de: "Von Romanik bis Brutalismus: elf Stile, und jetzt erkennst du sie auf einen Blick.",
    description: "Collect a card in each of the 11 architectural styles, from Romanesque to Contemporary.",
    description_cz: "Sesbírejte kartu v každém z 11 architektonických slohů, od románského po současnou architekturu.",
    description_zh: "11种建筑风格各收集一张卡，从罗马式一直到当代建筑。",
    description_de: "Sammle eine Karte in jedem der 11 Baustile, von der Romanik bis zur zeitgenössischen Architektur.",
    difficulty: "hard",
    check: (stats) => done(labelChecklist(STYLE_LABELS)(stats)),
    progress: labelChecklist(STYLE_LABELS),
  },
  {
    id: "namesakes",
    icon: "⛪",
    name: "Namesakes",
    name_cz: "Jmenovci",
    name_zh: "撞名",
    name_de: "Namensvettern",
    flavor: "Five churches for the same saint. Does he ever get a day off?",
    flavor_cz: "Pět kostelů pro jednoho světce. Má vůbec někdy volno?",
    flavor_zh: "五座教堂供着同一位圣人，他忙得过来吗？",
    flavor_de: "Fünf Kirchen für denselben Heiligen. Hat der eigentlich nie frei?",
    description: "Check in at 5 churches dedicated to the same saint (or to Our Lady).",
    description_cz: "Přihlaste se v 5 kostelech zasvěcených stejnému světci (nebo Panně Marii).",
    description_zh: "打卡5座供奉同一位圣人（或圣母）的教堂。",
    description_de: "Checke an 5 Kirchen ein, die demselben Heiligen (oder der Muttergottes) geweiht sind.",
    difficulty: "medium",
    check: (stats) => done(SAINT_PROGRESS(stats)),
    progress: SAINT_PROGRESS,
  },
  {
    id: "never_give_up",
    icon: "💪",
    name: "Back on Your Feet",
    name_cz: "Kdo se nevzdá, vyhraje",
    name_zh: "屡败屡战",
    name_de: "Wieder auf den Beinen",
    flavor: "Missed once, pressed again, and found it.",
    flavor_cz: "Poprvé vedle, podruhé to sedlo.",
    flavor_zh: "第一下按错了，第二下照样按下去，找到了。",
    flavor_de: "Einmal daneben, nochmal gedrückt, gefunden.",
    description: "Find a treasure on the Treasure Hunt page after at least one wrong guess.",
    description_cz: "Najděte poklad na stránce hledání pokladu po alespoň jednom špatném tipu.",
    description_zh: "在寻宝中至少猜错一次之后，最终找到宝藏。",
    description_de: "Finde auf der Schatzsuche-Seite einen Schatz nach mindestens einem Fehlversuch.",
    difficulty: "medium",
    check: ({ huntComeback }) => (huntComeback || 0) >= 1,
    progress: ({ huntComeback }) => ({ current: huntComeback || 0, target: 1 }),
  },
  {
    id: "raiders",
    icon: "🗝️",
    name: "Raider of the Lost Cards",
    name_cz: "Dobyvatel ztracených karet",
    name_zh: "夺宝奇兵",
    name_de: "Jäger der verlorenen Karten",
    flavor: "Ten hunts, ten treasures brought home.",
    flavor_cz: "Deset honů na poklad, deset pokladů doma.",
    flavor_zh: "十次寻宝，十次满载而归。",
    flavor_de: "Zehn Jagden, zehn Schätze nach Hause gebracht.",
    description: "Find 10 treasures on the Treasure Hunt page.",
    description_cz: "Najděte 10 pokladů na stránce hledání pokladu.",
    description_zh: "在寻宝页面累计找到10次宝藏。",
    description_de: "Finde 10 Schätze auf der Schatzsuche-Seite.",
    difficulty: "hard",
    check: ({ huntFinds }) => (huntFinds || 0) >= 10,
    progress: ({ huntFinds }) => ({ current: huntFinds || 0, target: 10 }),
  },
  {
    id: "next_time",
    icon: "⌛",
    name: "Next Time, For Sure",
    name_cz: "Příště určitě",
    name_zh: "下次一定",
    name_de: "Nächstes Mal bestimmt",
    flavor: "No treasure this time. Lesson learned: Prague is bigger than it looks.",
    flavor_cz: "Tentokrát bez pokladu. Poučení: Praha je větší, než vypadá.",
    flavor_zh: "这次没找到宝藏。学到了：布拉格比看起来大。",
    flavor_de: "Diesmal kein Schatz. Lektion gelernt: Prag ist größer, als es aussieht.",
    description: "Let a treasure hunt run out of time without finding the treasure.",
    description_cz: "Nechte hledání pokladu vypršet, aniž byste poklad našli.",
    description_zh: "让一次寻宝超时，没有找到宝藏。",
    description_de: "Lass eine Schatzsuche ablaufen, ohne den Schatz zu finden.",
    difficulty: "easy",
    check: ({ huntTimedOut }) => !!huntTimedOut,
    progress: ({ huntTimedOut }) => ({ current: huntTimedOut ? 1 : 0, target: 1 }),
  },
  {
    id: "a_quarter",
    icon: "🥉",
    name: "Getting the Hang of It",
    name_cz: "Trochu se vyznám",
    name_zh: "略懂略懂",
    name_de: "Ein bisschen kenn ich mich aus",
    flavor: "A quarter of Prague collected. Ask you the way, and you can say: \"I know a little.\"",
    flavor_cz: "Čtvrtina Prahy sesbírána. Když se vás někdo zeptá na cestu, můžete říct: „Trochu se vyznám.“",
    flavor_zh: "布拉格收集了四分之一，有人问路，你可以说一句：“略懂略懂。”",
    flavor_de: "Ein Viertel von Prag gesammelt. Fragt dich jemand nach dem Weg, kannst du sagen: „Ein bisschen kenn ich mich aus.“",
    description: "Collect a quarter of the cards inside Prague (cards outside the city don't count).",
    description_cz: "Sesbírejte čtvrtinu karet v Praze (karty mimo město se nepočítají).",
    description_zh: "收集布拉格市内四分之一的卡片（城外的卡片不算）。",
    description_de: "Sammle ein Viertel der Karten innerhalb Prags (Karten außerhalb der Stadt zählen nicht).",
    difficulty: "hard",
    check: (stats) => (stats.cityTotal || 0) > 0 && done(cityShare(0.25)(stats)),
    progress: cityShare(0.25),
  },
  {
    id: "the_last_mile",
    icon: "🏁",
    name: "The Last Mile",
    name_cz: "Poslední kilometr",
    name_zh: "行百里者半八十",
    name_de: "Die letzte Meile",
    flavor: "Eighty per cent done. The last twenty is the real half of the journey.",
    flavor_cz: "Osmdesát procent hotovo. Zbylých dvacet je ta skutečná polovina cesty.",
    flavor_zh: "收集了八成，剩下的两成，才是真正的一半。",
    flavor_de: "Achtzig Prozent geschafft. Die letzten zwanzig sind die eigentliche Hälfte des Weges.",
    description: "Collect 80% of the cards inside Prague (cards outside the city don't count). Once earned it stays, even when new cards are added.",
    description_cz: "Sesbírejte 80 % karet v Praze (karty mimo město se nepočítají). Jednou získaný úspěch zůstane, i když přibudou nové karty.",
    description_zh: "收集布拉格市内80%的卡片（城外的卡片不算）。一旦达成就永久保留，以后新增卡片也不会收回。",
    description_de: "Sammle 80 % der Karten innerhalb Prags (Karten außerhalb der Stadt zählen nicht). Einmal verdient, bleibt der Erfolg, auch wenn neue Karten hinzukommen.",
    difficulty: "extreme",
    check: (stats) => (stats.cityTotal || 0) > 0 && done(cityShare(0.8)(stats)),
    progress: cityShare(0.8),
  },
  {
    id: "full_deck",
    icon: "🃏",
    name: "A Full Deck",
    name_cz: "Celý balíček",
    name_zh: "一沓扑克牌",
    name_de: "Ein volles Blatt",
    flavor: "Fifty-four cards: a full deck, jokers included.",
    flavor_cz: "Padesát čtyři karet: celý balíček i s žolíky.",
    flavor_zh: "54张，一副扑克牌，大小王都齐了。",
    flavor_de: "Vierundfünfzig Karten: ein volles Blatt, Joker inklusive.",
    description: "Collect 54 cards.",
    description_cz: "Sesbírejte 54 karet.",
    description_zh: "收集54张卡。",
    description_de: "Sammle 54 Karten.",
    difficulty: "easy",
    check: ({ totalCheckins }) => (totalCheckins || 0) >= 54,
    progress: ({ totalCheckins }) => ({ current: totalCheckins || 0, target: 54 }),
  },
  {
    id: "full_set",
    icon: "🎴",
    name: "Full Set",
    name_cz: "Kompletní sada",
    name_zh: "一套齐活",
    name_de: "Komplett",
    flavor: "One pack, not a card missing. The sticker album you never finished as a kid is finally avenged.",
    flavor_cz: "Jeden balíček a ani jedna karta nechybí. Album z dětství, které jste nikdy nedolepili, je konečně pomstěno.",
    flavor_zh: "一个卡包，一张不少。小时候没集齐的干脆面卡，这回总算补上了。",
    flavor_de: "Ein Paket, keine Karte fehlt. Das Stickeralbum, das du als Kind nie vollbekommen hast, ist endlich gerächt.",
    description: "Complete any card pack: collect every card in it.",
    description_cz: "Dokončete libovolný balíček karet: sesbírejte všechny jeho karty.",
    description_zh: "集齐任意一个卡包里的所有卡片。",
    description_de: "Vervollständige ein beliebiges Kartenpaket: Sammle jede Karte darin.",
    difficulty: "easy",
    check: ({ completedPackSlugs }) => packCount(completedPackSlugs) >= 1,
    progress: ({ completedPackSlugs }) => ({ current: packCount(completedPackSlugs), target: 1 }),
  },
  {
    id: "pack_rat",
    icon: "🛍️",
    name: "Pack Rat",
    name_cz: "Mistr rozbalování",
    name_zh: "拆包达人",
    name_de: "Sammelwut",
    flavor: "Ten packs torn open. Foil all over the floor, and every card in them yours.",
    flavor_cz: "Deset roztržených balíčků. Fólie po celé podlaze a všechny karty vaše.",
    flavor_zh: "撕开了十个卡包，满地都是锡纸，卡全归你。",
    flavor_de: "Zehn Pakete aufgerissen. Überall Folie auf dem Boden, und jede Karte darin gehört dir.",
    description: `Open 10 card packs (collect at least ${PACK_UNLOCK_AT} cards in each).`,
    description_cz: `Otevřete 10 balíčků karet (v každém sesbírejte aspoň ${PACK_UNLOCK_AT} karty).`,
    description_zh: `拆开10个卡包（每个卡包至少收集${PACK_UNLOCK_AT}张卡）。`,
    description_de: `Öffne 10 Kartenpakete (sammle in jedem mindestens ${PACK_UNLOCK_AT} Karten).`,
    difficulty: "medium",
    check: ({ openedPackSlugs }) => packCount(openedPackSlugs) >= 10,
    progress: ({ openedPackSlugs }) => ({ current: packCount(openedPackSlugs), target: 10 }),
  },
  {
    id: "collectors_album",
    icon: "📒",
    name: "Collector's Album",
    name_cz: "Sběratelské album",
    name_zh: "卡包收藏家",
    name_de: "Sammelalbum",
    flavor: "Five packs complete. Your album is starting to look like a map of Prague.",
    flavor_cz: "Pět kompletních balíčků. Vaše album začíná vypadat jako mapa Prahy.",
    flavor_zh: "集齐了五个卡包，你的卡册开始像一张布拉格地图了。",
    flavor_de: "Fünf Pakete komplett. Dein Album sieht langsam aus wie ein Stadtplan von Prag.",
    description: "Complete 5 card packs.",
    description_cz: "Dokončete 5 balíčků karet.",
    description_zh: "集齐5个卡包。",
    description_de: "Vervollständige 5 Kartenpakete.",
    difficulty: "hard",
    check: ({ completedPackSlugs }) => packCount(completedPackSlugs) >= 5,
    progress: ({ completedPackSlugs }) => ({ current: packCount(completedPackSlugs), target: 5 }),
  },
  {
    id: "hitting_the_streets",
    icon: "👟",
    name: "Hitting the Streets",
    name_cz: "Courání po ulicích",
    name_zh: "压马路",
    name_de: "Pflastertreter",
    flavor: "Four whole streets, every façade on both sides. Your shoes have opinions about it.",
    flavor_cz: "Čtyři celé ulice, každá fasáda po obou stranách. Vaše boty by k tomu měly co říct.",
    flavor_zh: "四条街，两边的每栋楼都没放过。你的鞋对此有话要说。",
    flavor_de: "Vier ganze Straßen, jede Fassade auf beiden Seiten. Deine Schuhe haben dazu eine Meinung.",
    description: `Complete any ${STREET_PACKS_NEED} street packs (so far ${packNames("en")}; new street packs will join the list).`,
    description_cz: `Dokončete libovolné ${STREET_PACKS_NEED} balíčky ulic (zatím ${packNames("cz")}; nové balíčky ulic se k nim přidají).`,
    description_zh: `集齐任意${STREET_PACKS_NEED}个街道卡包（目前有${packNames("zh")}；以后新增的街道卡包也会加进来）。`,
    description_de: `Vervollständige ${STREET_PACKS_NEED} beliebige Straßenpakete (bisher ${packNames("de")}; neue Straßenpakete kommen dazu).`,
    difficulty: "hard",
    check: ({ completedPackSlugs = [] }) => STREET_PACK_SLUGS.filter((s) => completedPackSlugs.includes(s)).length >= STREET_PACKS_NEED,
    progress: ({ completedPackSlugs = [] }) => ({
      current: STREET_PACK_SLUGS.filter((s) => completedPackSlugs.includes(s)).length,
      target: STREET_PACKS_NEED,
      packs: { need: STREET_PACKS_NEED, slugs: STREET_PACK_SLUGS },
    }),
  },
  {
    // La Dolce Vita (2026-11-18, the user's design and pick of name): complete
    // the Florenc and Vlašská packs and check in at the Italian Embassy.
    id: "dolce_vita",
    icon: "🇮🇹",
    name: "La Dolce Vita",
    name_cz: "Dolce vita",
    name_zh: "意式风情",
    name_de: "La Dolce Vita",
    flavor: "Florence, an Italian street and the embassy. Italy without the flight.",
    flavor_cz: "Florencie, Vlašská a velvyslanectví. Itálie bez letenky.",
    flavor_zh: "佛罗伦萨、意大利街、大使馆，不用坐飞机的意大利。",
    flavor_de: "Florenz, die Welsche Gasse und die Botschaft. Italien ohne Flug.",
    description: "Complete the Florenc and Vlašská packs, and check in at the Thun-Hohenstein Palace, the Italian Embassy.",
    description_cz: "Dokončete balíčky Florenc a Vlašská a přihlaste se u Thun-Hohenštejnského paláce, italského velvyslanectví.",
    description_zh: "集齐佛罗伦茨和意大利街两个卡包，并在意大利大使馆图恩-霍恩施泰因宫打卡。",
    description_de: "Vervollständige die Pakete Florenc und Vlašská und checke im Palais Thun-Hohenstein ein, der italienischen Botschaft.",
    difficulty: "hard",
    check: ({ checkedSlugs = [], completedPackSlugs = [] }) =>
      LITTLE_ITALY_PACKS.every((s) => completedPackSlugs.includes(s)) && checkedSlugs.includes(ITALIAN_EMBASSY),
    progress: ({ checkedSlugs = [], completedPackSlugs = [] }) => ({
      current: LITTLE_ITALY_PACKS.filter((s) => completedPackSlugs.includes(s)).length + (checkedSlugs.includes(ITALIAN_EMBASSY) ? 1 : 0),
      target: LITTLE_ITALY_PACKS.length + 1,
      slugs: [ITALIAN_EMBASSY],
      packs: { need: LITTLE_ITALY_PACKS.length, slugs: LITTLE_ITALY_PACKS },
    }),
  },
  {
    // Böhmische Dörfer (2026-11-18): the German name in every language, the
    // user's call. Germans call anything incomprehensible "Bohemian villages";
    // Czechs say "Spanish villages".
    id: "bohmische_dorfer",
    icon: "🏘️",
    name: "Böhmische Dörfer",
    name_cz: "Böhmische Dörfer",
    name_zh: "Böhmische Dörfer",
    name_de: "Böhmische Dörfer",
    flavor: "To a German, anything baffling is \"Bohemian villages\". Time to see them.",
    flavor_cz: "Němcům je nesrozumitelné „české vesnice“, nám „španělské“. Čas to prozkoumat.",
    flavor_zh: "德国人把看不懂的东西叫“波希米亚村庄”，那就去看个明白。",
    flavor_de: "Für Deutsche ist alles Unverständliche „böhmische Dörfer“. Zeit, sie dir anzusehen.",
    description: "Complete the Poříčí pack and check in at Saxon House, the Slavonic House, the State Opera, the house of the German Social Democrats in Exile in Karlín, Malý Berlín, the Edvard Beneš statue, the Lobkowicz Palace (German Embassy), Quo Vadis, the Berlin Wall fragment in Strašnice and the Goethe-Institut.",
    description_cz: "Dokončete balíček Poříčí a přihlaste se u Saského domu, Slovanského domu, Státní opery, exilového sídla německé sociální demokracie v Karlíně, Malého Berlína, sochy Edvarda Beneše, Lobkovického paláce (německého velvyslanectví), sochy Quo Vadis, fragmentu Berlínské zdi ve Strašnicích a Goethe-Institutu.",
    description_zh: "集齐泊日奇卡包，并在萨克森之家、斯拉夫宫、布拉格国家歌剧院、德国社民党流亡总部旧址、小柏林、爱德华·贝奈斯雕像、洛布科维奇宫（德国大使馆）、长腿特拉比、斯特拉什尼采柏林墙残片和布拉格歌德学院打卡。",
    description_de: "Vervollständige das Paket Poříčí und checke ein im Sächsischen Haus, im Slawischen Haus, in der Staatsoper, am Exilsitz der SPD in Karlín, im Malý Berlín, am Edvard-Beneš-Denkmal, im Palais Lobkowicz (Deutsche Botschaft), bei Quo Vadis, am Fragment der Berliner Mauer in Strašnice und im Goethe-Institut.",
    difficulty: "hard",
    check: ({ checkedSlugs = [], completedPackSlugs = [] }) =>
      GERMAN_PACKS.every((s) => completedPackSlugs.includes(s)) && GERMAN_SLUGS.every((s) => checkedSlugs.includes(s)),
    progress: ({ checkedSlugs = [], completedPackSlugs = [] }) => ({
      current: GERMAN_PACKS.filter((s) => completedPackSlugs.includes(s)).length + GERMAN_SLUGS.filter((s) => checkedSlugs.includes(s)).length,
      target: GERMAN_PACKS.length + GERMAN_SLUGS.length,
      slugs: GERMAN_SLUGS,
      packs: { need: GERMAN_PACKS.length, slugs: GERMAN_PACKS },
    }),
  },
  {
    id: "alma_mater",
    icon: "🎓",
    name: "Alma Mater",
    name_cz: "Alma mater",
    name_zh: "母校",
    name_de: "Alma Mater",
    flavor: "The oldest university in Central Europe has no campus. It has a city.",
    flavor_cz: "Nejstarší univerzita ve střední Evropě nemá kampus. Má město.",
    flavor_zh: "中欧最古老的大学没有校园，它有一整座城。",
    flavor_de: "Die älteste Universität Mitteleuropas hat keinen Campus. Sie hat eine Stadt.",
    description: "Check in at all 17 of Charles University's houses, faculties and campuses on the list: the Karolinum, the House at the Lazarus, where Charles College began, the Caretto-Millesimo Palace, the Faculty of Arts, Albertov Campus, Hollar Palace, the Faculty of Law, the First Faculty of Medicine, the Faculty of Science, Mathematics and Physics at Ke Karlovu, the Professed House, the Troja Campus, the Faculty of Education, the Hussite Theological Faculty, the Faculty of Physical Education and Sport, Hybernská Campus and the Botanical Garden.",
    description_cz: "Přihlaste se na všech 17 místech Univerzity Karlovy ze seznamu: v Karolinu, v domě U Lazara, kde začínala Karlova kolej, v Caretto-Millesimovském paláci, na Filozofické fakultě, v Kampusu Albertov, v Paláci Hollar, na Právnické fakultě, na 1. lékařské fakultě, na Přírodovědecké fakultě, na Matematicko-fyzikální fakultě Ke Karlovu, v Profesním domě, v Kampusu Troja, na Pedagogické fakultě, na Husitské teologické fakultě, na Fakultě tělesné výchovy a sportu, v Kampusu Hybernská a v Botanické zahradě.",
    description_zh: "打卡查理大学全部17处校舍、学院和校区：卡罗利努姆、查理学院最早的落脚处拉扎尔之家、卡雷托-米莱西莫宫、文学院、阿尔贝托夫校区、霍拉尔宫、法学院、第一医学院、理学院、柯尔洛夫街的数学物理学院、耶稣会宣誓会院、特罗亚校区、教育学院、胡斯派神学院、体育学院、希伯尼亚校园和理学院植物园。",
    description_de: "Checke an allen 17 Häusern, Fakultäten und Standorten der Karlsuniversität auf der Liste ein: Karolinum, Haus zum Lazarus, wo das Karlskolleg begann, Palais Caretto-Millesimo, Philosophische Fakultät, Campus Albertov, Hollar-Palais, Juristische Fakultät, Erste Medizinische Fakultät, Naturwissenschaftliche Fakultät, Mathematik und Physik am Ke Karlovu, Profeßhaus, Campus Troja, Pädagogische Fakultät, Hussitische Theologische Fakultät, Fakultät für Körpererziehung und Sport, Campus Hybernská und Botanischer Garten.",
    difficulty: "hard",
    check: (stats) => done(CHARLES_UNI(stats)),
    progress: CHARLES_UNI,
  },
  {
    id: "fast_and_curious",
    icon: "🏎️",
    name: "The Fast and the Curious",
    name_cz: "Rychle a zvědavě",
    name_zh: "速度与激情",
    name_de: "The Fast and the Curious",
    flavor: "Treasure found within the hour: half skill, half whether the tram was on time.",
    flavor_cz: "Poklad do hodiny: napůl šikovnost, napůl jestli jela tramvaj včas.",
    flavor_zh: "一小时内找到宝藏：一半靠本事，一半看今天的电车堵不堵。",
    flavor_de: "Schatz innerhalb einer Stunde gefunden: halb Können, halb die Frage, ob die Straßenbahn pünktlich war.",
    description: "Find a treasure on the Treasure Hunt page within one hour of starting the hunt.",
    description_cz: "Najděte poklad na stránce hledání pokladu do hodiny od začátku hledání.",
    description_zh: "在寻宝页面开始寻宝后，一小时内找到宝藏。",
    description_de: "Finde auf der Schatzsuche-Seite einen Schatz innerhalb einer Stunde nach Beginn der Suche.",
    difficulty: "hard",
    check: ({ fastestHuntMs }) => fastestHuntMs != null && fastestHuntMs <= 60 * 60 * 1000,
    progress: ({ fastestHuntMs }) => ({ current: fastestHuntMs != null && fastestHuntMs <= 60 * 60 * 1000 ? 1 : 0, target: 1 }),
  },
  {
    id: "new_faces",
    icon: "🏙️",
    name: "New Faces in an Old Town",
    name_cz: "Nové tváře starého města",
    name_zh: "古城的新面孔",
    name_de: "Neue Gesichter in alter Stadt",
    flavor: "In a thousand-year-old city, you went looking for the new buildings.",
    flavor_cz: "V tisícileté Praze jste se šli dívat na nové domy.",
    flavor_zh: "在一座千年古城里，你专挑新房子看。",
    flavor_de: "In einer tausendjährigen Stadt hast du nach den neuen Gebäuden gesucht.",
    description: "Collect at least 15 Contemporary Architecture cards, including the Dancing House and City Tower.",
    description_cz: "Sesbírejte alespoň 15 karet Současná architektura, mezi nimi Tančící dům a City Tower.",
    description_zh: "收集至少15张“当代建筑”卡片，其中必须包括跳舞房子和布拉格城市塔。",
    description_de: "Sammle mindestens 15 Karten der Kategorie Zeitgenössische Architektur, darunter das Tanzende Haus und den City Tower.",
    difficulty: "medium",
    check: (stats) => done(NEW_FACES(stats)),
    progress: NEW_FACES,
  },
  {
    id: "other_side",
    icon: "🏢",
    name: "The Other Side of Prague",
    name_cz: "Odvrácená tvář Prahy",
    name_zh: "布拉格的另一面",
    name_de: "Die andere Seite Prags",
    flavor: "Tourists see the red roofs. You also saw the panel blocks and the concrete.",
    flavor_cz: "Turisté vidí červené střechy. Vy jste viděli i paneláky a beton.",
    flavor_zh: "游客只看到红屋顶，你还看到了板楼和混凝土。",
    flavor_de: "Touristen sehen die roten Dächer. Du hast auch die Plattenbauten und den Beton gesehen.",
    description: "Collect at least 5 Brutalism cards and 5 Communism and Cold War cards, and check in at Háje (Jižní Město), the Zelenohorská Panel House and the Centrotex Building.",
    description_cz: "Sesbírejte alespoň 5 karet Brutalismus a 5 karet Komunismus a přihlaste se na místech Háje (Jižní město), Dům v ulici Zelenohorská a Budova Centrotex.",
    description_zh: "收集至少5张“粗野主义”和5张“共产主义与冷战”卡片，并打卡哈耶（南城）、泽莱诺霍尔斯卡街板楼和中心纺织大楼。",
    description_de: "Sammle mindestens 5 Karten der Kategorie Brutalismus und 5 der Kategorie Kommunismus & Kalter Krieg, und checke in Háje (Jižní Město), am Plattenbau Zelenohorská und im Centrotex-Gebäude ein.",
    difficulty: "medium",
    check: (stats) => done(OTHER_SIDE(stats)),
    progress: OTHER_SIDE,
  },
  {
    id: "seven_bridges",
    icon: "🌉",
    name: "The Seven Bridges Problem",
    name_cz: "Úloha o sedmi mostech",
    name_zh: "七桥问题",
    name_de: "Das Sieben-Brücken-Problem",
    flavor: "Euler proved you can't cross Königsberg's seven bridges once each. Prague's seven you can cross as often as you like.",
    flavor_cz: "Euler dokázal, že sedm královeckých mostů nejde přejít každý právě jednou. Těch sedm pražských můžete přecházet, jak chcete.",
    flavor_zh: "欧拉证明了柯尼斯堡的七座桥没法每座只走一次。布拉格的七座桥，你想走几次就走几次。",
    flavor_de: "Euler bewies, dass man Königsbergs sieben Brücken nicht jeweils genau einmal überqueren kann. Prags sieben darfst du überqueren, so oft du willst.",
    description: "Check in at the seven central bridges over the Vltava: Štefánik Bridge, Čech Bridge, Mánes Bridge, Charles Bridge, Legion Bridge, Jirásek Bridge and Palacký Bridge.",
    description_cz: "Přihlaste se na sedmi mostech přes Vltavu v centru: Štefánikův most, Čechův most, Mánesův most, Karlův most, Most Legií, Jiráskův most a Palackého most.",
    description_zh: "打卡市中心伏尔塔瓦河上的七座桥：什特凡尼克桥、切赫桥、马内斯桥、查理大桥、军团桥、伊拉塞克桥和帕拉茨基大桥。",
    description_de: "Checke an den sieben zentralen Moldaubrücken ein: Štefánik-Brücke, Čech-Brücke, Mánes-Brücke, Karlsbrücke, Legionenbrücke, Jirásek-Brücke und Palacký-Brücke.",
    difficulty: "medium",
    check: ({ checkedSlugs }) => BRIDGE_SLUGS.every((slug) => checkedSlugs.includes(slug)),
    progress: ({ checkedSlugs }) => ({
      current: BRIDGE_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length,
      target: BRIDGE_SLUGS.length,
      slugs: BRIDGE_SLUGS,
    }),
  },
  {
    id: "hundred_spires",
    icon: "🗼",
    name: "City of a Hundred Spires",
    name_cz: "Stověžatá Praha",
    name_zh: "千塔之城",
    name_de: "Stadt der hundert Türme",
    flavor: "They say Prague has a hundred spires. Start with these nineteen.",
    flavor_cz: "Praze se říká stověžatá. Začněte těmi devatenácti.",
    flavor_zh: "都说布拉格有千塔，先从这十九座数起。",
    flavor_de: "Prag soll hundert Türme haben. Fang mit diesen neunzehn an.",
    description: "Check in at nineteen towers: the Powder Tower, the Old Town and Malá Strana Bridge Towers, Jindřišská Tower, Dalibor Tower, the St. Nicholas Bell Tower, the Great South Tower of St. Vitus Cathedral, the Astronomical Tower of the Klementinum, the Old Town, Lesser Town, Šítkovská, Novomlýnská, Letná and Michle Water Towers, Maiden's Castles (Děvín), the Petřín Observation Tower, the Žižkov TV Tower, the Grand Hotel Prague Towers and City Tower.",
    description_cz: "Přihlaste se u devatenácti věží: Prašná brána, Staroměstská a Malostranská mostecká věž, Jindřišská věž, Daliborka, Svatomikulášská městská zvonice, Velká jižní věž katedrály, Astronomická věž Klementina, Staroměstská, Malostranská, Šítkovská, Novomlýnská a Michelská vodárenská věž, Vodárenská věž na Letné, Vodárenská věž Děvín, Rozhledna na Petříně, Žižkovský televizní vysílač, Grand Hotel Praha Towers a City Tower Praha.",
    description_zh: "打卡十九座塔：火药塔、旧城桥塔、小城桥塔、圣亨利钟楼、达利博尔塔、圣尼古拉市政钟楼、圣维特主教座堂大南塔、克莱门蒂努姆天文塔、旧城水塔、小城水塔、希特科夫水塔、新磨坊水塔、莱特纳水塔、米赫莱水塔、德文水塔、彼得任瞭望塔、日什科夫电视塔、布拉格大酒店双塔和布拉格城市塔。",
    description_de: "Checke an neunzehn Türmen ein: Pulverturm, Altstädter und Kleinseitner Brückenturm, Heinrichsturm, Daliborka, Glockenturm von St. Nikolaus, Großer Südturm des Veitsdoms, Astronomischer Turm des Klementinums, die Wassertürme der Altstadt, der Kleinseite, Šítkovská, Novomlýnská, Letná und Michle, Dívčí hrady (Děvín), Aussichtsturm auf dem Petřín, Žižkover Fernsehturm, Grand Hotel Prague Towers und City Tower.",
    difficulty: "hard",
    check: ({ checkedSlugs }) => TOWER_SLUGS.every((slug) => checkedSlugs.includes(slug)),
    progress: ({ checkedSlugs }) => ({
      current: TOWER_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length,
      target: TOWER_SLUGS.length,
      slugs: TOWER_SLUGS,
    }),
  },
  {
    id: "castaway",
    icon: "🏝️",
    name: "Castaway on the Vltava",
    name_cz: "Robinson na Vltavě",
    name_zh: "伏尔塔瓦河上的鲁滨逊",
    name_de: "Gestrandet auf der Moldau",
    flavor: "Four islands, one river, and no need to build a raft.",
    flavor_cz: "Čtyři ostrovy, jedna řeka a není třeba stavět vor.",
    flavor_zh: "四座岛，一条河，用不着自己造木筏。",
    flavor_de: "Vier Inseln, ein Fluss, und kein Floß nötig.",
    description: "Check in on the four islands in the centre of Prague: Střelecký Island, Slavonic Island, Children's Island, and any one place on Kampa.",
    description_cz: "Přihlaste se na čtyřech ostrovech v centru Prahy: Střelecký ostrov, Slovanský ostrov, Dětský ostrov a kterékoli jedno místo na Kampě.",
    description_zh: "打卡布拉格市中心的四座岛：射手岛、斯拉夫岛、儿童岛，再加坎帕岛上任意一个地点。",
    description_de: "Checke auf den vier Inseln im Zentrum Prags ein: Schützeninsel, Slawische Insel, Kinderinsel und an einem beliebigen Ort auf Kampa.",
    difficulty: "easy",
    check: (stats) => done(CASTAWAY(stats)),
    progress: CASTAWAY,
  },
  {
    id: "trainspotter",
    icon: "🚂",
    name: "Trainspotter",
    name_cz: "Šotouš",
    name_zh: "火车迷",
    name_de: "Pufferküsser",
    flavor: "Seven stations, and you didn't catch a single train.",
    flavor_cz: "Sedm nádraží a ani jeden vlak jste nechytili.",
    flavor_zh: "七座火车站跑了个遍，一趟火车都没坐。",
    flavor_de: "Sieben Bahnhöfe, und keinen einzigen Zug erwischt.",
    description: "Check in at seven Prague railway stations: Prague Main Station, Masaryk Station, Prague-Holešovice, Smíchov, Praha-Bubny, Praha-Libeň and Praha-Podbaba.",
    description_cz: "Přihlaste se na sedmi pražských nádražích: Praha hlavní nádraží, Masarykovo nádraží, Nádraží Praha-Holešovice, Smíchovské nádraží, Nádraží Praha-Bubny, Praha-Libeň (nádraží) a Nádraží Praha-Podbaba.",
    description_zh: "打卡布拉格的七座火车站：布拉格主火车站、马萨里克火车站、布拉格－霍莱绍维采火车站、斯米霍夫站、布布尼车站、布拉格利本火车站和布拉格-波德巴巴火车站。",
    description_de: "Checke an sieben Prager Bahnhöfen ein: Prager Hauptbahnhof, Masaryk-Bahnhof, Praha-Holešovice, Smíchov, Praha-Bubny, Praha-Libeň und Praha-Podbaba.",
    difficulty: "medium",
    check: ({ checkedSlugs }) => STATION_SLUGS.every((slug) => checkedSlugs.includes(slug)),
    progress: ({ checkedSlugs }) => ({
      current: STATION_SLUGS.filter((slug) => checkedSlugs.includes(slug)).length,
      target: STATION_SLUGS.length,
      slugs: STATION_SLUGS,
    }),
  },
  {
    id: "manchester_of_prague",
    icon: "🏭",
    name: "The Manchester of Prague",
    name_cz: "Pražský Manchester",
    name_zh: "布拉格的曼彻斯特",
    name_de: "Das Manchester Prags",
    flavor: "Factories, a brewery and smoking chimneys: Smíchov was Prague's industrial heart, and you have seen half of it.",
    flavor_cz: "Továrny, pivovar a kouřící komíny: Smíchov býval průmyslovým srdcem Prahy a vy jste prošli jeho polovinu.",
    flavor_zh: "工厂、啤酒厂和冒烟的烟囱：斯米霍夫曾是布拉格的工业心脏，如今你已经逛了一半。",
    flavor_de: "Fabriken, eine Brauerei und rauchende Schornsteine: Smíchov war Prags industrielles Herz, und du hast die Hälfte davon gesehen.",
    description: "Collect half of the cards in Smíchov, including the Staropramen Visitor Centre, Lihovar and Smíchov Station.",
    description_cz: "Sesbírejte polovinu karet na Smíchově, mezi nimi Návštěvnické centrum Staropramen, Lihovar a Smíchovské nádraží.",
    description_zh: "收集斯米霍夫一半的卡片，其中必须包括Staropramen参观中心、利霍瓦尔酒厂和斯米霍夫站。",
    description_de: "Sammle die Hälfte der Karten in Smíchov, darunter das Staropramen-Besucherzentrum, Lihovar und den Bahnhof Smíchov.",
    difficulty: "hard",
    check: (stats) => done(MANCHESTER(stats)),
    progress: MANCHESTER,
  },
  {
    id: "made_in_prague",
    icon: "🔩",
    name: "Made in Prague",
    name_cz: "Vyrobeno v Praze",
    name_zh: "布拉格制造",
    name_de: "Made in Prag",
    flavor: "Snap fasteners, trams, aircraft engines and dynamite. Prague made everything, only not all in the same building, luckily.",
    flavor_cz: "Patentky, tramvaje, letecké motory a dynamit. Praha vyráběla všechno, jen naštěstí ne pod jednou střechou.",
    flavor_zh: "按扣、电车、飞机发动机，还有炸药。布拉格什么都造，幸好不在同一栋楼里。",
    flavor_de: "Druckknöpfe, Straßenbahnen, Flugmotoren und Dynamit. Prag stellte alles her, zum Glück nur nicht unter einem Dach.",
    description: "Check in at these 6 old factories: KOH-I-NOOR (snap fasteners), Pragovka Art District (cars), Kolbenova Street (electric motors), Ringhoffer Works (railway carriages and trams), Walter Praguecast (aircraft engines) and Forum Karlín (steam boilers). Add any 3 of these 6: Josef Inwald Glassworks (MeetFactory), Bohnice Dynamite Factory, Michle Gasworks, Nusle Dairy, Former Janka Factory (fans) and Vysočany Sugar Refinery.",
    description_cz: "Přihlaste se v těchto 6 starých továrnách: KOH-I-NOOR (patentky), Pragovka Art District (auta), Kolbenova (elektromotory), Ringhofferovy závody (vagony a tramvaje), Walter Praguecast (letecké motory) a Forum Karlín (parní kotle). K tomu na libovolných 3 z těchto 6 míst: Sklárna Josef Inwald (MeetFactory), Dynamitka Bohnice, Plynárna Michle, Nuselská mlékárna, Bývalá továrna Janka (ventilátory) a Cukrovar Vysočany.",
    description_zh: "打卡以下6座老工厂：光之山按扣厂（按扣）、Pragovka艺术区（汽车）、科尔本诺瓦地铁站（电机）、林格霍费尔工厂（火车车厢和电车）、瓦尔特精密铸造厂（飞机发动机）和卡林论坛（蒸汽锅炉）；再从以下6处中任选3处：约瑟夫·因瓦尔德玻璃厂（MeetFactory）、波赫尼采诺贝尔炸药厂、米赫莱煤气厂、努斯莱乳品厂、前扬卡工厂（风扇）和维索恰尼糖厂原址。",
    description_de: "Checke in diesen 6 alten Fabriken ein: KOH-I-NOOR (Druckknöpfe), Pragovka Art District (Autos), Kolbenova-Straße (Elektromotoren), Ringhoffer-Werke (Waggons und Straßenbahnen), Walter Praguecast (Flugmotoren) und Forum Karlín (Dampfkessel). Dazu an 3 beliebigen dieser 6 Orte: Glashütte Josef Inwald (MeetFactory), Dynamitfabrik Bohnice, Gaswerk Michle, Molkerei Nusle, Ehemalige Janka-Fabrik (Ventilatoren) und Zuckerfabrik Vysočany.",
    difficulty: "hard",
    check: (stats) => done(FACTORIES(stats)),
    progress: FACTORIES,
  },
  {
    id: "wild_prague",
    icon: "🌲",
    name: "Trailblazer",
    name_cz: "Dobrodruh",
    name_zh: "探险家",
    name_de: "Pfadfinder",
    flavor: "Gorges, cliffs and wild woods, all within reach of a tram stop.",
    flavor_cz: "Rokle, skály a divoké lesy, a všechno kousek od tramvajové zastávky.",
    flavor_zh: "峡谷、悬崖和野林子，全在电车站走得到的地方。",
    flavor_de: "Schluchten, Felsen und wilde Wälder, alles in Reichweite einer Straßenbahnhaltestelle.",
    description: "Collect at least 25 Nature and Landscape cards, including any one place in Prokopské Valley, Divoká Šárka, the Crucifix on the Motol Rock, Modřany Gorge, the Dobeška viewpoint and the Cibulka lookout tower.",
    description_cz: "Sesbírejte alespoň 25 karet Příroda a krajina, mezi nimi kterékoli jedno místo v Prokopském údolí, Divoká Šárka, Krucifix v Motole, Modřanská rokle, Vyhlídka Dobeška a Rozhledna Cibulka.",
    description_zh: "收集至少25张“自然与风景”卡片，其中必须包括普罗科普斯克峡谷里任意一个地点、狂野沙尔卡、莫托尔岩上的十字架、莫德扎尼峡谷、多贝什卡观景台和奇布尔卡瞭望塔。",
    description_de: "Sammle mindestens 25 Karten der Kategorie Natur & Landschaft, darunter einen beliebigen Ort im Prokoptal, die Divoká Šárka, das Kruzifix auf dem Motoler Felsen, die Modřaner Schlucht, den Aussichtspunkt Dobeška und den Aussichtsturm Cibulka.",
    difficulty: "hard",
    check: (stats) => done(WILD_PRAGUE(stats)),
    progress: WILD_PRAGUE,
  },
  {
    id: "tower_and_general",
    icon: "📡",
    name: "The Tower and the One-Eyed General",
    name_cz: "Věž a jednooký vojevůdce",
    name_zh: "电视塔和独眼将军",
    name_de: "Der Turm und der einäugige General",
    flavor: "On one side, a TV tower crawling with babies; on the other, a one-eyed general on horseback. That's Žižkov.",
    flavor_cz: "Na jedné straně televizní věž s lezoucími miminky, na druhé jednooký vojevůdce na koni. To je Žižkov.",
    flavor_zh: "一边是爬满婴儿的电视塔，一边是骑着马的独眼将军，日什科夫就是这么混搭。",
    flavor_de: "Auf der einen Seite ein Fernsehturm voller krabbelnder Babys, auf der anderen ein einäugiger General zu Pferd. Das ist Žižkov.",
    description: "Collect half of the cards in Žižkov, including the Žižkov TV Tower and the Jan Žižka Monument.",
    description_cz: "Sesbírejte polovinu karet na Žižkově, mezi nimi Žižkovský televizní vysílač a Pomník Jana Žižky.",
    description_zh: "收集日什科夫一半的卡片，其中必须包括日什科夫电视塔和扬·杰式卡纪念像。",
    description_de: "Sammle die Hälfte der Karten in Žižkov, darunter den Žižkover Fernsehturm und das Jan-Žižka-Denkmal.",
    difficulty: "medium",
    check: (stats) => done(ZIZKOV(stats)),
    progress: ZIZKOV,
  },
  {
    id: "valley_of_laments",
    icon: "🌫️",
    name: "The Valley of Laments",
    name_cz: "Jamrtál",
    name_zh: "哀叹之谷",
    name_de: "Das Tal der Klagen",
    flavor: "In the Thirty Years' War the Swedes set up their guns here, and the valley earned its old nickname: the Valley of Laments.",
    flavor_cz: "Za třicetileté války tu Švédové postavili děla a údolí dostalo starou přezdívku Jamrtál, údolí nářků.",
    flavor_zh: "三十年战争时，瑞典人在这里架起大炮，山谷从此得了个老外号：“哀叹之谷”。",
    flavor_de: "Im Dreißigjährigen Krieg stellten die Schweden hier ihre Geschütze auf, und das Tal bekam seinen alten Spitznamen: Tal der Klagen.",
    description: "Complete the Nusle Valley pack.",
    description_cz: "Dokončete balíček Nuselské údolí.",
    description_zh: "集齐努斯莱山谷卡包。",
    description_de: "Vervollständige das Paket Nusle-Tal.",
    difficulty: "medium",
    check: ({ completedPackSlugs = [] }) => completedPackSlugs.includes(NUSLE_VALLEY_PACK),
    progress: ({ completedPackSlugs = [] }) => ({
      current: completedPackSlugs.includes(NUSLE_VALLEY_PACK) ? 1 : 0,
      target: 1,
      packs: { need: 1, slugs: [NUSLE_VALLEY_PACK] },
    }),
  },
  {
    id: "little_poland",
    icon: "🏢",
    name: "Little Poland",
    name_cz: "Malé Polsko",
    name_zh: "布拉格的小波兰",
    name_de: "Klein-Polen",
    flavor: "Streets named after Polish cities, a shopping centre called Kraków, and a psychiatric hospital that throws a music festival.",
    flavor_cz: "Ulice pojmenované po polských městech, obchodní centrum Krakov a psychiatrická nemocnice, která pořádá hudební festival.",
    flavor_zh: "街道以波兰城市命名，购物中心叫克拉科夫，还有一座会办音乐节的精神病院。",
    flavor_de: "Straßen mit den Namen polnischer Städte, ein Einkaufszentrum namens Krakau und eine Psychiatrie, die ein Musikfestival veranstaltet.",
    description: "Collect half of the cards in Bohnice, including the Bohnice Housing Area, Krakov Shopping Centre and Bohnice Psychiatric Hospital.",
    description_cz: "Sesbírejte polovinu karet v Bohnicích, mezi nimi Sídliště Bohnice, OC Krakov a Psychiatrická nemocnice Bohnice.",
    description_zh: "收集波赫尼采一半的卡片，其中必须包括波赫尼采住宅区、克拉科夫购物中心和波赫尼采精神病院。",
    description_de: "Sammle die Hälfte der Karten in Bohnice, darunter die Wohnsiedlung Bohnice, das Einkaufszentrum Krakov und die Psychiatrische Klinik Bohnice.",
    difficulty: "medium",
    check: (stats) => done(BOHNICE(stats)),
    progress: BOHNICE,
  },
  {
    id: "libuse_prophecy",
    icon: "✨",
    name: "Libuše's Prophecy",
    name_cz: "Libušino proroctví",
    name_zh: "莉布谢的传说",
    name_de: "Libušes Prophezeiung",
    flavor: "Libuše foresaw a great city whose glory would touch the stars. You have seen nearly all of the rock she stood on.",
    flavor_cz: "Libuše prý viděla velké město, jehož sláva se bude dotýkat hvězd. Vy jste prošli skoro celou skálu, na které stála.",
    flavor_zh: "莉布谢预言过一座荣耀将触及星辰的城市。她当年站过的这块岩石，你几乎走遍了。",
    flavor_de: "Libuše sah eine große Stadt voraus, deren Ruhm bis zu den Sternen reichen würde. Du hast fast den ganzen Felsen gesehen, auf dem sie stand.",
    description: "Collect 80% of the cards in Vyšehrad, including the Statue of Přemysl and Libuše.",
    description_cz: "Sesbírejte 80 % karet na Vyšehradě, mezi nimi Sousoší Přemysl a Libuše.",
    description_zh: "收集维谢赫拉德80%的卡片，其中必须包括普热米斯尔与莉布谢雕像。",
    description_de: "Sammle 80 % der Karten in Vyšehrad, darunter die Statue von Přemysl und Libuše.",
    difficulty: "hard",
    check: (stats) => done(VYSEHRAD(stats)),
    progress: VYSEHRAD,
  },
  {
    id: "golem_in_the_attic",
    icon: "🗿",
    name: "Streets Beneath the Star of David",
    name_cz: "Uličky pod Davidovou hvězdou",
    name_zh: "六芒星下的街巷",
    name_de: "Gassen unter dem Davidstern",
    flavor: "Legend says the Golem still lies in the attic of the Old-New Synagogue. You've seen almost all of Josefov, just not the attic.",
    flavor_cz: "Podle pověsti Golem dodnes leží na půdě Staronové synagogy. Prošli jste skoro celý Josefov, jen na půdu ne.",
    flavor_zh: "传说魔像至今还躺在老新犹太会堂的阁楼上。约瑟夫城你几乎逛遍了，就是没上过那个阁楼。",
    flavor_de: "Der Sage nach liegt der Golem noch immer auf dem Dachboden der Altneusynagoge. Du hast fast ganz Josefov gesehen, nur den Dachboden nicht.",
    description: "Collect 80% of the cards in Josefov, including the Old-New Synagogue and the Spanish Synagogue.",
    description_cz: "Sesbírejte 80 % karet v Josefově, mezi nimi Staronová synagoga a Španělská synagoga.",
    description_zh: "收集约瑟夫城80%的卡片，其中必须包括老新犹太会堂和西班牙犹太会堂。",
    description_de: "Sammle 80 % der Karten in Josefov, darunter die Altneusynagoge und die Spanische Synagoge.",
    difficulty: "medium",
    check: (stats) => done(JOSEFOV(stats)),
    progress: JOSEFOV,
  },
  {
    id: "a_bowl_of_pho",
    icon: "🍜",
    name: "A Bowl of Phở, Please",
    name_cz: "Jedno phở, prosím",
    name_zh: "来一碗河粉吧",
    name_de: "Eine Schüssel Phở, bitte",
    flavor: "Prague's own little Hanoi. You don't really know the city until you've had a bowl of phở here.",
    flavor_cz: "Pražská malá Hanoj. Prahu neznáte, dokud jste tu nesnědli misku phở.",
    flavor_zh: "布拉格的“小河内”。不在这儿吃上一碗河粉，就不算真的认识这座城。",
    flavor_de: "Prags eigenes kleines Hanoi. Du kennst die Stadt erst, wenn du hier eine Schüssel Phở gegessen hast.",
    description: "Check in at Sapa Praha.",
    description_cz: "Přihlaste se v Sapě.",
    description_zh: "打卡Sapa Praha。",
    description_de: "Checke in Sapa Praha ein.",
    difficulty: "easy",
    check: (stats) => done(PHO(stats)),
    progress: PHO,
  },
  {
    id: "king_died_of_anger",
    icon: "😤",
    name: "The King Who Died of Anger",
    name_cz: "Král, který se uzlobil k smrti",
    name_zh: "被气死的国王",
    name_de: "Der König, der vor Wut starb",
    flavor: "Some news is best not delivered to a king.",
    flavor_cz: "Některé zprávy je lepší králi nenosit.",
    flavor_zh: "有些消息，最好别报给国王。",
    flavor_de: "Manche Nachrichten überbringt man einem König besser nicht.",
    description: "Check in at the New Castle ruins near Kunratice.",
    description_cz: "Přihlaste se na zřícenině Nového hradu u Kunratic.",
    description_zh: "打卡昆拉蒂采附近的新城堡遗址。",
    description_de: "Checke an der Ruine der Neuen Burg bei Kunratice ein.",
    difficulty: "easy",
    check: (stats) => done(KUNRATICE_KING(stats)),
    progress: KUNRATICE_KING,
  },
  {
    id: "the_ex",
    icon: "💔",
    name: "The Ex",
    name_cz: "Ex",
    name_zh: "前任",
    name_de: "Der Ex",
    flavor: "Seventy-four years together, then an amicable split in 1993. They still watch hockey together.",
    flavor_cz: "Sedmdesát čtyři let spolu, v roce 1993 rozchod v dobrém. Na hokej se dívají spolu dodnes.",
    flavor_zh: "在一起七十四年，1993年和平分手。现在还常常一起看冰球。",
    flavor_de: "Vierundsiebzig Jahre zusammen, dann 1993 eine einvernehmliche Trennung. Eishockey schauen sie immer noch zusammen.",
    description: "Check in at the statue of Milan Rastislav Štefánik on Petřín, the Slovak among the founders of Czechoslovakia, at the Slovak Embassy and at the New Building of the National Museum, once the Federal Assembly, which voted to dissolve Czechoslovakia in November 1992.",
    description_cz: "Přihlaste se u sochy Milana Rastislava Štefánika na Petříně, Slováka mezi zakladateli Československa, u Velvyslanectví Slovenské republiky a v Nové budově Národního muzea, bývalém Federálním shromáždění, které v listopadu 1992 odhlasovalo zánik Československa.",
    description_zh: "打卡佩特任山上的什特凡尼克雕像（他是捷克斯洛伐克缔造者中的斯洛伐克人）、斯洛伐克大使馆，以及国家博物馆新馆。新馆原是联邦议会大楼，1992年11月，联邦议会在这里投票解散了捷克斯洛伐克。",
    description_de: "Checke an der Statue von Milan Rastislav Štefánik auf dem Laurenziberg ein, dem Slowaken unter den Gründern der Tschechoslowakei, außerdem in der Slowakischen Botschaft und im Neuen Gebäude des Nationalmuseums, einst Sitz der Föderalversammlung, die im November 1992 die Auflösung der Tschechoslowakei beschloss.",
    difficulty: "medium",
    check: (stats) => done(THE_EX(stats)),
    progress: THE_EX,
  },
  {
    id: "after_white_mountain",
    icon: "⚔️",
    name: "Two Hours",
    name_cz: "Dvě hodiny",
    name_zh: "两个钟头",
    name_de: "Zwei Stunden",
    flavor: "A battle of barely two hours on a hill west of Prague, and it decided Bohemia's fate for the next three centuries.",
    flavor_cz: "Bitva, která na kopci za Prahou trvala sotva dvě hodiny, a rozhodla o osudu Čech na další tři století.",
    flavor_zh: "布拉格西郊的一座山坡，一场不到两个小时的战役，决定了波希米亚此后三百年的命运。",
    flavor_de: "Eine Schlacht von kaum zwei Stunden auf einem Hügel westlich von Prag, und sie entschied Böhmens Schicksal für die nächsten drei Jahrhunderte.",
    description: "Check in at the Battle of White Mountain memorial mound, the Hvězda Game Reserve and the pilgrimage site of Our Lady of Victory on White Mountain.",
    description_cz: "Přihlaste se u Mohyly bitvy na Bílé hoře, v oboře Hvězda a na Poutním místě Panny Marie Vítězné na Bílé hoře.",
    description_zh: "打卡白山战役纪念丘、星形狩猎园和白山胜利圣母朝圣地。",
    description_de: "Checke am Grabhügel der Schlacht am Weißen Berg, im Wildgehege Stern und an der Wallfahrtsstätte Maria vom Siege am Weißen Berg ein.",
    difficulty: "easy",
    check: (stats) => done(WHITE_MOUNTAIN(stats)),
    progress: WHITE_MOUNTAIN,
  },
  {
    id: "marathon_day",
    icon: "🏃",
    name: "Marathon Day",
    name_cz: "Maratonský den",
    name_zh: "春风得意马蹄疾",
    name_de: "Marathontag",
    flavor: "Fifty cards in one day. Either your soles or your phone battery gives out first.",
    flavor_cz: "Padesát karet za jeden den. Dřív to vzdají buď podrážky, nebo baterka v telefonu.",
    flavor_zh: "一天五十张卡，鞋底和手机电量，总有一个先撑不住。",
    flavor_de: "Fünfzig Karten an einem Tag. Entweder geben zuerst deine Sohlen auf oder dein Handyakku.",
    description: "Collect 50 cards in a single day (midnight to midnight, Prague time).",
    description_cz: "Sesbírejte 50 karet během jediného dne (od půlnoci do půlnoci, pražského času).",
    description_zh: "在同一天内（布拉格时间0:00到24:00）收集50张卡。",
    description_de: "Sammle 50 Karten an einem einzigen Tag (Mitternacht bis Mitternacht, Prager Zeit).",
    difficulty: "extreme",
    check: ({ dayMaxCards }) => (dayMaxCards || 0) >= 50,
    progress: ({ dayMaxCards }) => ({ current: dayMaxCards || 0, target: 50 }),
  },
  {
    id: "payday",
    icon: "💰",
    name: "Payday",
    name_cz: "Výplata",
    name_zh: "日进斗金",
    name_de: "Zahltag",
    flavor: "A thousand XP in one day. Today the streets of Prague were your gold mine.",
    flavor_cz: "Tisíc XP za jeden den. Dnes byly pražské ulice vaším zlatým dolem.",
    flavor_zh: "一天进账一千经验，今天布拉格的大街小巷，都是你的金矿。",
    flavor_de: "Tausend XP an einem Tag. Heute waren Prags Straßen deine Goldmine.",
    description: "Earn 1,000 XP in a single day (midnight to midnight, Prague time).",
    description_cz: "Získejte 1 000 XP během jediného dne (od půlnoci do půlnoci, pražského času).",
    description_zh: "在同一天内（布拉格时间0:00到24:00）获得1000点经验。",
    description_de: "Verdiene 1.000 XP an einem einzigen Tag (Mitternacht bis Mitternacht, Prager Zeit).",
    difficulty: "hard",
    check: ({ dayMaxXp }) => (dayMaxXp || 0) >= 1000,
    progress: ({ dayMaxXp }) => ({ current: dayMaxXp || 0, target: 1000, unit: "XP" }),
  },
  {
    id: "rain_or_shine",
    icon: "🌦️",
    name: "Come Rain or Shine",
    name_cz: "Za každého počasí",
    name_zh: "风雨无阻",
    name_de: "Bei Wind und Wetter",
    flavor: "Seven days in a row, a new card every day. Prague's weather didn't make it easy.",
    flavor_cz: "Sedm dní v řadě, každý den nová karta. Pražské počasí vám to zrovna neulehčilo.",
    flavor_zh: "连续七天，天天都有新卡进账。布拉格的天气可没那么给面子。",
    flavor_de: "Sieben Tage am Stück, jeden Tag eine neue Karte. Das Prager Wetter hat es dir nicht leicht gemacht.",
    description: "Collect at least one new card on seven days in a row (Prague time).",
    description_cz: "Sesbírejte alespoň jednu novou kartu sedm dní po sobě (pražského času).",
    description_zh: "连续七天（布拉格时间），每天都至少收集一张新卡。",
    description_de: "Sammle an sieben aufeinanderfolgenden Tagen jeweils mindestens eine neue Karte (Prager Zeit).",
    difficulty: "hard",
    check: ({ longestStreak }) => (longestStreak || 0) >= 7,
    progress: ({ longestStreak }) => ({ current: longestStreak || 0, target: 7 }),
  },
  {
    id: "night_owl",
    icon: "🦉",
    name: "Night Owl",
    name_cz: "Noční sova",
    name_zh: "夜猫子",
    name_de: "Nachteule",
    flavor: "Prague after midnight: just you, the street lamps and a cat that won't go to bed.",
    flavor_cz: "Praha po půlnoci: jen vy, lampy a kocour, který nechce jít spát.",
    flavor_zh: "凌晨的布拉格，只剩你、路灯和一只不睡觉的猫。",
    flavor_de: "Prag nach Mitternacht: nur du, die Straßenlaternen und eine Katze, die nicht ins Bett will.",
    description: "Check in anywhere between midnight and 4:00 in the morning (Prague time).",
    description_cz: "Přihlaste se kdekoli mezi půlnocí a čtvrtou ráno (pražského času).",
    description_zh: "在凌晨0点到4点之间（布拉格时间）打卡一次。",
    description_de: "Checke irgendwo zwischen Mitternacht und 4:00 Uhr morgens ein (Prager Zeit).",
    difficulty: "medium",
    check: ({ nightOwl }) => (nightOwl || 0) >= 1,
    progress: ({ nightOwl }) => ({ current: nightOwl || 0, target: 1 }),
  },
  {
    id: "the_long_way_round",
    icon: "💎",
    name: "The Long Way Round",
    name_cz: "Za horami, za doly",
    name_zh: "千里迢迢",
    name_de: "Der lange Umweg",
    flavor: "A hundred kilometres and more, all for one card with a diamond in its frame.",
    flavor_cz: "Přes sto kilometrů, a to všechno kvůli jedné kartě s diamantem v rámu.",
    flavor_zh: "为了一张镶着钻石的卡，跑了一百多公里。",
    flavor_de: "Hundert Kilometer und mehr, alles für eine Karte mit einem Diamanten im Rahmen.",
    description: "Collect an Expedition card with a diamond in its frame (180 XP or more, roughly 100 km or further from Prague).",
    description_cz: "Sesbírejte kartu Výprava s diamantem v rámu (180 XP a víc, zhruba 100 km a dál od Prahy).",
    description_zh: "收集一张卡框上镶钻石的“远征”卡（经验180及以上，大约离布拉格100公里开外）。",
    description_de: "Sammle eine Expeditionskarte mit einem Diamanten im Rahmen (180 XP oder mehr, etwa 100 km oder weiter von Prag entfernt).",
    difficulty: "hard",
    check: ({ diamondExpeditions }) => (diamondExpeditions || 0) >= 1,
    progress: ({ diamondExpeditions }) => ({ current: diamondExpeditions || 0, target: 1 }),
  },
  {
    id: "for_the_citizens",
    icon: "🏛️",
    name: "Red Tape",
    name_cz: "Úřední šiml",
    name_zh: "为了市民",
    name_de: "Amtsschimmel",
    flavor: "Ten town halls and offices, and somewhere a form is still waiting for your stamp.",
    flavor_cz: "Deset radnic a úřadů, a někde na vás pořád čeká formulář s razítkem.",
    flavor_zh: "十个市政厅和衙门都跑遍了，总有一张表格还在等你盖章。",
    flavor_de: "Zehn Rathäuser und Ämter, und irgendwo wartet noch ein Formular auf deinen Stempel.",
    description: "Collect 10 cards with the Municipal label.",
    description_cz: "Sesbírejte 10 karet se štítkem Obecní.",
    description_zh: "收集10张带“市政”标签的卡片。",
    description_de: "Sammle 10 Karten mit der Kategorie „Kommunalbau“.",
    difficulty: "easy",
    check: ({ labelCount = {} }) => (labelCount.municipal || 0) >= 10,
    progress: ({ labelCount = {} }) => ({ current: labelCount.municipal || 0, target: 10, countsLabel: "municipal" }),
  },
  {
    id: "around_the_world",
    icon: "🌍",
    name: "Around the World in Prague",
    name_cz: "Cesta kolem světa",
    name_zh: "周游列国",
    name_de: "In Prag um die Welt",
    flavor: "A dozen countries before lunch, and not one passport stamp.",
    flavor_cz: "Tucet zemí ještě před obědem, a ani jedno razítko v pasu.",
    flavor_zh: "一上午走了十几个国家，护照上一个章都没盖。",
    flavor_de: "Ein Dutzend Länder vor dem Mittagessen, und kein einziger Stempel im Pass.",
    description: "Collect every card with the Embassy label. Once earned it stays, even when new embassy cards are added.",
    description_cz: "Sesbírejte všechny karty se štítkem Velvyslanectví. Jednou získaný úspěch zůstane, i když přibudou nové.",
    description_zh: "收集所有带“大使馆”标签的卡片。一旦达成就永久保留，以后新增大使馆卡也不会收回。",
    description_de: "Sammle alle Karten mit der Kategorie „Botschaft“. Einmal verdient, bleibt der Erfolg, auch wenn neue Botschaftskarten hinzukommen.",
    difficulty: "hard",
    check: ({ checkedSlugs, embassySlugs = [] }) => embassySlugs.length > 0 && embassySlugs.every((s) => checkedSlugs.includes(s)),
    progress: ({ checkedSlugs, embassySlugs = [] }) => ({ current: embassySlugs.filter((s) => checkedSlugs.includes(s)).length, target: Math.max(1, embassySlugs.length), slugs: embassySlugs }),
  },
  {
    id: "no_tourists_here",
    icon: "🏘️",
    name: "No Tourists Here",
    name_cz: "Tady turisti nejsou",
    name_zh: "这里没有游客",
    name_de: "Keine Touristen hier",
    flavor: "Thirty cards where no tour group ever goes. Out here, Prague is just home.",
    flavor_cz: "Třicet karet tam, kam žádný zájezd nikdy nedojde. Tady je Praha prostě doma.",
    flavor_zh: "三十张卡，都在旅行团从来不去的地方。在这里，布拉格就只是家。",
    flavor_de: "Dreißig Karten, wo nie eine Reisegruppe hinkommt. Hier draußen ist Prag einfach ein Zuhause.",
    description: "Collect 30 cards in Prague 8 to 22 (outside Prague 1 to 7; cards outside the city don't count).",
    description_cz: "Sesbírejte 30 karet v Praze 8 až 22 (mimo Prahu 1 až 7; karty mimo město se nepočítají).",
    description_zh: "收集30张位于布拉格8区到22区的卡片（不在1到7区；城外的卡片不算）。",
    description_de: "Sammle 30 Karten in Prag 8 bis 22 (außerhalb von Prag 1 bis 7; Karten außerhalb der Stadt zählen nicht).",
    difficulty: "hard",
    check: ({ districtCount = {} }) => OUTER_DISTRICT_CARDS(districtCount) >= 30,
    progress: ({ districtCount = {} }) => ({ current: OUTER_DISTRICT_CARDS(districtCount), target: 30 }),
  },
  {
    id: "troy_not_in_greece",
    icon: "🐴",
    name: "Troy, Prague 7",
    name_cz: "Trója není v Řecku",
    name_zh: "特洛伊不在希腊",
    name_de: "Troja, Prag 7",
    flavor: "A chateau, a vineyard, a zoo and a wooden horse. No Greeks, though.",
    flavor_cz: "Zámek, vinice, zoo a dřevěný kůň. Jen Řekové tu nejsou.",
    flavor_zh: "城堡、葡萄园、动物园，还有一匹木马，就是没有希腊人。",
    flavor_de: "Ein Schloss, ein Weinberg, ein Zoo und ein Holzpferd. Nur Griechen gibt es keine.",
    description: "Collect 5 cards in Troja, including the Trojan Horse.",
    description_cz: "Sesbírejte 5 karet v Tróji, mezi nimi Trojský kůň.",
    description_zh: "收集特罗亚的5张卡片，其中必须包括“特洛伊木马”。",
    description_de: "Sammle 5 Karten in Troja, darunter das Trojanische Pferd.",
    difficulty: "easy",
    check: (stats) => done(TROJA(stats)),
    progress: TROJA,
  },
  {
    id: "neutral_fan",
    icon: "⚽",
    name: "Neutral Fan",
    name_cz: "Nestranný fanoušek",
    name_zh: "中立球迷",
    name_de: "Neutraler Fan",
    flavor: "You've been to both Slavia's ground and Sparta's. Now you have to pick a side.",
    flavor_cz: "Byli jste na Slavii i na Spartě. Teď si musíte vybrat stranu.",
    flavor_zh: "斯拉维亚和斯巴达的主场你都去过了，现在总得选一边了吧。",
    flavor_de: "Du warst im Stadion von Slavia und in dem von Sparta. Jetzt musst du dich entscheiden.",
    description: "Check in at Fortuna Arena, epet ARENA, O2 Arena Praha, the Great Strahov Stadium, Juliska Stadium, Ďolíček Stadium and Viktoria Žižkov Stadium.",
    description_cz: "Přihlaste se ve Fortuna Areně, epet ARENĚ, O2 Areně Praha, na Velkém strahovském stadionu, na Julisce, v Ďolíčku a na stadionu Viktorie Žižkov.",
    description_zh: "打卡幸运竞技场、epet竞技场、O2竞技场、斯特拉霍夫大球场、尤利斯卡球场、德约利切克球场和日什科夫维多利亚球场。",
    description_de: "Checke in der Fortuna Arena, der epet ARENA, der O2 Arena Praha, im Großen Strahov-Stadion, im Stadion Juliska, im Stadion Ďolíček und im Stadion Viktoria Žižkov ein.",
    difficulty: "medium",
    check: (stats) => done(STADIUMS(stats)),
    progress: STADIUMS,
  },
  {
    id: "city_of_silver",
    icon: "🪙",
    name: "City of Silver",
    name_cz: "Stříbrné město",
    name_zh: "白银之城",
    name_de: "Stadt des Silbers",
    flavor: "Silver minted the Prague groschen, raised a cathedral for the miners and, in the end, decorated a chapel with bones.",
    flavor_cz: "Stříbro razilo pražské groše, postavilo horníkům katedrálu a nakonec vyzdobilo kapli kostmi.",
    flavor_zh: "白银铸出了布拉格格罗申，为矿工盖起了大教堂，最后还用人骨装点了一座小礼拜堂。",
    flavor_de: "Silber prägte den Prager Groschen, baute den Bergleuten eine Kathedrale und schmückte am Ende eine Kapelle mit Knochen.",
    description: "Check in at these 5 places in and around Kutná Hora: Kutná Hora, the Italian Court, St. Barbara's Cathedral, the Sedlec Ossuary and Sedlec Monastery.",
    description_cz: "Přihlaste se na těchto 5 místech v Kutné Hoře a okolí: Kutná Hora, Vlašský dvůr, Chrám svaté Barbory, Kostnice Sedlec a Sedlecký klášter.",
    description_zh: "打卡库特纳霍拉及其周边的5个地点：库特纳霍拉、意大利宫、圣芭芭拉大教堂、塞德莱茨藏骨堂和塞德莱茨修道院。",
    description_de: "Checke an diesen 5 Orten in und um Kutná Hora ein: Kutná Hora, Welscher Hof, St.-Barbara-Kirche, Beinhaus Sedlec und Kloster Sedlec.",
    difficulty: "extreme",
    check: (stats) => done(SILVER_CITY(stats)),
    progress: SILVER_CITY,
  },
  {
    id: "back_and_forth",
    icon: "↔️",
    name: "Back and Forth",
    name_cz: "Sem a tam",
    name_zh: "反复横跳",
    name_de: "Hin und her",
    flavor: "Old Town side, castle side, Old Town side... Even the Vltava is getting dizzy.",
    flavor_cz: "Staroměstská strana, hradní strana, zase staroměstská… I Vltavě se z vás točí hlava.",
    flavor_zh: "老城侧，城堡侧，再老城侧……伏尔塔瓦河都被你看晕了。",
    flavor_de: "Altstadtseite, Burgseite, Altstadtseite ... Selbst der Moldau wird schwindlig.",
    description: "Collect 6 cards in a row, switching banks of the Vltava each time (either bank first), all within 24 hours. Cards on bridges and islands and cards outside Prague don't count: they neither add to the run nor break it.",
    description_cz: "Seberte 6 karet za sebou, pokaždé na opačném břehu Vltavy (začít můžete na kterémkoli), vše do 24 hodin. Karty na mostech a ostrovech a karty mimo Prahu se nepočítají: řadu neprodlouží ani nepřeruší.",
    description_zh: "连续收集6张卡片，每一张都要换到伏尔塔瓦河的另一岸（从哪一岸开始都行），并在24小时内完成。桥上和岛上的卡片以及布拉格以外的卡片不算：既不计入，也不会打断连续。",
    description_de: "Sammle 6 Karten hintereinander und wechsle dabei jedes Mal das Moldauufer (egal, welches zuerst), alles innerhalb von 24 Stunden. Karten auf Brücken und Inseln und Karten außerhalb Prags zählen nicht: Sie verlängern die Serie nicht und unterbrechen sie auch nicht.",
    difficulty: "medium",
    check: ({ zigzag }) => (zigzag || 0) >= 6,
    progress: ({ zigzag }) => ({ current: zigzag || 0, target: 6 }),
  },
  {
    id: "truth_prevails",
    icon: "🇨🇿",
    name: "Truth Prevails",
    name_cz: "Pravda vítězí",
    name_zh: "真理必胜",
    name_de: "Die Wahrheit siegt",
    flavor: "A dictionary, a history, a theatre, a museum, and a republic at the end of it all.",
    flavor_cz: "Slovník, dějiny, divadlo, muzeum a na konci toho všeho republika.",
    flavor_zh: "一部词典，一部历史，一座剧院，一座博物馆，最后换来一个共和国。",
    flavor_de: "Ein Wörterbuch, eine Geschichte, ein Theater, ein Museum und am Ende eine Republik.",
    description: "Check in at the Jan Hus Monument, Palacký Square, the Josef Jungmann Monument, the Božena Němcová Statue, the National Museum, the National Theatre, Vyšehrad Cemetery, the T. G. Masaryk Memorial and Lány Chateau, and collect at least 20 National Revival cards.",
    description_cz: "Přihlaste se u Památníku Jana Husa, na Palackého náměstí, u Pomníku Josefa Jungmanna, u Pomníku Boženy Němcové, v Národním muzeu, v Národním divadle, na Vyšehradském hřbitově, u Památníku Tomáše Garrigua Masaryka a na zámku Lány a sesbírejte alespoň 20 karet Národní obrození.",
    description_zh: "打卡扬·胡斯纪念碑、帕拉茨基广场、约瑟夫·荣格曼纪念碑、鲍日娜·聂姆佐娃铜像、国家博物馆、国家剧院、维谢赫拉德公墓、托马斯·马萨里克纪念像和拉尼城堡，并收集至少20张“民族复兴”卡片。",
    description_de: "Checke am Jan-Hus-Denkmal, am Palacký-Platz, am Josef-Jungmann-Denkmal, am Božena-Němcová-Denkmal, im Nationalmuseum, im Nationaltheater, auf dem Vyšehrader Friedhof, an der T.-G.-Masaryk-Gedenkstätte und im Schloss Lány ein, und sammle mindestens 20 Karten der Kategorie Nationale Wiedergeburt.",
    difficulty: "hard",
    check: (stats) => done(TRUTH_PREVAILS(stats)),
    progress: TRUTH_PREVAILS,
  },
  {
    id: "renaissance_man",
    icon: "📐",
    name: "Renaissance Man",
    name_cz: "Renesanční člověk",
    name_zh: "以人为本",
    name_de: "Renaissancemensch",
    flavor: "Arcades, sgraffito and gables: you've learned to spot an Italian idea in a Bohemian town.",
    flavor_cz: "Arkády, sgrafita a štíty: italský nápad v českém městě už poznáte na první pohled.",
    flavor_zh: "拱廊、五彩刮画和山墙：你已经能一眼认出波希米亚城里的意大利点子。",
    flavor_de: "Arkaden, Sgraffito und Giebel: Du erkennst jetzt eine italienische Idee in einer böhmischen Stadt.",
    description: "Collect 13 Renaissance cards.",
    description_cz: "Sesbírejte 13 karet Renesance.",
    description_zh: "收集13张“文艺复兴”卡片。",
    description_de: "Sammle 13 Renaissance-Karten.",
    difficulty: "medium",
    check: ({ labelCount }) => (labelCount.renaissance || 0) >= 13,
    progress: ({ labelCount }) => ({ current: labelCount.renaissance || 0, target: 13, countsLabel: "renaissance" }),
  },
  {
    id: "generalissimo",
    icon: "⚔️",
    name: "Generalissimo",
    name_cz: "Generalissimus",
    name_zh: "大元帅",
    name_de: "Generalissimus",
    flavor: "He tore down twenty-six houses to make room for one palace, and paid for it with estates seized after White Mountain.",
    flavor_cz: "Pro jeden palác dal zbořit šestadvacet domů a zaplatil ho statky zabavenými po Bílé hoře.",
    flavor_zh: "为了一座宫殿，他拆了二十六栋房子，花的是白山战役后没收来的庄园。",
    flavor_de: "Er ließ sechsundzwanzig Häuser abreißen, um Platz für einen Palast zu schaffen, und bezahlte ihn mit Gütern, die nach dem Weißen Berg beschlagnahmt worden waren.",
    description: "Check in at Wallenstein Palace, the Wallenstein Garden, the Wallenstein Riding School, the Hercules Fighting the Dragon Fountain and the artificial stalactite wall.",
    description_cz: "Přihlaste se ve Valdštejnském paláci, ve Valdštejnské zahradě, ve Valdštejnské jízdárně, u Herkulovy kašny a u Umělé krápníkové stěny.",
    description_zh: "打卡华伦斯坦宫、华伦斯坦花园、华伦斯坦骑术学校、赫拉克勒斯战龙喷泉和钟乳石墙。",
    description_de: "Checke im Waldstein-Palais, im Waldsteingarten, in der Waldstein-Reitschule, am Brunnen „Herkules im Kampf mit dem Drachen“ und an der künstlichen Tropfsteinwand ein.",
    difficulty: "easy",
    check: (stats) => done(WALLENSTEIN(stats)),
    progress: WALLENSTEIN,
  },
  {
    id: "aeiou",
    icon: "🦅",
    name: "AEIOU",
    name_cz: "AEIOU",
    name_zh: "AEIOU",
    name_de: "AEIOU",
    flavor: "Five vowels, four hundred years, and nobody knows what they meant.",
    flavor_cz: "Pět samohlásek, čtyři sta let, a co znamenají, neví nikdo.",
    flavor_zh: "五个字母，四百年江山，到底什么意思没人知道。",
    flavor_de: "Fünf Vokale, vierhundert Jahre, und niemand weiß, was sie bedeuten sollten.",
    description: "Check in at the Singing Fountain in the Royal Garden, Queen Anne's Summer Palace, Hvězda Game Reserve, the Ball Game Hall of Prague Castle, the New Royal Palace, the Maria Theresa Statue, Kranner's Fountain and Sophie Chotek's Fan, and at one of these two: Konopiště Castle or Brandýs nad Labem Castle.",
    description_cz: "Přihlaste se u Zpívající fontány v Královské zahradě, v Letohrádku královny Anny, v oboře Hvězda, v Míčovně Pražského hradu, v Novém královském paláci, u Sochy Marie Terezie, u Krannerovy kašny a u Vějíře Žofie Chotkové a k tomu na jednom z těchto dvou zámků: Konopiště, nebo Brandýs nad Labem.",
    description_zh: "打卡皇家花园的歌唱喷泉、安娜王后夏宫、星形猎苑、布拉格城堡球场馆、新皇宫、玛丽亚·特蕾莎雕像、克兰纳喷泉和索菲·霍泰克之扇，再从科诺皮什捷城堡和拉贝河畔布兰迪斯城堡中任选1处。",
    description_de: "Checke an der Singenden Fontäne im Königsgarten, im Lustschloss der Königin Anna, im Wildgehege Stern, im Ballhaus der Prager Burg, im Neuen Königspalast, an der Maria-Theresia-Statue, am Kranner-Brunnen und am Fächer der Sophie Chotek ein, dazu auf einem dieser beiden Schlösser: Konopischt oder Brandeis.",
    difficulty: "hard",
    check: (stats) => done(HABSBURG(stats)),
    progress: HABSBURG,
  },
  {
    id: "all_that_glitters",
    icon: "✨",
    name: "All That Glitters",
    name_cz: "Zlato a štuk",
    name_zh: "金碧辉煌",
    name_de: "Nicht alles, was glänzt",
    flavor: "Gold, marble that is really painted plaster, and saints who never stand still.",
    flavor_cz: "Zlato, mramor, který je ve skutečnosti malovaný štuk, a světci, kteří nikdy nestojí klidně.",
    flavor_zh: "金箔、其实是彩绘灰泥的大理石，还有从来站不安稳的圣人。",
    flavor_de: "Gold, Marmor, der in Wahrheit bemalter Gips ist, und Heilige, die nie stillstehen.",
    description: "Collect 50 Baroque cards.",
    description_cz: "Sesbírejte 50 karet Baroko.",
    description_zh: "收集50张“巴洛克”卡片。",
    description_de: "Sammle 50 Barock-Karten.",
    difficulty: "hard",
    check: ({ labelCount }) => (labelCount.baroque || 0) >= 50,
    progress: ({ labelCount }) => ({ current: labelCount.baroque || 0, target: 50, countsLabel: "baroque" }),
  },
  {
    id: "pure_gold",
    icon: "🌟",
    name: "Pure Gold",
    name_cz: "Ryzí zlato",
    name_zh: "金光闪闪",
    name_de: "Pures Gold",
    flavor: "Five legendary cards. Mind your eyes.",
    flavor_cz: "Pět legendárních karet. Pozor na oči.",
    flavor_zh: "五张传说卡，小心闪到眼睛。",
    flavor_de: "Fünf legendäre Karten. Pass auf deine Augen auf.",
    description: "Collect 5 Legendary cards.",
    description_cz: "Sesbírejte 5 legendárních karet.",
    description_zh: "收集5张“传说”卡片。",
    description_de: "Sammle 5 legendäre Karten.",
    difficulty: "easy",
    check: ({ rarityCount = {} }) => (rarityCount.legend || 0) >= 5,
    progress: ({ rarityCount = {} }) => ({ current: rarityCount.legend || 0, target: 5, countsRarity: "legend" }),
  },
  {
    id: "they_glow_at_night",
    icon: "✨",
    name: "They Glow at Night",
    name_cz: "V noci svítí",
    name_zh: "它们晚上会发光",
    name_de: "Sie leuchten im Dunkeln",
    flavor: "Keep them in a drawer, or nobody in the house will get any sleep.",
    flavor_cz: "Schovejte je do šuplíku, jinak se v domě nikdo nevyspí.",
    flavor_zh: "把它们收进抽屉吧，不然家里谁都睡不着。",
    flavor_de: "Bewahr sie in einer Schublade auf, sonst schläft im ganzen Haus niemand mehr.",
    description: "Collect 30 cards of Epic rarity or higher (Epic, Mythic and Legendary; Expedition cards count too).",
    description_cz: "Sesbírejte 30 karet vzácnosti Epická a vyšší (Epická, Mýtická a Legendární; počítají se i karty Výpravy).",
    description_zh: "收集30张稀有度在“史诗”及以上的卡片（史诗、神话、传说，远征卡也算）。",
    description_de: "Sammle 30 Karten der Seltenheit Episch oder höher (Episch, Mythisch und Legendär; Expeditionskarten zählen auch).",
    difficulty: "medium",
    check: (stats) => glowingCount(stats) >= 30,
    progress: (stats) => ({ current: glowingCount(stats), target: 30 }),
  },
  {
    id: "where_two_rivers_meet",
    icon: "🏞️",
    name: "Where Two Rivers Meet",
    name_cz: "Kde se řeky potkávají",
    name_zh: "两河交汇",
    name_de: "Wo zwei Flüsse sich treffen",
    flavor: "The Berounka comes all the way from Plzeň to end here. The Vltava doesn't even slow down.",
    flavor_cz: "Berounka teče celou cestu z Plzně, aby tady skončila. Vltava ani nezpomalí.",
    flavor_zh: "贝罗温卡河从比尔森一路流来，在这里走到尽头；伏尔塔瓦河连脚步都没放慢。",
    flavor_de: "Die Berounka kommt den ganzen Weg aus Pilsen, nur um hier zu enden. Die Moldau wird nicht einmal langsamer.",
    description: "Check in at the Berounka–Vltava Confluence.",
    description_cz: "Přihlaste se u Soutoku Berounky a Vltavy.",
    description_zh: "打卡贝罗温卡与伏尔塔瓦河交汇处。",
    description_de: "Checke am Zusammenfluss von Berounka und Moldau ein.",
    difficulty: "medium",
    check: (stats) => done(CONFLUENCE(stats)),
    progress: CONFLUENCE,
  },
  {
    id: "vltava_to_elbe",
    icon: "⛵",
    name: "From the Vltava to the Elbe",
    name_cz: "Od Vltavy k Labi",
    name_zh: "从伏尔塔瓦到易北河",
    name_de: "Von der Moldau zur Elbe",
    flavor: "At Mělník the Vltava gives up its name and flows on as the Elbe, all the way to Hamburg.",
    flavor_cz: "U Mělníka se Vltava vzdá svého jména a teče dál jako Labe, až do Hamburku.",
    flavor_zh: "到了梅尔尼克，伏尔塔瓦河交出名字，改叫易北河，一路流到汉堡。",
    flavor_de: "Bei Mělník gibt die Moldau ihren Namen auf und fließt als Elbe weiter, bis nach Hamburg.",
    description: "Check in at any 2 of these 4 places on the Elbe: Brandýs nad Labem Castle, Mělník Old Town, Mělník Chateau and Stará Boleslav.",
    description_cz: "Přihlaste se na libovolných 2 z těchto 4 míst na Labi: zámek Brandýs nad Labem, Staré město Mělník, zámek Mělník a Stará Boleslav.",
    description_zh: "在易北河畔的以下4个地点中任选2个打卡：拉贝河畔布兰迪斯城堡、梅尔尼克老城、梅尔尼克城堡和旧博莱斯拉夫。",
    description_de: "Checke an 2 beliebigen dieser 4 Orte an der Elbe ein: Schloss Brandýs nad Labem, Altstadt von Mělník, Schloss Mělník und Stará Boleslav.",
    difficulty: "hard",
    check: (stats) => done(ELBE(stats)),
    progress: ELBE,
  },
  {
    id: "spring_among_the_ruins",
    icon: "🏚️",
    name: "Spring Among the Ruins",
    name_cz: "Jaro mezi troskami",
    name_zh: "城春草木深",
    name_de: "Frühling in den Ruinen",
    flavor: "The castles fell, and the trees moved in.",
    flavor_cz: "Hrady padly a nastěhovaly se do nich stromy.",
    flavor_zh: "城堡塌了，树住了进来。",
    flavor_de: "Die Burgen fielen, und die Bäume zogen ein.",
    description: "Collect 15 Ruin cards.",
    description_cz: "Sesbírejte 15 karet Zřícenina.",
    description_zh: "收集15张“遗迹”卡片。",
    description_de: "Sammle 15 Ruinen-Karten.",
    difficulty: "hard",
    check: ({ labelCount }) => (labelCount.ruin || 0) >= 15,
    progress: ({ labelCount }) => ({ current: labelCount.ruin || 0, target: 15, countsLabel: "ruin" }),
  },
  {
    id: "vampire",
    icon: "🧛",
    name: "Vampire",
    name_cz: "Upír",
    name_zh: "吸血鬼",
    name_de: "Vampir",
    flavor: "Twenty-five castles. People are starting to ask whether you sleep in a coffin.",
    flavor_cz: "Pětadvacet hradů. Lidé se začínají ptát, jestli nespíte v rakvi.",
    flavor_zh: "二十五座城堡了，大家开始怀疑你是不是睡在棺材里。",
    flavor_de: "Fünfundzwanzig Burgen. Die Leute fragen sich langsam, ob du in einem Sarg schläfst.",
    description: "Collect 25 Castle & Fortress cards.",
    description_cz: "Sesbírejte 25 karet Hrad & Pevnost.",
    description_zh: "收集25张“城堡与要塞”卡片。",
    description_de: "Sammle 25 Karten der Kategorie Burg & Festung.",
    difficulty: "hard",
    check: ({ labelCount }) => (labelCount["castle and fortress"] || 0) >= 25,
    progress: ({ labelCount }) => ({ current: labelCount["castle and fortress"] || 0, target: 25, countsLabel: "castle and fortress" }),
  },
  {
    id: "coast_of_bohemia",
    icon: "🌊",
    name: "The Coast of Bohemia",
    name_cz: "Pobřeží Čech",
    name_zh: "波希米亚海岸",
    name_de: "Die Küste Böhmens",
    flavor: "Shakespeare gave Bohemia a coast. You'll have to make do with ponds.",
    flavor_cz: "Shakespeare dal Čechám mořské pobřeží. Vy si budete muset vystačit s rybníky.",
    flavor_zh: "莎士比亚给了波希米亚一片海岸，你就将就着逛逛池塘吧。",
    flavor_de: "Shakespeare hat Böhmen eine Küste geschenkt. Du musst dich mit Teichen begnügen.",
    description: "Collect at least 10 Waterbody cards, including Rudolf's Pond, Prokopské Pond, the Hostivař Reservoir and the Meanders of the Botič.",
    description_cz: "Sesbírejte alespoň 10 karet Vodní plocha, mezi nimi Rudolfův rybník, Prokopské jezírko, Vodní nádrž Hostivař a Meandry Botiče.",
    description_zh: "收集至少10张“水体”卡片，其中必须包括鲁道夫池塘、普罗科普斯克池塘、霍斯蒂瓦日水库和博季奇河曲。",
    description_de: "Sammle mindestens 10 Karten der Kategorie Gewässer, darunter den Rudolfsteich, den Prokop-Teich, die Talsperre Hostivař und die Mäander des Botič.",
    difficulty: "hard",
    check: (stats) => done(COAST_OF_BOHEMIA(stats)),
    progress: COAST_OF_BOHEMIA,
  },
  {
    id: "aula_regia",
    icon: "👑",
    name: "Aula Regia",
    name_cz: "Aula Regia",
    name_zh: "国王之庭",
    name_de: "Aula Regia",
    flavor: "A king founded a monastery here to be buried in, and the abbots wrote his chronicle.",
    flavor_cz: "Král tu založil klášter, aby v něm byl pohřben, a opati mu sepsali kroniku.",
    flavor_zh: "一位国王在这里建了修道院，好让自己长眠于此；院长们则替他写下了编年史。",
    flavor_de: "Ein König gründete hier ein Kloster, um darin begraben zu werden, und die Äbte schrieben seine Chronik.",
    description: "Collect 80% of the cards in Zbraslav, including Zbraslav Chateau.",
    description_cz: "Sesbírejte 80 % karet na Zbraslavi, mezi nimi Zbraslavský zámek.",
    description_zh: "收集兹布拉斯拉夫80%的卡片，其中必须包括兹布拉斯拉夫宫。",
    description_de: "Sammle 80 % der Karten in Zbraslav, darunter das Schloss Zbraslav.",
    difficulty: "medium",
    check: (stats) => done(ZBRASLAV(stats)),
    progress: ZBRASLAV,
  },
  {
    id: "barrandes_apprentice",
    icon: "🪨",
    name: "Amateur Geologist",
    name_cz: "Amatérský geolog",
    name_zh: "地理爱好者",
    name_de: "Hobbygeologe",
    flavor: "Prague stands on a seabed some 400 million years old. Everyone else looks at the churches; you went to read the rocks.",
    flavor_cz: "Praha stojí na mořském dně starém asi 400 milionů let. Ostatní koukají na kostely, vy jste šli číst skály.",
    flavor_zh: "布拉格脚下是约四亿年前的海底。别人看教堂，你蹲下来读石头。",
    flavor_de: "Prag steht auf einem Meeresboden, der rund 400 Millionen Jahre alt ist. Alle anderen schauen sich die Kirchen an, du bist losgezogen, um in den Felsen zu lesen.",
    description: "Collect at least 15 Geology cards, including the Barrandov Rocks, the Braník Rock Cliff, the Geologická tram stop, the Podolí Profile, the Letná Profile and the Prague Fault.",
    description_cz: "Sesbírejte alespoň 15 karet Geologie, mezi nimi Barrandovské skály, Bránické skály, Tramvajová zastávka Geologická, Podolský profil, Letenský profil a Pražský zlom.",
    description_zh: "收集至少15张“地质”卡片，其中必须包括巴兰多夫岩层、布拉尼克岩壁、Geologická电车站、波多尔剖面、莱特纳地质剖面和布拉格断层。",
    description_de: "Sammle mindestens 15 Karten der Kategorie Geografie, darunter die Barrandov-Felsen, die Felswand von Braník, die Straßenbahnhaltestelle Geologická, das Podolí-Profil, das Letná-Profil und die Prager Verwerfung.",
    difficulty: "hard",
    check: (stats) => done(BARRANDE(stats)),
    progress: BARRANDE,
  },
  {
    id: "old_town_regular",
    icon: "🕰️",
    name: "Old Town Regular",
    name_cz: "Staroměstský štamgast",
    name_zh: "老城常客",
    name_de: "Stammgast in der Altstadt",
    flavor: "You know which alley skips the crowd at the clock, and you no longer wait for the apostles.",
    flavor_cz: "Víte, kterou uličkou obejít dav u orloje, a na apoštoly už nečekáte.",
    flavor_zh: "你知道哪条小巷能绕开天文钟前的人群，也早就不再等那些使徒出场了。",
    flavor_de: "Du weißt, durch welche Gasse du der Menge vor der Uhr ausweichst, und auf die Apostel wartest du längst nicht mehr.",
    description: "Collect 90% of the cards in the Old Town.",
    description_cz: "Sesbírejte 90 % karet na Starém Městě.",
    description_zh: "收集老城90%的卡片。",
    description_de: "Sammle 90 % der Karten in der Altstadt.",
    difficulty: "extreme",
    check: (stats) => done(OLD_TOWN(stats)),
    progress: OLD_TOWN,
  },
  {
    id: "lesser_town_not_less",
    icon: "🏘️",
    name: "Tales of the Lesser Town",
    name_cz: "Povídky malostranské",
    name_zh: "小城故事",
    name_de: "Kleinseitner Geschichten",
    flavor: "Neruda wrote thirteen. The rest are yours.",
    flavor_cz: "Neruda jich napsal třináct. Zbytek je na vás.",
    flavor_zh: "聂鲁达写了十三个，剩下的归你。",
    flavor_de: "Neruda schrieb dreizehn. Der Rest gehört dir.",
    description: "Collect 90% of the cards in the Lesser Town.",
    description_cz: "Sesbírejte 90 % karet na Malé Straně.",
    description_zh: "收集小城90%的卡片。",
    description_de: "Sammle 90 % der Karten auf der Kleinseite.",
    difficulty: "extreme",
    check: (stats) => done(LESSER_TOWN(stats)),
    progress: LESSER_TOWN,
  },
  {
    id: "art_lover",
    icon: "🎨",
    name: "Art Lover",
    name_cz: "Milovník umění",
    name_zh: "文艺青年",
    name_de: "Kunstliebhaber",
    flavor: "Statues, stages and galleries: you came for the city and stayed for the art.",
    flavor_cz: "Sochy, jeviště a galerie: přišli jste kvůli městu a zůstali kvůli umění.",
    flavor_zh: "雕像、舞台和画廊：你为了城市而来，却为了艺术留下。",
    flavor_de: "Statuen, Bühnen und Galerien: Du kamst wegen der Stadt und bliebst wegen der Kunst.",
    description: "Check in at the Barrandov Film Studios and at one place for each of the other arts: a gallery, a music venue, a theatre and a sculpture (the choices are listed below), and collect 50 cards with the Sculpture or the Culture and Art label (a card with both counts once).",
    description_cz: "Přihlaste se ve Filmových ateliérech Barrandov a na jednom místě za každé další umění: v galerii, v hudebním sále nebo muzeu, v divadle a u sochy (na výběr níže), a sesbírejte 50 karet se štítkem Socha nebo Kultura a umění (karta s oběma se počítá jednou).",
    description_zh: "打卡巴兰多夫电影制片厂，再为其他每门艺术各打卡一处：美术馆、音乐、戏剧、雕塑（可选地点见下方），并收集50张带“雕塑”或“文化与艺术”标签的卡片（两个标签都有的卡片只算一次）。",
    description_de: "Checke in den Barrandov-Filmstudios und an je einem Ort für jede der anderen Künste ein: eine Galerie, ein Musikort, ein Theater und eine Skulptur (die Auswahl steht unten), und sammle 50 Karten der Kategorie Skulptur oder Kultur und Kunst (eine Karte mit beiden zählt einmal).",
    difficulty: "hard",
    check: (stats) => done(ART_PROGRESS(stats)),
    progress: ART_PROGRESS,
  },
  {
    id: "cabinet_of_curiosities",
    icon: "🔭",
    name: "Cabinet of Curiosities",
    name_cz: "Kabinet kuriozit",
    name_zh: "珍奇柜",
    name_de: "Wunderkammer",
    flavor: "Astronomers, alchemists and lions at the castle: Rudolf II collected everything, people included.",
    flavor_cz: "Astronomové, alchymisté a lvi na Hradě: Rudolf II. sbíral všechno, lidi nevyjímaje.",
    flavor_zh: "天文学家、炼金术士，还有城堡里的狮子：鲁道夫二世什么都收藏，连人也不例外。",
    flavor_de: "Astronomen, Alchemisten und Löwen auf der Burg: Rudolf II. sammelte alles, Menschen eingeschlossen.",
    description: "Check in at the New Royal Palace, Golden Lane, the Deer Moat, the Rudolf Tunnel, Rudolf's Pond, Speculum Alchemiae and the Tycho Brahe and Johannes Kepler Monument.",
    description_cz: "Přihlaste se v Novém královském paláci, ve Zlaté uličce, v Jelením příkopu, u Rudolfovy štoly, u Rudolfova rybníka, v Speculum Alchemiae a u Sousoší Tychona Brahe a Johanna Keplera.",
    description_zh: "打卡新皇宫、黄金巷、鹿沟、鲁道夫水道、鲁道夫池塘、炼金术之镜和第谷·布拉赫与约翰内斯·开普勒纪念雕像。",
    description_de: "Checke im Neuen Königspalast, im Goldenen Gässchen, im Hirschgraben, im Rudolfstunnel, am Rudolfsteich, im Speculum Alchemiae und am Denkmal für Tycho Brahe und Johannes Kepler ein.",
    difficulty: "medium",
    check: (stats) => done(RUDOLF(stats)),
    progress: RUDOLF,
  },
  {
    id: "virginia_creeper",
    icon: "⛰️",
    name: "Virginia Creeper",
    name_cz: "Přísavník",
    name_zh: "爬山虎",
    name_de: "Wilder Wein",
    flavor: "Prague has more hills than Rome, and you've climbed every one of them.",
    flavor_cz: "Praha má víc kopců než Řím a vy jste vylezli na všechny.",
    flavor_zh: "布拉格的山比罗马还多，而你一座不落地爬了个遍。",
    flavor_de: "Prag hat mehr Hügel als Rom, und du bist auf jeden einzelnen geklettert.",
    description: "Collect one card on each of Prague's ten hills: Petřín, Vítkov, Vyšehrad, Letná, Děvín, Ládví, White Mountain, Parukářka, Tyršův vrch and Kavčí hory.",
    description_cz: "Seberte jednu kartu na každém z deseti pražských kopců: Petřín, Vítkov, Vyšehrad, Letná, Děvín, Ládví, Bílá hora, Parukářka, Tyršův vrch a Kavčí hory.",
    description_zh: "在布拉格十座山上各收集一张卡片：佩特任山、维特科夫山、高堡、莱特纳、德文山、拉德维山、白山、帕鲁卡日卡山、蒂尔什山和卡夫奇山。",
    description_de: "Sammle eine Karte auf jedem der zehn Prager Hügel: Petřín, Vítkov, Vyšehrad, Letná, Děvín, Ládví, Weißer Berg, Parukářka, Tyršův vrch und Kavčí hory.",
    difficulty: "hard",
    check: (stats) => done(HILLS_PROGRESS(stats)),
    progress: HILLS_PROGRESS,
  },
  {
    id: "city_villages",
    icon: "🏘️",
    name: "City Villages",
    name_cz: "Vesnice ve městě",
    name_zh: "城中村",
    name_de: "Dörfer in der Stadt",
    flavor: "Prague swallowed them whole. They kept their ponds and chapels anyway.",
    flavor_cz: "Praha je spolkla celé. Své rybníky a kapličky si přesto nechaly.",
    flavor_zh: "布拉格把它们整个吞了下去，它们还是留着自己的池塘和小教堂。",
    flavor_de: "Prag hat sie verschluckt. Ihre Teiche und Kapellen haben sie trotzdem behalten.",
    description: "Check in at any 12 of these 26 old villages inside Prague.",
    description_cz: "Přihlaste se v libovolných 12 z těchto 26 starých vesnic na území Prahy.",
    description_zh: "在布拉格城内以下26个老村子中任选12个打卡。",
    description_de: "Checke in 12 beliebigen dieser 26 alten Dörfer innerhalb Prags ein.",
    difficulty: "hard",
    check: (stats) => done(CITY_VILLAGES(stats)),
    progress: CITY_VILLAGES,
  },
  {
    id: "knight_errant",
    icon: "🏰",
    name: "Knight Errant",
    name_cz: "Potulný rytíř",
    name_zh: "游侠骑士",
    name_de: "Fahrender Ritter",
    flavor: "One castle is a trip. Three castles is a quest.",
    flavor_cz: "Jeden hrad je výlet. Tři hrady jsou výprava rytíře.",
    flavor_zh: "去一座城堡叫出游，去三座城堡才叫游侠。",
    flavor_de: "Eine Burg ist ein Ausflug. Drei Burgen sind eine Queste.",
    description: "Check in at any 3 of these 8 castles: Karlštejn, Křivoklát, Konopiště, Český Šternberk, Bezděz, Orlík, Zvíkov, and Točník and Žebrák.",
    description_cz: "Přihlaste se na libovolných 3 z těchto 8 hradů a zámků: Karlštejn, Křivoklát, Konopiště, Český Šternberk, Bezděz, Orlík, Zvíkov a Točník se Žebrákem.",
    description_zh: "在以下8处城堡中任选3处打卡：卡尔什泰因、克日沃克拉特、科诺皮什捷、切斯基什滕贝克、贝兹杰兹、奥尔利克、兹维科夫，以及托奇尼克与热布拉克。",
    description_de: "Checke in 3 beliebigen dieser 8 Burgen ein: Karlštejn, Křivoklát, Konopiště, Český Šternberk, Bezděz, Orlík, Zvíkov sowie Točník und Žebrák.",
    difficulty: "extreme",
    check: (stats) => done(CASTLE_TOUR(stats)),
    progress: CASTLE_TOUR,
  },
  {
    id: "paradise_found",
    icon: "🪨",
    name: "Paradise Found",
    name_cz: "Ráj nalezen",
    name_zh: "复乐园",
    name_de: "Das wiedergefundene Paradies",
    flavor: "Sandstone towers, castles grown out of the rock, and a two-towered ruin you can see from miles away.",
    flavor_cz: "Pískovcové věže, hrady vyrostlé ze skály a zřícenina se dvěma věžemi, vidět na míle daleko.",
    flavor_zh: "砂岩石塔、从岩石里长出来的城堡，还有一座几十里外都看得见的双塔废墟。",
    flavor_de: "Sandsteintürme, Burgen, die aus dem Fels gewachsen sind, und eine Ruine mit zwei Türmen, die man meilenweit sieht.",
    description: "Check in at any 3 of these 5 places in the Bohemian Paradise: Trosky Castle, Kost Castle, Valdštejn Castle, Hruboskalsko and the Rotštejn Castle Ruins.",
    description_cz: "Přihlaste se na libovolných 3 z těchto 5 míst v Českém ráji: hrad Trosky, hrad Kost, hrad Valdštejn, Hruboskalsko a zřícenina hradu Rotštejn.",
    description_zh: "在波希米亚天堂的以下5个地点中任选3个打卡：特罗斯基城堡、科斯特城堡、瓦尔德什特因城堡、赫鲁博斯卡尔斯科和罗特什捷因城堡遗迹。",
    description_de: "Checke an 3 beliebigen dieser 5 Orte im Böhmischen Paradies ein: Burg Trosky, Burg Kost, Burg Valdštejn, Hruboskalsko und Burgruine Rotštejn.",
    difficulty: "extreme",
    check: (stats) => done(PARADISE(stats)),
    progress: PARADISE,
  },
  {
    id: "emperors_spring",
    icon: "♨️",
    name: "The Emperor's Spring",
    name_cz: "Císařský pramen",
    name_zh: "皇帝的温泉",
    name_de: "Die Kaiserquelle",
    flavor: "Legend says Charles IV's hound fell into a hot spring. Six centuries later, people still queue to drink from it.",
    flavor_cz: "Podle pověsti spadl Karlu IV. pes do horkého pramene. O šest století později na něj lidé pořád stojí frontu.",
    flavor_zh: "传说查理四世的猎犬掉进了一眼热泉。六百年后，人们还在排队喝那里的水。",
    flavor_de: "Der Sage nach fiel der Jagdhund Karls IV. in eine heiße Quelle. Sechs Jahrhunderte später stehen die Leute immer noch Schlange, um daraus zu trinken.",
    description: "Check in at Karlovy Vary and at any one of Loket Castle, Jáchymov, Cheb and Cheb Castle.",
    description_cz: "Přihlaste se v Karlových Varech a na kterémkoli z těchto míst: hrad Loket, Jáchymov, Cheb a Chebský hrad.",
    description_zh: "打卡卡罗维发利，以及洛克特城堡、雅希莫夫、海布、赫布城堡中的任意一处。",
    description_de: "Checke in Karlovy Vary ein und an einem beliebigen dieser Orte: Burg Loket, Jáchymov, Cheb und Burg Cheb.",
    difficulty: "extreme",
    check: (stats) => done(WEST_SPA(stats)),
    progress: WEST_SPA,
  },
  {
    id: "rose_of_the_south",
    icon: "🌹",
    name: "Rose of the South",
    name_cz: "Růže jihu",
    name_zh: "南方的玫瑰",
    name_de: "Rose des Südens",
    flavor: "In Krumlov the Rožmberks' red rose blooms on every gate. South Bohemia has plenty more where that came from.",
    flavor_cz: "V Krumlově kvete rožmberská červená růže na každé bráně. Jižní Čechy jich mají v zásobě ještě víc.",
    flavor_zh: "在克鲁姆洛夫，罗森贝格家族的红玫瑰开在每一道城门上。南波希米亚还有的是好地方。",
    flavor_de: "In Krumlov blüht die rote Rose der Rosenberger an jedem Tor. Südböhmen hat davon noch reichlich mehr.",
    description: "Check in at Český Krumlov and at any one of Rožmberk Castle, Zlatá Koruna Monastery, Hluboká Castle, České Budějovice, Třeboň and Jindřichův Hradec Castle.",
    description_cz: "Přihlaste se v Českém Krumlově a na kterémkoli z těchto míst: hrad Rožmberk, klášter Zlatá Koruna, zámek Hluboká nad Vltavou, České Budějovice, Třeboň a Jindřichův Hradec.",
    description_zh: "打卡克鲁姆洛夫，以及罗森贝格城堡、金冕修道院、赫卢博卡城堡、捷克布杰约维采、特热邦、因德日赫城堡中的任意一处。",
    description_de: "Checke in Český Krumlov ein und an einem beliebigen dieser Orte: Burg Rožmberk, Kloster Zlatá Koruna, Schloss Hluboká, České Budějovice, Třeboň und Burg Jindřichův Hradec.",
    difficulty: "extreme",
    check: (stats) => done(SOUTH_ROSE(stats)),
    progress: SOUTH_ROSE,
  },
  {
    id: "iron_and_golden_king",
    icon: "👑",
    name: "The Iron and Golden King",
    name_cz: "Král železný a zlatý",
    name_zh: "铁与金之王",
    name_de: "Der eiserne und goldene König",
    flavor: "From the Krkonoše to the Adriatic, and then the Marchfeld.",
    flavor_cz: "Od Krkonoš k Jadranu, a pak Moravské pole.",
    flavor_zh: "从巨人山到亚得里亚海，然后是马尔希费尔德。",
    flavor_de: "Vom Riesengebirge bis an die Adria, und dann das Marchfeld.",
    description: "Check in at St. Vitus Cathedral, where Otakar II is buried, at one castle or monastery he built (Bezděz Castle, Zvíkov Castle or Zlatá Koruna Monastery) and at one town he founded (České Budějovice, Písek, Nymburk, Čáslav, or Vysoké Mýto with his statue).",
    description_cz: "Přihlaste se v katedrále svatého Víta, kde je pohřben Přemysl Otakar II., na jednom hradu nebo v klášteře, které postavil (hrad Bezděz, hrad Zvíkov nebo klášter Zlatá Koruna), a v jednom městě, které založil (České Budějovice, Písek, Nymburk, Čáslav nebo Vysoké Mýto s jeho sochou).",
    description_zh: "打卡奥托卡二世长眠的圣维特大教堂，再打卡一处他修建的城堡或修道院（贝兹杰兹城堡、兹维科夫城堡或金冕修道院），以及一座他创建的城市（捷克布杰约维采、皮塞克、宁布尔克、恰斯拉夫，或立着他雕像的维索凯米托）。",
    description_de: "Checke im Veitsdom ein, wo Ottokar II. begraben liegt, an einer Burg oder einem Kloster, das er erbaute (Burg Bezděz, Burg Zvíkov oder Kloster Zlatá Koruna), und in einer Stadt, die er gründete (České Budějovice, Písek, Nymburk, Čáslav oder Vysoké Mýto mit seiner Statue).",
    difficulty: "extreme",
    check: (stats) => done(OTAKAR(stats)),
    progress: OTAKAR,
  },
  // Checked after all the others (evaluateAchievements), so the ones
  // unlocked in the same pass count too.
  {
    id: "high_five",
    icon: "🖐️",
    name: "High Five",
    name_cz: "Plácni si!",
    name_zh: "五福临门",
    name_de: "High Five",
    flavor: "The achievement of achievements.",
    flavor_cz: "Úspěch všech úspěchů.",
    flavor_zh: "成就的成就。",
    flavor_de: "Der Erfolg der Erfolge.",
    description: "Unlock 5 achievements on the same day (Prague time).",
    description_cz: "Odemkněte 5 úspěchů během jednoho dne (podle pražského času).",
    description_zh: "在同一天（布拉格时间）内解锁5个成就。",
    description_de: "Schalte 5 Erfolge am selben Tag frei (Prager Zeit).",
    difficulty: "medium",
    after: true,
    check: ({ unlockDayMax }) => (unlockDayMax || 0) >= 5,
    progress: ({ unlockDayMax }) => ({ current: unlockDayMax || 0, target: 5 }),
  },
  {
    id: "seen_it_all",
    icon: "🥱",
    name: "Seen It All Before",
    name_cz: "To už jsme viděli",
    name_zh: "司空见惯",
    name_de: "Kennst du eine, kennst du alle",
    flavor: "Two hundred places any other city would put on a postcard, and you barely looked up.",
    flavor_cz: "Dvě stě míst, která by jinde dali na pohlednici, a vy jste skoro ani nezvedli hlavu.",
    flavor_zh: "别的城市要印上明信片的地方，你走了两百处，眼皮都不抬一下。",
    flavor_de: "Zweihundert Orte, die jede andere Stadt auf eine Postkarte drucken würde, und du hast kaum aufgeschaut.",
    description: "Collect 200 Common cards.",
    description_cz: "Sesbírejte 200 karet vzácnosti Běžné.",
    description_zh: "收集200张“常见”卡片。",
    description_de: "Sammle 200 häufige Karten.",
    difficulty: "extreme",
    check: ({ rarityCount = {} }) => (rarityCount.common || 0) >= 200,
    progress: ({ rarityCount = {} }) => ({ current: rarityCount.common || 0, target: 200, countsRarity: "common" }),
  },
  {
    id: "reaching_for_the_sky",
    icon: "⛪",
    name: "Reaching for the Sky",
    name_cz: "Až do nebe",
    name_zh: "高耸入云",
    name_de: "Dem Himmel entgegen",
    flavor: "Forty Gothic buildings, every stone of them trying to get a little closer to heaven.",
    flavor_cz: "Čtyřicet gotických staveb a každý jejich kámen se snaží být o kousek blíž nebi.",
    flavor_zh: "四十处哥特式建筑，每一块石头都想离天堂再近一点。",
    flavor_de: "Vierzig gotische Bauten, und jeder Stein will dem Himmel ein bisschen näher kommen.",
    description: "Collect 40 Gothic cards.",
    description_cz: "Sesbírejte 40 karet Gotika.",
    description_zh: "收集40张“哥特式”卡片。",
    description_de: "Sammle 40 Gotik-Karten.",
    difficulty: "hard",
    check: ({ labelCount }) => (labelCount.gothic || 0) >= 40,
    progress: ({ labelCount }) => ({ current: labelCount.gothic || 0, target: 40, countsLabel: "gothic" }),
  },
  {
    id: "good_place_to_live",
    icon: "🏡",
    name: "A Good Place to Live",
    name_cz: "Tady se žije dobře",
    name_zh: "此心安处",
    name_de: "Hier lässt sich's leben",
    flavor: "Year after year the quality-of-life index puts Říčany first in the country. You went to see why.",
    flavor_cz: "Index kvality života staví Říčany rok co rok na první místo v zemi. Jeli jste se podívat proč.",
    flavor_zh: "生活质量指数年年把日查尼排在全国第一。你专程来看看为什么。",
    flavor_de: "Jahr für Jahr setzt der Lebensqualitätsindex Říčany landesweit auf Platz eins. Du wolltest wissen, warum.",
    description: "Check in at Říčany.",
    description_cz: "Přihlaste se v Říčanech.",
    description_zh: "打卡日查尼。",
    description_de: "Checke in Říčany ein.",
    difficulty: "medium",
    check: (stats) => done(RICANY(stats)),
    progress: RICANY,
  },
  {
    id: "ludmilas_veil",
    icon: "🧣",
    name: "St Ludmila's Veil",
    name_cz: "Závoj svaté Ludmily",
    name_zh: "圣鲁德米拉的面纱",
    name_de: "Der Schleier der hl. Ludmila",
    flavor: "Two towns on the Berounka, and the hill at Tetín where in 921 a duchess was strangled with her own veil.",
    flavor_cz: "Dvě města na Berounce a návrší v Tetíně, kde byla roku 921 kněžna uškrcena vlastním závojem.",
    flavor_zh: "贝罗温卡河边的两座小城，和921年一位公爵夫人被自己的面纱勒死的泰钦山头。",
    flavor_de: "Zwei Städte an der Berounka und der Hügel von Tetín, wo 921 eine Herzogin mit ihrem eigenen Schleier erdrosselt wurde.",
    description: "Check in at Beroun, Králův Dvůr and the Tetín Castle Ruins.",
    description_cz: "Přihlaste se v Berouně, v Králově Dvoře a na Pozůstatcích hradu Tetína.",
    description_zh: "打卡贝隆、国王庭院和泰钦城堡遗迹。",
    description_de: "Checke in Beroun, in Králův Dvůr und an der Burgruine Tetín ein.",
    difficulty: "hard",
    check: (stats) => done(LUDMILA_VEIL(stats)),
    progress: LUDMILA_VEIL,
  },
  {
    id: "down_the_vltava",
    icon: "🛶",
    name: "Down the Vltava",
    name_cz: "Po proudu Vltavy",
    name_zh: "一路向北",
    name_de: "Die Moldau hinab",
    flavor: "The Vltava leaves Prague heading north. Follow it: a hillfort where Bohemia's Christianity began, a ruin on a cliff, Dvořák's birthplace and a Baroque summer palace.",
    flavor_cz: "Vltava opouští Prahu směrem na sever. Jeďte za ní: hradiště, kde začínalo české křesťanství, zřícenina na skále, Dvořákův rodný kraj a barokní letní sídlo.",
    flavor_zh: "伏尔塔瓦河出了布拉格，就朝北流去。跟着它走：波希米亚基督教起步的古城堡、悬崖上的废墟、德沃夏克的故乡和一座巴洛克夏宫。",
    flavor_de: "Die Moldau verlässt Prag nach Norden. Folge ihr: ein Burgwall, an dem Böhmens Christentum begann, eine Ruine auf einem Felsen, Dvořáks Geburtsort und ein barockes Lustschloss.",
    description: "Check in at these 7 places on the Vltava north of Prague: Central Bohemian Museum Chateau, Roztoky u Prahy, Levý Hradec Hillfort, Liběhrad Ruin, the Church of the Assumption of the Virgin Mary and St. Wenceslas in Kralupy nad Vltavou, Nelahozeves Chateau and Veltrusy Chateau.",
    description_cz: "Přihlaste se na těchto 7 místech na Vltavě severně od Prahy: Zámek Středočeského muzea v Roztokách u Prahy, Roztoky u Prahy, Hradiště Levý Hradec, Zřícenina hradu Liběhrad, Kostel Nanebevzetí Panny Marie a svatého Václava v Kralupech nad Vltavou, Zámek Nelahozeves a Zámek Veltrusy.",
    description_zh: "打卡布拉格以北伏尔塔瓦河畔的以下7个地点：罗兹托基中波希米亚博物馆城堡、罗兹托基、莱维赫拉德茨古城堡遗址、利别赫拉德城堡遗址、克拉卢皮圣母升天暨圣瓦茨拉夫教堂、内拉霍泽维斯城堡和维尔特鲁西城堡。",
    description_de: "Checke an diesen 7 Orten an der Moldau nördlich von Prag ein: Schloss des Mittelböhmischen Museums, Roztoky u Prahy, Burgwall Levý Hradec, Ruine Liběhrad, Kirche Mariä Himmelfahrt und St. Wenzel in Kralupy nad Vltavou, Schloss Nelahozeves und Schloss Veltrusy.",
    difficulty: "extreme",
    check: (stats) => done(DOWN_THE_VLTAVA(stats)),
    progress: DOWN_THE_VLTAVA,
  },
];

export function calculateLevel(xp) {
  let current = LEVELS[0];
  for (const lvl of LEVELS) {
    if (xp >= lvl.xpRequired) current = lvl;
    else break;
  }
  const nextLevel = LEVELS.find((l) => l.xpRequired > xp) || null;
  return {
    level: current.level,
    title: current.title,
    title_cz: current.title_cz,
    title_zh: current.title_zh,
    title_de: current.title_de,
    xp,
    nextLevelXP: nextLevel?.xpRequired ?? null,
    progress: nextLevel
      ? Math.round(
          ((xp - current.xpRequired) /
            (nextLevel.xpRequired - current.xpRequired)) *
            100,
        )
      : 100,
  };
}

// What the client needs to announce a freshly unlocked achievement
// ({ id, unlockedAt } as stored, plus its icon, names and flavor).
// XP an achievement pays when it unlocks, by difficulty (user's numbers,
// 2026-11-02: generous, so they are worth going after).
export const ACHIEVEMENT_XP = { easy: 25, medium: 150, hard: 400, extreme: 800 };
export function achievementXp(id) {
  const a = ACHIEVEMENTS.find((x) => x.id === id);
  return a ? ACHIEVEMENT_XP[a.difficulty] || 0 : 0;
}

export function describeAchievement({ id, unlockedAt }) {
  const a = ACHIEVEMENTS.find((x) => x.id === id);
  if (!a) return { id, unlockedAt };
  return {
    id, unlockedAt, icon: a.icon, difficulty: a.difficulty, xp: ACHIEVEMENT_XP[a.difficulty] || 0,
    name: a.name, name_cz: a.name_cz, name_zh: a.name_zh, name_de: a.name_de,
    flavor: a.flavor, flavor_cz: a.flavor_cz, flavor_zh: a.flavor_zh, flavor_de: a.flavor_de,
  };
}

export function evaluateAchievements(stats, existingIds) {
  const newlyUnlocked = [];
  for (const ach of ACHIEVEMENTS) {
    if (ach.after || existingIds.includes(ach.id)) continue;
    if (ach.check(stats))
      newlyUnlocked.push({ id: ach.id, unlockedAt: new Date() });
  }
  // Achievements about achievements (High Five) run last, with today's
  // count raised by what this pass just unlocked.
  const today = (stats.unlockToday || 0) + newlyUnlocked.length;
  const after = { ...stats, unlockDayMax: Math.max(stats.unlockDayMax || 0, today) };
  for (const ach of ACHIEVEMENTS) {
    if (!ach.after || existingIds.includes(ach.id)) continue;
    if (ach.check(after))
      newlyUnlocked.push({ id: ach.id, unlockedAt: new Date() });
  }
  return newlyUnlocked;
}
