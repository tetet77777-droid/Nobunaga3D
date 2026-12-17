// ============================================================
// 信長の野望 - 戦国群雄伝 革新再現版 統合エンジン (Ver.10)
// ・全国1枚3Dマップ＝町並箱庭（8区画＋工期＋隣接ボーナス＋委任）
// ・街道上の弓櫓・鉄砲櫓・大筒櫓・支城砦（自動迎撃＆足止め）
// ・6系統×4段階＝全24技術開発ツリー（匠ノ町・寺社・南蛮町・武将適性）
// ・267武将（兵科適性S〜C・固有戦法・闘志ゲージ・戦法連携）
// ・諸勢力8衆（協定・援軍要請・軍備支援）
// ・リアルタイム日次進行（1x/2x/4x/一時停止/翌月スキップ）
// ・前回出陣時の兵種設定記憶＆装備不足時は「足軽」へ自動切替
// ============================================================

import {
  VERSION_LABEL,
  MAX_CASTLE,
  DAYS_PER_MONTH,
  KAKUSHIN_FACILITIES,
  HIGHWAY_FORTS,
  KAKUSHIN_TECHS,
  TECH_BRANCHES,
  SHOSERYOKU_FACTIONS,
  UNIT_CLASSES,
  OFFICER_RANKS,
  COURT_RANKS,
  INITIAL_FACTION_TECHS,
  INITIAL_OFFICER_DB,
  INITIAL_PROVINCES,
  INITIAL_DAIMYO_STATS,
} from "./data.js?v=10";

// ------------------------------------------------------------
// 基本ヘルパー
// ------------------------------------------------------------
export function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
export function randUniform(min, max) {
  return Math.random() * (max - min) + min;
}
export function randChoice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
export function shuffleArray(arr) {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

export function getEdgeKey(a, b) {
  return a < b ? `${a}_${b}` : `${b}_${a}`;
}

export function getHighwayMidpoint(state, a, b) {
  const pa = state.provinces[a];
  const pb = state.provinces[b];
  if (!pa || !pb) return [640, 512];
  const [x1, y1] = pa.center;
  const [x2, y2] = pb.center;
  // Always orient curve deterministically using min/max id
  const [ox1, oy1, ox2, oy2] = a < b ? [x1, y1, x2, y2] : [x2, y2, x1, y1];
  const mx = (ox1 + ox2) / 2 + (oy1 - oy2) * 0.08;
  const my = (oy1 + oy2) / 2 + (ox2 - ox1) * 0.08;
  return [
    Math.round(0.25 * ox1 + 0.5 * mx + 0.25 * ox2),
    Math.round(0.25 * oy1 + 0.5 * my + 0.25 * oy2),
  ];
}

export function getHighwayControlPoint(state, srcPid, dstPid) {
  const pa = state.provinces[srcPid];
  const pb = state.provinces[dstPid];
  if (!pa || !pb) return [640, 512];
  const [x1, y1] = pa.center;
  const [x2, y2] = pb.center;
  const [ox1, oy1, ox2, oy2] = srcPid < dstPid ? [x1, y1, x2, y2] : [x2, y2, x1, y1];
  return [
    (ox1 + ox2) / 2 + (oy1 - oy2) * 0.08,
    (oy1 + oy2) / 2 + (ox2 - ox1) * 0.08,
  ];
}

export function getSeasonInfo(month) {
  if (month >= 3 && month <= 5) return { id: "spring", name: "春", icon: "🌸", tint: "rgba(255,192,203,0.06)", speedMult: 1.0 };
  if (month >= 6 && month <= 8) return { id: "summer", name: "夏", icon: "🌿", tint: "rgba(74,222,128,0.04)", speedMult: 1.0 };
  if (month >= 9 && month <= 11) return { id: "autumn", name: "秋", icon: "🍁", tint: "rgba(251,146,60,0.08)", speedMult: 1.0 };
  return { id: "winter", name: "冬", icon: "❄", tint: "rgba(186,230,253,0.12)", speedMult: 0.82 };
}

export function getUnitClassMeta(classId) {
  return UNIT_CLASSES.find((u) => u.id === classId) || UNIT_CLASSES[0];
}

export function getFacilityMeta(facId) {
  return KAKUSHIN_FACILITIES.find((f) => f.id === facId) || null;
}

export function getFortMeta(fortId) {
  return HIGHWAY_FORTS.find((f) => f.id === fortId) || HIGHWAY_FORTS[0];
}

export function getTechMeta(techId) {
  return KAKUSHIN_TECHS.find((t) => t.id === techId) || null;
}

// ------------------------------------------------------------
// 適性・能力ヘルパー
// ------------------------------------------------------------
export function getOffStat(state, name) {
  return (
    state.officers[name] || {
      統率: 76,
      武勇: 76,
      知略: 76,
      政道: 76,
      蛮勇: 55,
      age: 26,
      lifespan: 90,
      alive: true,
      merit: 60,
      loyalty: 85,
      art: "槍衾",
      apt: { 足軽: "B", 騎馬: "B", 鉄砲: "C", 兵器: "C" },
    }
  );
}

export function getAptitudeMult(apt) {
  return { S: 1.24, A: 1.12, B: 1.0, C: 0.88 }[apt] || 1.0;
}

export function getOfficerRank(state, name) {
  const st = getOffStat(state, name);
  const merit = st.merit ?? 60;
  let rank = OFFICER_RANKS[0];
  for (const r of OFFICER_RANKS) {
    if (merit >= r.reqMerit) rank = r;
  }
  return rank;
}

export function addOfficerMerit(state, name, amt) {
  const st = state.officers[name];
  if (!st || !st.alive) return null;
  const oldR = getOfficerRank(state, name);
  st.merit = (st.merit ?? 60) + amt;
  const newR = getOfficerRank(state, name);
  if (newR.id > oldR.id) {
    const msg = `🎖【昇進】${name}が【${newR.name}】へ昇進！`;
    appendLog(state, msg);
    pushTicker(state, "🎖", `${name}が${newR.name}へ昇進`);
    return msg;
  }
  return null;
}

// ------------------------------------------------------------
// 技術（Tech Tree）判定＆インフラ集計
// ------------------------------------------------------------
export function hasTech(state, faction, techId) {
  return Boolean(state.techs?.[faction]?.includes(techId));
}

export function countFactionFacilities(state, faction, facType) {
  let cnt = 0;
  for (const p of Object.values(state.provinces)) {
    if (p.owner !== faction) continue;
    for (const slot of p.townGrid || []) {
      if (slot && slot.type === facType && (slot.remDays || 0) <= 0) {
        cnt += 1;
      }
    }
  }
  return cnt;
}

export function getFactionInfrastructure(state, faction) {
  return {
    artisan: countFactionFacilities(state, faction, "artisan"),
    temple: countFactionFacilities(state, faction, "temple"),
    smith: countFactionFacilities(state, faction, "smith"),
    ranch: countFactionFacilities(state, faction, "ranch"),
    nanban: countFactionFacilities(state, faction, "nanban"),
    market: countFactionFacilities(state, faction, "market"),
    paddy: countFactionFacilities(state, faction, "paddy"),
  };
}

export function canResearchTech(state, faction, techId) {
  const tech = getTechMeta(techId);
  if (!tech) return { ok: false, reason: "不明な技術" };
  if (hasTech(state, faction, techId)) return { ok: false, reason: "研究済" };
  if (state.activeResearch?.[faction]) return { ok: false, reason: "別の技術を研究進行中" };
  if (tech.reqTech && !hasTech(state, faction, tech.reqTech)) {
    const rt = getTechMeta(tech.reqTech);
    return { ok: false, reason: `前提技術【${rt?.name || tech.reqTech}】が必要` };
  }
  const infra = getFactionInfrastructure(state, faction);
  if (infra.artisan < tech.reqArtisan) {
    return { ok: false, reason: `匠ノ町が${tech.reqArtisan}個必要（現在${infra.artisan}）` };
  }
  if (tech.reqSpecial && (infra[tech.reqSpecial] || 0) < 1) {
    const fMeta = getFacilityMeta(tech.reqSpecial);
    return { ok: false, reason: `領内に【${fMeta?.name || tech.reqSpecial}】が1つ必要` };
  }
  const facLands = Object.values(state.provinces).filter((p) => p.owner === faction);
  const richest = facLands.sort((a, b) => b.gold - a.gold)[0];
  if (!richest || richest.gold < tech.costGold) {
    return { ok: false, reason: `資金不足（最大国庫に金${tech.costGold}必要）` };
  }
  return { ok: true, richest };
}

export function calcTechDays(state, faction, tech, officerNames) {
  const infra = getFactionInfrastructure(state, faction);
  const sumStat = officerNames.reduce((acc, name) => acc + (getOffStat(state, name)[tech.statKey] || 75), 0);
  const speedMult =
    (sumStat / Math.max(80, 95 * Math.max(1, officerNames.length === 1 ? 1 : 1.15))) *
    (1.0 + Math.min(0.6, infra.artisan * 0.08)) *
    (hasTech(state, faction, "kappan") ? 1.35 : 1.0) *
    (faction === "織田" && (state.shoseryoku?.hiei?.favor || 0) >= 60 ? 1.18 : 1.0);
  return Math.max(12, Math.round(tech.days / Math.max(0.6, speedMult)));
}

export function cmdStartTechResearch(state, techId, officerNames) {
  const chk = canResearchTech(state, "織田", techId);
  if (!chk.ok) return { ok: false, msg: chk.reason };
  const tech = getTechMeta(techId);
  const chosen = (officerNames || []).filter(Boolean).slice(0, 2);
  if (chosen.length === 0) return { ok: false, msg: "担当武将を1名以上選択してください。" };

  chk.richest.gold -= tech.costGold;
  const totalDays = calcTechDays(state, "織田", tech, chosen);
  state.activeResearch["織田"] = {
    techId,
    officers: chosen,
    remDays: totalDays,
    totalDays,
    costGold: tech.costGold,
  };
  const msg = `🔬 技術【${tech.name}】の研究を開始！（担当:${chosen.join("・")} / 完了まで${totalDays}日 / 金-${tech.costGold}）`;
  appendLog(state, msg);
  pushTicker(state, tech.icon, `技術【${tech.name}】研究開始(${totalDays}日)`);
  return { ok: true, msg };
}

export function cmdCancelTechResearch(state) {
  const cur = state.activeResearch?.["織田"];
  if (!cur) return { ok: false, msg: "研究中の技術はありません。" };
  const tech = getTechMeta(cur.techId);
  state.activeResearch["織田"] = null;
  const msg = `技術【${tech?.name || ""}】の研究を中止しました。`;
  appendLog(state, msg);
  return { ok: true, msg };
}

// ------------------------------------------------------------
// 軍団の兵種記憶＆装備不足時の「足軽」自動フォールバック
// ------------------------------------------------------------
export function normalizeUnitClass(c) {
  if (!c) return "足軽";
  if (UNIT_CLASSES.some((u) => u.id === c)) return c;
  if (String(c).includes("騎馬鉄砲") || String(c).includes("鉄騎")) return "鉄騎";
  if (String(c).includes("騎馬")) return "騎馬";
  if (String(c).includes("鉄砲")) return "鉄砲";
  if (String(c).includes("大筒")) return "大筒";
  if (String(c).includes("弓")) return "弓隊";
  return "足軽";
}

export function getSavedMarchSetup(state, pid) {
  const p = state.provinces?.[pid];
  const raw =
    (p && Array.isArray(p.lastMarchSetup) && p.lastMarchSetup.length > 0 && p.lastMarchSetup) ||
    (Array.isArray(state.savedMarchSetup) && state.savedMarchSetup.length > 0 && state.savedMarchSetup) ||
    [];
  return [0, 1, 2, 3, 4].map((i) => ({
    unitClass: normalizeUnitClass(raw[i]?.unitClass),
    leader: raw[i]?.leader || null,
  }));
}

export function saveMarchSetup(state, pid, configs) {
  const norm = [0, 1, 2, 3, 4].map((i) => ({
    unitClass: normalizeUnitClass(configs[i]?.unitClass),
    leader: configs[i]?.leader || null,
  }));
  state.savedMarchSetup = norm;
  if (state.provinces?.[pid]) {
    state.provinces[pid].lastMarchSetup = structuredClone(norm);
  }
}

export function checkEquipAvailabilityForClass(src, unitClass, count) {
  const meta = getUnitClassMeta(unitClass);
  const reqH = Math.ceil(count * meta.reqHorse);
  const reqG = Math.ceil(count * meta.reqGun);
  const reqC = Math.ceil(count * meta.reqCannon);
  return {
    reqH,
    reqG,
    reqC,
    ok:
      reqH <= (src.horses || 0) &&
      reqG <= (src.guns || 0) &&
      reqC <= (src.cannons || 0),
  };
}

// ------------------------------------------------------------
// 初期化＆ステート整合
// ------------------------------------------------------------
export function createInitialState() {
  const provinces = structuredClone(INITIAL_PROVINCES);
  const officers = structuredClone(INITIAL_OFFICER_DB);
  const daimyoStats = structuredClone(INITIAL_DAIMYO_STATS);
  const techs = structuredClone(INITIAL_FACTION_TECHS);
  const activeResearch = {};
  for (const fac of Object.keys(daimyoStats)) {
    activeResearch[fac] = null;
  }
  const shoseryoku = {};
  for (const sh of SHOSERYOKU_FACTIONS) {
    shoseryoku[sh.id] = { favor: sh.id === "sakai" ? 30 : 15, cooldown: 0 };
  }

  // Build empty highway fort nodes map for reference (only occupied nodes need storage)
  const state = {
    version: VERSION_LABEL,
    selectedPid: 9,
    selectedPlotIdx: null,
    selectedFortKey: null,
    mapViewMode: "military", // "military" | "town" | "economy"
    year: 1551,
    month: 1,
    day: 1,
    simPaused: true,
    simSpeed: 1,
    nextArmyId: 1,
    merchantPresent: true,
    riceRate: 1.0,
    weather: "晴れ",
    alliances: ["松平"],
    courtRankIdx: 0,
    prestigeBonus: 0,
    savedMarchSetup: [
      { unitClass: "足軽", leader: null },
      { unitClass: "足軽", leader: null },
      { unitClass: "足軽", leader: null },
      { unitClass: "足軽", leader: null },
      { unitClass: "足軽", leader: null },
    ],
    provinces,
    officers,
    daimyoStats,
    roadForts: {},
    techs,
    activeResearch,
    shoseryoku,
    armies: [],
    mapFx: [],
    mapCutin: null,
    tickerEvents: [
      { icon: "🏯", text: "1551年1月 織田信長、尾張・清洲城より出立（全28か国・267将）" },
      { icon: "🔧", text: "地図を拡大して城周囲の町並に直接建設・技術開発を進めよ" },
    ],
    logs: [
      "[1551年1月1日] 『信長の野望・革新』再現版開幕！全国1枚3Dマップ上に町並・櫓・軍団が息づく戦国の世へ。",
    ],
    gameOver: null,
  };
  return state;
}

export function ensureKakushinState(state) {
  if (!state || !state.provinces) return createInitialState();
  state.version = VERSION_LABEL;
  if (!state.roadForts) state.roadForts = {};
  if (!state.techs) state.techs = structuredClone(INITIAL_FACTION_TECHS);
  if (!state.activeResearch) state.activeResearch = {};
  if (!state.shoseryoku) {
    state.shoseryoku = {};
    for (const sh of SHOSERYOKU_FACTIONS) {
      state.shoseryoku[sh.id] = { favor: 15, cooldown: 0 };
    }
  }
  if (!Array.isArray(state.armies)) state.armies = [];
  if (!Array.isArray(state.mapFx)) state.mapFx = [];
  if (!state.savedMarchSetup) {
    state.savedMarchSetup = [0, 1, 2, 3, 4].map(() => ({ unitClass: "足軽", leader: null }));
  }
  if (typeof state.day !== "number") state.day = 1;
  if (typeof state.simPaused !== "boolean") state.simPaused = true;
  if (typeof state.simSpeed !== "number") state.simSpeed = 1;
  if (typeof state.weather !== "string") state.weather = "晴れ";

  for (const [pidStr, baseP] of Object.entries(INITIAL_PROVINCES)) {
    if (!state.provinces[pidStr]) {
      state.provinces[pidStr] = structuredClone(baseP);
    } else {
      const p = state.provinces[pidStr];
      p.center = structuredClone(baseP.center);
      p.poly = structuredClone(baseP.poly);
      p.adj = structuredClone(baseP.adj);
      p.townPlots = structuredClone(baseP.townPlots);
      p.isCoast = baseP.isCoast;
      p.castle = baseP.castle;
      p.name = baseP.name;
      if (!Array.isArray(p.townGrid) || p.townGrid.length !== 8) {
        p.townGrid = structuredClone(baseP.townGrid);
      }
      if (typeof p.horses !== "number") p.horses = 200;
      if (typeof p.guns !== "number") p.guns = 200;
      if (typeof p.cannons !== "number") p.cannons = 10;
      if (typeof p.autoManage !== "boolean") p.autoManage = false;
    }
  }
  for (const [name, baseO] of Object.entries(INITIAL_OFFICER_DB)) {
    if (!state.officers[name]) {
      state.officers[name] = structuredClone(baseO);
    } else if (!state.officers[name].apt) {
      state.officers[name].apt = structuredClone(baseO.apt);
      state.officers[name].art = baseO.art;
    }
  }
  return state;
}

export function appendLog(state, text) {
  state.logs.unshift(`[${state.year}年${state.month}月${state.day || 1}日] ${text}`);
  if (state.logs.length > 260) state.logs.length = 260;
}

export function pushTicker(state, icon, text) {
  if (!Array.isArray(state.tickerEvents)) state.tickerEvents = [];
  state.tickerEvents.unshift({ icon, text });
  if (state.tickerEvents.length > 16) state.tickerEvents.length = 16;
}

// ------------------------------------------------------------
// 町並生産計算（8区画リング上の隣接ボーナス＋技術補正）
// ------------------------------------------------------------
export function calcTownOutput(state, p) {
  const grid = p.townGrid || Array(8).fill(null);
  const fac = p.owner;
  let goldIncome = 0;
  let seasonRice = 0;
  let horsesProd = 0;
  let gunsProd = 0;
  let cannonsProd = 0;
  let autoRecruit = 0;
  let trainBonus = 0;
  let loyaltyBonus = 0;
  let cultureBonus = 0;
  let prestigeBonus = 0;
  const slotInfo = Array(8).fill(null);

  const nikisakuMult = hasTech(state, fac, "nikisaku") ? 1.32 : 1.0;
  const kenchiMult = hasTech(state, fac, "kenchi") ? 1.22 : 1.0;
  const rakuichiMult = hasTech(state, fac, "rakuichi") ? 1.38 : 1.0;
  const ranchTechMult = hasTech(state, fac, "ranch_exp") ? 1.35 : 1.0;
  const gunSmithMult = hasTech(state, fac, "gun_smith") ? 1.4 : 1.0;
  const cannonTechMult = hasTech(state, fac, "cannon") ? 1.5 : 1.0;
  const tekkosenMult = hasTech(state, fac, "tekkosen") ? 1.45 : 1.0;
  const nanbanMult = hasTech(state, fac, "nanban_tr") ? 1.45 : 1.0;

  for (let i = 0; i < 8; i++) {
    const slot = grid[i];
    if (!slot) continue;
    const meta = getFacilityMeta(slot.type);
    if (!meta) continue;
    const isBuilding = (slot.remDays || 0) > 0;
    const prev = grid[(i + 7) % 8];
    const next = grid[(i + 1) % 8];
    let adjCount = 0;
    if (prev && (prev.remDays || 0) <= 0 && meta.adjTarget.includes(prev.type)) adjCount++;
    if (next && (next.remDays || 0) <= 0 && meta.adjTarget.includes(next.type)) adjCount++;
    const synMult = 1.0 + adjCount * (meta.adjBonus || 0.2);
    const lv = slot.lv || 1;

    if (!isBuilding) {
      if (slot.type === "paddy") {
        seasonRice += Math.floor(210 * lv * synMult * nikisakuMult);
      } else if (slot.type === "field") {
        seasonRice += Math.floor(135 * lv * synMult * nikisakuMult);
        goldIncome += Math.floor(15 * lv);
      } else if (slot.type === "market") {
        goldIncome += Math.floor(72 * lv * synMult * rakuichiMult * kenchiMult);
      } else if (slot.type === "fishery") {
        goldIncome += Math.floor(55 * lv * synMult * tekkosenMult);
        seasonRice += Math.floor(110 * lv * synMult * tekkosenMult);
      } else if (slot.type === "barracks") {
        autoRecruit += Math.floor(42 * lv * synMult);
      } else if (slot.type === "dojo") {
        trainBonus += 3 * lv + (adjCount > 0 ? 1 : 0);
      } else if (slot.type === "ranch") {
        horsesProd += Math.floor(22 * lv * synMult * ranchTechMult);
      } else if (slot.type === "smith") {
        gunsProd += Math.floor(22 * lv * synMult * gunSmithMult);
        if (lv >= 2) cannonsProd += Math.floor(2.2 * (lv - 1) * synMult * cannonTechMult);
      } else if (slot.type === "temple") {
        loyaltyBonus += 2 * lv;
        cultureBonus += 2 * lv;
        prestigeBonus += 12 * lv;
      } else if (slot.type === "artisan") {
        goldIncome += Math.floor(38 * lv * synMult);
        cultureBonus += 2 * lv;
      } else if (slot.type === "nanban") {
        goldIncome += Math.floor(75 * lv * synMult * nanbanMult);
        gunsProd += Math.floor(15 * lv * synMult * nanbanMult);
        cannonsProd += Math.floor(3 * lv * synMult * nanbanMult);
        cultureBonus += 3 * lv;
      }
    }

    slotInfo[i] = {
      ...slot,
      meta,
      adjCount,
      synPct: Math.round((synMult - 1) * 100),
      isBuilding,
    };
  }

  return {
    goldIncome,
    seasonRice,
    horsesProd,
    gunsProd,
    cannonsProd,
    autoRecruit,
    trainBonus,
    loyaltyBonus,
    cultureBonus,
    prestigeBonus,
    slotInfo,
  };
}

export function calcMonthlyGoldNet(state, p) {
  const tOut = calcTownOutput(state, p);
  const kenchiMult = hasTech(state, p.owner, "kenchi") ? 1.22 : 1.0;
  const tekkosenMult = hasTech(state, p.owner, "tekkosen") ? 1.45 : 1.0;
  const baseTax = Math.floor(p.town * 0.25 * (1 + p.culture / 300) * kenchiMult);
  const portGold = Math.floor((p.port || 0) * 65 * tekkosenMult);
  const mineGold = (p.mine || 0) * 85;
  const shosBonus = p.owner === "織田" && (state.shoseryoku?.kuki?.favor || 0) >= 60 && p.isCoast ? 60 : 0;
  return baseTax + portGold + mineGold + shosBonus + tOut.goldIncome;
}

export function calcHarvest(state, p, mult = 2.6) {
  const tOut = calcTownOutput(state, p);
  const nikisakuMult = hasTech(state, p.owner, "nikisaku") ? 1.32 : 1.0;
  return Math.floor(p.kokudaka * mult * nikisakuMult) + Math.floor(tOut.seasonRice * (mult >= 2.0 ? 1.0 : 0.45));
}

export function calcOdaPrestige(state) {
  const odaLands = Object.values(state.provinces).filter((p) => p.owner === "織田");
  let s = 60 + odaLands.length * 35 + state.courtRankIdx * 45 + (state.prestigeBonus || 0);
  s += (state.techs?.["織田"]?.length || 0) * 35;
  if (hasTech(state, "織田", "kappan")) s += 180;
  if (state.provinces[2]?.owner === "織田") s += 150;
  for (const p of odaLands) {
    s += calcTownOutput(state, p).prestigeBonus + Math.floor(p.culture / 10);
  }
  return s;
}

export function getMaxCastleDef(state, p) {
  return Math.min(MAX_CASTLE, (p.max_def || 320) + (hasTech(state, p.owner, "ishigaki") ? 120 : 0));
}

export function getCastleTierInfo(def) {
  if (def >= 380) return { tier: 4, name: "巨城天守", upgCost: 0, nextDef: 600 };
  if (def >= 280) return { tier: 3, name: "平山城", upgCost: 1350, nextDef: 380 };
  if (def >= 180) return { tier: 2, name: "平城", upgCost: 780, nextDef: 280 };
  return { tier: 1, name: "砦", upgCost: 420, nextDef: 180 };
}

// ------------------------------------------------------------
// 町並建設・増築・撤去・街道防衛施設（全国マップ上で直接操作！）
// ------------------------------------------------------------
export function cmdStartTownBuild(state, pid, slotIdx, facType, officerName = null) {
  const p = state.provinces[pid];
  if (!p || p.owner !== "織田") return { ok: false, msg: "自領の城を選択してください。" };
  if (slotIdx < 0 || slotIdx >= 8) return { ok: false, msg: "無効な区画です。" };

  const existing = p.townGrid[slotIdx];
  if (existing && (existing.remDays || 0) > 0) {
    return { ok: false, msg: "この区画はすでに建設工事中です。" };
  }

  const targetType = existing ? existing.type : facType;
  const meta = getFacilityMeta(targetType);
  if (!meta) return { ok: false, msg: "施設が見つかりません。" };
  if (meta.needCoast && !p.isCoast) {
    return { ok: false, msg: `【${meta.name}】は海辺・港湾のある国にのみ建設できます。` };
  }
  const curLv = existing ? existing.lv || 1 : 0;
  if (curLv >= meta.maxLv) return { ok: false, msg: `${meta.name}はすでに最大Lv.${meta.maxLv}です。` };

  const cost = Math.floor(meta.costGold * (1 + curLv * 0.55));
  if (p.gold < cost) {
    return { ok: false, msg: `資金不足（必要: 金${cost.toLocaleString()} / 保有: 金${p.gold.toLocaleString()}）` };
  }

  // 自動で最高政道武将を選出
  let builder = officerName;
  if (!builder || !p.officers.includes(builder)) {
    builder = [...p.officers].sort((a, b) => getOffStat(state, b).政道 - getOffStat(state, a).政道)[0] || p.lord || "代官";
  }
  const pol = getOffStat(state, builder).政道 || 75;
  const days = Math.max(4, Math.round((meta.buildDays * (1 + curLv * 0.35)) / (0.65 + pol / 120)));

  p.gold -= cost;
  p.townGrid[slotIdx] = {
    type: targetType,
    lv: curLv + 1,
    remDays: days,
    totalDays: days,
    builder,
  };
  p.control = Math.min(100, (p.control ?? 68) + 3);
  const act = curLv === 0 ? "建設着手" : "増築着手";
  const msg = `${meta.icon} ${p.castle}城下に【${meta.name} Lv.${curLv + 1}】${act}！（担当:${builder} / 工期${days}日 / 金-${cost}）`;
  appendLog(state, msg);
  pushTicker(state, meta.icon, `${p.castle}で${meta.name}Lv.${curLv + 1}着工(${days}日)`);
  return { ok: true, msg };
}

export function cmdDemolishTownPlot(state, pid, slotIdx) {
  const p = state.provinces[pid];
  if (!p || p.owner !== "織田" || !p.townGrid[slotIdx]) {
    return { ok: false, msg: "撤去する施設がありません。" };
  }
  const meta = getFacilityMeta(p.townGrid[slotIdx].type);
  p.townGrid[slotIdx] = null;
  const msg = `${p.castle}城下の【${meta?.name || "施設"}】を撤去しました。`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdUpgradeKeep(state, pid) {
  const p = state.provinces[pid];
  if (!p || p.owner !== "織田") return { ok: false, msg: "自領の城を選択してください。" };
  const t = getCastleTierInfo(p.defense);
  if (t.tier >= 4) return { ok: false, msg: "すでに【巨城天守】です。" };
  if (p.gold < t.upgCost) return { ok: false, msg: `天守増築には金${t.upgCost}が必要です。` };
  p.gold -= t.upgCost;
  p.max_def = Math.max(p.max_def || 320, t.nextDef + 80);
  p.defense = Math.max(p.defense, t.nextDef);
  const nt = getCastleTierInfo(p.defense);
  const msg = `🏯 ${p.castle}を【${nt.name}】へ増築！（城壁${p.defense}）`;
  appendLog(state, msg);
  pushTicker(state, "🏯", `${p.castle}が${nt.name}へ増築！`);
  return { ok: true, msg };
}

export function cmdToggleAutoManage(state, pid) {
  const p = state.provinces[pid];
  if (!p || p.owner !== "織田") return { ok: false, msg: "自領の城のみ設定できます。" };
  p.autoManage = !p.autoManage;
  return { ok: true, msg: `${p.castle}の城下委任を【${p.autoManage ? "ON（城主自動開発）" : "OFF（手動）"}】にしました。` };
}

export function cmdBuildHighwayFort(state, pidA, pidB, fortType) {
  const key = getEdgeKey(pidA, pidB);
  const fMeta = getFortMeta(fortType);
  if (fMeta.reqTech && !hasTech(state, "織田", fMeta.reqTech)) {
    const tMeta = getTechMeta(fMeta.reqTech);
    return { ok: false, msg: `【${fMeta.name}】には技術【${tMeta?.name || fMeta.reqTech}】が必要です。` };
  }
  const pa = state.provinces[pidA];
  const pb = state.provinces[pidB];
  const payProv =
    pa?.owner === "織田" && pb?.owner === "織田"
      ? pa.gold >= pb.gold
        ? pa
        : pb
      : pa?.owner === "織田"
      ? pa
      : pb?.owner === "織田"
      ? pb
      : null;
  if (!payProv) return { ok: false, msg: "織田領につながる街道のみ築造できます。" };
  if (payProv.gold < fMeta.costGold) {
    return { ok: false, msg: `資金不足（必要: 金${fMeta.costGold} / ${payProv.castle}保有:${payProv.gold}）` };
  }
  payProv.gold -= fMeta.costGold;
  const [fx, fy] = getHighwayMidpoint(state, pidA, pidB);
  state.roadForts[key] = {
    key,
    a: Math.min(pidA, pidB),
    b: Math.max(pidA, pidB),
    x: fx,
    y: fy,
    owner: "織田",
    type: fortType,
    hp: fMeta.hp,
    maxHp: fMeta.hp,
    remDays: fMeta.buildDays,
    totalDays: fMeta.buildDays,
  };
  const msg = `${fMeta.icon} ${pa.name}―${pb.name}街道に【${fMeta.name}】を築造着手！（工期${fMeta.buildDays}日 / 金-${fMeta.costGold}）`;
  appendLog(state, msg);
  pushTicker(state, fMeta.icon, `${pa.name}―${pb.name}街道に${fMeta.name}着工`);
  return { ok: true, msg };
}

export function cmdDemolishHighwayFort(state, key) {
  const f = state.roadForts[key];
  if (!f || f.owner !== "織田") return { ok: false, msg: "撤去できる自領防衛施設がありません。" };
  delete state.roadForts[key];
  return { ok: true, msg: "街道上の防衛施設を撤去しました。" };
}

// ------------------------------------------------------------
// 内政・軍備・装備・人事・外交・諜報・商人・諸勢力コマンド
// ------------------------------------------------------------
export function cmdRecruit(state, pid, qty) {
  const p = state.provinces[pid];
  if (!p || p.owner !== "織田") return { ok: false, msg: "自領のみ募兵できます。" };
  const popLim = Math.max(0, Math.min(p.pop - 12000, Math.floor(p.pop / 6)));
  const maxQ = Math.min(p.gold, p.rice, popLim);
  if (qty < 1 || qty > maxQ) return { ok: false, msg: `金・兵糧・徴兵可能人口を確認してください（最大${maxQ}名）` };
  p.gold -= qty;
  p.rice -= qty;
  p.pop -= qty;
  const cur = p.ash || 0;
  p.tr = Math.floor((cur * p.tr + qty * 36) / (cur + qty));
  p.ash = cur + qty;
  p.loyalty = Math.max(10, p.loyalty - Math.min(18, Math.max(1, Math.floor(qty / 60))));
  const msg = `🛡 ${p.castle}にて兵士 ${qty.toLocaleString()}名 を募兵！（金-${qty}・糧-${qty}）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdBuyEquipment(state, pid, eqType, qty) {
  const p = state.provinces[pid];
  if (!p || p.owner !== "織田") return { ok: false, msg: "自領のみ調達できます。" };
  const nanbanDisc = hasTech(state, "織田", "nanban_tr") ? 1 : 0;
  const gunTechDisc = hasTech(state, "織田", "gun_smith") ? 1 : 0;
  const unitCost =
    eqType === "horses"
      ? 2
      : eqType === "guns"
      ? Math.max(2, 4 - gunTechDisc - nanbanDisc)
      : Math.max(14, 22 - nanbanDisc * 4);
  const label = eqType === "horses" ? "軍馬" : eqType === "guns" ? "鉄砲" : "大筒";
  const maxQty = Math.floor(p.gold / unitCost);
  if (qty < 1 || qty > maxQty) return { ok: false, msg: `資金不足（単価金${unitCost} / 最大${maxQty}）` };
  p.gold -= qty * unitCost;
  p[eqType] = (p[eqType] || 0) + qty;
  const msg = `⚒ ${p.castle}に【${label}】${qty}を緊急調達！（金-${qty * unitCost}）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdRepairCastle(state, pid) {
  const p = state.provinces[pid];
  const maxD = getMaxCastleDef(state, p);
  if (!p || p.owner !== "織田" || p.defense >= maxD) return { ok: false, msg: "修復の必要はありません。" };
  if (p.gold < 200) return { ok: false, msg: "金200が必要です。" };
  p.gold -= 200;
  const gain = hasTech(state, "織田", "ishigaki") ? 110 : 80;
  p.defense = Math.min(maxD, p.defense + gain);
  const msg = `🧱 ${p.castle}の城壁を修復（+${gain} → ${p.defense}/${maxD}）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdTrainProvince(state, pid) {
  const p = state.provinces[pid];
  if (!p || p.owner !== "織田" || p.tr >= 100) return { ok: false, msg: "訓練度はすでに最大です。" };
  if (p.rice < 200) return { ok: false, msg: "兵糧200が必要です。" };
  p.rice -= 200;
  const dojoBonus = (p.townGrid || []).filter((s) => s && s.type === "dojo" && (s.remDays || 0) <= 0).length * 4;
  const gain = 10 + dojoBonus;
  p.tr = Math.min(100, p.tr + gain);
  p.ar = Math.min(100, p.ar + 4);
  const msg = `⚔ ${p.castle}で軍事教練（訓練+${gain} → ${p.tr} / 武装+4）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdRecruitRonin(state, pid, roninName) {
  const p = state.provinces[pid];
  if (!p || p.owner !== "織田" || !p.ronin.includes(roninName)) return { ok: false, msg: "浪人が見つかりません。" };
  if (p.gold < 150) return { ok: false, msg: "支度金150が必要です。" };
  p.gold -= 150;
  p.ronin = p.ronin.filter((r) => r !== roninName);
  p.officers.push(roninName);
  const msg = `📜 ${p.name}にて名将【${roninName}】を登用！（金-150）`;
  appendLog(state, msg);
  pushTicker(state, "📜", `${roninName}が織田家に仕官！`);
  return { ok: true, msg };
}

export function cmdTransferOfficer(state, srcPid, dstPid, offName) {
  const src = state.provinces[srcPid];
  const dst = state.provinces[dstPid];
  if (!src || !dst || src.owner !== "織田" || dst.owner !== "織田") return { ok: false, msg: "自領同士を選択してください。" };
  if (src.officers.length <= 1) return { ok: false, msg: "城に最低1名残す必要があります。" };
  if (!src.officers.includes(offName)) return { ok: false, msg: "武将が見当たりません。" };
  src.officers = src.officers.filter((o) => o !== offName);
  if (src.lord === offName) src.lord = src.officers[0];
  dst.officers.push(offName);
  const msg = `👤 ${offName}が${src.castle}→${dst.castle}へ着任`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdAppointLord(state, pid, offName) {
  const p = state.provinces[pid];
  if (!p || p.owner !== "織田" || !p.officers.includes(offName)) return { ok: false, msg: "無効な武将です。" };
  p.lord = offName;
  appendLog(state, `🏯 ${p.castle}城主に${offName}を任命`);
  return { ok: true, msg: `${p.castle}の城主に【${offName}】を任命しました。` };
}

export function cmdMerchant(state, pid, action, amount = 0) {
  const p = state.provinces[pid];
  if (!state.merchantPresent || !p || p.owner !== "織田") return { ok: false, msg: "商人不在です。" };
  const disc = hasTech(state, "織田", "rakuichi") ? 0.85 : 1.0;
  if (action === "buy_rice") {
    const rate = Math.max(0.45, state.riceRate * disc);
    const cost = Math.floor(amount * rate);
    if (amount < 10 || p.gold < cost) return { ok: false, msg: "資金が不足しています。" };
    p.gold -= cost;
    p.rice += amount;
    return { ok: true, msg: `⚖ 兵糧 ${amount}石を購入（金-${cost}）` };
  }
  if (action === "sell_rice") {
    if (amount < 10 || p.rice < amount) return { ok: false, msg: "兵糧が不足しています。" };
    const gain = Math.floor(amount * state.riceRate * (hasTech(state, "織田", "rakuichi") ? 1.02 : 0.88));
    p.rice -= amount;
    p.gold += gain;
    return { ok: true, msg: `⚖ 兵糧 ${amount}石を売却（金+${gain}）` };
  }
  if (action === "buy_tea") {
    if (p.gold < 300) return { ok: false, msg: "金300が必要です。" };
    p.gold -= 300;
    p.culture = Math.min(p.max_cul || 120, p.culture + 12);
    p.loyalty = Math.min(100, p.loyalty + 8);
    state.prestigeBonus += 15;
    return { ok: true, msg: `🍵 名物茶器を購入（文化+12 / 民忠+8 / 威信+15）` };
  }
  return { ok: false, msg: "不明な取引です。" };
}

export function cmdAlliance(state, targetPid) {
  const p = state.provinces[targetPid];
  if (!p || p.owner === "織田" || state.alliances.includes(p.owner)) return { ok: false, msg: "すでに自領または同盟済みです。" };
  const richest = Object.values(state.provinces).filter((x) => x.owner === "織田").sort((a, b) => b.gold - a.gold)[0];
  if (!richest || richest.gold < 550) return { ok: false, msg: "使者資金（金550）が必要です。" };
  richest.gold -= 550;
  const prob = Math.min(0.88, 0.52 + state.courtRankIdx * 0.05 + (hasTech(state, "織田", "kappan") ? 0.1 : 0));
  if (Math.random() < prob) {
    state.alliances.push(p.owner);
    const msg = `🤝 ${p.owner}家（${p.daimyo}）と同盟を締結！`;
    appendLog(state, msg);
    pushTicker(state, "🤝", `${p.owner}家と同盟締結`);
    return { ok: true, msg };
  }
  return { ok: true, msg: `${p.daimyo}に同盟を拒絶されました…（金-550）` };
}

export function cmdBreakAlliance(state, owner) {
  state.alliances = state.alliances.filter((x) => x !== owner);
  appendLog(state, `📜 ${owner}家との同盟を破棄`);
  return { ok: true, msg: `${owner}家との同盟を破棄しました。` };
}

export function cmdThreat(state, targetPid) {
  const p = state.provinces[targetPid];
  if (!p || p.owner === "織田") return { ok: false, msg: "敵領を選択してください。" };
  const tLands = Object.values(state.provinces).filter((x) => x.owner === p.owner);
  if (tLands.length >= 2) return { ok: true, msg: `${p.owner}家は残り${tLands.length}国あり、勧告を一蹴しました。` };
  const odaTot = Object.values(state.provinces).filter((x) => x.owner === "織田").reduce((a, x) => a + x.ash, 0);
  if (odaTot >= Math.max(2500, p.ash * 3.2) && Math.random() < 0.55) {
    const oldOffs = [...p.officers];
    p.owner = "織田";
    p.daimyo = state.daimyoStats["織田"].名前;
    p.officers = oldOffs.length > 0 ? oldOffs : ["織田城代"];
    p.lord = p.officers[0];
    const msg = `🏳 降伏勧告成功！${p.castle}が開城し織田領となりました！`;
    appendLog(state, msg);
    pushTicker(state, "🏳", `${p.castle}が降伏開城！`);
    return { ok: true, msg };
  }
  return { ok: true, msg: `${p.daimyo}は徹底抗戦を宣言しました。` };
}

export function cmdNinja(state, targetPid, kind) {
  const p = state.provinces[targetPid];
  if (!p || p.owner === "織田") return { ok: false, msg: "敵領を選択してください。" };
  const richest = Object.values(state.provinces).filter((x) => x.owner === "織田").sort((a, b) => b.gold - a.gold)[0];
  if (!richest || richest.gold < 180) return { ok: false, msg: "工作資金（金180）が必要です。" };
  richest.gold -= 180;
  const bonus = (hasTech(state, "織田", "shinobi") ? 0.25 : 0) + ((state.shoseryoku?.iga?.favor || 0) >= 60 ? 0.15 : 0);
  if (kind === "arson") {
    if (Math.random() < 0.58 + bonus) {
      const lr = randInt(350, 750);
      const ld = randInt(25, 55);
      p.rice = Math.max(0, p.rice - lr);
      p.defense = Math.max(0, p.defense - ld);
      const msg = `🔥 ${p.castle}の焼討成功！兵糧-${lr}・城壁-${ld}`;
      appendLog(state, msg);
      return { ok: true, msg };
    }
    return { ok: true, msg: "忍び工作は発見され失敗しました。" };
  }
  if (kind === "pull") {
    const pullable = p.officers.filter((o) => o !== p.daimyo);
    if (pullable.length === 0) return { ok: false, msg: "引き抜ける配下武将がいません。" };
    if (Math.random() < 0.38 + bonus) {
      const tgt = randChoice(pullable);
      p.officers = p.officers.filter((o) => o !== tgt);
      richest.officers.push(tgt);
      const msg = `🕵 引抜成功！${p.owner}家の【${tgt}】が織田家へ寝返りました！`;
      appendLog(state, msg);
      pushTicker(state, "🕵", `${tgt}を引き抜き成功！`);
      return { ok: true, msg };
    }
    return { ok: true, msg: "調略工作は敵方に阻まれ失敗しました。" };
  }
  if (Math.random() < 0.65 + bonus) {
    p.loyalty = Math.max(5, p.loyalty - 25);
    return { ok: true, msg: `🗣 ${p.castle}へ流言成功！（民忠-25 → ${p.loyalty}）` };
  }
  return { ok: true, msg: "流言工作は鎮静化されました。" };
}

export function cmdCourtDonation(state) {
  if (state.courtRankIdx >= COURT_RANKS.length - 1) return { ok: false, msg: "すでに最高官位です。" };
  const reqGold = 600 + state.courtRankIdx * 350;
  const richest = Object.values(state.provinces).filter((x) => x.owner === "織田").sort((a, b) => b.gold - a.gold)[0];
  if (!richest || richest.gold < reqGold) return { ok: false, msg: `最大国庫に金${reqGold}が必要です。` };
  richest.gold -= reqGold;
  state.courtRankIdx += 1;
  const rk = COURT_RANKS[state.courtRankIdx];
  const msg = `👑 朝廷献金により【${rk.title}】に叙任！（金-${reqGold}）`;
  appendLog(state, msg);
  pushTicker(state, "👑", `${rk.title}に叙任`);
  return { ok: true, msg };
}

// ------------------------------------------------------------
// 『革新』諸勢力（協定・援軍・物資支援）
// ------------------------------------------------------------
export function cmdNegotiateShoseryoku(state, shId) {
  const meta = SHOSERYOKU_FACTIONS.find((s) => s.id === shId);
  if (!meta) return { ok: false, msg: "勢力が見つかりません。" };
  const richest = Object.values(state.provinces).filter((x) => x.owner === "織田").sort((a, b) => b.gold - a.gold)[0];
  if (!richest || richest.gold < 350) return { ok: false, msg: "協定資金（金350）が不足しています。" };
  richest.gold -= 350;
  const sh = state.shoseryoku[shId];
  const gain = 26 + (hasTech(state, "織田", "kappan") ? 10 : 0);
  sh.favor = Math.min(100, sh.favor + gain);
  const msg = `${meta.icon} 【${meta.name}】と協定交渉！友好度+${gain} → ${sh.favor}/100`;
  appendLog(state, msg);
  pushTicker(state, meta.icon, `${meta.name}友好${sh.favor}`);
  return { ok: true, msg };
}

export function cmdRequestShoseryokuSupport(state, shId, mode) {
  const meta = SHOSERYOKU_FACTIONS.find((s) => s.id === shId);
  const sh = state.shoseryoku[shId];
  if (!meta || !sh) return { ok: false, msg: "勢力不明。" };
  if (sh.cooldown > 0) return { ok: false, msg: `あと${sh.cooldown}日後に再び要請可能です。` };

  if (mode === "reinforce") {
    if (sh.favor < 50) return { ok: false, msg: "援軍要請には友好度50以上が必要です。" };
    const originP = state.provinces[meta.pid];
    // Find adjacent enemy province to Oda (prefer near origin)
    const odaAdjs = [];
    for (const [idS, p] of Object.entries(state.provinces)) {
      if (p.owner !== "織田" && !state.alliances.includes(p.owner)) {
        const nearOda = p.adj.find((a) => state.provinces[a]?.owner === "織田");
        if (nearOda) odaAdjs.push({ src: Number(nearOda), dst: Number(idS) });
      }
    }
    if (odaAdjs.length === 0) return { ok: false, msg: "出撃対象の敵領が見つかりません。" };
    const pick = randChoice(odaAdjs);
    const dstP = state.provinces[pick.dst];
    const uCls = meta.type.includes("鉄砲") ? "鉄砲" : meta.type.includes("忍者") ? "弓隊" : "足軽";
    const allyArmy = {
      id: state.nextArmyId++,
      owner: "織田",
      daimyo: meta.name,
      kind: "combat",
      isShoseryoku: true,
      shName: meta.name,
      srcPid: pick.src,
      dstPid: pick.dst,
      progress: 0.06,
      speedPerDay: 0.17,
      units: [{ leader: `${meta.name}頭領`, unitClass: uCls, count: 650, maxCount: 650, horses: 0, guns: uCls === "鉄砲" ? 650 : 0, cannons: 0, gauge: 40, art: uCls === "鉄砲" ? "鉄砲乱射" : "奇襲混乱" }],
      marchingLeaders: [],
      initialTroops: 650,
      carGold: 0,
      carRice: 800,
      tr: 88,
      ar: 88,
      status: "marching",
      combatTargetId: null,
    };
    state.armies.push(allyArmy);
    state.simPaused = false;
    sh.favor = Math.max(0, sh.favor - 18);
    sh.cooldown = 45;
    const msg = `${meta.icon} 【${meta.name}】の援軍650名（${uCls}）が【${dstP.castle}】へ出陣しました！`;
    appendLog(state, msg);
    pushTicker(state, meta.icon, `${meta.name}援軍が${dstP.castle}へ進軍！`);
    return { ok: true, msg };
  }

  // 物資支援
  if (sh.favor < 80) return { ok: false, msg: "物資献上には友好度80以上が必要です。" };
  const targetP = state.provinces[state.selectedPid]?.owner === "織田"
    ? state.provinces[state.selectedPid]
    : Object.values(state.provinces).find((x) => x.owner === "織田");
  if (!targetP) return { ok: false, msg: "受取領国がありません。" };
  let rewardTxt = "";
  if (meta.id === "saika" || meta.id === "sakai") {
    targetP.guns += 220;
    targetP.cannons += 8;
    targetP.gold += 500;
    rewardTxt = "鉄砲+220・大筒+8・金+500";
  } else if (meta.id === "negoro") {
    targetP.rice += 1800;
    targetP.guns += 120;
    rewardTxt = "兵糧+1800・鉄砲+120";
  } else if (meta.id === "hiei") {
    if (state.activeResearch?.["織田"]) {
      state.activeResearch["織田"].remDays = Math.max(1, state.activeResearch["織田"].remDays - 14);
      rewardTxt = "技術研究を14日短縮！";
    } else {
      targetP.culture += 15;
      rewardTxt = "文化+15・威信+40";
    }
    state.prestigeBonus += 40;
  } else {
    targetP.horses += 220;
    targetP.gold += 450;
    rewardTxt = "軍馬+220・金+450";
  }
  sh.favor = Math.max(0, sh.favor - 22);
  sh.cooldown = 40;
  const msg = `${meta.icon} 【${meta.name}】より支援到着！${targetP.castle}に ${rewardTxt}`;
  appendLog(state, msg);
  return { ok: true, msg };
}

// ------------------------------------------------------------
// リアルタイム全国マップ上の軍団出陣（攻撃隊・輸送隊）
// ------------------------------------------------------------
export function dispatchCombatArmy(state, srcPid, dstPid, unitConfigs, cg, cr) {
  const src = state.provinces[srcPid];
  const dst = state.provinces[dstPid];
  if (!src || !dst || src.owner !== "織田") return { ok: false, msg: "自領から出陣してください。" };
  if (!src.adj.includes(dstPid)) return { ok: false, msg: "街道が直結していません。" };
  if (state.alliances.includes(dst.owner)) return { ok: false, msg: `${dst.owner}家とは同盟中です。` };
  if (src.officers.length <= 1) return { ok: false, msg: "留守居役を含め2名以上の武将が必要です。" };

  let tot = 0, reqH = 0, reqG = 0, reqC = 0;
  const validUnits = [];
  const normalizedSave = [];

  for (let i = 0; i < 5; i++) {
    const cfg = unitConfigs[i] || { unitClass: "足軽", count: 0, leader: src.officers[0] };
    const uClass = normalizeUnitClass(cfg.unitClass);
    const cnt = Math.max(0, Number(cfg.count) || 0);
    normalizedSave.push({ unitClass: uClass, leader: cfg.leader });
    if (cnt === 0) continue;
    const eq = checkEquipAvailabilityForClass(src, uClass, cnt);
    tot += cnt;
    reqH += eq.reqH;
    reqG += eq.reqG;
    reqC += eq.reqC;
    const st = getOffStat(state, cfg.leader);
    validUnits.push({
      leader: cfg.leader,
      unitClass: uClass,
      count: cnt,
      maxCount: cnt,
      horses: eq.reqH,
      guns: eq.reqG,
      cannons: eq.reqC,
      gauge: 35,
      art: st.art || "槍衾",
    });
  }

  saveMarchSetup(state, srcPid, normalizedSave);

  if (validUnits.length === 0 || tot <= 0) return { ok: false, msg: "1兵以上出陣させてください。" };
  if (tot >= src.ash) return { ok: false, msg: "城の留守居兵を最低1名残してください。" };
  if (reqH > src.horses || reqG > src.guns || reqC > src.cannons) {
    return { ok: false, msg: `装備不足（要: 馬${reqH}/銃${reqG}/筒${reqC}）。不足隊は足軽にしてください。` };
  }
  if (cr < Math.floor(tot * 0.4) || cg < 0 || cg > src.gold || cr > src.rice) {
    return { ok: false, msg: `携行兵糧（兵数の40%以上）または金を確認してください。` };
  }

  // 出陣武将（最低1名は残留）
  let leaders = [...new Set(validUnits.map((u) => u.leader))];
  if (leaders.length >= src.officers.length) {
    leaders = leaders.slice(0, -1);
    for (const u of validUnits) {
      if (!leaders.includes(u.leader)) u.leader = leaders[0];
    }
  }
  src.officers = src.officers.filter((o) => !leaders.includes(o));
  if (!src.officers.includes(src.lord)) src.lord = src.officers[0];

  src.ash -= tot;
  src.horses -= reqH;
  src.guns -= reqG;
  src.cannons -= reqC;
  src.gold -= cg;
  src.rice -= cr;

  const warajiM = hasTech(state, "織田", "waraji") ? 1.18 : 1.0;
  const teitetsuM = hasTech(state, "織田", "teitetsu") ? 1.22 : 1.0;
  const avgSpd =
    validUnits.reduce((acc, u) => {
      const m = getUnitClassMeta(u.unitClass);
      const tM = u.unitClass === "足軽" || u.unitClass === "弓隊" ? warajiM : u.unitClass === "騎馬" || u.unitClass === "鉄騎" ? teitetsuM : 1.0;
      return acc + m.speed * tM;
    }, 0) / validUnits.length;

  const army = {
    id: state.nextArmyId++,
    owner: "織田",
    daimyo: state.daimyoStats["織田"].名前,
    kind: "combat",
    srcPid,
    dstPid,
    progress: 0.04,
    speedPerDay: avgSpd,
    units: validUnits,
    marchingLeaders: leaders,
    initialTroops: tot,
    carGold: cg,
    carRice: cr,
    tr: src.tr,
    ar: src.ar,
    status: "marching",
    combatTargetId: null,
    targetFortKey: null,
  };
  state.armies.push(army);
  state.simPaused = false;
  const msg = `🚩 織田軍（${validUnits[0].leader}隊 ${tot.toLocaleString()}名）が${src.castle}→${dst.castle}へ進軍！`;
  appendLog(state, msg);
  pushTicker(state, "🚩", `${validUnits[0].leader}隊(${tot}名)出陣`);
  return { ok: true, msg };
}

export function dispatchTransportArmy(state, srcPid, dstPid, troops, horses, guns, cannons, gold, rice) {
  const src = state.provinces[srcPid];
  const dst = state.provinces[dstPid];
  if (!src || !dst || src.owner !== "織田" || dst.owner !== "織田") return { ok: false, msg: "隣接自領同士を選んでください。" };
  if (!src.adj.includes(dstPid)) return { ok: false, msg: "街道が直結していません。" };
  if (troops >= src.ash || horses > src.horses || guns > src.guns || cannons > src.cannons || gold > src.gold || rice > src.rice) {
    return { ok: false, msg: "輸送数量が保有量を超えています。" };
  }
  if (troops + horses + guns + cannons + gold + rice <= 0) return { ok: false, msg: "輸送物資を入力してください。" };

  src.ash -= troops;
  src.horses -= horses;
  src.guns -= guns;
  src.cannons -= cannons;
  src.gold -= gold;
  src.rice -= rice;

  state.armies.push({
    id: state.nextArmyId++,
    owner: "織田",
    daimyo: "輸送隊",
    kind: "transport",
    srcPid,
    dstPid,
    progress: 0.05,
    speedPerDay: 0.21,
    units: [],
    marchingLeaders: [],
    carTroops: troops,
    carHorses: horses,
    carGuns: guns,
    carCannons: cannons,
    carGold: gold,
    carRice: rice,
    status: "marching",
    combatTargetId: null,
  });
  state.simPaused = false;
  const msg = `📦 輸送隊が${src.castle}→${dst.castle}へ出発（兵${troops}/馬${horses}/銃${guns}/筒${cannons}/金${gold}/米${rice}）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdOrderArmyRetreat(state, armyId) {
  const a = state.armies.find((x) => x.id === armyId && x.owner === "織田");
  if (!a || a.status === "retreating") return { ok: false, msg: "帰還命令を出せません。" };
  const tmp = a.srcPid;
  a.srcPid = a.dstPid;
  a.dstPid = tmp;
  a.progress = Math.max(0.05, 1.0 - a.progress);
  a.status = "retreating";
  a.combatTargetId = null;
  a.targetFortKey = null;
  appendLog(state, `↩ 軍団に帰還命令（${state.provinces[a.dstPid]?.castle}へ撤収中）`);
  return { ok: true, msg: "軍団に帰還命令を発令しました。" };
}

export function getArmyTotalTroops(army) {
  if (army.kind === "transport") return army.carTroops || 0;
  return (army.units || []).reduce((acc, u) => acc + Math.max(0, u.count), 0);
}

export function getArmyMapCoords(state, army) {
  const src = state.provinces[army.srcPid];
  const dst = state.provinces[army.dstPid];
  if (!src || !dst) return [640, 512];
  const [x1, y1] = src.center;
  const [x2, y2] = dst.center;
  if (army.status === "besieging") {
    const ang = Math.atan2(y1 - y2, x1 - x2);
    return [x2 + Math.cos(ang) * 28, y2 + Math.sin(ang) * 28];
  }
  const t = Math.max(0, Math.min(1, army.progress || 0));
  const [mx, my] = getHighwayControlPoint(state, army.srcPid, army.dstPid);
  return [
    (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2,
    (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2,
  ];
}

function getUnitMatchup(attCls, defCls) {
  const isCav = (c) => c === "騎馬" || c === "鉄騎";
  const isGun = (c) => c === "鉄砲" || c === "鉄騎" || c === "弓隊";
  if (isCav(attCls) && isGun(defCls)) return 1.28;
  if (isGun(attCls) && defCls === "足軽") return 1.28;
  if (attCls === "足軽" && isCav(defCls)) return 1.28;
  if (isGun(attCls) && isCav(defCls)) return 0.85;
  if (attCls === "足軽" && isGun(defCls)) return 0.85;
  if (isCav(attCls) && defCls === "足軽") return 0.85;
  return 1.0;
}

// ------------------------------------------------------------
// 1日（デイリー）進行シミュレーション（革新・リアルタイム進行！）
// ------------------------------------------------------------
export function stepCampaignDay(state) {
  ensureKakushinState(state);
  if (state.gameOver) return { monthEnded: false };

  state.mapFx = [];
  state.mapCutin = null;
  const season = getSeasonInfo(state.month);

  // 天候変化（週1程度）
  if (state.day % 7 === 0) {
    const r = Math.random();
    state.weather = season.id === "winter" && r < 0.35 ? "雪" : r < 0.22 ? "雨" : r < 0.32 ? "濃霧" : "晴れ";
  }

  // 諸勢力クールダウン減衰
  for (const sh of Object.values(state.shoseryoku || {})) {
    if (sh.cooldown > 0) sh.cooldown -= 1;
  }

  // 1. 全28か国の町並施設 建設カウントダウン
  for (const p of Object.values(state.provinces)) {
    for (let i = 0; i < 8; i++) {
      const slot = p.townGrid[i];
      if (slot && (slot.remDays || 0) > 0) {
        slot.remDays -= 1;
        if (slot.remDays <= 0) {
          slot.remDays = 0;
          const meta = getFacilityMeta(slot.type);
          if (p.owner === "織田") {
            if (slot.builder) addOfficerMerit(state, slot.builder, 25);
            appendLog(state, `🔨 ${p.castle}城下の【${meta?.name} Lv.${slot.lv}】が完成しました！`);
            pushTicker(state, meta?.icon || "🔨", `${p.castle}:${meta?.name}Lv.${slot.lv}完成`);
          }
        }
      }
    }
  }

  // 2. 街道上の防衛施設（櫓・支城砦）建設カウントダウン
  for (const fort of Object.values(state.roadForts)) {
    if ((fort.remDays || 0) > 0) {
      fort.remDays -= 1;
      if (fort.remDays <= 0) {
        fort.remDays = 0;
        const fm = getFortMeta(fort.type);
        if (fort.owner === "織田") {
          appendLog(state, `${fm.icon} 街道防衛施設【${fm.name}】が完成！`);
          pushTicker(state, fm.icon, `街道に${fm.name}完成！`);
        }
      }
    }
  }

  // 3. 技術研究カウントダウン（織田＋全AI大名家）
  for (const [fac, res] of Object.entries(state.activeResearch)) {
    if (!res) continue;
    res.remDays -= 1;
    if (res.remDays <= 0) {
      if (!state.techs[fac]) state.techs[fac] = [];
      if (!state.techs[fac].includes(res.techId)) state.techs[fac].push(res.techId);
      const tMeta = getTechMeta(res.techId);
      state.activeResearch[fac] = null;
      if (res.techId === "ishigaki") {
        for (const p of Object.values(state.provinces)) {
          if (p.owner === fac) p.defense = Math.min(getMaxCastleDef(state, p), p.defense + 80);
        }
      }
      if (fac === "織田") {
        for (const o of res.officers || []) addOfficerMerit(state, o, 60);
        appendLog(state, `🎉【技術獲得！】織田家が【${tMeta?.name}】を習得！（${tMeta?.desc}）`);
        pushTicker(state, tMeta?.icon || "🔬", `技術【${tMeta?.name}】習得完了！`);
      } else {
        appendLog(state, `📜 ${fac}家が技術【${tMeta?.name}】を開発しました。`);
      }
    }
  }

  // 4. 街道上の軍団同士の遭遇判定（野戦開始）
  const combatArmies = state.armies.filter((a) => a.kind !== "transport" && getArmyTotalTroops(a) > 0);
  for (let i = 0; i < combatArmies.length; i++) {
    const a = combatArmies[i];
    for (let j = i + 1; j < combatArmies.length; j++) {
      const b = combatArmies[j];
      if (a.owner === b.owner) continue;
      if (
        (a.owner === "織田" && state.alliances.includes(b.owner)) ||
        (b.owner === "織田" && state.alliances.includes(a.owner))
      ) continue;
      const opp = a.srcPid === b.dstPid && a.dstPid === b.srcPid;
      const same = a.srcPid === b.srcPid && a.dstPid === b.dstPid;
      if ((opp && a.progress + b.progress >= 0.86) || (same && Math.abs(a.progress - b.progress) <= 0.14)) {
        a.status = "fighting_field";
        b.status = "fighting_field";
        a.combatTargetId = b.id;
        b.combatTargetId = a.id;
      }
    }
  }

  // 5. 街道上の各軍団の移動・櫓自動迎撃・野戦・攻城
  const donePairs = new Set();
  for (const army of [...state.armies]) {
    if (army.kind === "transport") {
      army.progress = Math.min(1.0, army.progress + army.speedPerDay * season.speedMult);
      if (army.progress >= 1.0) {
        const dst = state.provinces[army.dstPid];
        if (dst && dst.owner === army.owner) {
          dst.ash += army.carTroops || 0;
          dst.horses += army.carHorses || 0;
          dst.guns += army.carGuns || 0;
          dst.cannons += army.carCannons || 0;
          dst.gold += army.carGold || 0;
          dst.rice += army.carRice || 0;
          if (army.owner === "織田") {
            appendLog(state, `📦 輸送隊が${dst.castle}に到着（兵+${army.carTroops}/馬+${army.carHorses}/銃+${army.carGuns}/金+${army.carGold}/米+${army.carRice}）`);
          }
        }
        army.carTroops = -1;
      }
      continue;
    }

    if (getArmyTotalTroops(army) <= 0) continue;

    // 兵糧消費
    const eat = Math.max(1, Math.floor(getArmyTotalTroops(army) / 480));
    army.carRice = Math.max(0, (army.carRice || 0) - eat);

    // 街道の櫓・支城砦の自動迎撃
    const edgeKey = getEdgeKey(army.srcPid, army.dstPid);
    const fort = state.roadForts[edgeKey];
    if (fort && (fort.remDays || 0) <= 0 && fort.owner !== army.owner && army.progress >= 0.36 && army.progress <= 0.64) {
      const hostile =
        !(army.owner === "織田" && state.alliances.includes(fort.owner)) &&
        !(fort.owner === "織田" && state.alliances.includes(army.owner));
      if (hostile) {
        const fMeta = getFortMeta(fort.type);
        const kMult = fort.type === "cannon_tower" && hasTech(state, fort.owner, "kunikuzushi") ? 1.45 : 1.0;
        const dmg = Math.max(10, Math.floor(fMeta.atk * kMult * randUniform(0.85, 1.2)));
        applyArmyDmg(army, dmg);
        state.mapFx.push({ x: fort.x, y: fort.y - 14, text: `${fMeta.icon}-${dmg}`, color: "#fb923c" });
        // 支城砦は敵軍を足止め＋敵から反撃を受ける
        if (fort.type === "sub_castle") {
          const fortDmg = Math.max(8, Math.floor(getArmyTotalTroops(army) / 38));
          fort.hp -= fortDmg;
          if (fort.hp <= 0) {
            appendLog(state, `💥 ${army.owner}軍が街道の【支城砦】を破壊！`);
            delete state.roadForts[edgeKey];
          } else {
            continue; // 足止め中
          }
        }
      }
    }

    if (army.status === "fighting_field") {
      const opp = state.armies.find((x) => x.id === army.combatTargetId && x.kind !== "transport" && getArmyTotalTroops(x) > 0);
      if (!opp) {
        army.status = "marching";
        army.combatTargetId = null;
        continue;
      }
      const pk = getEdgeKey(army.id, opp.id);
      if (!donePairs.has(pk)) {
        donePairs.add(pk);
        resolveFieldBattleTick(state, army, opp);
      }
      continue;
    }

    if (army.status === "besieging") {
      resolveSiegeTick(state, army);
      continue;
    }

    // 進軍
    army.progress = Math.min(1.0, army.progress + (army.speedPerDay || 0.14) * season.speedMult);
    if (army.progress >= 1.0) {
      const dst = state.provinces[army.dstPid];
      if (!dst) {
        army.units = [];
        continue;
      }
      if (dst.owner === army.owner) {
        mergeArmyIntoProvince(state, army, dst);
        army.units = [];
      } else {
        army.status = "besieging";
        const msg = `🔥 ${army.owner}軍(${getArmyTotalTroops(army)}名)が【${dst.castle}】を包囲！`;
        appendLog(state, msg);
        pushTicker(state, "🔥", `${army.owner}軍が${dst.castle}を包囲`);
      }
    }
  }

  // 不要軍団を削除
  state.armies = state.armies.filter((a) => (a.kind === "transport" ? (a.carTroops ?? 0) >= 0 : getArmyTotalTroops(a) > 0));

  // 6. 6日ごとのAI戦略パルス
  if (state.day % 6 === 0) {
    runAiKakushinPulse(state);
  }

  // 7. 日付進行＆月末決算
  state.day += 1;
  if (state.day > DAYS_PER_MONTH) {
    const reports = settleMonthEnd(state);
    checkVictory(state);
    return { monthEnded: true, reports };
  }
  checkVictory(state);
  return { monthEnded: false };
}

function resolveFieldBattleTick(state, a, b) {
  const [fxX, fxY] = getArmyMapCoords(state, a);
  const rainPenaltyGun = (fac) =>
    state.weather === "雨" || state.weather === "雪" ? (hasTech(state, fac, "sandan") ? 0.8 : 0.6) : 1.0;

  const strike = (att, dfn) => {
    let totalDmg = 0;
    const triggered = [];
    for (const u of att.units) {
      if (u.count <= 0) continue;
      const meta = getUnitClassMeta(u.unitClass);
      const st = getOffStat(state, u.leader);
      const aptM = getAptitudeMult(st.apt?.[meta.aptKey] || "B");
      const dfnFront = dfn.units.find((x) => x.count > 0) || dfn.units[0];
      const matchM = dfnFront ? getUnitMatchup(u.unitClass, dfnFront.unitClass) : 1.0;

      // Tech boosts
      let techM = 1.0;
      if (u.unitClass === "足軽" && hasTech(state, att.owner, "sangenyari")) techM *= 1.22;
      if (u.unitClass === "足軽" && dfnFront?.unitClass === "騎馬" && hasTech(state, att.owner, "yaribusuma")) techM *= 1.3;
      if ((u.unitClass === "騎馬" || u.unitClass === "鉄騎") && hasTech(state, att.owner, "gunshin")) techM *= 1.28;
      if ((u.unitClass === "弓隊" || u.unitClass === "鉄砲") && hasTech(state, att.owner, "hayago")) techM *= 1.2;
      if (u.unitClass === "鉄騎" && hasTech(state, att.owner, "bajozutsu")) techM *= 1.3;
      if (u.unitClass === "大筒" && hasTech(state, att.owner, "kunikuzushi")) techM *= 1.45;
      if (u.unitClass === "鉄砲" || u.unitClass === "鉄騎") techM *= rainPenaltyGun(att.owner);

      // Def tech reduction
      let defRed = 1.0;
      if (dfnFront?.unitClass === "足軽" && hasTech(state, dfn.owner, "tosei_gusoku")) defRed = 0.75;

      // 闘志ゲージ蓄積（革新名物！）
      const gAdd = 25 + (hasTech(state, att.owner, "gunshin") ? 6 : 0) + (aptM >= 1.2 ? 6 : 0);
      u.gauge = Math.min(100, (u.gauge || 0) + gAdd);
      let artM = 1.0;
      if (u.gauge >= 100) {
        u.gauge = 0;
        artM = 1.55;
        if ((u.unitClass === "騎馬" || u.unitClass === "鉄騎") && hasTech(state, att.owner, "akazonae")) artM *= 1.32;
        if ((u.unitClass === "鉄砲" || u.unitClass === "鉄騎") && hasTech(state, att.owner, "sandan")) artM *= 1.38;
        triggered.push({ leader: u.leader, art: u.art || "槍衾" });
      }

      const raw = u.count * 0.16 * meta.fieldMult * matchM * aptM * techM * artM * defRed * ((st.統率 + st.武勇) / 165);
      totalDmg += Math.max(8, Math.floor(raw + randInt(5, 14)));
    }

    // 戦法連携ボーナス（同一戦闘で2部隊以上同時発動！）
    let combo = triggered.length;
    if (combo >= 2) {
      totalDmg = Math.floor(totalDmg * (combo >= 3 ? 1.75 : 1.42));
    }
    return { totalDmg, triggered, combo };
  };

  const sA = strike(a, b);
  const sB = strike(b, a);
  applyArmyDmg(b, sA.totalDmg);
  applyArmyDmg(a, sB.totalDmg);

  state.mapFx.push({ x: fxX, y: fxY - 12, text: `⚔ ${a.owner}-${sB.totalDmg} / ${b.owner}-${sA.totalDmg}`, color: "#fef08a" });

  const bestTrig = sA.combo >= sB.combo ? { side: a, ...sA } : { side: b, ...sB };
  if (bestTrig.triggered.length > 0 && (a.owner === "織田" || b.owner === "織田")) {
    const tList = bestTrig.triggered.map((x) => `${x.leader}【${x.art}】`).join(" × ");
    state.mapCutin = {
      isCombo: bestTrig.combo >= 2,
      title: bestTrig.combo >= 2 ? `⚡ 戦法連携 ×${bestTrig.combo} 炸裂!!` : `⚡ 戦法発動！`,
      subtitle: `${bestTrig.side.owner}軍：${tList}`,
    };
  }

  const rA = getArmyTotalTroops(a);
  const rB = getArmyTotalTroops(b);
  if (rA <= 0 || rB <= 0) {
    const win = rA > 0 ? a : b;
    const los = rA > 0 ? b : a;
    win.status = "marching";
    win.combatTargetId = null;
    win.carRice += los.carRice || 0;
    win.carGold += los.carGold || 0;
    if (win.owner === "織田") {
      for (const u of win.units) {
        if (u.count > 0) addOfficerMerit(state, u.leader, 45);
      }
      if (hasTech(state, "織田", "ijutsu")) {
        for (const u of win.units) {
          u.count = Math.min(u.maxCount, u.count + Math.floor((u.maxCount - u.count) * 0.25));
        }
      }
    }
    appendLog(state, `⚔【街道野戦】${win.owner}軍が${los.owner}軍を撃破！`);
    pushTicker(state, "⚔", `${win.owner}軍が野戦勝利`);
  }
}

function resolveSiegeTick(state, army) {
  const dst = state.provinces[army.dstPid];
  if (!dst) {
    army.units = [];
    return;
  }
  if (dst.owner === army.owner) {
    mergeArmyIntoProvince(state, army, dst);
    army.units = [];
    return;
  }

  let troopDmg = 0, wallDmg = 0;
  const triggered = [];

  for (const u of army.units) {
    if (u.count <= 0) continue;
    const meta = getUnitClassMeta(u.unitClass);
    const st = getOffStat(state, u.leader);
    const aptM = getAptitudeMult(st.apt?.[meta.aptKey] || "B");
    let wallT = hasTech(state, army.owner, "hajozuchi") ? 1.35 : 1.0;
    if (u.unitClass === "大筒" && hasTech(state, army.owner, "kunikuzushi")) wallT *= 1.45;
    let gMult = 1.0;
    if ((u.unitClass === "鉄砲" || u.unitClass === "鉄騎") && hasTech(state, army.owner, "sandan")) gMult *= 1.25;

    u.gauge = Math.min(100, (u.gauge || 0) + 24);
    let artM = 1.0;
    if (u.gauge >= 100) {
      u.gauge = 0;
      artM = 1.5;
      triggered.push(`${u.leader}【${u.art || "強襲"}】`);
    }

    const defMit =
      1.0 +
      (dst.defense || 0) / 280.0 +
      (hasTech(state, dst.owner, "ishigaki") ? 0.28 : 0) +
      (dst.isCoast && hasTech(state, dst.owner, "tekkosen") ? 0.3 : 0);

    const pwr = u.count * 0.145 * meta.siegeMult * aptM * gMult * artM * (st.統率 / 85);
    troopDmg += Math.max(6, Math.floor(pwr / defMit + randInt(4, 12)));
    wallDmg += Math.max(3, Math.floor((u.count / 90) * meta.wallDmg * wallT * artM));
  }

  // 城側の迎撃
  const defLead = dst.officers[0] ? getOffStat(state, dst.officers[0]).統率 : 80;
  const barrage = Math.max(6, Math.floor((dst.ash * 0.105 + (dst.defense || 0) * 0.28) * (defLead / 85)));

  dst.defense = Math.max(0, (dst.defense || 0) - wallDmg);
  dst.ash = Math.max(0, (dst.ash || 0) - troopDmg);
  applyArmyDmg(army, barrage);

  state.mapFx.push({ x: dst.center[0], y: dst.center[1] - 24, text: `壁-${wallDmg} 兵-${troopDmg}`, color: army.owner === "織田" ? "#38bdf8" : "#fb7185" });
  if (triggered.length > 0 && (army.owner === "織田" || dst.owner === "織田")) {
    state.mapCutin = {
      isCombo: triggered.length >= 2,
      title: triggered.length >= 2 ? `⚡ 攻城連携 ×${triggered.length}!!` : "⚡ 攻城戦法発動！",
      subtitle: `${army.owner}軍：${triggered.join(" × ")}`,
    };
  }

  const rAtk = getArmyTotalTroops(army);
  if (rAtk > 0 && (dst.ash <= 0 || (dst.defense <= 0 && dst.ash < rAtk * 0.18))) {
    handleCastleCaptured(state, army, dst);
    army.units = [];
  } else if (rAtk <= 0) {
    appendLog(state, `🛡 ${dst.castle}（${dst.owner}家）が${army.owner}軍を撃退！`);
    pushTicker(state, "🛡", `${dst.castle}が防衛成功`);
  }
}

function applyArmyDmg(army, dmg) {
  let rem = dmg;
  for (const u of army.units) {
    if (u.count <= 0 || rem <= 0) continue;
    const take = Math.min(u.count, rem);
    const ratio = (u.count - take) / Math.max(1, u.count);
    u.count -= take;
    u.horses = Math.floor((u.horses || 0) * ratio);
    u.guns = Math.floor((u.guns || 0) * ratio);
    u.cannons = Math.floor((u.cannons || 0) * ratio);
    rem -= take;
  }
}

function mergeArmyIntoProvince(state, army, dst) {
  if (army.isShoseryoku) return;
  let t = 0, h = 0, g = 0, c = 0;
  for (const u of army.units) {
    t += Math.max(0, u.count);
    h += u.horses || 0;
    g += u.guns || 0;
    c += u.cannons || 0;
  }
  dst.ash += t;
  dst.horses += h;
  dst.guns += g;
  dst.cannons += c;
  dst.gold += army.carGold || 0;
  dst.rice += army.carRice || 0;
  for (const l of army.marchingLeaders || []) {
    if (!dst.officers.includes(l)) dst.officers.push(l);
  }
}

function handleCastleCaptured(state, army, dst) {
  const oldOwner = dst.owner;
  const oldDaimyo = dst.daimyo;
  const defOffs = [...dst.officers];

  let survT = 0, survH = 0, survG = 0, survC = 0;
  for (const u of army.units) {
    const recovered =
      army.owner === "織田" && hasTech(state, "織田", "ijutsu")
        ? Math.floor((u.maxCount - u.count) * 0.25)
        : 0;
    survT += Math.max(0, u.count + recovered);
    survH += u.horses || 0;
    survG += u.guns || 0;
    survC += u.cannons || 0;
  }

  dst.owner = army.owner;
  dst.daimyo = state.daimyoStats[army.owner]?.名前 || army.daimyo;
  dst.ash = Math.max(80, survT);
  dst.horses += survH;
  dst.guns += survG;
  dst.cannons += survC;
  dst.gold += army.carGold || 0;
  dst.rice += army.carRice || 0;
  dst.defense = Math.max(70, dst.defense);
  dst.control = 35;

  if (army.isShoseryoku) {
    dst.officers = ["織田城代"];
  } else {
    dst.officers = army.marchingLeaders?.length ? [...army.marchingLeaders] : [dst.daimyo];
  }
  dst.lord = dst.officers[0];

  const remLands = Object.values(state.provinces).filter((x) => x.owner === oldOwner);
  if (remLands.length > 0) {
    for (const o of defOffs) {
      if (!remLands[0].officers.includes(o)) remLands[0].officers.push(o);
    }
  } else {
    const hired = [];
    for (const o of defOffs) {
      if (o === oldDaimyo) dst.ronin.push(o);
      else if (Math.random() < 0.68) {
        dst.officers.push(o);
        hired.push(o);
      } else dst.ronin.push(o);
    }
    pushTicker(state, "💀", `${oldOwner}家が滅亡！`);
    if (army.owner === "織田" && hired.length) {
      appendLog(state, `★ ${oldOwner}家滅亡に伴い、${hired.join("・")}が仕官！`);
    }
  }

  if (army.owner === "織田") {
    for (const l of dst.officers) addOfficerMerit(state, l, 70);
    state.selectedPid = army.dstPid;
    checkAutoCourtPromotion(state);
    appendLog(state, `🏆【攻略】${dst.castle}（${dst.name}）を平定！`);
    pushTicker(state, "🏆", `織田家が${dst.castle}を攻略！`);
  } else {
    appendLog(state, `⚔ ${army.owner}軍が${dst.castle}を攻略しました。`);
    pushTicker(state, "⚔", `${army.owner}家が${dst.castle}攻略`);
  }
}

// ------------------------------------------------------------
// AI戦略パルス（町並建設・技術研究・櫓築造・兵糧確保・出陣）
// ------------------------------------------------------------
function runAiKakushinPulse(state) {
  const factions = shuffleArray(Object.keys(state.daimyoStats).filter((f) => f !== "織田"));

  for (const fac of factions) {
    const facPids = Object.keys(state.provinces).map(Number).filter((id) => state.provinces[id].owner === fac);
    if (facPids.length === 0) continue;

    // 技術研究（AIも『革新』技術ツリーを進める！）
    if (!state.activeResearch[fac] && Math.random() < 0.3) {
      const avail = KAKUSHIN_TECHS.filter((t) => canResearchTech(state, fac, t.id).ok);
      if (avail.length > 0) {
        const pick = randChoice(avail);
        const chk = canResearchTech(state, fac, pick.id);
        if (chk.ok) {
          chk.richest.gold -= pick.costGold;
          state.activeResearch[fac] = {
            techId: pick.id,
            officers: [chk.richest.officers[0] || fac],
            remDays: pick.days + 10,
            totalDays: pick.days + 10,
            costGold: pick.costGold,
          };
        }
      }
    }

    for (const pid of facPids) {
      const p = state.provinces[pid];

      // 浪人登用
      if (p.ronin.length > 0 && p.gold >= 160) {
        p.officers.push(p.ronin.shift());
        p.gold -= 140;
      }

      // 町並スロット建設
      if (p.gold >= 340 && Math.random() < 0.45) {
        const emptyIdx = p.townGrid.findIndex((s) => !s);
        if (emptyIdx !== -1) {
          const pickType =
            fac === "武田"
              ? randChoice(["ranch", "paddy", "barracks", "artisan"])
              : fac === "雑賀" || fac === "本願寺"
              ? randChoice(["smith", "market", "artisan"])
              : randChoice(["paddy", "market", "smith", "ranch", "barracks", "artisan"]);
          const m = getFacilityMeta(pickType);
          if (m && (!m.needCoast || p.isCoast) && p.gold >= m.costGold) {
            p.gold -= m.costGold;
            p.townGrid[emptyIdx] = { type: pickType, lv: 1, remDays: m.buildDays, totalDays: m.buildDays, builder: p.lord };
          }
        }
      }

      // 兵糧購入
      if (p.rice < Math.max(2000, p.ash * 1.4) && p.gold >= 240) {
        const spend = Math.min(240, Math.floor(p.gold * 0.4));
        p.gold -= spend;
        p.rice += Math.floor(spend / Math.max(0.75, state.riceRate));
      }

      // 募兵・装備増産
      if (p.gold >= 220 && p.rice >= 900 && p.ash < 3800) {
        p.gold -= 180;
        p.rice -= 180;
        p.ash += 220;
        p.horses += 60;
        p.guns += 60;
        p.tr = Math.min(100, p.tr + 4);
      }

      // 前線街道に時々「弓櫓」を建築
      if (p.gold >= 550 && Math.random() < 0.14) {
        for (const a of p.adj) {
          if (state.provinces[a]?.owner !== fac) {
            const ek = getEdgeKey(pid, a);
            if (!state.roadForts[ek]) {
              p.gold -= 300;
              const [fx, fy] = getHighwayMidpoint(state, pid, a);
              state.roadForts[ek] = { key: ek, a: Math.min(pid, a), b: Math.max(pid, a), x: fx, y: fy, owner: fac, type: "bow_tower", hp: 220, maxHp: 220, remDays: 14, totalDays: 14 };
              break;
            }
          }
        }
      }
    }

    // 進軍判断
    if (state.armies.some((a) => a.owner === fac)) continue;
    for (const pid of facPids) {
      const src = state.provinces[pid];
      if (src.ash < 1300 || src.rice < 1200 || src.officers.length < 2) continue;
      const send = Math.floor(src.ash * 0.65);
      for (const a of src.adj) {
        const dst = state.provinces[a];
        if (dst.owner === fac) continue;
        if (state.alliances.includes(fac) && dst.owner === "織田") continue;
        if (send >= (dst.ash + dst.defense) * 0.85 && Math.random() < 0.35) {
          const lead = src.officers.pop();
          src.ash -= send;
          const sendRice = Math.min(src.rice - 400, Math.floor(send * 0.8));
          src.rice -= sendRice;
          const uCls =
            fac === "武田"
              ? "騎馬"
              : fac === "雑賀" || fac === "本願寺" || fac === "商人"
              ? "鉄砲"
              : "足軽";
          state.armies.push({
            id: state.nextArmyId++,
            owner: fac,
            daimyo: src.daimyo,
            kind: "combat",
            srcPid: pid,
            dstPid: a,
            progress: 0.04,
            speedPerDay: getUnitClassMeta(uCls).speed,
            units: [
              { leader: lead, unitClass: "足軽", count: Math.floor(send * 0.55), maxCount: Math.floor(send * 0.55), gauge: 30, art: getOffStat(state, lead).art },
              { leader: src.officers[0] || src.daimyo, unitClass: uCls, count: send - Math.floor(send * 0.55), maxCount: send - Math.floor(send * 0.55), gauge: 30, art: "突撃" },
            ],
            marchingLeaders: [lead],
            initialTroops: send,
            carGold: 120,
            carRice: sendRice,
            tr: src.tr,
            ar: src.ar,
            status: "marching",
            combatTargetId: null,
          });
          if (dst.owner === "織田") {
            appendLog(state, `🚨【敵軍侵攻！】${fac}軍(${lead}隊 ${send}名)が【${dst.castle}】へ進軍開始！`);
            pushTicker(state, "🚨", `${fac}軍が${dst.castle}へ侵攻！`);
          }
          break;
        }
      }
      if (state.armies.some((a) => a.owner === fac)) break;
    }
  }
}

// ------------------------------------------------------------
// 月末決済（町並生産＋四季収穫＋委任城の自動建設＋加齢）
// ------------------------------------------------------------
function settleMonthEnd(state) {
  const reports = [];
  state.merchantPresent = Math.random() < 0.78;
  state.riceRate = Number(randUniform(0.7, 1.55).toFixed(2));

  for (const p of Object.values(state.provinces)) {
    const tOut = calcTownOutput(state, p);
    p.horses = (p.horses || 0) + tOut.horsesProd;
    p.guns = (p.guns || 0) + tOut.gunsProd;
    p.cannons = (p.cannons || 0) + tOut.cannonsProd;
    p.ash += tOut.autoRecruit;
    p.tr = Math.min(100, p.tr + tOut.trainBonus);
    p.loyalty = Math.min(100, p.loyalty + tOut.loyaltyBonus);
    p.culture = Math.min(p.max_cul || 120, p.culture + tOut.cultureBonus);

    const netGold = calcMonthlyGoldNet(state, p);
    p.gold = Math.max(0, p.gold + netGold);

    // 季節年貢・収穫（3, 6, 9, 12月）
    if (state.month === 6) {
      const h = calcHarvest(state, p, 1.15);
      p.rice += h;
      if (p.owner === "織田") reports.push(`🌿【麦秋】${p.castle}: +${h}石`);
    } else if (state.month === 9) {
      const h = calcHarvest(state, p, 2.85);
      p.rice += h;
      if (p.owner === "織田") reports.push(`🍁【秋大豊作】${p.castle}: +${h}石`);
    } else if (state.month === 3 || state.month === 12) {
      const h = calcHarvest(state, p, 0.55);
      p.rice += h;
    }

    // 兵糧消費
    const eat = Math.max(3, Math.floor(p.ash / 42));
    p.rice = Math.max(0, p.rice - eat);

    // 人口増加
    const capPop = 40000 + (p.kokudaka + p.town) * 75 + p.culture * 500;
    if (p.pop < capPop) {
      p.pop = Math.min(capPop, p.pop + Math.floor(p.pop * (hasTech(state, p.owner, "nikisaku") ? 0.008 : 0.005)));
    }

    // 委任ONの織田城：自動で空き区画建設＆城壁修復
    if (p.owner === "織田" && p.autoManage) {
      if (p.defense < getMaxCastleDef(state, p) && p.gold >= 240) {
        cmdRepairCastle(state, Number(Object.keys(state.provinces).find((k) => state.provinces[k] === p)));
      }
      const emptyIdx = p.townGrid.findIndex((s) => !s);
      if (emptyIdx !== -1 && p.gold >= 340) {
        const pidNum = Number(Object.keys(state.provinces).find((k) => state.provinces[k] === p));
        const pick = p.isCoast ? randChoice(["market", "paddy", "fishery", "smith", "artisan"]) : randChoice(["market", "paddy", "ranch", "smith", "artisan"]);
        cmdStartTownBuild(state, pidNum, emptyIdx, pick);
      }
    }
  }

  checkAutoCourtPromotion(state);

  state.day = 1;
  state.month += 1;
  if (state.month > 12) {
    state.month = 1;
    state.year += 1;
    for (const st of Object.values(state.officers)) {
      if (st.alive) st.age += 1;
    }
  }
  return reports;
}

function checkAutoCourtPromotion(state) {
  const numLands = Object.values(state.provinces).filter((p) => p.owner === "織田").length;
  let targetLv = state.courtRankIdx;
  for (const r of COURT_RANKS) {
    if (numLands >= r.req_lands) targetLv = Math.max(targetLv, r.lv);
  }
  if (targetLv > state.courtRankIdx) {
    state.courtRankIdx = targetLv;
    const rk = COURT_RANKS[targetLv];
    appendLog(state, `👑 朝廷より新官位【${rk.title}】を勅許！`);
    pushTicker(state, "👑", `${rk.title}に叙任`);
  }
}

function checkVictory(state) {
  const owners = new Set(Object.values(state.provinces).map((p) => p.owner));
  const odaArmies = state.armies.filter((a) => a.owner === "織田" && a.kind === "combat");
  if (owners.size === 1 && owners.has("織田")) {
    state.gameOver = "victory";
    state.simPaused = true;
  } else if (!owners.has("織田") && odaArmies.length === 0) {
    state.gameOver = "defeat";
    state.simPaused = true;
  }
}

export function fastForwardToNextMonth(state) {
  let res = { monthEnded: false, reports: [] };
  let guard = 0;
  while (!res.monthEnded && !state.gameOver && guard < 35) {
    res = stepCampaignDay(state);
    guard++;
  }
  return res;
}
