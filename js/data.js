// ============================================================
// 信長の野望 - 烈風伝再現版 マスターデータ (Ver.11)
// 44×34 2D全国箱庭グリッド / 全28本城（＋自由支城築城）/ 全267武将 / 23大名家
// ============================================================

export const VERSION_LABEL = "烈風伝 Ver.11 (28本城/267将)";
export const GRID_W = 44;
export const GRID_H = 34;
export const SUB_CASTLE_COST_GOLD = 600;
export const SUB_CASTLE_COST_RICE = 400;
export const SUB_CASTLE_COST_AP = 2;
export const ROAD_COST_GOLD = 90;
export const DIKE_COST_GOLD = 120;

export const TERRAIN_META = {
  0: { id: 0, name: "海",     passable: false, moveCost: 99, defBonus: 1.0 },
  1: { id: 1, name: "平地",   passable: true,  moveCost: 2,  defBonus: 1.0 },
  2: { id: 2, name: "森",     passable: true,  moveCost: 3,  defBonus: 1.25 },
  3: { id: 3, name: "丘陵",   passable: true,  moveCost: 3,  defBonus: 1.35 },
  4: { id: 4, name: "高山",   passable: false, moveCost: 99, defBonus: 1.5 },
  5: { id: 5, name: "河川湖", passable: true,  moveCost: 4,  defBonus: 0.9 },
  6: { id: 6, name: "金山",   passable: true,  moveCost: 3,  defBonus: 1.2 },
};

export const DEV_TYPES = [
  {
    "id": "paddy",
    "name": "開墾(水田)",
    "icon": "🌾",
    "maxLv": 3,
    "costGold": 160,
    "ap": 1,
    "terrains": [
      1,
      2
    ],
    "desc": "秋大収穫＋夏麦秋（河川・湖隣接で+35%灌漑ボーナス）"
  },
  {
    "id": "town",
    "name": "町並(商業)",
    "icon": "🏮",
    "maxLv": 3,
    "costGold": 170,
    "ap": 1,
    "terrains": [
      1,
      2,
      3
    ],
    "desc": "毎月の金収入UP（街道上・街道隣接で+30%ボーナス）"
  },
  {
    "id": "ranch",
    "name": "牧場",
    "icon": "🐎",
    "maxLv": 3,
    "costGold": 240,
    "ap": 1,
    "terrains": [
      1,
      2,
      3
    ],
    "desc": "毎月【軍馬】を生産（騎馬・騎馬鉄砲隊の装備）"
  },
  {
    "id": "smith",
    "name": "鉄砲鍛冶",
    "icon": "🔫",
    "maxLv": 3,
    "costGold": 260,
    "ap": 1,
    "terrains": [
      1,
      2,
      3
    ],
    "desc": "毎月【鉄砲】を生産（Lv2以上で【大砲】も生産）"
  },
  {
    "id": "temple",
    "name": "寺社",
    "icon": "⛩",
    "maxLv": 2,
    "costGold": 240,
    "ap": 1,
    "terrains": [
      1,
      2,
      3
    ],
    "desc": "民忠・文化・【威信】を毎月向上"
  },
  {
    "id": "fort",
    "name": "砦・関所",
    "icon": "🛡",
    "maxLv": 2,
    "costGold": 280,
    "ap": 1,
    "terrains": [
      1,
      2,
      3
    ],
    "desc": "敵の進軍を妨害し、合戦時に防御拠点になる"
  },
  {
    "id": "mine_dev",
    "name": "金山採掘",
    "icon": "⛏",
    "maxLv": 3,
    "costGold": 260,
    "ap": 1,
    "terrains": [
      6
    ],
    "desc": "金山専用：毎月莫大な軍資金を産出！"
  }
];

export const UNIT_CLASSES = [
  {
    "id": "足軽",
    "icon": "🛡",
    "reqHorse": 0,
    "reqGun": 0,
    "reqCannon": 0,
    "mapMove": 4,
    "tacMove": 3,
    "range": 1,
    "atk": 1.0,
    "def": 1.05,
    "wallDmg": 1.0,
    "aptKey": "足軽",
    "desc": "装備不要の基本兵種（騎馬に強い）"
  },
  {
    "id": "騎馬",
    "icon": "🐎",
    "reqHorse": 1.0,
    "reqGun": 0,
    "reqCannon": 0,
    "mapMove": 6,
    "tacMove": 4,
    "range": 1,
    "atk": 1.38,
    "def": 0.96,
    "wallDmg": 0.72,
    "aptKey": "騎馬",
    "desc": "軍馬1/兵・高機動突撃（鉄砲に強い）"
  },
  {
    "id": "鉄砲",
    "icon": "🔫",
    "reqHorse": 0,
    "reqGun": 1.0,
    "reqCannon": 0,
    "mapMove": 4,
    "tacMove": 2,
    "range": 3,
    "atk": 1.4,
    "def": 0.88,
    "wallDmg": 0.85,
    "aptKey": "鉄砲",
    "desc": "鉄砲1/兵・遠距離射撃（足軽に強い・雨天弱化）"
  },
  {
    "id": "鉄騎",
    "icon": "⚡",
    "reqHorse": 1.0,
    "reqGun": 1.0,
    "reqCannon": 0,
    "mapMove": 6,
    "tacMove": 4,
    "range": 2,
    "atk": 1.62,
    "def": 1.0,
    "wallDmg": 0.9,
    "aptKey": "騎馬",
    "desc": "軍馬1+鉄砲1/兵・機動と射撃を両立"
  },
  {
    "id": "大砲",
    "icon": "💣",
    "reqHorse": 0,
    "reqGun": 0,
    "reqCannon": 0.08,
    "mapMove": 3,
    "tacMove": 2,
    "range": 4,
    "atk": 1.32,
    "def": 0.8,
    "wallDmg": 3.4,
    "aptKey": "兵器",
    "desc": "大砲1門/12兵・城門と城壁を超遠距離粉砕"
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

export const INITIAL_TERRAIN = [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 1, 1, 1, 2], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 0, 0, 0, 0, 0, 1, 1, 1, 2, 1, 2, 2, 1, 2, 1, 1], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 1, 1, 1, 2, 1, 3], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 0, 0, 0, 1, 1, 3, 2, 2, 1, 1, 2, 2, 2, 1, 2, 1], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 3, 2, 3, 3, 1, 1, 2, 2, 1, 2, 1], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 1, 1, 1, 3, 3, 2, 1, 2, 1, 1, 2, 2, 1], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 1, 6, 1, 1, 1, 4, 3, 3, 2, 2, 2, 1, 3, 2, 2, 2], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 2, 1, 1, 4, 4, 3, 3, 1, 1, 2, 2, 1, 1, 2], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 2, 1, 1, 1, 3, 3, 1, 1, 1, 3, 3, 2, 2, 1, 2, 2, 1, 1], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 5, 2, 2, 2, 1, 1, 1, 4, 4, 3, 1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 0, 0, 0, 6, 5, 2, 2, 2, 2, 1, 1, 1, 1, 4, 3, 1, 1, 3, 3, 1, 1, 1, 1, 1, 1, 1], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 2, 1, 1, 3, 5, 3, 2, 1, 1, 1, 2, 1, 1, 1, 3, 1, 1, 1, 1, 2, 1, 2, 1, 1, 1, 1], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 2, 2, 2, 1, 3, 3, 3, 2, 1, 1, 3, 3, 5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 1, 0, 1], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 1, 2, 3, 2, 2, 1, 4, 4, 1, 1, 1, 1, 1, 3, 6, 5, 5, 1, 1, 1, 1, 1, 1, 1, 1, 2, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 6, 1, 1, 3, 3, 1, 6, 1, 4, 4, 2, 1, 1, 1, 1, 1, 3, 2, 1, 5, 1, 1, 1, 1, 1, 1, 6, 2, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 3, 2, 1, 1, 4, 4, 2, 5, 2, 1, 1, 1, 3, 3, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 5, 1, 1, 2, 5, 1, 4, 4, 3, 1, 3, 2, 1, 1, 1, 3, 3, 2, 2, 1, 2, 1, 1, 1, 2, 2, 0, 0, 0], [0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 1, 1, 1, 5, 1, 1, 1, 5, 1, 4, 4, 3, 1, 3, 2, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 2, 0, 0], [2, 2, 2, 2, 2, 2, 2, 0, 0, 0, 1, 2, 1, 1, 1, 1, 5, 1, 1, 5, 1, 1, 1, 1, 1, 3, 3, 6, 1, 1, 3, 3, 2, 2, 2, 1, 0, 1, 1, 2, 1, 0, 0, 0], [2, 2, 2, 2, 2, 2, 2, 5, 2, 2, 2, 5, 5, 1, 1, 1, 5, 1, 1, 5, 1, 1, 1, 1, 1, 4, 4, 6, 3, 3, 1, 1, 2, 1, 2, 0, 0, 1, 1, 2, 0, 0, 0, 0], [2, 2, 2, 1, 2, 3, 3, 3, 3, 3, 3, 5, 5, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 4, 1, 1, 1, 1, 2, 0, 1, 2, 1, 2, 0, 0, 0, 0], [1, 1, 1, 1, 1, 1, 1, 3, 3, 1, 5, 5, 5, 1, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0], [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 5, 2, 2, 1, 2, 2, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 2, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0], [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 5, 1, 1, 1, 2, 1, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 2, 2, 1, 1, 0, 0, 0, 0, 1, 1, 5, 1, 1, 1, 1, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 2, 0, 0, 0, 1, 1, 2, 2, 3, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 1, 2, 0, 0, 1, 1, 2, 3, 3, 2, 1, 1, 1, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [2, 2, 2, 1, 0, 1, 1, 1, 1, 1, 4, 3, 3, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [2, 2, 2, 0, 0, 1, 1, 1, 1, 1, 1, 1, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [3, 2, 2, 1, 0, 0, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]];

export const INITIAL_TILES = {"15,21": {"dev": null, "lv": 0, "road": true, "dike": false}, "37,15": {"dev": "paddy", "lv": 1, "road": true, "dike": false}, "17,12": {"dev": null, "lv": 0, "road": true, "dike": false}, "28,12": {"dev": null, "lv": 0, "road": true, "dike": false}, "17,21": {"dev": "paddy", "lv": 1, "road": true, "dike": false}, "28,21": {"dev": "smith", "lv": 1, "road": true, "dike": false}, "30,18": {"dev": null, "lv": 0, "road": true, "dike": false}, "13,17": {"dev": null, "lv": 0, "road": true, "dike": false}, "15,14": {"dev": "paddy", "lv": 1, "road": true, "dike": false}, "24,17": {"dev": "town", "lv": 1, "road": true, "dike": true}, "16,13": {"dev": "paddy", "lv": 1, "road": true, "dike": false}, "26,14": {"dev": null, "lv": 0, "road": true, "dike": false}, "35,17": {"dev": null, "lv": 0, "road": true, "dike": false}, "38,16": {"dev": null, "lv": 0, "road": true, "dike": false}, "18,19": {"dev": "smith", "lv": 1, "road": true, "dike": true}, "22,19": {"dev": null, "lv": 0, "road": true, "dike": false}, "37,17": {"dev": null, "lv": 0, "road": true, "dike": false}, "17,23": {"dev": null, "lv": 0, "road": true, "dike": false}, "32,14": {"dev": null, "lv": 0, "road": true, "dike": false}, "10,20": {"dev": "paddy", "lv": 1, "road": true, "dike": true}, "13,19": {"dev": null, "lv": 0, "road": true, "dike": false}, "15,16": {"dev": null, "lv": 0, "road": true, "dike": false}, "24,19": {"dev": null, "lv": 0, "road": true, "dike": false}, "25,18": {"dev": null, "lv": 0, "road": true, "dike": false}, "18,12": {"dev": null, "lv": 0, "road": true, "dike": false}, "26,16": {"dev": null, "lv": 0, "road": true, "dike": false}, "38,18": {"dev": null, "lv": 0, "road": true, "dike": false}, "20,15": {"dev": "town", "lv": 1, "road": true, "dike": false}, "22,12": {"dev": null, "lv": 0, "road": true, "dike": false}, "22,21": {"dev": null, "lv": 0, "road": true, "dike": false}, "37,19": {"dev": null, "lv": 0, "road": true, "dike": false}, "17,16": {"dev": null, "lv": 0, "road": true, "dike": false}, "30,13": {"dev": null, "lv": 0, "road": true, "dike": false}, "9,21": {"dev": "town", "lv": 1, "road": true, "dike": false}, "33,15": {"dev": null, "lv": 0, "road": true, "dike": false}, "24,12": {"dev": "town", "lv": 1, "road": true, "dike": false}, "8,25": {"dev": "town", "lv": 1, "road": true, "dike": false}, "13,21": {"dev": null, "lv": 0, "road": true, "dike": false}, "24,21": {"dev": null, "lv": 0, "road": true, "dike": false}, "26,18": {"dev": null, "lv": 0, "road": true, "dike": false}, "16,17": {"dev": null, "lv": 0, "road": true, "dike": false}, "18,23": {"dev": "paddy", "lv": 1, "road": true, "dike": false}, "29,20": {"dev": null, "lv": 0, "road": true, "dike": false}, "20,17": {"dev": null, "lv": 0, "road": true, "dike": false}, "34,16": {"dev": "paddy", "lv": 1, "road": true, "dike": false}, "28,9": {"dev": null, "lv": 0, "road": true, "dike": false}, "22,23": {"dev": "town", "lv": 1, "road": true, "dike": false}, "23,22": {"dev": null, "lv": 0, "road": true, "dike": false}, "28,18": {"dev": "paddy", "lv": 1, "road": true, "dike": false}, "27,22": {"dev": null, "lv": 0, "road": true, "dike": false}, "32,18": {"dev": null, "lv": 0, "road": true, "dike": false}, "33,17": {"dev": "paddy", "lv": 1, "road": true, "dike": false}, "24,14": {"dev": null, "lv": 0, "road": true, "dike": false}, "25,13": {"dev": null, "lv": 0, "road": true, "dike": false}, "8,27": {"dev": null, "lv": 0, "road": true, "dike": false}, "10,24": {"dev": "paddy", "lv": 1, "road": true, "dike": true}, "13,23": {"dev": "town", "lv": 1, "road": true, "dike": false}, "16,10": {"dev": "smith", "lv": 1, "road": true, "dike": false}, "25,22": {"dev": null, "lv": 0, "road": true, "dike": false}, "18,16": {"dev": "smith", "lv": 1, "road": true, "dike": false}, "29,22": {"dev": null, "lv": 0, "road": true, "dike": false}, "20,19": {"dev": null, "lv": 0, "road": true, "dike": false}, "17,11": {"dev": null, "lv": 0, "road": true, "dike": false}, "28,11": {"dev": null, "lv": 0, "road": true, "dike": false}, "12,24": {"dev": null, "lv": 0, "road": true, "dike": false}, "14,21": {"dev": "smith", "lv": 1, "road": true, "dike": false}, "23,24": {"dev": null, "lv": 0, "road": true, "dike": false}, "32,20": {"dev": null, "lv": 0, "road": true, "dike": false}, "30,20": {"dev": "paddy", "lv": 1, "road": true, "dike": false}, "13,16": {"dev": null, "lv": 0, "road": true, "dike": false}, "15,13": {"dev": null, "lv": 0, "road": true, "dike": false}, "24,16": {"dev": null, "lv": 0, "road": true, "dike": false}, "8,29": {"dev": "town", "lv": 1, "road": true, "dike": false}, "16,12": {"dev": "town", "lv": 1, "road": true, "dike": false}, "25,15": {"dev": null, "lv": 0, "road": true, "dike": false}, "26,13": {"dev": null, "lv": 0, "road": true, "dike": false}, "35,15": {"dev": null, "lv": 0, "road": true, "dike": false}, "16,21": {"dev": "town", "lv": 1, "road": true, "dike": true}, "20,12": {"dev": null, "lv": 0, "road": true, "dike": false}, "27,17": {"dev": null, "lv": 0, "road": true, "dike": false}, "32,13": {"dev": null, "lv": 0, "road": true, "dike": false}, "30,22": {"dev": null, "lv": 0, "road": true, "dike": false}, "10,19": {"dev": null, "lv": 0, "road": true, "dike": false}, "24,18": {"dev": null, "lv": 0, "road": true, "dike": false}, "13,18": {"dev": null, "lv": 0, "road": true, "dike": false}, "38,20": {"dev": "paddy", "lv": 1, "road": true, "dike": false}, "20,14": {"dev": null, "lv": 0, "road": true, "dike": false}, "20,23": {"dev": null, "lv": 0, "road": true, "dike": false}, "22,20": {"dev": null, "lv": 0, "road": true, "dike": false}, "12,19": {"dev": null, "lv": 0, "road": true, "dike": false}, "14,16": {"dev": "paddy", "lv": 1, "road": true, "dike": false}, "23,19": {"dev": null, "lv": 0, "road": true, "dike": false}, "14,25": {"dev": null, "lv": 0, "road": true, "dike": false}, "17,18": {"dev": "paddy", "lv": 1, "road": true, "dike": false}, "33,14": {"dev": null, "lv": 0, "road": true, "dike": false}, "8,24": {"dev": null, "lv": 0, "road": true, "dike": false}, "9,23": {"dev": "paddy", "lv": 1, "road": true, "dike": true}, "16,16": {"dev": null, "lv": 0, "road": true, "dike": false}, "29,19": {"dev": "paddy", "lv": 1, "road": true, "dike": false}, "20,16": {"dev": "paddy", "lv": 1, "road": true, "dike": false}, "23,12": {"dev": null, "lv": 0, "road": true, "dike": false}, "36,15": {"dev": null, "lv": 0, "road": true, "dike": false}, "27,12": {"dev": null, "lv": 0, "road": true, "dike": false}, "27,21": {"dev": "town", "lv": 1, "road": true, "dike": false}, "17,20": {"dev": null, "lv": 0, "road": true, "dike": false}, "28,20": {"dev": null, "lv": 0, "road": true, "dike": false}, "33,16": {"dev": "town", "lv": 1, "road": true, "dike": false}, "25,12": {"dev": "paddy", "lv": 1, "road": true, "dike": false}, "8,26": {"dev": null, "lv": 0, "road": true, "dike": false}, "9,25": {"dev": "smith", "lv": 1, "road": true, "dike": false}, "38,15": {"dev": null, "lv": 0, "road": true, "dike": false}, "29,12": {"dev": "town", "lv": 1, "road": true, "dike": true}, "13,25": {"dev": "smith", "lv": 1, "road": true, "dike": false}, "26,22": {"dev": "paddy", "lv": 1, "road": true, "dike": false}, "20,18": {"dev": null, "lv": 0, "road": true, "dike": false}, "31,18": {"dev": null, "lv": 0, "road": true, "dike": false}, "23,23": {"dev": "paddy", "lv": 1, "road": true, "dike": false}, "36,17": {"dev": null, "lv": 0, "road": true, "dike": false}, "17,22": {"dev": null, "lv": 0, "road": true, "dike": false}, "19,19": {"dev": null, "lv": 0, "road": true, "dike": false}, "28,22": {"dev": null, "lv": 0, "road": true, "dike": false}, "25,14": {"dev": null, "lv": 0, "road": true, "dike": false}, "8,28": {"dev": null, "lv": 0, "road": true, "dike": false}, "10,25": {"dev": null, "lv": 0, "road": true, "dike": false}, "11,24": {"dev": "smith", "lv": 1, "road": true, "dike": false}, "15,15": {"dev": null, "lv": 0, "road": true, "dike": false}, "26,15": {"dev": null, "lv": 0, "road": true, "dike": false}, "38,17": {"dev": null, "lv": 0, "road": true, "dike": false}, "31,20": {"dev": null, "lv": 0, "road": true, "dike": false}, "21,19": {"dev": null, "lv": 0, "road": true, "dike": false}, "27,16": {"dev": null, "lv": 0, "road": true, "dike": false}, "37,18": {"dev": null, "lv": 0, "road": true, "dike": false}, "19,12": {"dev": "town", "lv": 1, "road": true, "dike": false}, "30,12": {"dev": "paddy", "lv": 1, "road": true, "dike": false}, "30,21": {"dev": null, "lv": 0, "road": true, "dike": false}, "9,20": {"dev": "paddy", "lv": 1, "road": true, "dike": false}, "8,30": {"dev": null, "lv": 0, "road": true, "dike": false}, "13,20": {"dev": "town", "lv": 1, "road": true, "dike": true}, "24,20": {"dev": null, "lv": 0, "road": true, "dike": false}, "38,19": {"dev": null, "lv": 0, "road": true, "dike": false}, "31,13": {"dev": "paddy", "lv": 1, "road": true, "dike": true}, "20,13": {"dev": "paddy", "lv": 1, "road": true, "dike": false}, "21,12": {"dev": "town", "lv": 1, "road": true, "dike": true}, "34,15": {"dev": null, "lv": 0, "road": true, "dike": false}, "28,8": {"dev": null, "lv": 0, "road": true, "dike": false}, "22,22": {"dev": null, "lv": 0, "road": true, "dike": false}, "27,18": {"dev": "town", "lv": 1, "road": true, "dike": false}, "37,20": {"dev": "town", "lv": 1, "road": true, "dike": false}, "17,17": {"dev": null, "lv": 0, "road": true, "dike": false}, "8,23": {"dev": "town", "lv": 1, "road": true, "dike": false}, "19,23": {"dev": null, "lv": 0, "road": true, "dike": false}, "9,22": {"dev": null, "lv": 0, "road": true, "dike": false}, "11,19": {"dev": "town", "lv": 1, "road": true, "dike": true}, "32,17": {"dev": null, "lv": 0, "road": true, "dike": false}, "13,22": {"dev": "paddy", "lv": 1, "road": true, "dike": true}, "24,22": {"dev": null, "lv": 0, "road": true, "dike": false}, "29,18": {"dev": "ranch", "lv": 1, "road": true, "dike": false}, "16,18": {"dev": "town", "lv": 1, "road": true, "dike": true}, "38,21": {"dev": null, "lv": 0, "road": true, "dike": false}, "21,23": {"dev": null, "lv": 0, "road": true, "dike": false}, "34,17": {"dev": null, "lv": 0, "road": true, "dike": false}, "17,10": {"dev": null, "lv": 0, "road": true, "dike": false}, "22,24": {"dev": "paddy", "lv": 1, "road": true, "dike": true}, "28,10": {"dev": null, "lv": 0, "road": true, "dike": false}, "17,19": {"dev": null, "lv": 0, "road": true, "dike": false}, "19,16": {"dev": null, "lv": 0, "road": true, "dike": false}, "28,19": {"dev": null, "lv": 0, "road": true, "dike": false}, "9,24": {"dev": "town", "lv": 1, "road": true, "dike": false}, "32,19": {"dev": "ranch", "lv": 1, "road": true, "dike": false}, "24,15": {"dev": null, "lv": 0, "road": true, "dike": false}, "26,12": {"dev": "ranch", "lv": 1, "road": true, "dike": false}, "16,11": {"dev": "paddy", "lv": 1, "road": true, "dike": false}, "13,24": {"dev": "town", "lv": 1, "road": true, "dike": false}, "7,23": {"dev": "paddy", "lv": 1, "road": false, "dike": false}, "7,24": {"dev": "smith", "lv": 1, "road": false, "dike": false}, "8,21": {"dev": "town", "lv": 1, "road": false, "dike": false}, "10,21": {"dev": "town", "lv": 1, "road": false, "dike": true}, "8,22": {"dev": "smith", "lv": 1, "road": false, "dike": false}, "7,25": {"dev": "paddy", "lv": 1, "road": false, "dike": false}, "9,26": {"dev": "paddy", "lv": 1, "road": false, "dike": false}, "11,23": {"dev": "paddy", "lv": 1, "road": false, "dike": true}, "12,23": {"dev": "paddy", "lv": 1, "road": false, "dike": true}, "14,20": {"dev": "paddy", "lv": 1, "road": false, "dike": false}, "14,24": {"dev": "paddy", "lv": 1, "road": false, "dike": false}, "13,26": {"dev": "paddy", "lv": 1, "road": false, "dike": false}, "12,15": {"dev": "paddy", "lv": 1, "road": false, "dike": false}, "13,15": {"dev": "mine_dev", "lv": 1, "road": false, "dike": false}, "14,15": {"dev": "town", "lv": 1, "road": false, "dike": false}, "12,16": {"dev": "smith", "lv": 1, "road": false, "dike": false}, "18,18": {"dev": "paddy", "lv": 1, "road": false, "dike": true}, "18,21": {"dev": "smith", "lv": 1, "road": false, "dike": false}, "16,22": {"dev": "paddy", "lv": 1, "road": false, "dike": false}, "18,22": {"dev": "paddy", "lv": 1, "road": false, "dike": false}, "19,22": {"dev": "town", "lv": 1, "road": false, "dike": false}, "20,22": {"dev": "smith", "lv": 1, "road": false, "dike": false}, "24,23": {"dev": "smith", "lv": 1, "road": false, "dike": false}, "14,14": {"dev": "smith", "lv": 1, "road": false, "dike": false}, "16,9": {"dev": "paddy", "lv": 1, "road": false, "dike": false}, "17,9": {"dev": "town", "lv": 1, "road": false, "dike": false}, "23,17": {"dev": "town", "lv": 1, "road": false, "dike": false}, "25,17": {"dev": "ranch", "lv": 1, "road": false, "dike": false}, "23,18": {"dev": "town", "lv": 1, "road": false, "dike": false}, "24,13": {"dev": "paddy", "lv": 1, "road": false, "dike": false}, "26,21": {"dev": "paddy", "lv": 1, "road": false, "dike": false}, "27,19": {"dev": "mine_dev", "lv": 1, "road": false, "dike": false}, "27,20": {"dev": "mine_dev", "lv": 1, "road": false, "dike": false}, "30,19": {"dev": "town", "lv": 1, "road": false, "dike": false}, "31,19": {"dev": "town", "lv": 1, "road": false, "dike": false}, "31,12": {"dev": "smith", "lv": 1, "road": false, "dike": false}, "29,14": {"dev": "mine_dev", "lv": 1, "road": false, "dike": false}, "28,7": {"dev": "paddy", "lv": 1, "road": false, "dike": false}, "29,7": {"dev": "mine_dev", "lv": 1, "road": false, "dike": false}, "27,8": {"dev": "town", "lv": 1, "road": false, "dike": false}, "29,8": {"dev": "ranch", "lv": 1, "road": false, "dike": false}, "27,9": {"dev": "paddy", "lv": 1, "road": false, "dike": false}, "21,11": {"dev": "mine_dev", "lv": 1, "road": false, "dike": false}, "19,13": {"dev": "smith", "lv": 1, "road": false, "dike": false}, "18,15": {"dev": "paddy", "lv": 1, "road": false, "dike": false}, "19,15": {"dev": "mine_dev", "lv": 1, "road": false, "dike": false}, "7,29": {"dev": "paddy", "lv": 1, "road": false, "dike": false}, "9,29": {"dev": "smith", "lv": 1, "road": false, "dike": false}, "7,30": {"dev": "paddy", "lv": 1, "road": false, "dike": false}, "11,25": {"dev": "smith", "lv": 1, "road": false, "dike": false}, "10,26": {"dev": "paddy", "lv": 1, "road": false, "dike": false}, "35,16": {"dev": "ranch", "lv": 1, "road": false, "dike": false}, "39,20": {"dev": "ranch", "lv": 1, "road": false, "dike": false}, "37,21": {"dev": "paddy", "lv": 1, "road": false, "dike": false}, "37,14": {"dev": "paddy", "lv": 1, "road": false, "dike": false}, "38,14": {"dev": "town", "lv": 1, "road": false, "dike": false}, "39,14": {"dev": "ranch", "lv": 1, "road": false, "dike": false}, "39,15": {"dev": "mine_dev", "lv": 1, "road": false, "dike": false}};

export const INITIAL_CASTLES = {
  "1": {
    "id": 1,
    "name": "石山本願寺",
    "province": "摂津",
    "isMain": true,
    "scale": 3,
    "owner": "本願寺",
    "daimyo": "本願寺顕如",
    "x": 8,
    "y": 24,
    "gold": 3200,
    "rice": 4800,
    "soldiers": 1520,
    "horses": 480,
    "guns": 910,
    "cannons": 18,
    "defense": 340,
    "maxDef": 460,
    "tr": 94,
    "loyalty": 98,
    "pop": 88000,
    "culture": 88,
    "isPort": true,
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
    "autoManage": false
  },
  "2": {
    "id": 2,
    "name": "二条御所",
    "province": "山城",
    "isMain": true,
    "scale": 1,
    "owner": "足利",
    "daimyo": "足利義輝",
    "x": 9,
    "y": 22,
    "gold": 2000,
    "rice": 3000,
    "soldiers": 1000,
    "horses": 440,
    "guns": 480,
    "cannons": 8,
    "defense": 220,
    "maxDef": 340,
    "tr": 84,
    "loyalty": 82,
    "pop": 95000,
    "culture": 98,
    "isPort": false,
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
    "autoManage": false
  },
  "3": {
    "id": 3,
    "name": "堺",
    "province": "和泉",
    "isMain": true,
    "scale": 1,
    "owner": "商人",
    "daimyo": "今井宗久",
    "x": 8,
    "y": 26,
    "gold": 4500,
    "rice": 2500,
    "soldiers": 1110,
    "horses": 420,
    "guns": 770,
    "cannons": 18,
    "defense": 190,
    "maxDef": 310,
    "tr": 80,
    "loyalty": 88,
    "pop": 76000,
    "culture": 95,
    "isPort": true,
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
    "autoManage": false
  },
  "4": {
    "id": 4,
    "name": "伊賀上野",
    "province": "伊賀",
    "isMain": true,
    "scale": 2,
    "owner": "百地",
    "daimyo": "百地三太夫",
    "x": 12,
    "y": 24,
    "gold": 1200,
    "rice": 1800,
    "soldiers": 960,
    "horses": 380,
    "guns": 560,
    "cannons": 8,
    "defense": 250,
    "maxDef": 360,
    "tr": 95,
    "loyalty": 94,
    "pop": 38000,
    "culture": 60,
    "isPort": false,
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
    "autoManage": false
  },
  "5": {
    "id": 5,
    "name": "小谷城",
    "province": "近江",
    "isMain": true,
    "scale": 2,
    "owner": "浅井",
    "daimyo": "浅井久政",
    "x": 13,
    "y": 21,
    "gold": 1800,
    "rice": 3400,
    "soldiers": 1150,
    "horses": 500,
    "guns": 510,
    "cannons": 8,
    "defense": 250,
    "maxDef": 370,
    "tr": 86,
    "loyalty": 82,
    "pop": 82000,
    "culture": 75,
    "isPort": false,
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
    "autoManage": false
  },
  "6": {
    "id": 6,
    "name": "霧山御所",
    "province": "伊勢",
    "isMain": true,
    "scale": 1,
    "owner": "北畠",
    "daimyo": "北畠具教",
    "x": 14,
    "y": 25,
    "gold": 1400,
    "rice": 2500,
    "soldiers": 960,
    "horses": 420,
    "guns": 440,
    "cannons": 8,
    "defense": 200,
    "maxDef": 320,
    "tr": 82,
    "loyalty": 78,
    "pop": 62000,
    "culture": 68,
    "isPort": true,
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
    "autoManage": false
  },
  "7": {
    "id": 7,
    "name": "一乗谷城",
    "province": "越前",
    "isMain": true,
    "scale": 2,
    "owner": "朝倉",
    "daimyo": "朝倉宗滴",
    "x": 13,
    "y": 16,
    "gold": 1900,
    "rice": 3200,
    "soldiers": 1140,
    "horses": 480,
    "guns": 500,
    "cannons": 8,
    "defense": 250,
    "maxDef": 370,
    "tr": 88,
    "loyalty": 80,
    "pop": 78000,
    "culture": 82,
    "isPort": true,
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
    "autoManage": false
  },
  "8": {
    "id": 8,
    "name": "稲葉山城",
    "province": "美濃",
    "isMain": true,
    "scale": 2,
    "owner": "斎藤",
    "daimyo": "斎藤道三",
    "x": 17,
    "y": 19,
    "gold": 2800,
    "rice": 4500,
    "soldiers": 1520,
    "horses": 660,
    "guns": 640,
    "cannons": 8,
    "defense": 310,
    "maxDef": 430,
    "tr": 92,
    "loyalty": 80,
    "pop": 90000,
    "culture": 78,
    "isPort": false,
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
    "autoManage": false
  },
  "9": {
    "id": 9,
    "name": "清洲城",
    "province": "尾張",
    "isMain": true,
    "scale": 2,
    "owner": "織田",
    "daimyo": "織田信長",
    "x": 17,
    "y": 22,
    "gold": 2600,
    "rice": 4800,
    "soldiers": 1260,
    "horses": 520,
    "guns": 620,
    "cannons": 18,
    "defense": 260,
    "maxDef": 390,
    "tr": 84,
    "loyalty": 86,
    "pop": 88000,
    "culture": 82,
    "isPort": true,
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
    "autoManage": false
  },
  "10": {
    "id": 10,
    "name": "岡崎城",
    "province": "三河",
    "isMain": true,
    "scale": 1,
    "owner": "松平",
    "daimyo": "松平広忠",
    "x": 19,
    "y": 23,
    "gold": 1500,
    "rice": 3000,
    "soldiers": 1080,
    "horses": 540,
    "guns": 440,
    "cannons": 8,
    "defense": 240,
    "maxDef": 360,
    "tr": 88,
    "loyalty": 90,
    "pop": 64000,
    "culture": 60,
    "isPort": true,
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
    "autoManage": false
  },
  "11": {
    "id": 11,
    "name": "浜松城",
    "province": "遠江",
    "isMain": true,
    "scale": 1,
    "owner": "今川",
    "daimyo": "今川義元",
    "x": 23,
    "y": 24,
    "gold": 1600,
    "rice": 3000,
    "soldiers": 1010,
    "horses": 490,
    "guns": 420,
    "cannons": 8,
    "defense": 230,
    "maxDef": 340,
    "tr": 86,
    "loyalty": 82,
    "pop": 60000,
    "culture": 72,
    "isPort": true,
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
    "autoManage": false
  },
  "12": {
    "id": 12,
    "name": "尾山御坊",
    "province": "加賀",
    "isMain": true,
    "scale": 2,
    "owner": "本願寺",
    "daimyo": "本願寺顕如",
    "x": 15,
    "y": 13,
    "gold": 2200,
    "rice": 3800,
    "soldiers": 1300,
    "horses": 420,
    "guns": 640,
    "cannons": 18,
    "defense": 270,
    "maxDef": 380,
    "tr": 88,
    "loyalty": 96,
    "pop": 72000,
    "culture": 68,
    "isPort": true,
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
    "autoManage": false
  },
  "13": {
    "id": 13,
    "name": "七尾城",
    "province": "能登",
    "isMain": true,
    "scale": 2,
    "owner": "畠山",
    "daimyo": "畠山義総",
    "x": 17,
    "y": 10,
    "gold": 1400,
    "rice": 2600,
    "soldiers": 810,
    "horses": 370,
    "guns": 380,
    "cannons": 8,
    "defense": 270,
    "maxDef": 380,
    "tr": 82,
    "loyalty": 80,
    "pop": 50000,
    "culture": 74,
    "isPort": true,
    "officers": [
      "畠山義総",
      "遊佐続光",
      "温井総貞",
      "長続連",
      "三宅総広"
    ],
    "ronin": [],
    "lord": "畠山義総",
    "autoManage": false
  },
  "14": {
    "id": 14,
    "name": "高遠城",
    "province": "南信濃",
    "isMain": true,
    "scale": 1,
    "owner": "武田",
    "daimyo": "武田晴信",
    "x": 24,
    "y": 18,
    "gold": 1800,
    "rice": 3400,
    "soldiers": 1410,
    "horses": 860,
    "guns": 470,
    "cannons": 18,
    "defense": 240,
    "maxDef": 360,
    "tr": 95,
    "loyalty": 84,
    "pop": 58000,
    "culture": 55,
    "isPort": false,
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
    "autoManage": false
  },
  "15": {
    "id": 15,
    "name": "海津城",
    "province": "北信濃",
    "isMain": true,
    "scale": 2,
    "owner": "武田",
    "daimyo": "武田晴信",
    "x": 25,
    "y": 13,
    "gold": 2000,
    "rice": 3800,
    "soldiers": 1520,
    "horses": 900,
    "guns": 520,
    "cannons": 18,
    "defense": 270,
    "maxDef": 390,
    "tr": 96,
    "loyalty": 84,
    "pop": 62000,
    "culture": 58,
    "isPort": false,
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
    "autoManage": false
  },
  "16": {
    "id": 16,
    "name": "駿府城",
    "province": "駿河",
    "isMain": true,
    "scale": 2,
    "owner": "今川",
    "daimyo": "今川義元",
    "x": 27,
    "y": 22,
    "gold": 2600,
    "rice": 4200,
    "soldiers": 1330,
    "horses": 620,
    "guns": 530,
    "cannons": 8,
    "defense": 260,
    "maxDef": 380,
    "tr": 88,
    "loyalty": 86,
    "pop": 76000,
    "culture": 85,
    "isPort": true,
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
    "autoManage": false
  },
  "17": {
    "id": 17,
    "name": "躑躅ヶ崎館",
    "province": "甲斐",
    "isMain": true,
    "scale": 3,
    "owner": "武田",
    "daimyo": "武田晴信",
    "x": 28,
    "y": 19,
    "gold": 4500,
    "rice": 7200,
    "soldiers": 2530,
    "horses": 1490,
    "guns": 790,
    "cannons": 18,
    "defense": 340,
    "maxDef": 460,
    "tr": 100,
    "loyalty": 96,
    "pop": 78000,
    "culture": 82,
    "isPort": false,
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
    "autoManage": false
  },
  "18": {
    "id": 18,
    "name": "小田原城",
    "province": "相模",
    "isMain": true,
    "scale": 3,
    "owner": "北条",
    "daimyo": "北条氏康",
    "x": 31,
    "y": 20,
    "gold": 3800,
    "rice": 6800,
    "soldiers": 1950,
    "horses": 880,
    "guns": 740,
    "cannons": 18,
    "defense": 380,
    "maxDef": 510,
    "tr": 96,
    "loyalty": 94,
    "pop": 92000,
    "culture": 82,
    "isPort": true,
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
    "autoManage": false
  },
  "19": {
    "id": 19,
    "name": "箕輪城",
    "province": "上野",
    "isMain": true,
    "scale": 2,
    "owner": "長野",
    "daimyo": "長野業正",
    "x": 30,
    "y": 13,
    "gold": 1600,
    "rice": 3000,
    "soldiers": 1200,
    "horses": 600,
    "guns": 480,
    "cannons": 8,
    "defense": 280,
    "maxDef": 400,
    "tr": 92,
    "loyalty": 88,
    "pop": 66000,
    "culture": 65,
    "isPort": false,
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
    "autoManage": false
  },
  "20": {
    "id": 20,
    "name": "春日山城",
    "province": "越後",
    "isMain": true,
    "scale": 3,
    "owner": "長尾",
    "daimyo": "長尾景虎",
    "x": 28,
    "y": 8,
    "gold": 4800,
    "rice": 7800,
    "soldiers": 2750,
    "horses": 1360,
    "guns": 1010,
    "cannons": 18,
    "defense": 370,
    "maxDef": 510,
    "tr": 100,
    "loyalty": 96,
    "pop": 115000,
    "culture": 90,
    "isPort": true,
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
    "autoManage": false
  },
  "21": {
    "id": 21,
    "name": "富山城",
    "province": "越中",
    "isMain": true,
    "scale": 1,
    "owner": "神保",
    "daimyo": "神保長職",
    "x": 20,
    "y": 12,
    "gold": 1700,
    "rice": 3400,
    "soldiers": 1060,
    "horses": 470,
    "guns": 460,
    "cannons": 8,
    "defense": 240,
    "maxDef": 370,
    "tr": 85,
    "loyalty": 82,
    "pop": 64000,
    "culture": 68,
    "isPort": true,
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
    "autoManage": false
  },
  "22": {
    "id": 22,
    "name": "高山城",
    "province": "飛騨",
    "isMain": true,
    "scale": 2,
    "owner": "姉小路",
    "daimyo": "姉小路良頼",
    "x": 19,
    "y": 16,
    "gold": 1400,
    "rice": 2400,
    "soldiers": 850,
    "horses": 390,
    "guns": 410,
    "cannons": 8,
    "defense": 250,
    "maxDef": 380,
    "tr": 86,
    "loyalty": 86,
    "pop": 44000,
    "culture": 70,
    "isPort": false,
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
    "autoManage": false
  },
  "23": {
    "id": 23,
    "name": "雑賀城",
    "province": "紀伊",
    "isMain": true,
    "scale": 2,
    "owner": "雑賀",
    "daimyo": "鈴木佐大夫",
    "x": 8,
    "y": 30,
    "gold": 2100,
    "rice": 3000,
    "soldiers": 1310,
    "horses": 450,
    "guns": 880,
    "cannons": 18,
    "defense": 260,
    "maxDef": 390,
    "tr": 95,
    "loyalty": 94,
    "pop": 56000,
    "culture": 74,
    "isPort": true,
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
    "autoManage": false
  },
  "24": {
    "id": 24,
    "name": "筒井城",
    "province": "大和",
    "isMain": true,
    "scale": 1,
    "owner": "筒井",
    "daimyo": "筒井順慶",
    "x": 10,
    "y": 25,
    "gold": 1800,
    "rice": 3100,
    "soldiers": 1010,
    "horses": 440,
    "guns": 480,
    "cannons": 8,
    "defense": 230,
    "maxDef": 350,
    "tr": 86,
    "loyalty": 84,
    "pop": 68000,
    "culture": 88,
    "isPort": false,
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
    "autoManage": false
  },
  "25": {
    "id": 25,
    "name": "後瀬山城",
    "province": "若狭",
    "isMain": true,
    "scale": 1,
    "owner": "若狭武田",
    "daimyo": "武田信豊",
    "x": 10,
    "y": 19,
    "gold": 1400,
    "rice": 2200,
    "soldiers": 800,
    "horses": 370,
    "guns": 390,
    "cannons": 8,
    "defense": 210,
    "maxDef": 330,
    "tr": 84,
    "loyalty": 82,
    "pop": 42000,
    "culture": 76,
    "isPort": true,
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
    "autoManage": false
  },
  "26": {
    "id": 26,
    "name": "川越城",
    "province": "武蔵",
    "isMain": true,
    "scale": 2,
    "owner": "北条",
    "daimyo": "北条氏康",
    "x": 34,
    "y": 17,
    "gold": 2800,
    "rice": 5200,
    "soldiers": 1700,
    "horses": 800,
    "guns": 620,
    "cannons": 18,
    "defense": 310,
    "maxDef": 440,
    "tr": 92,
    "loyalty": 86,
    "pop": 88000,
    "culture": 72,
    "isPort": true,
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
    "autoManage": false
  },
  "27": {
    "id": 27,
    "name": "久留里城",
    "province": "上総安房",
    "isMain": true,
    "scale": 2,
    "owner": "里見",
    "daimyo": "里見義堯",
    "x": 38,
    "y": 21,
    "gold": 1900,
    "rice": 3600,
    "soldiers": 1160,
    "horses": 540,
    "guns": 480,
    "cannons": 8,
    "defense": 260,
    "maxDef": 390,
    "tr": 90,
    "loyalty": 90,
    "pop": 62000,
    "culture": 68,
    "isPort": true,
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
    "autoManage": false
  },
  "28": {
    "id": 28,
    "name": "太田城",
    "province": "常陸",
    "isMain": true,
    "scale": 2,
    "owner": "佐竹",
    "daimyo": "佐竹義昭",
    "x": 38,
    "y": 15,
    "gold": 2400,
    "rice": 4600,
    "soldiers": 1520,
    "horses": 720,
    "guns": 580,
    "cannons": 8,
    "defense": 280,
    "maxDef": 410,
    "tr": 91,
    "loyalty": 90,
    "pop": 78000,
    "culture": 68,
    "isPort": true,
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
    "autoManage": false
  }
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "三段",
      "混乱"
    ]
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
    "loyalty": 86,
    "skills": [
      "突撃",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "三段",
      "混乱",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "鼓舞",
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "築城",
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "三段",
      "混乱",
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "突撃"
    ]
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
    "loyalty": 86,
    "skills": [
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "築城",
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "三段",
      "混乱",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "三段",
      "混乱"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "三段",
      "混乱"
    ]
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
    "loyalty": 95,
    "skills": [
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "三段"
    ]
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
    "loyalty": 86,
    "skills": [
      "突撃",
      "三段"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "築城",
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "三段",
      "混乱",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "三段",
      "混乱",
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "突撃",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "鼓舞",
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "築城",
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "三段",
      "混乱",
      "築城"
    ]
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
    "loyalty": 86,
    "skills": [
      "混乱",
      "築城",
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "混乱",
      "築城",
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "混乱",
      "築城",
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "混乱",
      "築城",
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "築城",
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "三段",
      "混乱"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "三段",
      "混乱"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "三段",
      "混乱"
    ]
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
    "loyalty": 86,
    "skills": [
      "混乱"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "混乱"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "鼓舞",
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "突撃",
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃"
    ]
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
    "loyalty": 86,
    "skills": [
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "三段",
      "混乱"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "三段",
      "混乱"
    ]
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
    "loyalty": 86,
    "skills": [
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "突撃"
    ]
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
    "loyalty": 95,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "突撃"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "三段",
      "混乱"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "三段",
      "混乱",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "三段",
      "混乱",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "三段",
      "混乱"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "鼓舞",
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "鼓舞",
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "築城",
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "突撃"
    ]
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
    "loyalty": 95,
    "skills": [
      "三段",
      "混乱",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "三段",
      "混乱",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "築城",
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "混乱"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "三段",
      "混乱"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "三段",
      "混乱"
    ]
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
    "loyalty": 95,
    "skills": [
      "三段",
      "混乱",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "三段",
      "混乱"
    ]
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
    "loyalty": 95,
    "skills": [
      "三段",
      "混乱",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "三段",
      "混乱",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "混乱",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "混乱"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃"
    ]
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
    "loyalty": 86,
    "skills": [
      "突撃"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "三段",
      "混乱"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "築城",
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "築城",
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "築城",
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "鼓舞",
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "築城",
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "築城",
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "混乱",
      "築城"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "三段",
      "混乱"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "混乱",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "突撃"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "三段",
      "混乱"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "鼓舞",
      "築城"
    ]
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
    "loyalty": 86,
    "skills": [
      "突撃",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "三段",
      "混乱",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "鼓舞",
      "築城"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "突撃"
    ]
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
    "loyalty": 95,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "突撃"
    ]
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
    "loyalty": 95,
    "skills": [
      "三段",
      "混乱",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "三段",
      "混乱",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "三段",
      "混乱"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "鼓舞",
      "築城"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "三段",
      "混乱"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "鼓舞",
      "築城"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "築城",
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "三段",
      "混乱",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "築城",
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "鼓舞",
      "築城"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "築城",
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "三段",
      "混乱",
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "築城",
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "三段",
      "混乱"
    ]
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
    "loyalty": 86,
    "skills": [
      "三段"
    ]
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
    "loyalty": 86,
    "skills": [
      "三段"
    ]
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
    "loyalty": 86,
    "skills": [
      "三段"
    ]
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
    "loyalty": 86,
    "skills": [
      "三段"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "混乱"
    ]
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
    "loyalty": 86,
    "skills": [
      "突撃"
    ]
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
    "loyalty": 95,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "三段",
      "混乱",
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "三段",
      "混乱"
    ]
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
    "loyalty": 95,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "鼓舞",
      "築城"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "混乱",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "鼓舞",
      "築城"
    ]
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
    "loyalty": 86,
    "skills": [
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "突撃"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "築城",
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "混乱"
    ]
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
    "loyalty": 86,
    "skills": [
      "混乱",
      "築城",
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "混乱",
      "築城",
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "鼓舞",
      "築城"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "三段",
      "混乱"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "混乱",
      "築城"
    ]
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
    "loyalty": 95,
    "skills": [
      "鼓舞",
      "築城",
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 86,
    "skills": [
      "突撃"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "築城",
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "内政"
    ]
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
    "loyalty": 95,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "混乱",
      "築城",
      "内政"
    ]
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
    "loyalty": 86,
    "skills": [
      "鼓舞"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "三段",
      "混乱"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "三段",
      "混乱"
    ]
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
    "loyalty": 95,
    "skills": [
      "突撃",
      "三段",
      "混乱"
    ]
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

export const INITIAL_PRESTIGE = {
  "織田": 140,
  "本願寺": 230,
  "斎藤": 120,
  "武田": 270,
  "長尾": 190,
  "北条": 230,
  "今川": 230,
  "松平": 120,
  "朝倉": 120,
  "浅井": 120,
  "北畠": 120,
  "足利": 300,
  "畠山": 120,
  "百地": 120,
  "商人": 120,
  "長野": 120,
  "神保": 120,
  "姉小路": 120,
  "雑賀": 120,
  "筒井": 120,
  "若狭武田": 120,
  "里見": 120,
  "佐竹": 120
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
