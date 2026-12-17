// ============================================================
// 信長の野望 - 戦国群雄伝 革新再現版 マスターデータ (Ver.10)
// 全267武将（兵科適性S〜C・固有戦法）・全28か国（町並座標付）・全24技術・諸勢力8衆
// ============================================================

export const VERSION_LABEL = "革新 Ver.10 (28国/267将)";
export const MAP_WIDTH = 1280;
export const MAP_HEIGHT = 1024;
export const MAX_CASTLE = 720;
export const DAYS_PER_MONTH = 30;

export const KAKUSHIN_FACILITIES = [
  {
    "id": "paddy",
    "name": "水田",
    "icon": "🌾",
    "maxLv": 3,
    "costGold": 220,
    "buildDays": 14,
    "needCoast": false,
    "adjTarget": [
      "paddy",
      "field"
    ],
    "adjBonus": 0.3,
    "desc": "秋収の兵糧収入+大（9月大豊作・水田隣接で+30%）"
  },
  {
    "id": "field",
    "name": "畑",
    "icon": "🌿",
    "maxLv": 3,
    "costGold": 150,
    "buildDays": 10,
    "needCoast": false,
    "adjTarget": [
      "paddy",
      "field"
    ],
    "adjBonus": 0.2,
    "desc": "安価・短工期で四季安定の兵糧収入&人口増"
  },
  {
    "id": "market",
    "name": "市",
    "icon": "🏮",
    "maxLv": 3,
    "costGold": 230,
    "buildDays": 14,
    "needCoast": false,
    "adjTarget": [
      "market",
      "nanban"
    ],
    "adjBonus": 0.25,
    "desc": "毎月の商業金収入+大（市・南蛮隣接で+25%）"
  },
  {
    "id": "fishery",
    "name": "漁戸",
    "icon": "🐟",
    "maxLv": 3,
    "costGold": 240,
    "buildDays": 14,
    "needCoast": true,
    "adjTarget": [
      "market",
      "fishery"
    ],
    "adjBonus": 0.25,
    "desc": "海辺限定：金収と四季兵糧を両立！"
  },
  {
    "id": "barracks",
    "name": "兵舎",
    "icon": "🛡",
    "maxLv": 3,
    "costGold": 300,
    "buildDays": 16,
    "needCoast": false,
    "adjTarget": [
      "dojo",
      "smith",
      "ranch"
    ],
    "adjBonus": 0.25,
    "desc": "毎月自動募兵&募兵上限UP（道場/鍛冶/牧場隣接で効率増）"
  },
  {
    "id": "dojo",
    "name": "道場",
    "icon": "⚔",
    "maxLv": 3,
    "costGold": 280,
    "buildDays": 16,
    "needCoast": false,
    "adjTarget": [
      "barracks"
    ],
    "adjBonus": 0.25,
    "desc": "毎月の訓練度・武将功績・戦法闘志回復UP"
  },
  {
    "id": "ranch",
    "name": "牧場",
    "icon": "🐎",
    "maxLv": 3,
    "costGold": 310,
    "buildDays": 18,
    "needCoast": false,
    "adjTarget": [
      "paddy",
      "field"
    ],
    "adjBonus": 0.3,
    "desc": "毎月【軍馬】を生産（騎馬隊・鉄騎隊の装備）"
  },
  {
    "id": "smith",
    "name": "鍛冶場",
    "icon": "⚒",
    "maxLv": 3,
    "costGold": 330,
    "buildDays": 18,
    "needCoast": false,
    "adjTarget": [
      "market",
      "nanban"
    ],
    "adjBonus": 0.3,
    "desc": "毎月【鉄砲】を生産・Lv2以上で【大筒】も生産"
  },
  {
    "id": "temple",
    "name": "寺社",
    "icon": "⛩",
    "maxLv": 3,
    "costGold": 290,
    "buildDays": 16,
    "needCoast": false,
    "adjTarget": [
      "market"
    ],
    "adjBonus": 0.25,
    "desc": "民忠・文化・威信UP（計略・医術系の技術条件にも）"
  },
  {
    "id": "artisan",
    "name": "匠ノ町",
    "icon": "🔧",
    "maxLv": 3,
    "costGold": 360,
    "buildDays": 20,
    "needCoast": false,
    "adjTarget": [
      "smith",
      "nanban"
    ],
    "adjBonus": 0.3,
    "desc": "【技術開発】の必須拠点！研究速度&金収もUP"
  },
  {
    "id": "nanban",
    "name": "南蛮町",
    "icon": "⛵",
    "maxLv": 3,
    "costGold": 460,
    "buildDays": 24,
    "needCoast": true,
    "adjTarget": [
      "market",
      "artisan"
    ],
    "adjBonus": 0.3,
    "desc": "港国限定：金収・鉄砲・大筒・文化&南蛮技術条件"
  }
];

export const HIGHWAY_FORTS = [
  {
    "id": "bow_tower",
    "name": "弓櫓",
    "icon": "🏹",
    "costGold": 300,
    "buildDays": 14,
    "hp": 220,
    "range": 58,
    "atk": 18,
    "reqTech": null,
    "desc": "街道を通る敵軍に矢を自動迎撃"
  },
  {
    "id": "gun_tower",
    "name": "鉄砲櫓",
    "icon": "🔫",
    "costGold": 460,
    "buildDays": 18,
    "hp": 260,
    "range": 68,
    "atk": 34,
    "reqTech": "gun_smith",
    "desc": "強力銃撃で敵を足止め＆大損害（要:鉄砲鍛冶）"
  },
  {
    "id": "cannon_tower",
    "name": "大筒櫓",
    "icon": "💣",
    "costGold": 680,
    "buildDays": 22,
    "hp": 300,
    "range": 82,
    "atk": 56,
    "reqTech": "cannon",
    "desc": "遠距離轟撃で侵攻軍を粉砕（要:大筒鋳造）"
  },
  {
    "id": "sub_castle",
    "name": "支城砦",
    "icon": "🏰",
    "costGold": 620,
    "buildDays": 24,
    "hp": 420,
    "range": 55,
    "atk": 26,
    "reqTech": null,
    "desc": "敵の進軍を食い止める街道上の堅固な砦"
  }
];

export const KAKUSHIN_TECHS = [
  {
    "id": "waraji",
    "branch": "ashigaru",
    "branchName": "足軽",
    "tier": 1,
    "name": "草鞋",
    "icon": "👟",
    "costGold": 400,
    "days": 30,
    "reqTech": null,
    "reqArtisan": 0,
    "reqSpecial": null,
    "statKey": "統率",
    "desc": "足軽・弓隊の進軍速度+18%"
  },
  {
    "id": "yaribusuma",
    "branch": "ashigaru",
    "branchName": "足軽",
    "tier": 2,
    "name": "槍衾",
    "icon": "🔱",
    "costGold": 700,
    "days": 40,
    "reqTech": "waraji",
    "reqArtisan": 1,
    "reqSpecial": null,
    "statKey": "武勇",
    "desc": "足軽の対騎馬攻撃+30%・戦法強化"
  },
  {
    "id": "sangenyari",
    "branch": "ashigaru",
    "branchName": "足軽",
    "tier": 3,
    "name": "三間槍",
    "icon": "🗡",
    "costGold": 1100,
    "days": 50,
    "reqTech": "yaribusuma",
    "reqArtisan": 2,
    "reqSpecial": null,
    "statKey": "統率",
    "desc": "全足軽部隊の野戦・攻城攻撃+22%"
  },
  {
    "id": "tosei_gusoku",
    "branch": "ashigaru",
    "branchName": "足軽",
    "tier": 4,
    "name": "当世具足",
    "icon": "🛡",
    "costGold": 1600,
    "days": 60,
    "reqTech": "sangenyari",
    "reqArtisan": 3,
    "reqSpecial": null,
    "statKey": "統率",
    "desc": "全足軽の被ダメージ-25%・士気上限UP"
  },
  {
    "id": "ranch_exp",
    "branch": "cavalry",
    "branchName": "騎馬",
    "tier": 1,
    "name": "良馬繁殖",
    "icon": "🐴",
    "costGold": 450,
    "days": 32,
    "reqTech": null,
    "reqArtisan": 0,
    "reqSpecial": "ranch",
    "statKey": "政道",
    "desc": "全牧場の軍馬生産量+35%"
  },
  {
    "id": "teitetsu",
    "branch": "cavalry",
    "branchName": "騎馬",
    "tier": 2,
    "name": "蹄鉄",
    "icon": "🧲",
    "costGold": 750,
    "days": 40,
    "reqTech": "ranch_exp",
    "reqArtisan": 1,
    "reqSpecial": null,
    "statKey": "統率",
    "desc": "騎馬・鉄騎の進軍速度+22%"
  },
  {
    "id": "akazonae",
    "branch": "cavalry",
    "branchName": "騎馬",
    "tier": 3,
    "name": "赤備え",
    "icon": "🔥",
    "costGold": 1200,
    "days": 52,
    "reqTech": "teitetsu",
    "reqArtisan": 2,
    "reqSpecial": null,
    "statKey": "武勇",
    "desc": "騎馬戦法威力+32%・突撃混乱率UP"
  },
  {
    "id": "gunshin",
    "branch": "cavalry",
    "branchName": "騎馬",
    "tier": 4,
    "name": "軍神突撃",
    "icon": "⚡",
    "costGold": 1800,
    "days": 64,
    "reqTech": "akazonae",
    "reqArtisan": 3,
    "reqSpecial": null,
    "statKey": "武勇",
    "desc": "全騎馬・鉄騎の攻撃力+28%・闘志蓄積UP"
  },
  {
    "id": "hayago",
    "branch": "gun",
    "branchName": "鉄砲",
    "tier": 1,
    "name": "早合",
    "icon": "🎯",
    "costGold": 500,
    "days": 32,
    "reqTech": null,
    "reqArtisan": 0,
    "reqSpecial": "smith",
    "statKey": "知略",
    "desc": "弓隊・鉄砲隊の射撃攻撃+20%"
  },
  {
    "id": "gun_smith",
    "branch": "gun",
    "branchName": "鉄砲",
    "tier": 2,
    "name": "鉄砲鍛冶",
    "icon": "🔫",
    "costGold": 850,
    "days": 42,
    "reqTech": "hayago",
    "reqArtisan": 1,
    "reqSpecial": "smith",
    "statKey": "政道",
    "desc": "鍛冶場の鉄砲生産+40%＆【鉄砲櫓】解禁"
  },
  {
    "id": "sandan",
    "branch": "gun",
    "branchName": "鉄砲",
    "tier": 3,
    "name": "三段構え",
    "icon": "💥",
    "costGold": 1350,
    "days": 54,
    "reqTech": "gun_smith",
    "reqArtisan": 2,
    "reqSpecial": null,
    "statKey": "統率",
    "desc": "鉄砲隊・騎馬鉄砲の戦法威力+38%&雨天ペナ半減"
  },
  {
    "id": "bajozutsu",
    "branch": "gun",
    "branchName": "鉄砲",
    "tier": 4,
    "name": "馬上筒",
    "icon": "🏇",
    "costGold": 1900,
    "days": 65,
    "reqTech": "sandan",
    "reqArtisan": 3,
    "reqSpecial": null,
    "statKey": "武勇",
    "desc": "【騎馬鉄砲】威力+30%・必要鉄砲/馬軽減"
  },
  {
    "id": "hajozuchi",
    "branch": "siege",
    "branchName": "兵器築城",
    "tier": 1,
    "name": "破城槌",
    "icon": "🪵",
    "costGold": 480,
    "days": 32,
    "reqTech": null,
    "reqArtisan": 1,
    "reqSpecial": null,
    "statKey": "統率",
    "desc": "全兵科の城壁破壊力+35%"
  },
  {
    "id": "cannon",
    "branch": "siege",
    "branchName": "兵器築城",
    "tier": 2,
    "name": "大筒鋳造",
    "icon": "💣",
    "costGold": 900,
    "days": 44,
    "reqTech": "hajozuchi",
    "reqArtisan": 2,
    "reqSpecial": "smith",
    "statKey": "政道",
    "desc": "【大筒櫓】解禁＆鍛冶場の大筒生産+50%"
  },
  {
    "id": "ishigaki",
    "branch": "siege",
    "branchName": "兵器築城",
    "tier": 3,
    "name": "石垣普請",
    "icon": "🧱",
    "costGold": 1300,
    "days": 52,
    "reqTech": "cannon",
    "reqArtisan": 2,
    "reqSpecial": null,
    "statKey": "政道",
    "desc": "全城の城壁上限+120＆城防御力+28%"
  },
  {
    "id": "kunikuzushi",
    "branch": "siege",
    "branchName": "兵器築城",
    "tier": 4,
    "name": "国崩し",
    "icon": "☄",
    "costGold": 1950,
    "days": 66,
    "reqTech": "ishigaki",
    "reqArtisan": 3,
    "reqSpecial": "nanban",
    "statKey": "知略",
    "desc": "大筒隊・大筒櫓の攻撃+45%・城壁瞬間粉砕"
  },
  {
    "id": "nikisaku",
    "branch": "economy",
    "branchName": "内政水軍",
    "tier": 1,
    "name": "二期作",
    "icon": "🌾",
    "costGold": 400,
    "days": 28,
    "reqTech": null,
    "reqArtisan": 0,
    "reqSpecial": null,
    "statKey": "政道",
    "desc": "水田・畑の収穫量+32%・人口自然増UP"
  },
  {
    "id": "kenchi",
    "branch": "economy",
    "branchName": "内政水軍",
    "tier": 2,
    "name": "太閤検地",
    "icon": "📏",
    "costGold": 750,
    "days": 38,
    "reqTech": "nikisaku",
    "reqArtisan": 1,
    "reqSpecial": null,
    "statKey": "政道",
    "desc": "全城の商業・石高税収+22%・掌握回復増"
  },
  {
    "id": "rakuichi",
    "branch": "economy",
    "branchName": "内政水軍",
    "tier": 3,
    "name": "楽市楽座",
    "icon": "🏮",
    "costGold": 1200,
    "days": 48,
    "reqTech": "kenchi",
    "reqArtisan": 2,
    "reqSpecial": null,
    "statKey": "政道",
    "desc": "【市】の金収入+38%＆米相場取引15%有利"
  },
  {
    "id": "tekkosen",
    "branch": "economy",
    "branchName": "内政水軍",
    "tier": 4,
    "name": "鉄甲船",
    "icon": "🚢",
    "costGold": 1750,
    "days": 60,
    "reqTech": "rakuichi",
    "reqArtisan": 3,
    "reqSpecial": null,
    "statKey": "統率",
    "desc": "全港湾・漁戸収入+45%＆海城の防御+30%"
  },
  {
    "id": "shinobi",
    "branch": "scheme",
    "branchName": "計略南蛮",
    "tier": 1,
    "name": "忍びの里",
    "icon": "🥷",
    "costGold": 450,
    "days": 30,
    "reqTech": null,
    "reqArtisan": 0,
    "reqSpecial": null,
    "statKey": "知略",
    "desc": "諜報・引き抜き成功率+25%＆伏兵威力UP"
  },
  {
    "id": "ijutsu",
    "branch": "scheme",
    "branchName": "計略南蛮",
    "tier": 2,
    "name": "伝来医術",
    "icon": "💊",
    "costGold": 750,
    "days": 38,
    "reqTech": "shinobi",
    "reqArtisan": 1,
    "reqSpecial": "temple",
    "statKey": "知略",
    "desc": "戦闘終了時に負傷兵の28%が自動復帰＆寿命延伸"
  },
  {
    "id": "nanban_tr",
    "branch": "scheme",
    "branchName": "計略南蛮",
    "tier": 3,
    "name": "南蛮貿易",
    "icon": "✝",
    "costGold": 1250,
    "days": 50,
    "reqTech": "ijutsu",
    "reqArtisan": 2,
    "reqSpecial": "nanban",
    "statKey": "政道",
    "desc": "南蛮町の全生産+45%＆鉄砲・大筒購入単価割引"
  },
  {
    "id": "kappan",
    "branch": "scheme",
    "branchName": "計略南蛮",
    "tier": 4,
    "name": "活版印刷",
    "icon": "📖",
    "costGold": 1700,
    "days": 58,
    "reqTech": "nanban_tr",
    "reqArtisan": 3,
    "reqSpecial": "temple",
    "statKey": "知略",
    "desc": "全技術の開発日数-30%・威信+180・諸勢力友好増"
  }
];

export const TECH_BRANCHES = [
  { id: "ashigaru", name: "足軽",     icon: "🛡" },
  { id: "cavalry",  name: "騎馬",     icon: "🐎" },
  { id: "gun",      name: "鉄砲",     icon: "🔫" },
  { id: "siege",    name: "兵器築城", icon: "💣" },
  { id: "economy",  name: "内政水軍", icon: "🌾" },
  { id: "scheme",   name: "計略南蛮", icon: "🥷" }
];

export const SHOSERYOKU_FACTIONS = [
  {
    "id": "saika",
    "name": "雑賀衆",
    "icon": "🔫",
    "pid": 23,
    "type": "鉄砲衆",
    "bonusDesc": "援軍(鉄砲精鋭)・鉄砲献上"
  },
  {
    "id": "negoro",
    "name": "根来衆",
    "icon": "🙏",
    "pid": 3,
    "type": "鉄砲僧兵",
    "bonusDesc": "援軍(鉄砲僧兵)・兵糧献上"
  },
  {
    "id": "iga",
    "name": "伊賀衆",
    "icon": "🥷",
    "pid": 4,
    "type": "忍者衆",
    "bonusDesc": "敵城工作・奇襲援軍"
  },
  {
    "id": "sakai",
    "name": "堺衆",
    "icon": "⚖",
    "pid": 3,
    "type": "商人衆",
    "bonusDesc": "軍資金援助・大筒/鉄砲献上"
  },
  {
    "id": "kuki",
    "name": "九鬼水軍",
    "icon": "⚓",
    "pid": 6,
    "type": "水軍衆",
    "bonusDesc": "海城援軍・港収入UP"
  },
  {
    "id": "hiei",
    "name": "比叡山",
    "icon": "⛩",
    "pid": 2,
    "type": "寺社衆",
    "bonusDesc": "威信・研究加速・民忠回復"
  },
  {
    "id": "togakushi",
    "name": "戸隠衆",
    "icon": "🌲",
    "pid": 15,
    "type": "忍者衆",
    "bonusDesc": "信濃援軍・敵軍撹乱"
  },
  {
    "id": "fuma",
    "name": "風魔衆",
    "icon": "🌑",
    "pid": 18,
    "type": "忍者衆",
    "bonusDesc": "関東援軍・奇襲妨害"
  }
];

export const UNIT_CLASSES = [
  {
    "id": "足軽",
    "icon": "🛡",
    "reqHorse": 0,
    "reqGun": 0,
    "reqCannon": 0,
    "speed": 0.145,
    "range": 0,
    "fieldMult": 1.0,
    "siegeMult": 1.08,
    "wallDmg": 1.0,
    "aptKey": "足軽",
    "desc": "装備不要の基本兵種（騎馬に強い）"
  },
  {
    "id": "弓隊",
    "icon": "🏹",
    "reqHorse": 0,
    "reqGun": 0,
    "reqCannon": 0,
    "speed": 0.135,
    "range": 55,
    "fieldMult": 1.06,
    "siegeMult": 1.05,
    "wallDmg": 0.72,
    "aptKey": "鉄砲",
    "desc": "装備不要・遠距離援護射撃が可能"
  },
  {
    "id": "騎馬",
    "icon": "🐎",
    "reqHorse": 1.0,
    "reqGun": 0,
    "reqCannon": 0,
    "speed": 0.22,
    "range": 0,
    "fieldMult": 1.4,
    "siegeMult": 0.9,
    "wallDmg": 0.75,
    "aptKey": "騎馬",
    "desc": "軍馬1/兵・高速突撃（鉄砲に強い）"
  },
  {
    "id": "鉄砲",
    "icon": "🔫",
    "reqHorse": 0,
    "reqGun": 1.0,
    "reqCannon": 0,
    "speed": 0.13,
    "range": 66,
    "fieldMult": 1.42,
    "siegeMult": 1.28,
    "wallDmg": 0.85,
    "aptKey": "鉄砲",
    "desc": "鉄砲1/兵・強力遠距離斉射（足軽に強い）"
  },
  {
    "id": "鉄騎",
    "icon": "⚡",
    "reqHorse": 1.0,
    "reqGun": 1.0,
    "reqCannon": 0,
    "speed": 0.205,
    "range": 58,
    "fieldMult": 1.68,
    "siegeMult": 1.38,
    "wallDmg": 0.95,
    "aptKey": "騎馬",
    "desc": "軍馬1+鉄砲1/兵・機動力と射撃を兼備"
  },
  {
    "id": "大筒",
    "icon": "💣",
    "reqHorse": 0,
    "reqGun": 0,
    "reqCannon": 0.08,
    "speed": 0.105,
    "range": 84,
    "fieldMult": 1.18,
    "siegeMult": 1.72,
    "wallDmg": 3.6,
    "aptKey": "兵器",
    "desc": "大筒1門/12兵・城壁と櫓を超遠距離粉砕"
  }
];

export const OFFICER_RANKS = [
  {
    "id": 0,
    "name": "組頭",
    "reqMerit": 0,
    "devMult": 1.0,
    "atkBonus": 0.0
  },
  {
    "id": 1,
    "name": "足軽大将",
    "reqMerit": 50,
    "devMult": 1.12,
    "atkBonus": 0.04
  },
  {
    "id": 2,
    "name": "侍大将",
    "reqMerit": 150,
    "devMult": 1.25,
    "atkBonus": 0.08
  },
  {
    "id": 3,
    "name": "部将",
    "reqMerit": 320,
    "devMult": 1.4,
    "atkBonus": 0.12
  },
  {
    "id": 4,
    "name": "家老",
    "reqMerit": 600,
    "devMult": 1.58,
    "atkBonus": 0.16
  },
  {
    "id": 5,
    "name": "宿老",
    "reqMerit": 1000,
    "devMult": 1.8,
    "atkBonus": 0.22
  }
];

export const COURT_RANKS = [
  {
    "lv": 0,
    "title": "尾張守護代(無官)",
    "req_lands": 1,
    "eff_bonus": 1.0,
    "dip_bonus": 0.0
  },
  {
    "lv": 1,
    "title": "従五位下・弾正忠",
    "req_lands": 2,
    "eff_bonus": 1.05,
    "dip_bonus": 0.05
  },
  {
    "lv": 2,
    "title": "従四位下・侍従",
    "req_lands": 4,
    "eff_bonus": 1.1,
    "dip_bonus": 0.1
  },
  {
    "lv": 3,
    "title": "正三位・参議",
    "req_lands": 6,
    "eff_bonus": 1.15,
    "dip_bonus": 0.15
  },
  {
    "lv": 4,
    "title": "従二位・権大納言",
    "req_lands": 9,
    "eff_bonus": 1.2,
    "dip_bonus": 0.2
  },
  {
    "lv": 5,
    "title": "正二位・内大臣",
    "req_lands": 12,
    "eff_bonus": 1.25,
    "dip_bonus": 0.25
  },
  {
    "lv": 6,
    "title": "従一位・右大臣",
    "req_lands": 15,
    "eff_bonus": 1.3,
    "dip_bonus": 0.3
  },
  {
    "lv": 7,
    "title": "正一位・征夷大将軍",
    "req_lands": 18,
    "eff_bonus": 1.35,
    "dip_bonus": 0.35
  }
];

export const INITIAL_FACTION_TECHS = {
  "織田": [
    "hayago"
  ],
  "武田": [
    "ranch_exp",
    "teitetsu"
  ],
  "長尾": [
    "ranch_exp",
    "waraji"
  ],
  "北条": [
    "hajozuchi",
    "nikisaku"
  ],
  "雑賀": [
    "hayago",
    "gun_smith"
  ],
  "本願寺": [
    "hayago",
    "gun_smith"
  ],
  "商人": [
    "kenchi",
    "hayago"
  ],
  "百地": [
    "shinobi"
  ],
  "今川": [
    "nikisaku"
  ],
  "松平": [
    "waraji"
  ],
  "斎藤": [
    "shinobi",
    "hayago"
  ],
  "足利": [
    "nikisaku"
  ],
  "朝倉": [
    "waraji"
  ],
  "浅井": [
    "nikisaku"
  ],
  "北畠": [
    "waraji"
  ],
  "畠山": [
    "nikisaku"
  ],
  "長野": [
    "waraji"
  ],
  "神保": [
    "nikisaku"
  ],
  "姉小路": [
    "waraji"
  ],
  "筒井": [
    "waraji"
  ],
  "若狭武田": [
    "nikisaku"
  ],
  "里見": [
    "ranch_exp"
  ],
  "佐竹": [
    "ranch_exp",
    "waraji"
  ]
};

export const INITIAL_OFFICER_DB = {
  "織田信長": {
    "統率": 98,
    "武勇": 90,
    "知略": 95,
    "政道": 99,
    "蛮勇": 78,
    "age": 18,
    "lifespan": 101,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "A",
      "騎馬": "A",
      "鉄砲": "S",
      "兵器": "A"
    },
    "art": "三段撃ち",
    "loyalty": 95
  },
  "柴田勝家": {
    "統率": 92,
    "武勇": 95,
    "知略": 68,
    "政道": 72,
    "蛮勇": 94,
    "age": 30,
    "lifespan": 88,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "S",
      "騎馬": "A",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "瓶割り突撃",
    "loyalty": 86
  },
  "木下藤吉郎": {
    "統率": 94,
    "武勇": 76,
    "知略": 99,
    "政道": 98,
    "蛮勇": 30,
    "age": 15,
    "lifespan": 89,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "A",
      "兵器": "S"
    },
    "art": "一夜城鼓舞",
    "loyalty": 95
  },
  "前田利家": {
    "統率": 88,
    "武勇": 93,
    "知略": 75,
    "政道": 84,
    "蛮勇": 88,
    "age": 14,
    "lifespan": 103,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "S",
      "騎馬": "A",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍の又左",
    "loyalty": 95
  },
  "丹羽長秀": {
    "統率": 86,
    "武勇": 78,
    "知略": 86,
    "政道": 94,
    "蛮勇": 45,
    "age": 17,
    "lifespan": 102,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "S"
    },
    "art": "奇襲混乱",
    "loyalty": 95
  },
  "滝川一益": {
    "統率": 90,
    "武勇": 88,
    "知略": 90,
    "政道": 80,
    "蛮勇": 70,
    "age": 27,
    "lifespan": 94,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "S",
      "兵器": "B"
    },
    "art": "鉄砲乱射",
    "loyalty": 95
  },
  "池田恒興": {
    "統率": 82,
    "武勇": 85,
    "知略": 72,
    "政道": 74,
    "蛮勇": 80,
    "age": 16,
    "lifespan": 88,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "佐々成政": {
    "統率": 86,
    "武勇": 90,
    "知略": 74,
    "政道": 70,
    "蛮勇": 90,
    "age": 16,
    "lifespan": 94,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "林秀貞": {
    "統率": 72,
    "武勇": 65,
    "知略": 78,
    "政道": 86,
    "蛮勇": 30,
    "age": 39,
    "lifespan": 98,
    "alive": true,
    "merit": 60,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "佐久間信盛": {
    "統率": 80,
    "武勇": 76,
    "知略": 75,
    "政道": 80,
    "蛮勇": 45,
    "age": 24,
    "lifespan": 87,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "森可成": {
    "統率": 84,
    "武勇": 89,
    "知略": 76,
    "政道": 75,
    "蛮勇": 86,
    "age": 29,
    "lifespan": 87,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "織田信行": {
    "統率": 74,
    "武勇": 70,
    "知略": 72,
    "政道": 76,
    "蛮勇": 55,
    "age": 16,
    "lifespan": 90,
    "alive": true,
    "merit": 60,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "村井貞勝": {
    "統率": 70,
    "武勇": 60,
    "知略": 85,
    "政道": 95,
    "蛮勇": 20,
    "age": 24,
    "lifespan": 99,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "本願寺顕如": {
    "統率": 92,
    "武勇": 75,
    "知略": 95,
    "政道": 96,
    "蛮勇": 40,
    "age": 19,
    "lifespan": 98,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "B",
      "騎馬": "C",
      "鉄砲": "S",
      "兵器": "A"
    },
    "art": "鉄砲乱射",
    "loyalty": 95
  },
  "下間頼廉": {
    "統率": 93,
    "武勇": 90,
    "知略": 88,
    "政道": 82,
    "蛮勇": 76,
    "age": 15,
    "lifespan": 97,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "A",
      "騎馬": "A",
      "鉄砲": "S",
      "兵器": "B"
    },
    "art": "鉄砲乱射",
    "loyalty": 95
  },
  "雑賀孫市": {
    "統率": 92,
    "武勇": 98,
    "知略": 86,
    "政道": 68,
    "蛮勇": 92,
    "age": 18,
    "lifespan": 98,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "A",
      "騎馬": "A",
      "鉄砲": "S",
      "兵器": "C"
    },
    "art": "八咫烏斉射",
    "loyalty": 95
  },
  "本願寺教如": {
    "統率": 84,
    "武勇": 78,
    "知略": 85,
    "政道": 84,
    "蛮勇": 72,
    "age": 14,
    "lifespan": 88,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "下間頼龍": {
    "統率": 82,
    "武勇": 80,
    "知略": 82,
    "政道": 78,
    "蛮勇": 65,
    "age": 20,
    "lifespan": 104,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "土橋守重": {
    "統率": 83,
    "武勇": 88,
    "知略": 76,
    "政道": 66,
    "蛮勇": 84,
    "age": 28,
    "lifespan": 87,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "S",
      "兵器": "C"
    },
    "art": "鉄砲乱射",
    "loyalty": 86
  },
  "鈴木重朝": {
    "統率": 85,
    "武勇": 92,
    "知略": 78,
    "政道": 65,
    "蛮勇": 86,
    "age": 20,
    "lifespan": 86,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "S",
      "兵器": "C"
    },
    "art": "鉄砲乱射",
    "loyalty": 86
  },
  "狐島吉次": {
    "統率": 78,
    "武勇": 84,
    "知略": 74,
    "政道": 64,
    "蛮勇": 78,
    "age": 25,
    "lifespan": 85,
    "alive": true,
    "merit": 60,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "下間頼照": {
    "統率": 85,
    "武勇": 82,
    "知略": 82,
    "政道": 78,
    "蛮勇": 74,
    "age": 35,
    "lifespan": 102,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "七里頼周": {
    "統率": 82,
    "武勇": 78,
    "知略": 84,
    "政道": 76,
    "蛮勇": 68,
    "age": 34,
    "lifespan": 97,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "杉浦玄任": {
    "統率": 84,
    "武勇": 86,
    "知略": 80,
    "政道": 72,
    "蛮勇": 80,
    "age": 38,
    "lifespan": 98,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "下間頼純": {
    "統率": 78,
    "武勇": 74,
    "知略": 79,
    "政道": 77,
    "蛮勇": 50,
    "age": 32,
    "lifespan": 91,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "超勝寺実顕": {
    "統率": 76,
    "武勇": 70,
    "知略": 82,
    "政道": 80,
    "蛮勇": 45,
    "age": 42,
    "lifespan": 93,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "鏑木頼信": {
    "統率": 80,
    "武勇": 83,
    "知略": 75,
    "政道": 72,
    "蛮勇": 75,
    "age": 36,
    "lifespan": 95,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "宇津呂丹後": {
    "統率": 77,
    "武勇": 79,
    "知略": 74,
    "政道": 70,
    "蛮勇": 70,
    "age": 40,
    "lifespan": 96,
    "alive": true,
    "merit": 60,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "足利義輝": {
    "統率": 88,
    "武勇": 100,
    "知略": 82,
    "政道": 82,
    "蛮勇": 92,
    "age": 16,
    "lifespan": 100,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "A",
      "騎馬": "A",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "剣豪将軍",
    "loyalty": 95
  },
  "細川藤孝": {
    "統率": 84,
    "武勇": 80,
    "知略": 95,
    "政道": 96,
    "蛮勇": 35,
    "age": 18,
    "lifespan": 92,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "B",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "S"
    },
    "art": "奇襲混乱",
    "loyalty": 95
  },
  "三好長慶": {
    "統率": 94,
    "武勇": 85,
    "知略": 94,
    "政道": 96,
    "蛮勇": 58,
    "age": 30,
    "lifespan": 101,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "A",
      "兵器": "A"
    },
    "art": "鉄砲乱射",
    "loyalty": 95
  },
  "松永久秀": {
    "統率": 88,
    "武勇": 82,
    "知略": 99,
    "政道": 90,
    "蛮勇": 75,
    "age": 42,
    "lifespan": 93,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "A",
      "兵器": "S"
    },
    "art": "鉄砲乱射",
    "loyalty": 95
  },
  "十河一存": {
    "統率": 90,
    "武勇": 97,
    "知略": 72,
    "政道": 65,
    "蛮勇": 96,
    "age": 20,
    "lifespan": 90,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "A",
      "騎馬": "A",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "猛突撃",
    "loyalty": 86
  },
  "三好義賢": {
    "統率": 88,
    "武勇": 84,
    "知略": 88,
    "政道": 86,
    "蛮勇": 70,
    "age": 25,
    "lifespan": 91,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "安宅冬康": {
    "統率": 84,
    "武勇": 78,
    "知略": 86,
    "政道": 85,
    "蛮勇": 45,
    "age": 24,
    "lifespan": 104,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "和田惟政": {
    "統率": 82,
    "武勇": 84,
    "知略": 80,
    "政道": 78,
    "蛮勇": 76,
    "age": 22,
    "lifespan": 98,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "荒木村重": {
    "統率": 85,
    "武勇": 86,
    "知略": 82,
    "政道": 79,
    "蛮勇": 72,
    "age": 17,
    "lifespan": 85,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "高山右近": {
    "統率": 86,
    "武勇": 84,
    "知略": 88,
    "政道": 88,
    "蛮勇": 65,
    "age": 14,
    "lifespan": 94,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "今井宗久": {
    "統率": 75,
    "武勇": 62,
    "知略": 94,
    "政道": 100,
    "蛮勇": 25,
    "age": 32,
    "lifespan": 86,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "S",
      "兵器": "A"
    },
    "art": "鉄砲乱射",
    "loyalty": 95
  },
  "千利休": {
    "統率": 68,
    "武勇": 55,
    "知略": 92,
    "政道": 99,
    "蛮勇": 20,
    "age": 30,
    "lifespan": 101,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "A"
    },
    "art": "奇襲混乱",
    "loyalty": 86
  },
  "津田宗及": {
    "統率": 72,
    "武勇": 60,
    "知略": 90,
    "政道": 97,
    "蛮勇": 22,
    "age": 28,
    "lifespan": 96,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "A"
    },
    "art": "奇襲混乱",
    "loyalty": 86
  },
  "小西隆佐": {
    "統率": 74,
    "武勇": 66,
    "知略": 86,
    "政道": 94,
    "蛮勇": 30,
    "age": 31,
    "lifespan": 101,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "納屋助左衛門": {
    "統率": 70,
    "武勇": 72,
    "知略": 88,
    "政道": 92,
    "蛮勇": 65,
    "age": 26,
    "lifespan": 89,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "日比屋了珪": {
    "統率": 68,
    "武勇": 58,
    "知略": 84,
    "政道": 93,
    "蛮勇": 25,
    "age": 35,
    "lifespan": 87,
    "alive": true,
    "merit": 60,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "松浦隆信": {
    "統率": 84,
    "武勇": 82,
    "知略": 86,
    "政道": 85,
    "蛮勇": 68,
    "age": 23,
    "lifespan": 98,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "百地三太夫": {
    "統率": 90,
    "武勇": 96,
    "知略": 98,
    "政道": 78,
    "蛮勇": 70,
    "age": 40,
    "lifespan": 97,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "A",
      "騎馬": "A",
      "鉄砲": "A",
      "兵器": "S"
    },
    "art": "伊賀忍法",
    "loyalty": 95
  },
  "服部半蔵": {
    "統率": 89,
    "武勇": 97,
    "知略": 95,
    "政道": 76,
    "蛮勇": 75,
    "age": 15,
    "lifespan": 100,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "A",
      "騎馬": "A",
      "鉄砲": "A",
      "兵器": "S"
    },
    "art": "鬼半蔵奇襲",
    "loyalty": 95
  },
  "藤林長門守": {
    "統率": 87,
    "武勇": 92,
    "知略": 96,
    "政道": 75,
    "蛮勇": 68,
    "age": 38,
    "lifespan": 96,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "A",
      "兵器": "B"
    },
    "art": "鉄砲乱射",
    "loyalty": 95
  },
  "滝野吉政": {
    "統率": 83,
    "武勇": 88,
    "知略": 86,
    "政道": 70,
    "蛮勇": 78,
    "age": 32,
    "lifespan": 86,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "植田光次": {
    "統率": 82,
    "武勇": 86,
    "知略": 85,
    "政道": 68,
    "蛮勇": 76,
    "age": 29,
    "lifespan": 99,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "望月出雲守": {
    "統率": 80,
    "武勇": 84,
    "知略": 90,
    "政道": 72,
    "蛮勇": 62,
    "age": 36,
    "lifespan": 99,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "伴長信": {
    "統率": 79,
    "武勇": 85,
    "知略": 84,
    "政道": 68,
    "蛮勇": 74,
    "age": 30,
    "lifespan": 105,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "浅井久政": {
    "統率": 76,
    "武勇": 72,
    "知略": 78,
    "政道": 80,
    "蛮勇": 40,
    "age": 26,
    "lifespan": 94,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "浅井長政": {
    "統率": 91,
    "武勇": 92,
    "知略": 82,
    "政道": 84,
    "蛮勇": 85,
    "age": 14,
    "lifespan": 86,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "A",
      "騎馬": "A",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "猛突撃",
    "loyalty": 95
  },
  "磯野員昌": {
    "統率": 88,
    "武勇": 93,
    "知略": 76,
    "政道": 72,
    "蛮勇": 90,
    "age": 28,
    "lifespan": 85,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "A",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "猛突撃",
    "loyalty": 86
  },
  "遠藤直経": {
    "統率": 83,
    "武勇": 88,
    "知略": 84,
    "政道": 74,
    "蛮勇": 86,
    "age": 21,
    "lifespan": 92,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "赤尾清綱": {
    "統率": 82,
    "武勇": 84,
    "知略": 82,
    "政道": 78,
    "蛮勇": 72,
    "age": 37,
    "lifespan": 102,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "海北綱親": {
    "統率": 85,
    "武勇": 86,
    "知略": 84,
    "政道": 80,
    "蛮勇": 74,
    "age": 41,
    "lifespan": 96,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "雨森清貞": {
    "統率": 84,
    "武勇": 85,
    "知略": 83,
    "政道": 77,
    "蛮勇": 75,
    "age": 39,
    "lifespan": 97,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "阿閉貞征": {
    "統率": 78,
    "武勇": 80,
    "知略": 75,
    "政道": 70,
    "蛮勇": 65,
    "age": 24,
    "lifespan": 93,
    "alive": true,
    "merit": 60,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "宮部継潤": {
    "統率": 83,
    "武勇": 79,
    "知略": 88,
    "政道": 86,
    "蛮勇": 55,
    "age": 24,
    "lifespan": 89,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "蒲生賢秀": {
    "統率": 82,
    "武勇": 80,
    "知略": 84,
    "政道": 85,
    "蛮勇": 58,
    "age": 18,
    "lifespan": 95,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "北畠具教": {
    "統率": 85,
    "武勇": 97,
    "知略": 80,
    "政道": 78,
    "蛮勇": 86,
    "age": 24,
    "lifespan": 105,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "S",
      "騎馬": "A",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "猛突撃",
    "loyalty": 95
  },
  "鳥屋尾満栄": {
    "統率": 80,
    "武勇": 78,
    "知略": 85,
    "政道": 82,
    "蛮勇": 50,
    "age": 33,
    "lifespan": 102,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "九鬼嘉隆": {
    "統率": 90,
    "武勇": 91,
    "知略": 88,
    "政道": 78,
    "蛮勇": 84,
    "age": 15,
    "lifespan": 98,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "S",
      "兵器": "B"
    },
    "art": "鉄甲船砲撃",
    "loyalty": 95
  },
  "長野具藤": {
    "統率": 76,
    "武勇": 75,
    "知略": 76,
    "政道": 75,
    "蛮勇": 60,
    "age": 18,
    "lifespan": 92,
    "alive": true,
    "merit": 60,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "神戸具盛": {
    "統率": 78,
    "武勇": 76,
    "知略": 78,
    "政道": 77,
    "蛮勇": 58,
    "age": 28,
    "lifespan": 98,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "木造具政": {
    "統率": 77,
    "武勇": 74,
    "知略": 82,
    "政道": 76,
    "蛮勇": 52,
    "age": 22,
    "lifespan": 104,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "関盛信": {
    "統率": 79,
    "武勇": 80,
    "知略": 77,
    "政道": 75,
    "蛮勇": 62,
    "age": 25,
    "lifespan": 95,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "朝倉宗滴": {
    "統率": 97,
    "武勇": 95,
    "知略": 94,
    "政道": 90,
    "蛮勇": 78,
    "age": 75,
    "lifespan": 105,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "S",
      "騎馬": "A",
      "鉄砲": "A",
      "兵器": "A"
    },
    "art": "鉄砲乱射",
    "loyalty": 95
  },
  "朝倉義景": {
    "統率": 78,
    "武勇": 70,
    "知略": 76,
    "政道": 84,
    "蛮勇": 30,
    "age": 19,
    "lifespan": 96,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "朝倉景健": {
    "統率": 84,
    "武勇": 86,
    "知略": 78,
    "政道": 75,
    "蛮勇": 76,
    "age": 16,
    "lifespan": 93,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "真柄直隆": {
    "統率": 80,
    "武勇": 98,
    "知略": 65,
    "政道": 60,
    "蛮勇": 98,
    "age": 22,
    "lifespan": 103,
    "alive": true,
    "merit": 60,
    "apt": {
      "足軽": "S",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "山崎吉家": {
    "統率": 85,
    "武勇": 84,
    "知略": 84,
    "政道": 80,
    "蛮勇": 70,
    "age": 38,
    "lifespan": 95,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "朝倉景鏡": {
    "統率": 79,
    "武勇": 78,
    "知略": 80,
    "政道": 74,
    "蛮勇": 55,
    "age": 26,
    "lifespan": 102,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "前波吉継": {
    "統率": 76,
    "武勇": 75,
    "知略": 77,
    "政道": 75,
    "蛮勇": 60,
    "age": 28,
    "lifespan": 93,
    "alive": true,
    "merit": 60,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "河合吉統": {
    "統率": 78,
    "武勇": 76,
    "知略": 82,
    "政道": 82,
    "蛮勇": 50,
    "age": 31,
    "lifespan": 103,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "富田長繁": {
    "統率": 84,
    "武勇": 91,
    "知略": 74,
    "政道": 68,
    "蛮勇": 92,
    "age": 16,
    "lifespan": 99,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "斎藤道三": {
    "統率": 96,
    "武勇": 90,
    "知略": 99,
    "政道": 94,
    "蛮勇": 72,
    "age": 58,
    "lifespan": 92,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "A",
      "騎馬": "A",
      "鉄砲": "A",
      "兵器": "S"
    },
    "art": "蝮の毒牙",
    "loyalty": 95
  },
  "斎藤義龍": {
    "統率": 89,
    "武勇": 90,
    "知略": 82,
    "政道": 76,
    "蛮勇": 82,
    "age": 25,
    "lifespan": 93,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "竹中半兵衛": {
    "統率": 95,
    "武勇": 70,
    "知略": 100,
    "政道": 90,
    "蛮勇": 15,
    "age": 15,
    "lifespan": 90,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "B",
      "騎馬": "C",
      "鉄砲": "A",
      "兵器": "S"
    },
    "art": "十面埋伏",
    "loyalty": 95
  },
  "明智光秀": {
    "統率": 94,
    "武勇": 85,
    "知略": 96,
    "政道": 95,
    "蛮勇": 55,
    "age": 24,
    "lifespan": 93,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "S",
      "兵器": "A"
    },
    "art": "桔梗斉射",
    "loyalty": 95
  },
  "稲葉一鉄": {
    "統率": 85,
    "武勇": 87,
    "知略": 82,
    "政道": 80,
    "蛮勇": 78,
    "age": 36,
    "lifespan": 95,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "安藤守就": {
    "統率": 83,
    "武勇": 82,
    "知略": 84,
    "政道": 82,
    "蛮勇": 65,
    "age": 48,
    "lifespan": 90,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "氏家卜全": {
    "統率": 84,
    "武勇": 83,
    "知略": 82,
    "政道": 81,
    "蛮勇": 70,
    "age": 39,
    "lifespan": 90,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "長井道利": {
    "統率": 82,
    "武勇": 80,
    "知略": 88,
    "政道": 82,
    "蛮勇": 60,
    "age": 42,
    "lifespan": 99,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "日根野弘就": {
    "統率": 83,
    "武勇": 86,
    "知略": 80,
    "政道": 76,
    "蛮勇": 78,
    "age": 34,
    "lifespan": 94,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "不破光治": {
    "統率": 80,
    "武勇": 79,
    "知略": 81,
    "政道": 82,
    "蛮勇": 58,
    "age": 28,
    "lifespan": 102,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "松平広忠": {
    "統率": 82,
    "武勇": 78,
    "知略": 80,
    "政道": 84,
    "蛮勇": 55,
    "age": 26,
    "lifespan": 104,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "竹千代": {
    "統率": 97,
    "武勇": 90,
    "知略": 94,
    "政道": 98,
    "蛮勇": 50,
    "age": 14,
    "lifespan": 90,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "A",
      "騎馬": "A",
      "鉄砲": "A",
      "兵器": "A"
    },
    "art": "鉄砲乱射",
    "loyalty": 95
  },
  "本多忠勝": {
    "統率": 94,
    "武勇": 100,
    "知略": 80,
    "政道": 74,
    "蛮勇": 95,
    "age": 14,
    "lifespan": 92,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "S",
      "騎馬": "A",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "蜻蛉切一閃",
    "loyalty": 95
  },
  "酒井忠次": {
    "統率": 90,
    "武勇": 87,
    "知略": 88,
    "政道": 86,
    "蛮勇": 70,
    "age": 25,
    "lifespan": 96,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "榊原康政": {
    "統率": 91,
    "武勇": 88,
    "知略": 86,
    "政道": 84,
    "蛮勇": 76,
    "age": 14,
    "lifespan": 102,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "井伊直政": {
    "統率": 92,
    "武勇": 94,
    "知略": 82,
    "政道": 78,
    "蛮勇": 92,
    "age": 14,
    "lifespan": 101,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "A",
      "騎馬": "S",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "猛突撃",
    "loyalty": 95
  },
  "鳥居元忠": {
    "統率": 85,
    "武勇": 88,
    "知略": 78,
    "政道": 76,
    "蛮勇": 86,
    "age": 15,
    "lifespan": 97,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "大久保忠世": {
    "統率": 86,
    "武勇": 87,
    "知略": 82,
    "政道": 80,
    "蛮勇": 75,
    "age": 20,
    "lifespan": 101,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "石川数正": {
    "統率": 82,
    "武勇": 78,
    "知略": 86,
    "政道": 88,
    "蛮勇": 45,
    "age": 19,
    "lifespan": 104,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "渡辺守綱": {
    "統率": 83,
    "武勇": 91,
    "知略": 74,
    "政道": 70,
    "蛮勇": 88,
    "age": 16,
    "lifespan": 91,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "今川義元": {
    "統率": 93,
    "武勇": 84,
    "知略": 90,
    "政道": 96,
    "蛮勇": 62,
    "age": 33,
    "lifespan": 105,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "A",
      "兵器": "A"
    },
    "art": "鉄砲乱射",
    "loyalty": 95
  },
  "太原雪斎": {
    "統率": 96,
    "武勇": 75,
    "知略": 99,
    "政道": 98,
    "蛮勇": 25,
    "age": 56,
    "lifespan": 100,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "A",
      "兵器": "S"
    },
    "art": "鉄砲乱射",
    "loyalty": 95
  },
  "朝比奈泰朝": {
    "統率": 88,
    "武勇": 91,
    "知略": 80,
    "政道": 78,
    "蛮勇": 84,
    "age": 32,
    "lifespan": 104,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "岡部元信": {
    "統率": 87,
    "武勇": 89,
    "知略": 82,
    "政道": 76,
    "蛮勇": 85,
    "age": 30,
    "lifespan": 101,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "鵜殿長照": {
    "統率": 83,
    "武勇": 84,
    "知略": 80,
    "政道": 78,
    "蛮勇": 72,
    "age": 28,
    "lifespan": 98,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "井伊直盛": {
    "統率": 81,
    "武勇": 80,
    "知略": 79,
    "政道": 82,
    "蛮勇": 68,
    "age": 45,
    "lifespan": 94,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "飯尾連龍": {
    "統率": 80,
    "武勇": 82,
    "知略": 81,
    "政道": 76,
    "蛮勇": 70,
    "age": 31,
    "lifespan": 90,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "天野景貫": {
    "統率": 79,
    "武勇": 83,
    "知略": 78,
    "政道": 74,
    "蛮勇": 72,
    "age": 35,
    "lifespan": 91,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "今川氏真": {
    "統率": 68,
    "武勇": 65,
    "知略": 75,
    "政道": 85,
    "蛮勇": 25,
    "age": 14,
    "lifespan": 93,
    "alive": true,
    "merit": 60,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "庵原忠胤": {
    "統率": 85,
    "武勇": 86,
    "知略": 84,
    "政道": 80,
    "蛮勇": 74,
    "age": 34,
    "lifespan": 97,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "葛山氏元": {
    "統率": 78,
    "武勇": 79,
    "知略": 77,
    "政道": 76,
    "蛮勇": 60,
    "age": 32,
    "lifespan": 94,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "瀬名氏俊": {
    "統率": 77,
    "武勇": 76,
    "知略": 78,
    "政道": 75,
    "蛮勇": 58,
    "age": 30,
    "lifespan": 104,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "畠山義総": {
    "統率": 86,
    "武勇": 78,
    "知略": 86,
    "政道": 94,
    "蛮勇": 45,
    "age": 60,
    "lifespan": 90,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "遊佐続光": {
    "統率": 80,
    "武勇": 77,
    "知略": 86,
    "政道": 78,
    "蛮勇": 55,
    "age": 35,
    "lifespan": 101,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "温井総貞": {
    "統率": 82,
    "武勇": 84,
    "知略": 82,
    "政道": 80,
    "蛮勇": 70,
    "age": 42,
    "lifespan": 101,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "長続連": {
    "統率": 85,
    "武勇": 84,
    "知略": 85,
    "政道": 83,
    "蛮勇": 68,
    "age": 36,
    "lifespan": 99,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "神保長職": {
    "統率": 84,
    "武勇": 82,
    "知略": 83,
    "政道": 82,
    "蛮勇": 66,
    "age": 38,
    "lifespan": 88,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "椎名康胤": {
    "統率": 81,
    "武勇": 80,
    "知略": 80,
    "政道": 79,
    "蛮勇": 64,
    "age": 34,
    "lifespan": 102,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "三宅総広": {
    "統率": 78,
    "武勇": 79,
    "知略": 77,
    "政道": 76,
    "蛮勇": 60,
    "age": 30,
    "lifespan": 100,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "武田晴信": {
    "統率": 100,
    "武勇": 95,
    "知略": 98,
    "政道": 96,
    "蛮勇": 65,
    "age": 31,
    "lifespan": 89,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "A",
      "騎馬": "S",
      "鉄砲": "A",
      "兵器": "A"
    },
    "art": "風林火山",
    "loyalty": 95
  },
  "武田信繁": {
    "統率": 94,
    "武勇": 90,
    "知略": 92,
    "政道": 92,
    "蛮勇": 78,
    "age": 27,
    "lifespan": 93,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "A",
      "騎馬": "A",
      "鉄砲": "A",
      "兵器": "A"
    },
    "art": "鉄砲乱射",
    "loyalty": 95
  },
  "山本勘助": {
    "統率": 90,
    "武勇": 84,
    "知略": 99,
    "政道": 82,
    "蛮勇": 76,
    "age": 52,
    "lifespan": 91,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "A",
      "兵器": "S"
    },
    "art": "鉄砲乱射",
    "loyalty": 95
  },
  "山県昌景": {
    "統率": 96,
    "武勇": 97,
    "知略": 84,
    "政道": 76,
    "蛮勇": 94,
    "age": 23,
    "lifespan": 94,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "A",
      "騎馬": "S",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "赤備え突撃",
    "loyalty": 95
  },
  "馬場信春": {
    "統率": 94,
    "武勇": 92,
    "知略": 90,
    "政道": 80,
    "蛮勇": 86,
    "age": 37,
    "lifespan": 85,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "A",
      "騎馬": "S",
      "鉄砲": "A",
      "兵器": "B"
    },
    "art": "美濃守鉄壁",
    "loyalty": 95
  },
  "高坂昌信": {
    "統率": 93,
    "武勇": 86,
    "知略": 94,
    "政道": 90,
    "蛮勇": 55,
    "age": 25,
    "lifespan": 105,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "A",
      "兵器": "A"
    },
    "art": "鉄砲乱射",
    "loyalty": 95
  },
  "真田幸隆": {
    "統率": 90,
    "武勇": 82,
    "知略": 98,
    "政道": 86,
    "蛮勇": 45,
    "age": 39,
    "lifespan": 89,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "A",
      "兵器": "S"
    },
    "art": "鉄砲乱射",
    "loyalty": 95
  },
  "内藤昌豊": {
    "統率": 91,
    "武勇": 86,
    "知略": 90,
    "政道": 88,
    "蛮勇": 68,
    "age": 30,
    "lifespan": 99,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "B",
      "騎馬": "S",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "猛突撃",
    "loyalty": 95
  },
  "秋山信友": {
    "統率": 87,
    "武勇": 89,
    "知略": 86,
    "政道": 78,
    "蛮勇": 84,
    "age": 25,
    "lifespan": 94,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "S",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "猛突撃",
    "loyalty": 95
  },
  "板垣信方": {
    "統率": 89,
    "武勇": 91,
    "知略": 80,
    "政道": 78,
    "蛮勇": 88,
    "age": 52,
    "lifespan": 96,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "飯富虎昌": {
    "統率": 91,
    "武勇": 94,
    "知略": 78,
    "政道": 76,
    "蛮勇": 92,
    "age": 48,
    "lifespan": 86,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "A",
      "騎馬": "S",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "猛突撃",
    "loyalty": 95
  },
  "小山田信茂": {
    "統率": 84,
    "武勇": 82,
    "知略": 84,
    "政道": 80,
    "蛮勇": 58,
    "age": 22,
    "lifespan": 90,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "甘利虎泰": {
    "統率": 89,
    "武勇": 92,
    "知略": 79,
    "政道": 75,
    "蛮勇": 90,
    "age": 50,
    "lifespan": 100,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "穴山信君": {
    "統率": 83,
    "武勇": 80,
    "知略": 86,
    "政道": 84,
    "蛮勇": 48,
    "age": 18,
    "lifespan": 104,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "保科正俊": {
    "統率": 88,
    "武勇": 93,
    "知略": 80,
    "政道": 76,
    "蛮勇": 86,
    "age": 41,
    "lifespan": 93,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "A",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "猛突撃",
    "loyalty": 95
  },
  "木曾義康": {
    "統率": 82,
    "武勇": 81,
    "知略": 82,
    "政道": 80,
    "蛮勇": 62,
    "age": 38,
    "lifespan": 91,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "村上義清": {
    "統率": 91,
    "武勇": 94,
    "知略": 80,
    "政道": 78,
    "蛮勇": 90,
    "age": 51,
    "lifespan": 90,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "A",
      "騎馬": "S",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "猛突撃",
    "loyalty": 95
  },
  "小笠原長時": {
    "統率": 82,
    "武勇": 84,
    "知略": 78,
    "政道": 76,
    "蛮勇": 70,
    "age": 38,
    "lifespan": 92,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "真田信綱": {
    "統率": 87,
    "武勇": 92,
    "知略": 80,
    "政道": 75,
    "蛮勇": 90,
    "age": 15,
    "lifespan": 98,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "多田満頼": {
    "統率": 84,
    "武勇": 90,
    "知略": 81,
    "政道": 72,
    "蛮勇": 85,
    "age": 46,
    "lifespan": 98,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "原虎胤": {
    "統率": 88,
    "武勇": 93,
    "知略": 82,
    "政道": 74,
    "蛮勇": 88,
    "age": 55,
    "lifespan": 105,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "A",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "猛突撃",
    "loyalty": 95
  },
  "横田高松": {
    "統率": 86,
    "武勇": 91,
    "知略": 83,
    "政道": 73,
    "蛮勇": 86,
    "age": 62,
    "lifespan": 89,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "小幡憲重": {
    "統率": 85,
    "武勇": 89,
    "知略": 78,
    "政道": 72,
    "蛮勇": 84,
    "age": 35,
    "lifespan": 90,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "北条氏康": {
    "統率": 98,
    "武勇": 91,
    "知略": 94,
    "政道": 100,
    "蛮勇": 72,
    "age": 37,
    "lifespan": 85,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "A",
      "騎馬": "A",
      "鉄砲": "A",
      "兵器": "S"
    },
    "art": "相模の獅子",
    "loyalty": 95
  },
  "北条綱成": {
    "統率": 96,
    "武勇": 98,
    "知略": 82,
    "政道": 76,
    "蛮勇": 95,
    "age": 37,
    "lifespan": 94,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "S",
      "騎馬": "S",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "黄備え突撃",
    "loyalty": 95
  },
  "北条幻庵": {
    "統率": 80,
    "武勇": 68,
    "知略": 94,
    "政道": 96,
    "蛮勇": 25,
    "age": 59,
    "lifespan": 97,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "A"
    },
    "art": "奇襲混乱",
    "loyalty": 95
  },
  "松田憲秀": {
    "統率": 82,
    "武勇": 76,
    "知略": 86,
    "政道": 88,
    "蛮勇": 50,
    "age": 32,
    "lifespan": 88,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "笠原康勝": {
    "統率": 83,
    "武勇": 84,
    "知略": 78,
    "政道": 80,
    "蛮勇": 72,
    "age": 28,
    "lifespan": 87,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "北条氏政": {
    "統率": 85,
    "武勇": 80,
    "知略": 82,
    "政道": 88,
    "蛮勇": 52,
    "age": 14,
    "lifespan": 98,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "北条氏照": {
    "統率": 90,
    "武勇": 88,
    "知略": 86,
    "政道": 84,
    "蛮勇": 78,
    "age": 14,
    "lifespan": 92,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "北条氏邦": {
    "統率": 88,
    "武勇": 89,
    "知略": 82,
    "政道": 80,
    "蛮勇": 82,
    "age": 14,
    "lifespan": 90,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "北条氏規": {
    "統率": 87,
    "武勇": 83,
    "知略": 90,
    "政道": 89,
    "蛮勇": 60,
    "age": 14,
    "lifespan": 102,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "大道寺政繁": {
    "統率": 84,
    "武勇": 80,
    "知略": 84,
    "政道": 88,
    "蛮勇": 58,
    "age": 19,
    "lifespan": 103,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "風魔小太郎": {
    "統率": 86,
    "武勇": 96,
    "知略": 94,
    "政道": 65,
    "蛮勇": 88,
    "age": 28,
    "lifespan": 98,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "A",
      "鉄砲": "B",
      "兵器": "S"
    },
    "art": "風魔幻術",
    "loyalty": 95
  },
  "成田長泰": {
    "統率": 82,
    "武勇": 84,
    "知略": 80,
    "政道": 80,
    "蛮勇": 70,
    "age": 42,
    "lifespan": 98,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "長野業正": {
    "統率": 95,
    "武勇": 91,
    "知略": 92,
    "政道": 88,
    "蛮勇": 75,
    "age": 61,
    "lifespan": 89,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "S",
      "騎馬": "A",
      "鉄砲": "A",
      "兵器": "B"
    },
    "art": "上州黄斑",
    "loyalty": 95
  },
  "上泉信綱": {
    "統率": 90,
    "武勇": 100,
    "知略": 88,
    "政道": 72,
    "蛮勇": 85,
    "age": 44,
    "lifespan": 87,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "S",
      "騎馬": "A",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "新陰流奥義",
    "loyalty": 95
  },
  "長野業盛": {
    "統率": 84,
    "武勇": 86,
    "知略": 82,
    "政道": 80,
    "蛮勇": 78,
    "age": 16,
    "lifespan": 88,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "小幡信貞": {
    "統率": 85,
    "武勇": 88,
    "知略": 79,
    "政道": 76,
    "蛮勇": 80,
    "age": 24,
    "lifespan": 95,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "由良成繁": {
    "統率": 84,
    "武勇": 85,
    "知略": 84,
    "政道": 82,
    "蛮勇": 74,
    "age": 46,
    "lifespan": 97,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "長尾憲景": {
    "統率": 81,
    "武勇": 80,
    "知略": 80,
    "政道": 79,
    "蛮勇": 65,
    "age": 40,
    "lifespan": 87,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "疋田景兼": {
    "統率": 82,
    "武勇": 96,
    "知略": 80,
    "政道": 68,
    "蛮勇": 86,
    "age": 25,
    "lifespan": 85,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "長尾景虎": {
    "統率": 100,
    "武勇": 100,
    "知略": 90,
    "政道": 80,
    "蛮勇": 92,
    "age": 22,
    "lifespan": 96,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "S",
      "騎馬": "S",
      "鉄砲": "A",
      "兵器": "B"
    },
    "art": "車懸り",
    "loyalty": 95
  },
  "直江景綱": {
    "統率": 88,
    "武勇": 80,
    "知略": 92,
    "政道": 95,
    "蛮勇": 50,
    "age": 43,
    "lifespan": 92,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "A"
    },
    "art": "奇襲混乱",
    "loyalty": 95
  },
  "柿崎景家": {
    "統率": 93,
    "武勇": 98,
    "知略": 70,
    "政道": 68,
    "蛮勇": 97,
    "age": 39,
    "lifespan": 105,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "A",
      "騎馬": "S",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "鬼神猛撃",
    "loyalty": 86
  },
  "宇佐美定満": {
    "統率": 92,
    "武勇": 78,
    "知略": 96,
    "政道": 88,
    "蛮勇": 40,
    "age": 63,
    "lifespan": 93,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "A",
      "兵器": "S"
    },
    "art": "鉄砲乱射",
    "loyalty": 95
  },
  "斎藤朝信": {
    "統率": 90,
    "武勇": 88,
    "知略": 88,
    "政道": 92,
    "蛮勇": 74,
    "age": 25,
    "lifespan": 85,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "本庄繁長": {
    "統率": 91,
    "武勇": 93,
    "知略": 85,
    "政道": 76,
    "蛮勇": 88,
    "age": 14,
    "lifespan": 89,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "A",
      "騎馬": "S",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "猛突撃",
    "loyalty": 95
  },
  "北条高広": {
    "統率": 86,
    "武勇": 92,
    "知略": 74,
    "政道": 70,
    "蛮勇": 92,
    "age": 35,
    "lifespan": 92,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "新発田長敦": {
    "統率": 85,
    "武勇": 86,
    "知略": 82,
    "政道": 82,
    "蛮勇": 76,
    "age": 16,
    "lifespan": 96,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "色部勝長": {
    "統率": 86,
    "武勇": 88,
    "知略": 80,
    "政道": 78,
    "蛮勇": 80,
    "age": 45,
    "lifespan": 103,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "中条藤資": {
    "統率": 85,
    "武勇": 89,
    "知略": 78,
    "政道": 75,
    "蛮勇": 85,
    "age": 52,
    "lifespan": 102,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "甘粕景持": {
    "統率": 88,
    "武勇": 89,
    "知略": 82,
    "政道": 77,
    "蛮勇": 82,
    "age": 26,
    "lifespan": 89,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "S",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "猛突撃",
    "loyalty": 95
  },
  "鬼小島弥太郎": {
    "統率": 82,
    "武勇": 97,
    "知略": 70,
    "政道": 65,
    "蛮勇": 98,
    "age": 25,
    "lifespan": 105,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "S",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "猛突撃",
    "loyalty": 86
  },
  "真田昌幸": {
    "統率": 96,
    "武勇": 86,
    "知略": 100,
    "政道": 90,
    "蛮勇": 50,
    "age": 14,
    "lifespan": 89,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "A",
      "騎馬": "B",
      "鉄砲": "A",
      "兵器": "S"
    },
    "art": "表裏比興",
    "loyalty": 95
  },
  "黒田官兵衛": {
    "統率": 93,
    "武勇": 78,
    "知略": 100,
    "政道": 95,
    "蛮勇": 35,
    "age": 14,
    "lifespan": 105,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "A",
      "兵器": "S"
    },
    "art": "神算鬼謀",
    "loyalty": 95
  },
  "島左近": {
    "統率": 93,
    "武勇": 92,
    "知略": 91,
    "政道": 80,
    "蛮勇": 86,
    "age": 15,
    "lifespan": 100,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "S",
      "騎馬": "A",
      "鉄砲": "A",
      "兵器": "B"
    },
    "art": "鉄砲乱射",
    "loyalty": 95
  },
  "藤堂高虎": {
    "統率": 90,
    "武勇": 86,
    "知略": 92,
    "政道": 94,
    "蛮勇": 70,
    "age": 14,
    "lifespan": 91,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "S"
    },
    "art": "奇襲混乱",
    "loyalty": 95
  },
  "前田慶次": {
    "統率": 86,
    "武勇": 99,
    "知略": 82,
    "政道": 65,
    "蛮勇": 98,
    "age": 18,
    "lifespan": 102,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "A",
      "騎馬": "S",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "傾奇御免",
    "loyalty": 95
  },
  "蒲生氏郷": {
    "統率": 94,
    "武勇": 91,
    "知略": 90,
    "政道": 92,
    "蛮勇": 84,
    "age": 14,
    "lifespan": 103,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "A",
      "騎馬": "A",
      "鉄砲": "S",
      "兵器": "B"
    },
    "art": "鉄砲乱射",
    "loyalty": 95
  },
  "堀秀政": {
    "統率": 91,
    "武勇": 86,
    "知略": 90,
    "政道": 91,
    "蛮勇": 68,
    "age": 14,
    "lifespan": 86,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "本多正信": {
    "統率": 75,
    "武勇": 62,
    "知略": 98,
    "政道": 96,
    "蛮勇": 20,
    "age": 14,
    "lifespan": 87,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "A"
    },
    "art": "奇襲混乱",
    "loyalty": 95
  },
  "大谷吉継": {
    "統率": 92,
    "武勇": 80,
    "知略": 95,
    "政道": 90,
    "蛮勇": 65,
    "age": 14,
    "lifespan": 91,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "A",
      "兵器": "A"
    },
    "art": "鉄砲乱射",
    "loyalty": 95
  },
  "石田三成": {
    "統率": 84,
    "武勇": 72,
    "知略": 92,
    "政道": 98,
    "蛮勇": 45,
    "age": 14,
    "lifespan": 104,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "A"
    },
    "art": "奇襲混乱",
    "loyalty": 95
  },
  "加藤清正": {
    "統率": 92,
    "武勇": 96,
    "知略": 80,
    "政道": 88,
    "蛮勇": 92,
    "age": 14,
    "lifespan": 97,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "S",
      "騎馬": "A",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "猛突撃",
    "loyalty": 95
  },
  "福島正則": {
    "統率": 90,
    "武勇": 96,
    "知略": 72,
    "政道": 75,
    "蛮勇": 95,
    "age": 14,
    "lifespan": 97,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "S",
      "騎馬": "A",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "猛突撃",
    "loyalty": 95
  },
  "山内一豊": {
    "統率": 82,
    "武勇": 80,
    "知略": 84,
    "政道": 88,
    "蛮勇": 55,
    "age": 14,
    "lifespan": 94,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "筒井順慶": {
    "統率": 84,
    "武勇": 78,
    "知略": 88,
    "政道": 86,
    "蛮勇": 40,
    "age": 14,
    "lifespan": 94,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "直江兼続": {
    "統率": 92,
    "武勇": 86,
    "知略": 95,
    "政道": 96,
    "蛮勇": 65,
    "age": 14,
    "lifespan": 99,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "A",
      "兵器": "S"
    },
    "art": "鉄砲乱射",
    "loyalty": 95
  },
  "小島職鎮": {
    "統率": 82,
    "武勇": 84,
    "知略": 79,
    "政道": 74,
    "蛮勇": 76,
    "age": 26,
    "lifespan": 94,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "寺島職定": {
    "統率": 79,
    "武勇": 81,
    "知略": 77,
    "政道": 73,
    "蛮勇": 72,
    "age": 30,
    "lifespan": 90,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "神保覚広": {
    "統率": 78,
    "武勇": 77,
    "知略": 80,
    "政道": 78,
    "蛮勇": 60,
    "age": 24,
    "lifespan": 92,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "神保氏張": {
    "統率": 81,
    "武勇": 80,
    "知略": 78,
    "政道": 79,
    "蛮勇": 65,
    "age": 22,
    "lifespan": 96,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "土肥政繁": {
    "統率": 80,
    "武勇": 83,
    "知略": 75,
    "政道": 72,
    "蛮勇": 78,
    "age": 25,
    "lifespan": 95,
    "alive": true,
    "merit": 60,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "唐人親広": {
    "統率": 76,
    "武勇": 79,
    "知略": 74,
    "政道": 70,
    "蛮勇": 74,
    "age": 28,
    "lifespan": 91,
    "alive": true,
    "merit": 60,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "姉小路良頼": {
    "統率": 84,
    "武勇": 78,
    "知略": 86,
    "政道": 88,
    "蛮勇": 48,
    "age": 32,
    "lifespan": 88,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "姉小路頼綱": {
    "統率": 85,
    "武勇": 83,
    "知略": 85,
    "政道": 82,
    "蛮勇": 70,
    "age": 14,
    "lifespan": 92,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "三木直頼": {
    "統率": 83,
    "武勇": 80,
    "知略": 84,
    "政道": 85,
    "蛮勇": 55,
    "age": 54,
    "lifespan": 86,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "広瀬宗域": {
    "統率": 78,
    "武勇": 82,
    "知略": 76,
    "政道": 72,
    "蛮勇": 76,
    "age": 29,
    "lifespan": 93,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "江馬輝盛": {
    "統率": 82,
    "武勇": 87,
    "知略": 73,
    "政道": 70,
    "蛮勇": 85,
    "age": 17,
    "lifespan": 86,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "江馬時盛": {
    "統率": 79,
    "武勇": 76,
    "知略": 80,
    "政道": 81,
    "蛮勇": 52,
    "age": 42,
    "lifespan": 94,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "内ヶ島氏理": {
    "統率": 77,
    "武勇": 78,
    "知略": 79,
    "政道": 80,
    "蛮勇": 58,
    "age": 24,
    "lifespan": 90,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "塩屋秋貞": {
    "統率": 76,
    "武勇": 80,
    "知略": 75,
    "政道": 71,
    "蛮勇": 74,
    "age": 31,
    "lifespan": 89,
    "alive": true,
    "merit": 60,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "鈴木佐大夫": {
    "統率": 89,
    "武勇": 92,
    "知略": 86,
    "政道": 78,
    "蛮勇": 84,
    "age": 41,
    "lifespan": 96,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "S",
      "兵器": "B"
    },
    "art": "雑賀二段撃",
    "loyalty": 95
  },
  "岡吉正": {
    "統率": 82,
    "武勇": 88,
    "知略": 76,
    "政道": 68,
    "蛮勇": 84,
    "age": 26,
    "lifespan": 92,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "S",
      "兵器": "C"
    },
    "art": "鉄砲乱射",
    "loyalty": 86
  },
  "的場源四郎": {
    "統率": 80,
    "武勇": 87,
    "知略": 75,
    "政道": 66,
    "蛮勇": 85,
    "age": 24,
    "lifespan": 90,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "S",
      "兵器": "C"
    },
    "art": "鉄砲乱射",
    "loyalty": 86
  },
  "杉ノ坊明算": {
    "統率": 83,
    "武勇": 85,
    "知略": 82,
    "政道": 76,
    "蛮勇": 78,
    "age": 34,
    "lifespan": 94,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "S",
      "兵器": "C"
    },
    "art": "鉄砲乱射",
    "loyalty": 86
  },
  "津田算長": {
    "統率": 81,
    "武勇": 86,
    "知略": 84,
    "政道": 75,
    "蛮勇": 72,
    "age": 45,
    "lifespan": 95,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "S",
      "兵器": "C"
    },
    "art": "鉄砲乱射",
    "loyalty": 86
  },
  "湯川直光": {
    "統率": 82,
    "武勇": 84,
    "知略": 78,
    "政道": 76,
    "蛮勇": 76,
    "age": 36,
    "lifespan": 88,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "松倉重信": {
    "統率": 86,
    "武勇": 85,
    "知略": 86,
    "政道": 84,
    "蛮勇": 68,
    "age": 18,
    "lifespan": 94,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "森好之": {
    "統率": 81,
    "武勇": 80,
    "知略": 82,
    "政道": 80,
    "蛮勇": 62,
    "age": 24,
    "lifespan": 92,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "箸尾為綱": {
    "統率": 79,
    "武勇": 82,
    "知略": 77,
    "政道": 74,
    "蛮勇": 74,
    "age": 27,
    "lifespan": 90,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "十市遠勝": {
    "統率": 78,
    "武勇": 77,
    "知略": 79,
    "政道": 78,
    "蛮勇": 58,
    "age": 33,
    "lifespan": 89,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "柳生宗厳": {
    "統率": 82,
    "武勇": 99,
    "知略": 86,
    "政道": 75,
    "蛮勇": 80,
    "age": 25,
    "lifespan": 98,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "A",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "猛突撃",
    "loyalty": 95
  },
  "宝蔵院胤栄": {
    "統率": 78,
    "武勇": 97,
    "知略": 80,
    "政道": 70,
    "蛮勇": 84,
    "age": 31,
    "lifespan": 99,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "武田信豊": {
    "統率": 83,
    "武勇": 81,
    "知略": 80,
    "政道": 82,
    "蛮勇": 64,
    "age": 38,
    "lifespan": 88,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "武田義統": {
    "統率": 80,
    "武勇": 78,
    "知略": 79,
    "政道": 81,
    "蛮勇": 58,
    "age": 26,
    "lifespan": 86,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "武田元明": {
    "統率": 77,
    "武勇": 76,
    "知略": 75,
    "政道": 76,
    "蛮勇": 60,
    "age": 14,
    "lifespan": 88,
    "alive": true,
    "merit": 60,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "逸見昌経": {
    "統率": 84,
    "武勇": 88,
    "知略": 78,
    "政道": 72,
    "蛮勇": 86,
    "age": 28,
    "lifespan": 90,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "粟屋勝久": {
    "統率": 82,
    "武勇": 83,
    "知略": 81,
    "政道": 79,
    "蛮勇": 70,
    "age": 25,
    "lifespan": 94,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "熊谷直之": {
    "統率": 80,
    "武勇": 82,
    "知略": 78,
    "政道": 76,
    "蛮勇": 72,
    "age": 22,
    "lifespan": 96,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "太田資正": {
    "統率": 91,
    "武勇": 89,
    "知略": 92,
    "政道": 82,
    "蛮勇": 80,
    "age": 30,
    "lifespan": 95,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "A",
      "兵器": "B"
    },
    "art": "鉄砲乱射",
    "loyalty": 95
  },
  "太田氏資": {
    "統率": 82,
    "武勇": 86,
    "知略": 76,
    "政道": 75,
    "蛮勇": 84,
    "age": 15,
    "lifespan": 86,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "遠山綱景": {
    "統率": 84,
    "武勇": 83,
    "知略": 82,
    "政道": 84,
    "蛮勇": 68,
    "age": 39,
    "lifespan": 88,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "富永直勝": {
    "統率": 83,
    "武勇": 87,
    "知略": 76,
    "政道": 74,
    "蛮勇": 85,
    "age": 34,
    "lifespan": 87,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "上田朝直": {
    "統率": 80,
    "武勇": 81,
    "知略": 79,
    "政道": 80,
    "蛮勇": 65,
    "age": 36,
    "lifespan": 94,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "千葉胤富": {
    "統率": 79,
    "武勇": 78,
    "知略": 78,
    "政道": 80,
    "蛮勇": 60,
    "age": 25,
    "lifespan": 92,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "里見義堯": {
    "統率": 92,
    "武勇": 86,
    "知略": 91,
    "政道": 90,
    "蛮勇": 68,
    "age": 40,
    "lifespan": 94,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "B",
      "騎馬": "S",
      "鉄砲": "A",
      "兵器": "B"
    },
    "art": "房総水軍",
    "loyalty": 95
  },
  "里見義弘": {
    "統率": 88,
    "武勇": 87,
    "知略": 84,
    "政道": 82,
    "蛮勇": 78,
    "age": 22,
    "lifespan": 88,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "正木時茂": {
    "統率": 90,
    "武勇": 96,
    "知略": 78,
    "政道": 72,
    "蛮勇": 94,
    "age": 38,
    "lifespan": 89,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "S",
      "騎馬": "S",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "猛突撃",
    "loyalty": 95
  },
  "正木時忠": {
    "統率": 84,
    "武勇": 86,
    "知略": 80,
    "政道": 76,
    "蛮勇": 80,
    "age": 31,
    "lifespan": 92,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "正木憲時": {
    "統率": 82,
    "武勇": 89,
    "知略": 74,
    "政道": 68,
    "蛮勇": 90,
    "age": 18,
    "lifespan": 88,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "酒井胤治": {
    "統率": 80,
    "武勇": 81,
    "知略": 80,
    "政道": 78,
    "蛮勇": 66,
    "age": 33,
    "lifespan": 90,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "佐竹義昭": {
    "統率": 89,
    "武勇": 84,
    "知略": 88,
    "政道": 90,
    "蛮勇": 64,
    "age": 21,
    "lifespan": 86,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "佐竹義重": {
    "統率": 93,
    "武勇": 95,
    "知略": 86,
    "政道": 85,
    "蛮勇": 90,
    "age": 14,
    "lifespan": 98,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "S",
      "騎馬": "S",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "鬼義重突撃",
    "loyalty": 95
  },
  "真壁氏幹": {
    "統率": 85,
    "武勇": 95,
    "知略": 72,
    "政道": 68,
    "蛮勇": 95,
    "age": 16,
    "lifespan": 96,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "A",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "猛突撃",
    "loyalty": 95
  },
  "江戸重通": {
    "統率": 80,
    "武勇": 79,
    "知略": 81,
    "政道": 80,
    "蛮勇": 62,
    "age": 22,
    "lifespan": 92,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "小野崎義昌": {
    "統率": 79,
    "武勇": 80,
    "知略": 78,
    "政道": 77,
    "蛮勇": 66,
    "age": 28,
    "lifespan": 90,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "小貫頼久": {
    "統率": 81,
    "武勇": 78,
    "知略": 85,
    "政道": 86,
    "蛮勇": 48,
    "age": 24,
    "lifespan": 95,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "織田信忠": {
    "統率": 91,
    "武勇": 87,
    "知略": 86,
    "政道": 88,
    "蛮勇": 76,
    "age": 14,
    "lifespan": 90,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "森蘭丸": {
    "統率": 78,
    "武勇": 82,
    "知略": 85,
    "政道": 84,
    "蛮勇": 74,
    "age": 14,
    "lifespan": 88,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "森長可": {
    "統率": 88,
    "武勇": 97,
    "知略": 70,
    "政道": 65,
    "蛮勇": 97,
    "age": 14,
    "lifespan": 88,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "S",
      "騎馬": "A",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "猛突撃",
    "loyalty": 95
  },
  "河尻秀隆": {
    "統率": 84,
    "武勇": 85,
    "知略": 78,
    "政道": 76,
    "蛮勇": 80,
    "age": 25,
    "lifespan": 88,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "蜂須賀小六": {
    "統率": 83,
    "武勇": 85,
    "知略": 88,
    "政道": 84,
    "蛮勇": 72,
    "age": 26,
    "lifespan": 92,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "前野長康": {
    "統率": 80,
    "武勇": 81,
    "知略": 83,
    "政道": 82,
    "蛮勇": 64,
    "age": 24,
    "lifespan": 94,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "可児才蔵": {
    "統率": 82,
    "武勇": 95,
    "知略": 72,
    "政道": 64,
    "蛮勇": 93,
    "age": 14,
    "lifespan": 96,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "S",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "平手政秀": {
    "統率": 76,
    "武勇": 68,
    "知略": 88,
    "政道": 93,
    "蛮勇": 30,
    "age": 59,
    "lifespan": 86,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "簗田政綱": {
    "統率": 80,
    "武勇": 79,
    "知略": 87,
    "政道": 78,
    "蛮勇": 62,
    "age": 22,
    "lifespan": 90,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "濃姫": {
    "統率": 76,
    "武勇": 74,
    "知略": 89,
    "政道": 88,
    "蛮勇": 55,
    "age": 17,
    "lifespan": 96,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "お市の方": {
    "統率": 74,
    "武勇": 68,
    "知略": 86,
    "政道": 90,
    "蛮勇": 45,
    "age": 14,
    "lifespan": 88,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "C",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "武田勝頼": {
    "統率": 91,
    "武勇": 94,
    "知略": 80,
    "政道": 78,
    "蛮勇": 92,
    "age": 14,
    "lifespan": 88,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "A",
      "騎馬": "S",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "猛突撃",
    "loyalty": 95
  },
  "真田信之": {
    "統率": 89,
    "武勇": 83,
    "知略": 91,
    "政道": 95,
    "蛮勇": 52,
    "age": 14,
    "lifespan": 105,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "A"
    },
    "art": "奇襲混乱",
    "loyalty": 95
  },
  "真田幸村": {
    "統率": 95,
    "武勇": 99,
    "知略": 93,
    "政道": 78,
    "蛮勇": 94,
    "age": 14,
    "lifespan": 92,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "A",
      "騎馬": "S",
      "鉄砲": "A",
      "兵器": "B"
    },
    "art": "日本一兵",
    "loyalty": 95
  },
  "出浦盛清": {
    "統率": 84,
    "武勇": 90,
    "知略": 93,
    "政道": 74,
    "蛮勇": 76,
    "age": 16,
    "lifespan": 98,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "S"
    },
    "art": "奇襲混乱",
    "loyalty": 95
  },
  "上杉景勝": {
    "統率": 91,
    "武勇": 88,
    "知略": 84,
    "政道": 88,
    "蛮勇": 74,
    "age": 14,
    "lifespan": 96,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "甘粕景継": {
    "統率": 88,
    "武勇": 91,
    "知略": 82,
    "政道": 78,
    "蛮勇": 84,
    "age": 14,
    "lifespan": 94,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "水原親憲": {
    "統率": 87,
    "武勇": 89,
    "知略": 84,
    "政道": 76,
    "蛮勇": 82,
    "age": 14,
    "lifespan": 95,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "北条氏直": {
    "統率": 84,
    "武勇": 80,
    "知略": 82,
    "政道": 85,
    "蛮勇": 58,
    "age": 14,
    "lifespan": 88,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "多目元忠": {
    "統率": 87,
    "武勇": 86,
    "知略": 85,
    "政道": 80,
    "蛮勇": 76,
    "age": 38,
    "lifespan": 88,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "甲斐姫": {
    "統率": 84,
    "武勇": 92,
    "知略": 78,
    "政道": 76,
    "蛮勇": 88,
    "age": 14,
    "lifespan": 96,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "井伊直虎": {
    "統率": 82,
    "武勇": 74,
    "知略": 88,
    "政道": 92,
    "蛮勇": 45,
    "age": 18,
    "lifespan": 90,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "C",
      "騎馬": "C",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "大久保忠教": {
    "統率": 80,
    "武勇": 86,
    "知略": 78,
    "政道": 82,
    "蛮勇": 84,
    "age": 14,
    "lifespan": 98,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "小松姫": {
    "統率": 83,
    "武勇": 88,
    "知略": 84,
    "政道": 85,
    "蛮勇": 78,
    "age": 14,
    "lifespan": 94,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "斎藤利三": {
    "統率": 87,
    "武勇": 86,
    "知略": 88,
    "政道": 85,
    "蛮勇": 72,
    "age": 18,
    "lifespan": 88,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "明智秀満": {
    "統率": 86,
    "武勇": 88,
    "知略": 85,
    "政道": 82,
    "蛮勇": 78,
    "age": 16,
    "lifespan": 88,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "細川忠興": {
    "統率": 87,
    "武勇": 88,
    "知略": 86,
    "政道": 88,
    "蛮勇": 76,
    "age": 14,
    "lifespan": 100,
    "alive": true,
    "merit": 380,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "B",
      "兵器": "B"
    },
    "art": "槍衾",
    "loyalty": 95
  },
  "中川清秀": {
    "統率": 84,
    "武勇": 88,
    "知略": 78,
    "政道": 76,
    "蛮勇": 86,
    "age": 14,
    "lifespan": 88,
    "alive": true,
    "merit": 180,
    "apt": {
      "足軽": "B",
      "騎馬": "B",
      "鉄砲": "C",
      "兵器": "C"
    },
    "art": "槍衾",
    "loyalty": 86
  },
  "立花道雪": {
    "統率": 96,
    "武勇": 97,
    "知略": 92,
    "政道": 86,
    "蛮勇": 88,
    "age": 39,
    "lifespan": 94,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "S",
      "騎馬": "A",
      "鉄砲": "A",
      "兵器": "B"
    },
    "art": "雷神一閃",
    "loyalty": 95
  },
  "立花宗茂": {
    "統率": 95,
    "武勇": 98,
    "知略": 88,
    "政道": 86,
    "蛮勇": 90,
    "age": 14,
    "lifespan": 99,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "S",
      "騎馬": "A",
      "鉄砲": "A",
      "兵器": "B"
    },
    "art": "西国無双",
    "loyalty": 95
  },
  "高橋紹運": {
    "統率": 93,
    "武勇": 95,
    "知略": 90,
    "政道": 84,
    "蛮勇": 90,
    "age": 14,
    "lifespan": 88,
    "alive": true,
    "merit": 700,
    "apt": {
      "足軽": "S",
      "騎馬": "A",
      "鉄砲": "A",
      "兵器": "B"
    },
    "art": "鉄砲乱射",
    "loyalty": 95
  }
};

export const INITIAL_PROVINCES = {
  "1": {
    "name": "摂津",
    "castle": "石山本願寺",
    "owner": "本願寺",
    "daimyo": "本願寺顕如",
    "adj": [
      2,
      3,
      24
    ],
    "kokudaka": 650,
    "town": 720,
    "pop": 88000,
    "flood": 85,
    "loyalty": 98,
    "culture": 88,
    "max_cul": 110,
    "defense": 340,
    "max_def": 400,
    "fort": 3,
    "b_map": "coast",
    "gold": 3200,
    "rice": 4800,
    "ash": 1520,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 94,
    "ar": 94,
    "mine": 0,
    "port": 2,
    "officers": [
      "本願寺顕如",
      "下間頼廉",
      "本願寺教如",
      "下間頼龍",
      "狐島吉次",
      "中川清秀"
    ],
    "ronin": [
      "黒田官兵衛"
    ],
    "lord": "本願寺顕如",
    "control": 72,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 2,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "artisan",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "ranch",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "fishery",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "nanban",
        "lv": 1,
        "remDays": 0,
        "builder": null
      }
    ],
    "center": [
      224,
      738
    ],
    "poly": [
      [
        276,
        750
      ],
      [
        248,
        688
      ],
      [
        216,
        666
      ],
      [
        194,
        674
      ],
      [
        172,
        704
      ],
      [
        156,
        772
      ],
      [
        198,
        762
      ],
      [
        224,
        762
      ],
      [
        234,
        772
      ],
      [
        272,
        770
      ]
    ],
    "townPlots": [
      [
        224,
        698
      ],
      [
        245,
        721
      ],
      [
        255,
        743
      ],
      [
        241,
        758
      ],
      [
        224,
        752
      ],
      [
        192,
        756
      ],
      [
        190,
        732
      ],
      [
        200,
        709
      ]
    ],
    "isCoast": true,
    "horses": 480,
    "guns": 910,
    "cannons": 18,
    "autoManage": false,
    "specialty": "鉄砲"
  },
  "2": {
    "name": "山城",
    "castle": "二条御所",
    "owner": "足利",
    "daimyo": "足利義輝",
    "adj": [
      1,
      4,
      5,
      24,
      25
    ],
    "kokudaka": 620,
    "town": 680,
    "pop": 95000,
    "flood": 80,
    "loyalty": 82,
    "culture": 98,
    "max_cul": 120,
    "defense": 220,
    "max_def": 280,
    "fort": 2,
    "b_map": "fortress",
    "gold": 2000,
    "rice": 3000,
    "ash": 1000,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 84,
    "ar": 84,
    "mine": 0,
    "port": 0,
    "officers": [
      "足利義輝",
      "細川藤孝",
      "三好長慶",
      "松永久秀",
      "十河一存",
      "三好義賢",
      "安宅冬康",
      "和田惟政",
      "荒木村重",
      "高山右近",
      "細川忠興"
    ],
    "ronin": [],
    "lord": "足利義輝",
    "control": 70,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "field",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "temple",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      null,
      null
    ],
    "center": [
      278,
      678
    ],
    "poly": [
      [
        280,
        594
      ],
      [
        244,
        608
      ],
      [
        218,
        666
      ],
      [
        248,
        688
      ],
      [
        278,
        748
      ],
      [
        312,
        738
      ],
      [
        322,
        698
      ]
    ],
    "townPlots": [
      [
        278,
        638
      ],
      [
        294,
        665
      ],
      [
        303,
        692
      ],
      [
        292,
        716
      ],
      [
        269,
        702
      ],
      [
        252,
        678
      ],
      [
        249,
        654
      ],
      [
        258,
        643
      ]
    ],
    "isCoast": false,
    "horses": 440,
    "guns": 480,
    "cannons": 8,
    "autoManage": false,
    "specialty": "文化"
  },
  "3": {
    "name": "和泉",
    "castle": "堺",
    "owner": "商人",
    "daimyo": "今井宗久",
    "adj": [
      1,
      23,
      24
    ],
    "kokudaka": 420,
    "town": 950,
    "pop": 76000,
    "flood": 90,
    "loyalty": 88,
    "culture": 95,
    "max_cul": 120,
    "defense": 190,
    "max_def": 250,
    "fort": 2,
    "b_map": "coast",
    "gold": 4500,
    "rice": 2500,
    "ash": 1110,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 80,
    "ar": 92,
    "mine": 0,
    "port": 3,
    "officers": [
      "今井宗久",
      "千利休",
      "津田宗及",
      "小西隆佐",
      "納屋助左衛門",
      "日比屋了珪",
      "松浦隆信"
    ],
    "ronin": [],
    "lord": "今井宗久",
    "control": 75,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 2,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "artisan",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "ranch",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      null,
      null
    ],
    "center": [
      224,
      804
    ],
    "poly": [
      [
        272,
        772
      ],
      [
        234,
        774
      ],
      [
        200,
        824
      ],
      [
        168,
        836
      ],
      [
        172,
        856
      ],
      [
        256,
        846
      ],
      [
        278,
        814
      ]
    ],
    "townPlots": [
      [
        224,
        790
      ],
      [
        253,
        787
      ],
      [
        253,
        815
      ],
      [
        238,
        829
      ],
      [
        213,
        833
      ],
      [
        193,
        830
      ],
      [
        211,
        809
      ],
      [
        239,
        786
      ]
    ],
    "isCoast": true,
    "horses": 420,
    "guns": 770,
    "cannons": 18,
    "autoManage": false,
    "specialty": "鉄砲"
  },
  "4": {
    "name": "伊賀",
    "castle": "伊賀上野",
    "owner": "百地",
    "daimyo": "百地三太夫",
    "adj": [
      2,
      5,
      6,
      24
    ],
    "kokudaka": 320,
    "town": 260,
    "pop": 38000,
    "flood": 70,
    "loyalty": 94,
    "culture": 60,
    "max_cul": 100,
    "defense": 250,
    "max_def": 300,
    "fort": 3,
    "b_map": "fortress",
    "gold": 1200,
    "rice": 1800,
    "ash": 960,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 95,
    "ar": 88,
    "mine": 0,
    "port": 0,
    "officers": [
      "百地三太夫",
      "服部半蔵",
      "藤林長門守",
      "滝野吉政",
      "植田光次",
      "望月出雲守",
      "伴長信"
    ],
    "ronin": [],
    "lord": "百地三太夫",
    "control": 75,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "field",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "temple",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "dojo",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      null
    ],
    "center": [
      356,
      748
    ],
    "poly": [
      [
        330,
        704
      ],
      [
        322,
        738
      ],
      [
        344,
        788
      ],
      [
        362,
        796
      ],
      [
        386,
        772
      ],
      [
        402,
        722
      ]
    ],
    "townPlots": [
      [
        356,
        726
      ],
      [
        384,
        732
      ],
      [
        378,
        748
      ],
      [
        365,
        772
      ],
      [
        351,
        774
      ],
      [
        343,
        759
      ],
      [
        336,
        741
      ],
      [
        339,
        727
      ]
    ],
    "isCoast": false,
    "horses": 380,
    "guns": 560,
    "cannons": 8,
    "autoManage": false,
    "specialty": "穀倉"
  },
  "5": {
    "name": "近江",
    "castle": "小谷城",
    "owner": "浅井",
    "daimyo": "浅井久政",
    "adj": [
      2,
      4,
      6,
      7,
      8,
      25
    ],
    "kokudaka": 680,
    "town": 500,
    "pop": 82000,
    "flood": 85,
    "loyalty": 82,
    "culture": 75,
    "max_cul": 100,
    "defense": 250,
    "max_def": 310,
    "fort": 2,
    "b_map": "river",
    "gold": 1800,
    "rice": 3400,
    "ash": 1150,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 86,
    "ar": 84,
    "mine": 0,
    "port": 0,
    "officers": [
      "浅井久政",
      "浅井長政",
      "磯野員昌",
      "遠藤直経",
      "赤尾清綱",
      "海北綱親",
      "雨森清貞",
      "阿閉貞征",
      "宮部継潤",
      "蒲生賢秀"
    ],
    "ronin": [
      "藤堂高虎",
      "石田三成",
      "大谷吉継"
    ],
    "lord": "浅井久政",
    "control": 70,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "field",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "temple",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "dojo",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      null
    ],
    "center": [
      375,
      643
    ],
    "poly": [
      [
        312,
        584
      ],
      [
        284,
        594
      ],
      [
        324,
        700
      ],
      [
        402,
        718
      ],
      [
        424,
        646
      ],
      [
        406,
        584
      ],
      [
        344,
        596
      ]
    ],
    "townPlots": [
      [
        375,
        611
      ],
      [
        399,
        623
      ],
      [
        404,
        648
      ],
      [
        394,
        677
      ],
      [
        368,
        682
      ],
      [
        344,
        669
      ],
      [
        335,
        643
      ],
      [
        344,
        617
      ]
    ],
    "isCoast": false,
    "horses": 500,
    "guns": 510,
    "cannons": 8,
    "autoManage": false,
    "specialty": "穀倉"
  },
  "6": {
    "name": "伊勢",
    "castle": "霧山御所",
    "owner": "北畠",
    "daimyo": "北畠具教",
    "adj": [
      4,
      5,
      8,
      9,
      23,
      24
    ],
    "kokudaka": 500,
    "town": 420,
    "pop": 62000,
    "flood": 72,
    "loyalty": 78,
    "culture": 68,
    "max_cul": 100,
    "defense": 200,
    "max_def": 260,
    "fort": 2,
    "b_map": "coast",
    "gold": 1400,
    "rice": 2500,
    "ash": 960,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 82,
    "ar": 80,
    "mine": 0,
    "port": 1,
    "officers": [
      "北畠具教",
      "鳥屋尾満栄",
      "九鬼嘉隆",
      "長野具藤",
      "神戸具盛",
      "木造具政",
      "関盛信"
    ],
    "ronin": [
      "蒲生氏郷"
    ],
    "lord": "北畠具教",
    "control": 70,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "field",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "temple",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      null,
      null
    ],
    "center": [
      428,
      766
    ],
    "poly": [
      [
        420,
        668
      ],
      [
        386,
        776
      ],
      [
        364,
        798
      ],
      [
        366,
        836
      ],
      [
        396,
        874
      ],
      [
        428,
        858
      ],
      [
        484,
        850
      ],
      [
        506,
        828
      ],
      [
        494,
        804
      ],
      [
        454,
        798
      ],
      [
        438,
        784
      ],
      [
        432,
        758
      ],
      [
        462,
        692
      ]
    ],
    "townPlots": [
      [
        428,
        726
      ],
      [
        442,
        728
      ],
      [
        442,
        804
      ],
      [
        435,
        778
      ],
      [
        414,
        804
      ],
      [
        393,
        786
      ],
      [
        405,
        766
      ],
      [
        411,
        746
      ]
    ],
    "isCoast": true,
    "horses": 420,
    "guns": 440,
    "cannons": 8,
    "autoManage": false,
    "specialty": "穀倉"
  },
  "7": {
    "name": "越前",
    "castle": "一乗谷城",
    "owner": "朝倉",
    "daimyo": "朝倉宗滴",
    "adj": [
      5,
      8,
      12,
      22,
      25
    ],
    "kokudaka": 650,
    "town": 460,
    "pop": 78000,
    "flood": 78,
    "loyalty": 80,
    "culture": 82,
    "max_cul": 105,
    "defense": 250,
    "max_def": 310,
    "fort": 2,
    "b_map": "river",
    "gold": 1900,
    "rice": 3200,
    "ash": 1140,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 88,
    "ar": 85,
    "mine": 1,
    "port": 1,
    "officers": [
      "朝倉宗滴",
      "朝倉義景",
      "朝倉景健",
      "真柄直隆",
      "山崎吉家",
      "朝倉景鏡",
      "前波吉継",
      "河合吉統",
      "富田長繁"
    ],
    "ronin": [],
    "lord": "朝倉宗滴",
    "control": 72,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "field",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "temple",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "fishery",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      null
    ],
    "center": [
      386,
      512
    ],
    "poly": [
      [
        488,
        498
      ],
      [
        426,
        488
      ],
      [
        390,
        444
      ],
      [
        354,
        468
      ],
      [
        334,
        496
      ],
      [
        348,
        558
      ],
      [
        344,
        594
      ],
      [
        406,
        582
      ],
      [
        420,
        566
      ],
      [
        488,
        532
      ]
    ],
    "townPlots": [
      [
        386,
        473
      ],
      [
        407,
        494
      ],
      [
        426,
        512
      ],
      [
        411,
        542
      ],
      [
        386,
        552
      ],
      [
        361,
        533
      ],
      [
        355,
        507
      ],
      [
        365,
        487
      ]
    ],
    "isCoast": true,
    "horses": 480,
    "guns": 500,
    "cannons": 8,
    "autoManage": false,
    "specialty": "穀倉"
  },
  "8": {
    "name": "美濃",
    "castle": "稲葉山城",
    "owner": "斎藤",
    "daimyo": "斎藤道三",
    "adj": [
      5,
      6,
      7,
      9,
      10,
      14,
      22
    ],
    "kokudaka": 760,
    "town": 540,
    "pop": 90000,
    "flood": 78,
    "loyalty": 80,
    "culture": 78,
    "max_cul": 105,
    "defense": 310,
    "max_def": 370,
    "fort": 3,
    "b_map": "mountain",
    "gold": 2800,
    "rice": 4500,
    "ash": 1520,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 92,
    "ar": 88,
    "mine": 0,
    "port": 0,
    "officers": [
      "斎藤道三",
      "斎藤義龍",
      "竹中半兵衛",
      "明智光秀",
      "稲葉一鉄",
      "安藤守就",
      "氏家卜全",
      "長井道利",
      "日根野弘就",
      "不破光治",
      "斎藤利三",
      "明智秀満"
    ],
    "ronin": [
      "堀秀政",
      "山内一豊"
    ],
    "lord": "斎藤道三",
    "control": 72,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "artisan",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "ranch",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "dojo",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      null
    ],
    "center": [
      502,
      600
    ],
    "poly": [
      [
        492,
        534
      ],
      [
        420,
        568
      ],
      [
        424,
        644
      ],
      [
        468,
        630
      ],
      [
        534,
        634
      ],
      [
        552,
        646
      ],
      [
        608,
        624
      ],
      [
        606,
        556
      ],
      [
        520,
        548
      ]
    ],
    "townPlots": [
      [
        502,
        563
      ],
      [
        533,
        574
      ],
      [
        542,
        600
      ],
      [
        533,
        626
      ],
      [
        502,
        619
      ],
      [
        467,
        620
      ],
      [
        463,
        593
      ],
      [
        476,
        569
      ]
    ],
    "isCoast": false,
    "horses": 660,
    "guns": 640,
    "cannons": 8,
    "autoManage": false,
    "specialty": "穀倉"
  },
  "9": {
    "name": "尾張",
    "castle": "清洲城",
    "owner": "織田",
    "daimyo": "織田信長",
    "adj": [
      6,
      8,
      10
    ],
    "kokudaka": 740,
    "town": 620,
    "pop": 88000,
    "flood": 78,
    "loyalty": 86,
    "culture": 82,
    "max_cul": 110,
    "defense": 260,
    "max_def": 330,
    "fort": 2,
    "b_map": "river",
    "gold": 2600,
    "rice": 4800,
    "ash": 1260,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 84,
    "ar": 84,
    "mine": 0,
    "port": 2,
    "officers": [
      "織田信長",
      "柴田勝家",
      "木下藤吉郎",
      "前田利家",
      "丹羽長秀",
      "滝川一益",
      "池田恒興",
      "佐々成政",
      "林秀貞",
      "佐久間信盛",
      "森可成",
      "織田信行",
      "村井貞勝",
      "織田信忠",
      "森蘭丸",
      "森長可",
      "河尻秀隆",
      "蜂須賀小六",
      "前野長康",
      "可児才蔵",
      "平手政秀",
      "簗田政綱",
      "濃姫",
      "お市の方"
    ],
    "ronin": [
      "前田慶次",
      "加藤清正",
      "福島正則"
    ],
    "lord": "織田信長",
    "control": 68,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 2,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "artisan",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "ranch",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "fishery",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      null
    ],
    "center": [
      493,
      674
    ],
    "poly": [
      [
        426,
        646
      ],
      [
        422,
        668
      ],
      [
        464,
        692
      ],
      [
        490,
        692
      ],
      [
        486,
        744
      ],
      [
        502,
        760
      ],
      [
        514,
        762
      ],
      [
        534,
        738
      ],
      [
        524,
        696
      ],
      [
        552,
        648
      ],
      [
        534,
        636
      ],
      [
        468,
        632
      ]
    ],
    "townPlots": [
      [
        493,
        650
      ],
      [
        519,
        652
      ],
      [
        519,
        674
      ],
      [
        514,
        699
      ],
      [
        493,
        714
      ],
      [
        480,
        685
      ],
      [
        456,
        674
      ],
      [
        467,
        652
      ]
    ],
    "isCoast": true,
    "horses": 520,
    "guns": 620,
    "cannons": 18,
    "autoManage": false,
    "specialty": "南蛮港"
  },
  "10": {
    "name": "三河",
    "castle": "岡崎城",
    "owner": "松平",
    "daimyo": "松平広忠",
    "adj": [
      8,
      9,
      11,
      14
    ],
    "kokudaka": 550,
    "town": 400,
    "pop": 64000,
    "flood": 78,
    "loyalty": 90,
    "culture": 60,
    "max_cul": 100,
    "defense": 240,
    "max_def": 300,
    "fort": 2,
    "b_map": "plain",
    "gold": 1500,
    "rice": 3000,
    "ash": 1080,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 88,
    "ar": 84,
    "mine": 0,
    "port": 0,
    "officers": [
      "松平広忠",
      "竹千代",
      "本多忠勝",
      "酒井忠次",
      "榊原康政",
      "井伊直政",
      "鳥居元忠",
      "大久保忠世",
      "石川数正",
      "渡辺守綱",
      "大久保忠教",
      "小松姫"
    ],
    "ronin": [
      "本多正信"
    ],
    "lord": "松平広忠",
    "control": 72,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "ranch",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "artisan",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      null,
      null
    ],
    "center": [
      568,
      713
    ],
    "poly": [
      [
        636,
        638
      ],
      [
        610,
        624
      ],
      [
        554,
        646
      ],
      [
        524,
        702
      ],
      [
        536,
        736
      ],
      [
        566,
        742
      ],
      [
        576,
        758
      ],
      [
        544,
        770
      ],
      [
        528,
        788
      ],
      [
        622,
        766
      ],
      [
        614,
        734
      ],
      [
        636,
        704
      ]
    ],
    "townPlots": [
      [
        568,
        673
      ],
      [
        599,
        687
      ],
      [
        605,
        713
      ],
      [
        594,
        744
      ],
      [
        568,
        732
      ],
      [
        548,
        724
      ],
      [
        542,
        708
      ],
      [
        550,
        692
      ]
    ],
    "isCoast": false,
    "horses": 540,
    "guns": 440,
    "cannons": 8,
    "autoManage": false,
    "specialty": "穀倉"
  },
  "11": {
    "name": "遠江",
    "castle": "浜松城",
    "owner": "今川",
    "daimyo": "今川義元",
    "adj": [
      10,
      14,
      16
    ],
    "kokudaka": 520,
    "town": 400,
    "pop": 60000,
    "flood": 72,
    "loyalty": 82,
    "culture": 72,
    "max_cul": 100,
    "defense": 230,
    "max_def": 280,
    "fort": 2,
    "b_map": "coast",
    "gold": 1600,
    "rice": 3000,
    "ash": 1010,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 86,
    "ar": 84,
    "mine": 0,
    "port": 1,
    "officers": [
      "朝比奈泰朝",
      "鵜殿長照",
      "井伊直盛",
      "飯尾連龍",
      "天野景貫",
      "井伊直虎"
    ],
    "ronin": [],
    "lord": "朝比奈泰朝",
    "control": 70,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "ranch",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "artisan",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      null,
      null
    ],
    "center": [
      672,
      732
    ],
    "poly": [
      [
        638,
        638
      ],
      [
        638,
        704
      ],
      [
        616,
        734
      ],
      [
        622,
        764
      ],
      [
        690,
        770
      ],
      [
        734,
        784
      ],
      [
        750,
        778
      ],
      [
        764,
        750
      ],
      [
        726,
        688
      ],
      [
        726,
        642
      ],
      [
        686,
        634
      ]
    ],
    "townPlots": [
      [
        672,
        692
      ],
      [
        703,
        706
      ],
      [
        712,
        732
      ],
      [
        694,
        758
      ],
      [
        672,
        754
      ],
      [
        648,
        752
      ],
      [
        639,
        732
      ],
      [
        651,
        707
      ]
    ],
    "isCoast": true,
    "horses": 490,
    "guns": 420,
    "cannons": 8,
    "autoManage": false,
    "specialty": "穀倉"
  },
  "12": {
    "name": "加賀",
    "castle": "尾山御坊",
    "owner": "本願寺",
    "daimyo": "本願寺顕如",
    "adj": [
      7,
      13,
      21,
      22
    ],
    "kokudaka": 580,
    "town": 400,
    "pop": 72000,
    "flood": 75,
    "loyalty": 96,
    "culture": 68,
    "max_cul": 100,
    "defense": 270,
    "max_def": 320,
    "fort": 3,
    "b_map": "fortress",
    "gold": 2200,
    "rice": 3800,
    "ash": 1300,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 88,
    "ar": 86,
    "mine": 0,
    "port": 1,
    "officers": [
      "下間頼照",
      "七里頼周",
      "杉浦玄任",
      "下間頼純",
      "超勝寺実顕",
      "鏑木頼信",
      "宇津呂丹後"
    ],
    "ronin": [],
    "lord": "下間頼照",
    "control": 72,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 2,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "artisan",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "ranch",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "fishery",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      null
    ],
    "center": [
      460,
      412
    ],
    "poly": [
      [
        544,
        434
      ],
      [
        522,
        360
      ],
      [
        488,
        370
      ],
      [
        462,
        364
      ],
      [
        428,
        412
      ],
      [
        392,
        442
      ],
      [
        426,
        486
      ],
      [
        490,
        494
      ]
    ],
    "townPlots": [
      [
        460,
        385
      ],
      [
        491,
        386
      ],
      [
        500,
        412
      ],
      [
        486,
        443
      ],
      [
        460,
        452
      ],
      [
        429,
        438
      ],
      [
        442,
        412
      ],
      [
        450,
        400
      ]
    ],
    "isCoast": true,
    "horses": 420,
    "guns": 640,
    "cannons": 18,
    "autoManage": false,
    "specialty": "鉄砲"
  },
  "13": {
    "name": "能登",
    "castle": "七尾城",
    "owner": "畠山",
    "daimyo": "畠山義総",
    "adj": [
      12,
      21
    ],
    "kokudaka": 440,
    "town": 350,
    "pop": 50000,
    "flood": 72,
    "loyalty": 80,
    "culture": 74,
    "max_cul": 100,
    "defense": 270,
    "max_def": 320,
    "fort": 2,
    "b_map": "coast",
    "gold": 1400,
    "rice": 2600,
    "ash": 810,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 82,
    "ar": 78,
    "mine": 0,
    "port": 2,
    "officers": [
      "畠山義総",
      "遊佐続光",
      "温井総貞",
      "長続連",
      "三宅総広"
    ],
    "ronin": [],
    "lord": "畠山義総",
    "control": 70,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "field",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "temple",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "fishery",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      null
    ],
    "center": [
      500,
      318
    ],
    "poly": [
      [
        560,
        214
      ],
      [
        500,
        238
      ],
      [
        464,
        264
      ],
      [
        460,
        288
      ],
      [
        470,
        320
      ],
      [
        464,
        362
      ],
      [
        488,
        368
      ],
      [
        524,
        360
      ],
      [
        528,
        314
      ],
      [
        512,
        308
      ],
      [
        510,
        300
      ],
      [
        578,
        242
      ],
      [
        586,
        220
      ],
      [
        580,
        214
      ]
    ],
    "townPlots": [
      [
        500,
        278
      ],
      [
        509,
        307
      ],
      [
        516,
        318
      ],
      [
        514,
        343
      ],
      [
        489,
        347
      ],
      [
        479,
        335
      ],
      [
        479,
        310
      ],
      [
        478,
        291
      ]
    ],
    "isCoast": true,
    "horses": 370,
    "guns": 380,
    "cannons": 8,
    "autoManage": false,
    "specialty": "南蛮港"
  },
  "14": {
    "name": "南信濃",
    "castle": "高遠城",
    "owner": "武田",
    "daimyo": "武田晴信",
    "adj": [
      8,
      10,
      11,
      15,
      16,
      17,
      22
    ],
    "kokudaka": 500,
    "town": 300,
    "pop": 58000,
    "flood": 70,
    "loyalty": 84,
    "culture": 55,
    "max_cul": 100,
    "defense": 240,
    "max_def": 300,
    "fort": 2,
    "b_map": "mountain",
    "gold": 1800,
    "rice": 3400,
    "ash": 1410,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 95,
    "ar": 88,
    "mine": 0,
    "port": 0,
    "officers": [
      "山県昌景",
      "馬場信春",
      "秋山信友",
      "穴山信君",
      "保科正俊",
      "木曾義康",
      "武田勝頼"
    ],
    "ronin": [],
    "lord": "山県昌景",
    "control": 70,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "ranch",
        "lv": 2,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "artisan",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      null,
      null
    ],
    "center": [
      702,
      568
    ],
    "poly": [
      [
        794,
        518
      ],
      [
        730,
        466
      ],
      [
        662,
        496
      ],
      [
        638,
        496
      ],
      [
        608,
        556
      ],
      [
        610,
        622
      ],
      [
        634,
        636
      ],
      [
        686,
        632
      ],
      [
        732,
        638
      ],
      [
        740,
        626
      ],
      [
        748,
        566
      ]
    ],
    "townPlots": [
      [
        702,
        528
      ],
      [
        733,
        542
      ],
      [
        729,
        568
      ],
      [
        726,
        596
      ],
      [
        702,
        608
      ],
      [
        671,
        594
      ],
      [
        662,
        568
      ],
      [
        671,
        542
      ]
    ],
    "isCoast": false,
    "horses": 860,
    "guns": 470,
    "cannons": 18,
    "autoManage": false,
    "specialty": "名馬"
  },
  "15": {
    "name": "北信濃",
    "castle": "海津城",
    "owner": "武田",
    "daimyo": "武田晴信",
    "adj": [
      14,
      17,
      19,
      20,
      21,
      22
    ],
    "kokudaka": 540,
    "town": 320,
    "pop": 62000,
    "flood": 70,
    "loyalty": 84,
    "culture": 58,
    "max_cul": 100,
    "defense": 270,
    "max_def": 330,
    "fort": 3,
    "b_map": "mountain",
    "gold": 2000,
    "rice": 3800,
    "ash": 1520,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 96,
    "ar": 90,
    "mine": 0,
    "port": 0,
    "officers": [
      "高坂昌信",
      "真田幸隆",
      "小山田信茂",
      "村上義清",
      "小笠原長時",
      "真田信綱",
      "真田信之",
      "出浦盛清"
    ],
    "ronin": [
      "真田昌幸",
      "真田幸村"
    ],
    "lord": "高坂昌信",
    "control": 70,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "ranch",
        "lv": 2,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "artisan",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "dojo",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      null
    ],
    "center": [
      738,
      412
    ],
    "poly": [
      [
        654,
        344
      ],
      [
        648,
        432
      ],
      [
        638,
        494
      ],
      [
        658,
        496
      ],
      [
        730,
        464
      ],
      [
        794,
        516
      ],
      [
        850,
        502
      ],
      [
        844,
        468
      ],
      [
        792,
        396
      ],
      [
        792,
        352
      ],
      [
        696,
        308
      ]
    ],
    "townPlots": [
      [
        738,
        372
      ],
      [
        769,
        386
      ],
      [
        777,
        412
      ],
      [
        764,
        443
      ],
      [
        738,
        447
      ],
      [
        707,
        438
      ],
      [
        698,
        412
      ],
      [
        707,
        386
      ]
    ],
    "isCoast": false,
    "horses": 900,
    "guns": 520,
    "cannons": 18,
    "autoManage": false,
    "specialty": "名馬"
  },
  "16": {
    "name": "駿河",
    "castle": "駿府城",
    "owner": "今川",
    "daimyo": "今川義元",
    "adj": [
      11,
      14,
      17,
      18
    ],
    "kokudaka": 620,
    "town": 520,
    "pop": 76000,
    "flood": 78,
    "loyalty": 86,
    "culture": 85,
    "max_cul": 110,
    "defense": 260,
    "max_def": 320,
    "fort": 2,
    "b_map": "coast",
    "gold": 2600,
    "rice": 4200,
    "ash": 1330,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 88,
    "ar": 86,
    "mine": 1,
    "port": 2,
    "officers": [
      "今川義元",
      "太原雪斎",
      "岡部元信",
      "今川氏真",
      "庵原忠胤",
      "葛山氏元",
      "瀬名氏俊"
    ],
    "ronin": [],
    "lord": "今川義元",
    "control": 72,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "ranch",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "artisan",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "fishery",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      null
    ],
    "center": [
      800,
      682
    ],
    "poly": [
      [
        730,
        640
      ],
      [
        728,
        688
      ],
      [
        764,
        748
      ],
      [
        796,
        696
      ],
      [
        826,
        674
      ],
      [
        854,
        676
      ],
      [
        864,
        684
      ],
      [
        840,
        728
      ],
      [
        844,
        760
      ],
      [
        858,
        780
      ],
      [
        870,
        780
      ],
      [
        900,
        746
      ],
      [
        916,
        696
      ],
      [
        886,
        678
      ],
      [
        872,
        638
      ],
      [
        844,
        626
      ],
      [
        826,
        626
      ],
      [
        788,
        640
      ],
      [
        746,
        634
      ]
    ],
    "townPlots": [
      [
        800,
        654
      ],
      [
        831,
        656
      ],
      [
        814,
        682
      ],
      [
        780,
        717
      ],
      [
        795,
        695
      ],
      [
        762,
        696
      ],
      [
        762,
        668
      ],
      [
        778,
        655
      ]
    ],
    "isCoast": true,
    "horses": 620,
    "guns": 530,
    "cannons": 8,
    "autoManage": false,
    "specialty": "南蛮港"
  },
  "17": {
    "name": "甲斐",
    "castle": "躑躅ヶ崎館",
    "owner": "武田",
    "daimyo": "武田晴信",
    "adj": [
      14,
      15,
      16,
      18,
      19,
      26
    ],
    "kokudaka": 650,
    "town": 500,
    "pop": 78000,
    "flood": 94,
    "loyalty": 96,
    "culture": 82,
    "max_cul": 105,
    "defense": 340,
    "max_def": 400,
    "fort": 3,
    "b_map": "mountain",
    "gold": 4500,
    "rice": 7200,
    "ash": 2530,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 100,
    "ar": 96,
    "mine": 3,
    "port": 0,
    "officers": [
      "武田晴信",
      "武田信繁",
      "山本勘助",
      "板垣信方",
      "飯富虎昌",
      "内藤昌豊",
      "甘利虎泰",
      "多田満頼",
      "原虎胤",
      "横田高松",
      "小幡憲重"
    ],
    "ronin": [],
    "lord": "武田晴信",
    "control": 76,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "ranch",
        "lv": 2,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "artisan",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "dojo",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "artisan",
        "lv": 1,
        "remDays": 0,
        "builder": null
      }
    ],
    "center": [
      820,
      578
    ],
    "poly": [
      [
        892,
        514
      ],
      [
        850,
        504
      ],
      [
        796,
        518
      ],
      [
        748,
        570
      ],
      [
        740,
        632
      ],
      [
        788,
        638
      ],
      [
        814,
        626
      ],
      [
        844,
        624
      ],
      [
        874,
        638
      ],
      [
        908,
        600
      ]
    ],
    "townPlots": [
      [
        820,
        538
      ],
      [
        851,
        552
      ],
      [
        860,
        578
      ],
      [
        846,
        609
      ],
      [
        820,
        606
      ],
      [
        789,
        604
      ],
      [
        780,
        578
      ],
      [
        793,
        556
      ]
    ],
    "isCoast": false,
    "horses": 1490,
    "guns": 790,
    "cannons": 18,
    "autoManage": false,
    "specialty": "金山"
  },
  "18": {
    "name": "相模",
    "castle": "小田原城",
    "owner": "北条",
    "daimyo": "北条氏康",
    "adj": [
      16,
      17,
      26
    ],
    "kokudaka": 780,
    "town": 560,
    "pop": 92000,
    "flood": 92,
    "loyalty": 94,
    "culture": 82,
    "max_cul": 110,
    "defense": 380,
    "max_def": 450,
    "fort": 3,
    "b_map": "coast",
    "gold": 3800,
    "rice": 6800,
    "ash": 1950,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 96,
    "ar": 94,
    "mine": 0,
    "port": 2,
    "officers": [
      "北条氏康",
      "北条綱成",
      "北条幻庵",
      "松田憲秀",
      "笠原康勝",
      "北条氏政",
      "北条氏規",
      "大道寺政繁",
      "風魔小太郎",
      "北条氏直",
      "多目元忠"
    ],
    "ronin": [],
    "lord": "北条氏康",
    "control": 76,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "ranch",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "artisan",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "fishery",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "nanban",
        "lv": 1,
        "remDays": 0,
        "builder": null
      }
    ],
    "center": [
      934,
      624
    ],
    "poly": [
      [
        962,
        578
      ],
      [
        908,
        580
      ],
      [
        892,
        514
      ],
      [
        910,
        600
      ],
      [
        876,
        638
      ],
      [
        890,
        680
      ],
      [
        916,
        694
      ],
      [
        918,
        658
      ],
      [
        948,
        644
      ],
      [
        990,
        650
      ],
      [
        1006,
        678
      ],
      [
        1018,
        664
      ],
      [
        1006,
        616
      ]
    ],
    "townPlots": [
      [
        934,
        597
      ],
      [
        959,
        603
      ],
      [
        974,
        624
      ],
      [
        949,
        636
      ],
      [
        914,
        659
      ],
      [
        901,
        636
      ],
      [
        913,
        616
      ],
      [
        918,
        597
      ]
    ],
    "isCoast": true,
    "horses": 880,
    "guns": 740,
    "cannons": 18,
    "autoManage": false,
    "specialty": "南蛮港"
  },
  "19": {
    "name": "上野",
    "castle": "箕輪城",
    "owner": "長野",
    "daimyo": "長野業正",
    "adj": [
      15,
      17,
      20,
      26,
      28
    ],
    "kokudaka": 580,
    "town": 360,
    "pop": 66000,
    "flood": 74,
    "loyalty": 88,
    "culture": 65,
    "max_cul": 100,
    "defense": 280,
    "max_def": 340,
    "fort": 3,
    "b_map": "mountain",
    "gold": 1600,
    "rice": 3000,
    "ash": 1200,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 92,
    "ar": 86,
    "mine": 1,
    "port": 0,
    "officers": [
      "長野業正",
      "上泉信綱",
      "長野業盛",
      "小幡信貞",
      "由良成繁",
      "長尾憲景",
      "疋田景兼"
    ],
    "ronin": [],
    "lord": "長野業正",
    "control": 72,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "field",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "temple",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "dojo",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      null
    ],
    "center": [
      898,
      431
    ],
    "poly": [
      [
        958,
        276
      ],
      [
        854,
        320
      ],
      [
        846,
        318
      ],
      [
        796,
        354
      ],
      [
        794,
        396
      ],
      [
        846,
        468
      ],
      [
        854,
        504
      ],
      [
        884,
        510
      ],
      [
        954,
        492
      ],
      [
        1036,
        468
      ],
      [
        1036,
        412
      ]
    ],
    "townPlots": [
      [
        898,
        391
      ],
      [
        929,
        405
      ],
      [
        938,
        431
      ],
      [
        924,
        462
      ],
      [
        898,
        471
      ],
      [
        867,
        457
      ],
      [
        858,
        431
      ],
      [
        867,
        405
      ]
    ],
    "isCoast": false,
    "horses": 600,
    "guns": 480,
    "cannons": 8,
    "autoManage": false,
    "specialty": "穀倉"
  },
  "20": {
    "name": "越後",
    "castle": "春日山城",
    "owner": "長尾",
    "daimyo": "長尾景虎",
    "adj": [
      15,
      19,
      21,
      28
    ],
    "kokudaka": 980,
    "town": 580,
    "pop": 115000,
    "flood": 88,
    "loyalty": 96,
    "culture": 90,
    "max_cul": 115,
    "defense": 370,
    "max_def": 450,
    "fort": 3,
    "b_map": "river",
    "gold": 4800,
    "rice": 7800,
    "ash": 2750,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 100,
    "ar": 98,
    "mine": 2,
    "port": 2,
    "officers": [
      "長尾景虎",
      "直江景綱",
      "柿崎景家",
      "宇佐美定満",
      "斎藤朝信",
      "本庄繁長",
      "北条高広",
      "新発田長敦",
      "色部勝長",
      "中条藤資",
      "甘粕景持",
      "鬼小島弥太郎",
      "上杉景勝",
      "甘粕景継",
      "水原親憲"
    ],
    "ronin": [
      "直江兼続"
    ],
    "lord": "長尾景虎",
    "control": 76,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "ranch",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "artisan",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "fishery",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "nanban",
        "lv": 1,
        "remDays": 0,
        "builder": null
      }
    ],
    "center": [
      827,
      249
    ],
    "poly": [
      [
        1070,
        0
      ],
      [
        996,
        0
      ],
      [
        960,
        84
      ],
      [
        882,
        154
      ],
      [
        828,
        224
      ],
      [
        790,
        260
      ],
      [
        696,
        306
      ],
      [
        654,
        318
      ],
      [
        654,
        344
      ],
      [
        796,
        352
      ],
      [
        844,
        318
      ],
      [
        958,
        274
      ],
      [
        966,
        250
      ],
      [
        1020,
        202
      ],
      [
        1030,
        168
      ],
      [
        1074,
        124
      ]
    ],
    "townPlots": [
      [
        827,
        235
      ],
      [
        853,
        218
      ],
      [
        867,
        249
      ],
      [
        853,
        280
      ],
      [
        827,
        289
      ],
      [
        796,
        275
      ],
      [
        809,
        252
      ],
      [
        837,
        223
      ]
    ],
    "isCoast": true,
    "horses": 1360,
    "guns": 1010,
    "cannons": 18,
    "autoManage": false,
    "specialty": "金山"
  },
  "21": {
    "name": "越中",
    "castle": "富山城",
    "owner": "神保",
    "daimyo": "神保長職",
    "adj": [
      12,
      13,
      15,
      20,
      22
    ],
    "kokudaka": 560,
    "town": 410,
    "pop": 64000,
    "flood": 74,
    "loyalty": 82,
    "culture": 68,
    "max_cul": 100,
    "defense": 240,
    "max_def": 310,
    "fort": 2,
    "b_map": "river",
    "gold": 1700,
    "rice": 3400,
    "ash": 1060,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 85,
    "ar": 83,
    "mine": 1,
    "port": 1,
    "officers": [
      "神保長職",
      "椎名康胤",
      "小島職鎮",
      "寺島職定",
      "神保覚広",
      "神保氏張",
      "土肥政繁",
      "唐人親広"
    ],
    "ronin": [],
    "lord": "神保長職",
    "control": 70,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "field",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "temple",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      null,
      null
    ],
    "center": [
      592,
      386
    ],
    "poly": [
      [
        652,
        318
      ],
      [
        582,
        360
      ],
      [
        554,
        368
      ],
      [
        526,
        362
      ],
      [
        546,
        434
      ],
      [
        646,
        434
      ],
      [
        652,
        362
      ]
    ],
    "townPlots": [
      [
        592,
        368
      ],
      [
        618,
        355
      ],
      [
        627,
        386
      ],
      [
        616,
        415
      ],
      [
        587,
        415
      ],
      [
        563,
        410
      ],
      [
        557,
        386
      ],
      [
        577,
        374
      ]
    ],
    "isCoast": true,
    "horses": 470,
    "guns": 460,
    "cannons": 8,
    "autoManage": false,
    "specialty": "穀倉"
  },
  "22": {
    "name": "飛騨",
    "castle": "高山城",
    "owner": "姉小路",
    "daimyo": "姉小路良頼",
    "adj": [
      7,
      8,
      12,
      14,
      15,
      21
    ],
    "kokudaka": 380,
    "town": 310,
    "pop": 44000,
    "flood": 72,
    "loyalty": 86,
    "culture": 70,
    "max_cul": 100,
    "defense": 250,
    "max_def": 320,
    "fort": 3,
    "b_map": "mountain",
    "gold": 1400,
    "rice": 2400,
    "ash": 850,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 86,
    "ar": 82,
    "mine": 2,
    "port": 0,
    "officers": [
      "姉小路良頼",
      "姉小路頼綱",
      "三木直頼",
      "広瀬宗域",
      "江馬輝盛",
      "江馬時盛",
      "内ヶ島氏理",
      "塩屋秋貞"
    ],
    "ronin": [],
    "lord": "姉小路良頼",
    "control": 72,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "field",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "temple",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "dojo",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      null
    ],
    "center": [
      566,
      492
    ],
    "poly": [
      [
        644,
        436
      ],
      [
        546,
        436
      ],
      [
        492,
        496
      ],
      [
        492,
        532
      ],
      [
        522,
        546
      ],
      [
        606,
        554
      ],
      [
        636,
        496
      ]
    ],
    "townPlots": [
      [
        566,
        459
      ],
      [
        597,
        466
      ],
      [
        606,
        492
      ],
      [
        592,
        523
      ],
      [
        566,
        527
      ],
      [
        535,
        518
      ],
      [
        526,
        492
      ],
      [
        541,
        471
      ]
    ],
    "isCoast": false,
    "horses": 390,
    "guns": 410,
    "cannons": 8,
    "autoManage": false,
    "specialty": "金山"
  },
  "23": {
    "name": "紀伊",
    "castle": "雑賀城",
    "owner": "雑賀",
    "daimyo": "鈴木佐大夫",
    "adj": [
      3,
      6,
      24
    ],
    "kokudaka": 440,
    "town": 420,
    "pop": 56000,
    "flood": 76,
    "loyalty": 94,
    "culture": 74,
    "max_cul": 100,
    "defense": 260,
    "max_def": 330,
    "fort": 3,
    "b_map": "coast",
    "gold": 2100,
    "rice": 3000,
    "ash": 1310,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 95,
    "ar": 94,
    "mine": 0,
    "port": 2,
    "officers": [
      "鈴木佐大夫",
      "雑賀孫市",
      "鈴木重朝",
      "土橋守重",
      "岡吉正",
      "的場源四郎",
      "杉ノ坊明算",
      "津田算長",
      "湯川直光"
    ],
    "ronin": [],
    "lord": "鈴木佐大夫",
    "control": 74,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 2,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "artisan",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "ranch",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "fishery",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      null
    ],
    "center": [
      248,
      916
    ],
    "poly": [
      [
        362,
        838
      ],
      [
        280,
        816
      ],
      [
        256,
        848
      ],
      [
        174,
        858
      ],
      [
        178,
        902
      ],
      [
        228,
        962
      ],
      [
        286,
        986
      ],
      [
        344,
        922
      ],
      [
        388,
        876
      ]
    ],
    "townPlots": [
      [
        248,
        876
      ],
      [
        279,
        890
      ],
      [
        288,
        916
      ],
      [
        274,
        947
      ],
      [
        248,
        949
      ],
      [
        227,
        933
      ],
      [
        209,
        909
      ],
      [
        222,
        885
      ]
    ],
    "isCoast": true,
    "horses": 450,
    "guns": 880,
    "cannons": 18,
    "autoManage": false,
    "specialty": "鉄砲"
  },
  "24": {
    "name": "大和",
    "castle": "筒井城",
    "owner": "筒井",
    "daimyo": "筒井順慶",
    "adj": [
      1,
      2,
      3,
      4,
      6,
      23
    ],
    "kokudaka": 540,
    "town": 460,
    "pop": 68000,
    "flood": 80,
    "loyalty": 84,
    "culture": 88,
    "max_cul": 110,
    "defense": 230,
    "max_def": 290,
    "fort": 2,
    "b_map": "plain",
    "gold": 1800,
    "rice": 3100,
    "ash": 1010,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 86,
    "ar": 84,
    "mine": 0,
    "port": 0,
    "officers": [
      "筒井順慶",
      "島左近",
      "松倉重信",
      "森好之",
      "箸尾為綱",
      "十市遠勝",
      "柳生宗厳",
      "宝蔵院胤栄"
    ],
    "ronin": [],
    "lord": "筒井順慶",
    "control": 70,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "field",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "temple",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      null,
      null
    ],
    "center": [
      306,
      788
    ],
    "poly": [
      [
        320,
        740
      ],
      [
        278,
        750
      ],
      [
        274,
        772
      ],
      [
        280,
        814
      ],
      [
        362,
        836
      ],
      [
        362,
        798
      ],
      [
        342,
        788
      ]
    ],
    "townPlots": [
      [
        306,
        761
      ],
      [
        321,
        776
      ],
      [
        339,
        794
      ],
      [
        327,
        813
      ],
      [
        306,
        807
      ],
      [
        290,
        801
      ],
      [
        287,
        777
      ],
      [
        292,
        765
      ]
    ],
    "isCoast": false,
    "horses": 440,
    "guns": 480,
    "cannons": 8,
    "autoManage": false,
    "specialty": "文化"
  },
  "25": {
    "name": "若狭",
    "castle": "後瀬山城",
    "owner": "若狭武田",
    "daimyo": "武田信豊",
    "adj": [
      2,
      5,
      7
    ],
    "kokudaka": 360,
    "town": 380,
    "pop": 42000,
    "flood": 78,
    "loyalty": 82,
    "culture": 76,
    "max_cul": 100,
    "defense": 210,
    "max_def": 270,
    "fort": 2,
    "b_map": "coast",
    "gold": 1400,
    "rice": 2200,
    "ash": 800,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 84,
    "ar": 82,
    "mine": 0,
    "port": 2,
    "officers": [
      "武田信豊",
      "武田義統",
      "武田元明",
      "逸見昌経",
      "粟屋勝久",
      "熊谷直之"
    ],
    "ronin": [],
    "lord": "武田信豊",
    "control": 70,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "field",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "temple",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      null,
      null
    ],
    "center": [
      302,
      566
    ],
    "poly": [
      [
        346,
        558
      ],
      [
        334,
        526
      ],
      [
        284,
        552
      ],
      [
        250,
        602
      ],
      [
        282,
        592
      ],
      [
        312,
        582
      ],
      [
        342,
        592
      ]
    ],
    "townPlots": [
      [
        302,
        552
      ],
      [
        322,
        542
      ],
      [
        328,
        566
      ],
      [
        311,
        577
      ],
      [
        280,
        585
      ],
      [
        294,
        580
      ],
      [
        286,
        566
      ],
      [
        326,
        580
      ]
    ],
    "isCoast": true,
    "horses": 370,
    "guns": 390,
    "cannons": 8,
    "autoManage": false,
    "specialty": "南蛮港"
  },
  "26": {
    "name": "武蔵",
    "castle": "川越城",
    "owner": "北条",
    "daimyo": "北条氏康",
    "adj": [
      17,
      18,
      19,
      27,
      28
    ],
    "kokudaka": 760,
    "town": 520,
    "pop": 88000,
    "flood": 82,
    "loyalty": 86,
    "culture": 72,
    "max_cul": 105,
    "defense": 310,
    "max_def": 380,
    "fort": 3,
    "b_map": "plain",
    "gold": 2800,
    "rice": 5200,
    "ash": 1700,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 92,
    "ar": 90,
    "mine": 0,
    "port": 1,
    "officers": [
      "北条氏照",
      "北条氏邦",
      "太田資正",
      "太田氏資",
      "遠山綱景",
      "富永直勝",
      "上田朝直",
      "千葉胤富",
      "成田長泰",
      "甲斐姫"
    ],
    "ronin": [],
    "lord": "北条氏照",
    "control": 72,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "ranch",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "artisan",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "fishery",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      null
    ],
    "center": [
      1016,
      532
    ],
    "poly": [
      [
        1064,
        474
      ],
      [
        954,
        494
      ],
      [
        894,
        514
      ],
      [
        910,
        578
      ],
      [
        964,
        576
      ],
      [
        1008,
        614
      ],
      [
        1058,
        568
      ],
      [
        1082,
        520
      ]
    ],
    "townPlots": [
      [
        1016,
        503
      ],
      [
        1047,
        506
      ],
      [
        1053,
        532
      ],
      [
        1037,
        557
      ],
      [
        1016,
        572
      ],
      [
        985,
        558
      ],
      [
        976,
        532
      ],
      [
        987,
        508
      ]
    ],
    "isCoast": true,
    "horses": 800,
    "guns": 620,
    "cannons": 18,
    "autoManage": false,
    "specialty": "穀倉"
  },
  "27": {
    "name": "上総安房",
    "castle": "久留里城",
    "owner": "里見",
    "daimyo": "里見義堯",
    "adj": [
      26,
      28
    ],
    "kokudaka": 520,
    "town": 420,
    "pop": 62000,
    "flood": 78,
    "loyalty": 90,
    "culture": 68,
    "max_cul": 100,
    "defense": 260,
    "max_def": 330,
    "fort": 2,
    "b_map": "coast",
    "gold": 1900,
    "rice": 3600,
    "ash": 1160,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 90,
    "ar": 86,
    "mine": 0,
    "port": 2,
    "officers": [
      "里見義堯",
      "里見義弘",
      "正木時茂",
      "正木時忠",
      "正木憲時",
      "酒井胤治"
    ],
    "ronin": [],
    "lord": "里見義堯",
    "control": 74,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "ranch",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "artisan",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "fishery",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      null
    ],
    "center": [
      1132,
      638
    ],
    "poly": [
      [
        1174,
        566
      ],
      [
        1084,
        552
      ],
      [
        1062,
        572
      ],
      [
        1088,
        628
      ],
      [
        1072,
        686
      ],
      [
        1114,
        702
      ],
      [
        1156,
        652
      ]
    ],
    "townPlots": [
      [
        1132,
        598
      ],
      [
        1152,
        621
      ],
      [
        1148,
        638
      ],
      [
        1132,
        664
      ],
      [
        1106,
        669
      ],
      [
        1103,
        643
      ],
      [
        1099,
        619
      ],
      [
        1112,
        603
      ]
    ],
    "isCoast": true,
    "horses": 540,
    "guns": 480,
    "cannons": 8,
    "autoManage": false,
    "specialty": "名馬"
  },
  "28": {
    "name": "常陸",
    "castle": "太田城",
    "owner": "佐竹",
    "daimyo": "佐竹義昭",
    "adj": [
      19,
      20,
      26,
      27
    ],
    "kokudaka": 680,
    "town": 440,
    "pop": 78000,
    "flood": 80,
    "loyalty": 90,
    "culture": 68,
    "max_cul": 100,
    "defense": 280,
    "max_def": 350,
    "fort": 3,
    "b_map": "plain",
    "gold": 2400,
    "rice": 4600,
    "ash": 1520,
    "cav": 0,
    "gun": 0,
    "drg": 0,
    "tr": 91,
    "ar": 88,
    "mine": 2,
    "port": 1,
    "officers": [
      "佐竹義昭",
      "佐竹義重",
      "真壁氏幹",
      "江戸重通",
      "小野崎義昌",
      "小貫頼久"
    ],
    "ronin": [
      "立花道雪",
      "立花宗茂",
      "高橋紹運"
    ],
    "lord": "佐竹義昭",
    "control": 74,
    "townGrid": [
      {
        "type": "paddy",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "market",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "barracks",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "ranch",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "artisan",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "smith",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      {
        "type": "fishery",
        "lv": 1,
        "remDays": 0,
        "builder": null
      },
      null
    ],
    "center": [
      1136,
      464
    ],
    "poly": [
      [
        1196,
        362
      ],
      [
        1076,
        368
      ],
      [
        1038,
        412
      ],
      [
        1038,
        468
      ],
      [
        1066,
        474
      ],
      [
        1084,
        550
      ],
      [
        1176,
        564
      ],
      [
        1214,
        534
      ],
      [
        1182,
        474
      ]
    ],
    "townPlots": [
      [
        1136,
        424
      ],
      [
        1167,
        438
      ],
      [
        1164,
        464
      ],
      [
        1162,
        495
      ],
      [
        1136,
        504
      ],
      [
        1105,
        490
      ],
      [
        1096,
        464
      ],
      [
        1105,
        438
      ]
    ],
    "isCoast": true,
    "horses": 720,
    "guns": 580,
    "cannons": 8,
    "autoManage": false,
    "specialty": "金山"
  }
};

export const INITIAL_DAIMYO_STATS = {
  "織田": {
    "名前": "織田信長",
    "Lv": 1,
    "exp": 0,
    "統率": 98,
    "武勇": 90,
    "政道": 99
  },
  "本願寺": {
    "名前": "本願寺顕如",
    "Lv": 3,
    "exp": 0,
    "統率": 92,
    "武勇": 88,
    "政道": 96
  },
  "斎藤": {
    "名前": "斎藤道三",
    "Lv": 3,
    "exp": 0,
    "統率": 96,
    "武勇": 90,
    "政道": 94
  },
  "武田": {
    "名前": "武田晴信",
    "Lv": 4,
    "exp": 0,
    "統率": 105,
    "武勇": 98,
    "政道": 96
  },
  "長尾": {
    "名前": "長尾景虎",
    "Lv": 4,
    "exp": 0,
    "統率": 106,
    "武勇": 108,
    "政道": 84
  },
  "北条": {
    "名前": "北条氏康",
    "Lv": 4,
    "exp": 0,
    "統率": 98,
    "武勇": 92,
    "政道": 102
  },
  "今川": {
    "名前": "今川義元",
    "Lv": 3,
    "exp": 0,
    "統率": 93,
    "武勇": 84,
    "政道": 96
  },
  "松平": {
    "名前": "松平広忠",
    "Lv": 2,
    "exp": 0,
    "統率": 86,
    "武勇": 82,
    "政道": 88
  },
  "朝倉": {
    "名前": "朝倉宗滴",
    "Lv": 3,
    "exp": 0,
    "統率": 97,
    "武勇": 95,
    "政道": 90
  },
  "浅井": {
    "名前": "浅井久政",
    "Lv": 2,
    "exp": 0,
    "統率": 84,
    "武勇": 84,
    "政道": 80
  },
  "北畠": {
    "名前": "北畠具教",
    "Lv": 2,
    "exp": 0,
    "統率": 85,
    "武勇": 97,
    "政道": 78
  },
  "足利": {
    "名前": "足利義輝",
    "Lv": 3,
    "exp": 0,
    "統率": 88,
    "武勇": 100,
    "政道": 84
  },
  "畠山": {
    "名前": "畠山義総",
    "Lv": 2,
    "exp": 0,
    "統率": 86,
    "武勇": 78,
    "政道": 94
  },
  "百地": {
    "名前": "百地三太夫",
    "Lv": 3,
    "exp": 0,
    "統率": 90,
    "武勇": 96,
    "政道": 80
  },
  "商人": {
    "名前": "今井宗久",
    "Lv": 2,
    "exp": 0,
    "統率": 75,
    "武勇": 65,
    "政道": 105
  },
  "長野": {
    "名前": "長野業正",
    "Lv": 3,
    "exp": 0,
    "統率": 95,
    "武勇": 91,
    "政道": 88
  },
  "神保": {
    "名前": "神保長職",
    "Lv": 2,
    "exp": 0,
    "統率": 84,
    "武勇": 82,
    "政道": 82
  },
  "姉小路": {
    "名前": "姉小路良頼",
    "Lv": 2,
    "exp": 0,
    "統率": 84,
    "武勇": 78,
    "政道": 88
  },
  "雑賀": {
    "名前": "鈴木佐大夫",
    "Lv": 3,
    "exp": 0,
    "統率": 89,
    "武勇": 92,
    "政道": 78
  },
  "筒井": {
    "名前": "筒井順慶",
    "Lv": 2,
    "exp": 0,
    "統率": 84,
    "武勇": 78,
    "政道": 86
  },
  "若狭武田": {
    "名前": "武田信豊",
    "Lv": 2,
    "exp": 0,
    "統率": 83,
    "武勇": 81,
    "政道": 82
  },
  "里見": {
    "名前": "里見義堯",
    "Lv": 3,
    "exp": 0,
    "統率": 92,
    "武勇": 86,
    "政道": 90
  },
  "佐竹": {
    "名前": "佐竹義昭",
    "Lv": 3,
    "exp": 0,
    "統率": 89,
    "武勇": 84,
    "政道": 90
  }
};

export const COLOR_MAP = {
  "織田": "#2196F3",
  "本願寺": "#AB47BC",
  "斎藤": "#8D6E63",
  "武田": "#E53935",
  "長尾": "#7E57C2",
  "北条": "#FBC02D",
  "今川": "#FB8C00",
  "松平": "#43A047",
  "朝倉": "#00ACC1",
  "浅井": "#EC407A",
  "北畠": "#FF7043",
  "足利": "#78909C",
  "畠山": "#5C6BC0",
  "百地": "#6D4C41",
  "商人": "#C0CA33",
  "長野": "#9CCC65",
  "神保": "#26A69A",
  "姉小路": "#8D6E63",
  "雑賀": "#D84315",
  "筒井": "#7CB342",
  "若狭武田": "#EF5350",
  "里見": "#29B6F6",
  "佐竹": "#FFA726"
};
