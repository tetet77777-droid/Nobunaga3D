// ============================================================
// 信長の野望 - 戦国群雄伝 天下創世×天道 統合エンジン
// 『天下創世』4x4箱庭城下町・隣接ボーナス・天守増築・軍馬/鉄砲/大筒生産
// 『天道』全国1枚マップ上シームレス進軍・街道野戦・包囲攻城戦（完全自動・放置観戦型）
// ============================================================

import {
  MAX_CASTLE,
  MAX_FORT,
  BASE_MAX_MINE_LV,
  BASE_MAX_PORT_LV,
  DAYS_PER_MONTH,
  CASTLE_TOWN_BUILDINGS,
  CASTLE_KEEP_TIERS,
  UNIT_CLASSES,
  OFFICER_RANKS,
  SHINSEI_POLICIES,
  TACTICAL_SKILLS,
  COURT_RANKS,
  INITIAL_OFFICER_DB,
  INITIAL_PROVINCES,
  INITIAL_DAIMYO_STATS,
} from "./data.js";

// ------------------------------------------------------------
// 乱数ヘルパー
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
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// ------------------------------------------------------------
// 天下創世×天道 ステート補完（旧セーブ自動マイグレーション）
// ------------------------------------------------------------
const UNLOCK_ORDER = [4, 5, 6, 7, 8, 9, 10, 11, 0, 1, 2, 3, 12, 13, 14, 15];

export function getCastleKeepTier(p) {
  const def = p.defense || 0;
  let cur = CASTLE_KEEP_TIERS[0];
  for (const t of CASTLE_KEEP_TIERS) {
    if (def >= t.minDef) cur = t;
  }
  return cur;
}

export function isPlotUnlocked(p, slotIdx) {
  const tier = getCastleKeepTier(p);
  const pos = UNLOCK_ORDER.indexOf(slotIdx);
  return pos !== -1 && pos < tier.slots;
}

export function ensureShinseiFields(state) {
  if (!state.policies) state.policies = {};
  if (typeof state.prestigeBonus !== "number") state.prestigeBonus = 0;
  if (!Array.isArray(state.gushin)) state.gushin = [];
  if (!Array.isArray(state.armies)) state.armies = [];
  if (!Array.isArray(state.mapFx)) state.mapFx = [];
  if (typeof state.day !== "number") state.day = 1;
  if (typeof state.simPaused !== "boolean") state.simPaused = true;
  if (typeof state.simSpeed !== "number") state.simSpeed = 1;
  if (typeof state.nextArmyId !== "number") state.nextArmyId = 1;
  if (!Array.isArray(state.tickerEvents)) {
    state.tickerEvents = [
      { icon: "🏯", text: "織田信長、清洲城にて天下布武を掲ぐ" },
      { icon: "📜", text: "城下町を整備し、軍馬・鉄砲・大筒を生産せよ" },
    ];
  }
  for (const [, st] of Object.entries(state.officers || {})) {
    if (typeof st.merit !== "number") {
      const tot = (st.統率 || 75) + (st.武勇 || 75) + (st.知略 || 75) + (st.政道 || 75);
      st.merit = tot >= 355 ? 700 : tot >= 330 ? 380 : tot >= 305 ? 180 : 60;
    }
  }
  for (const [pid, p] of Object.entries(state.provinces || {})) {
    if (!p.lord || !p.officers.includes(p.lord)) {
      p.lord = p.officers[0] || p.daimyo;
    }
    if (typeof p.control !== "number") p.control = 65;
    if (typeof p.horses !== "number") p.horses = (p.cav || 0) + (p.drg || 0) + 120;
    if (typeof p.guns !== "number") p.guns = (p.gun || 0) + (p.drg || 0) + 120;
    if (typeof p.cannons !== "number") p.cannons = 12;
    if ((p.cav || 0) > 0 || (p.gun || 0) > 0 || (p.drg || 0) > 0) {
      p.ash = (p.ash || 0) + (p.cav || 0) + (p.gun || 0) + (p.drg || 0);
      p.cav = 0;
      p.gun = 0;
      p.drg = 0;
    }
    if (!Array.isArray(p.townGrid) || p.townGrid.length !== 16) {
      const baseP = INITIAL_PROVINCES[pid];
      p.townGrid = baseP?.townGrid ? structuredClone(baseP.townGrid) : Array(16).fill(null);
    }
  }
  if (typeof state.maxAp !== "number") {
    state.maxAp = calcMaxLabor(state);
  }
  if (state.gushin.length === 0) {
    state.gushin = generateGushinProposals(state);
  }
  return state;
}

export function createInitialState() {
  const provinces = structuredClone(INITIAL_PROVINCES);
  const officers = structuredClone(INITIAL_OFFICER_DB);
  const daimyoStats = structuredClone(INITIAL_DAIMYO_STATS);
  const state = {
    selectedPid: 9,
    mapViewMode: "military",
    year: 1551,
    month: 1,
    day: 1,
    simPaused: true,
    simSpeed: 1,
    nextArmyId: 1,
    merchantPresent: true,
    riceRate: 1.0,
    alliances: ["松平"],
    courtRankIdx: 0,
    ap: provinces[9].officers.length,
    maxAp: provinces[9].officers.length,
    policies: {},
    prestigeBonus: 0,
    gushin: [],
    armies: [],
    mapFx: [],
    mapCutin: null,
    tickerEvents: [
      { icon: "🏯", text: "1551年1月 織田信長、尾張・清洲城より天下統一へ出立" },
      { icon: "🤝", text: "松平広忠（岡崎城）と同盟中" },
    ],
    provinces,
    officers,
    daimyoStats,
    logs: [
      "[1551年1月] 織田信長、尾張・清洲城より出立。城下町を育て、街道を進軍し天下統一を目指せ！",
    ],
    gameOver: null,
  };
  state.gushin = generateGushinProposals(state);
  return state;
}

export function appendLog(state, text) {
  state.logs.unshift(`[${state.year}年${state.month}月${state.day || 1}日] ${text}`);
  if (state.logs.length > 260) {
    state.logs.length = 260;
  }
}

export function pushTicker(state, icon, text) {
  if (!Array.isArray(state.tickerEvents)) state.tickerEvents = [];
  state.tickerEvents.unshift({ icon, text });
  if (state.tickerEvents.length > 14) {
    state.tickerEvents.length = 14;
  }
}

// ------------------------------------------------------------
// 『天下創世』4x4 城下町グリッド計算＆隣接ボーナス
// ------------------------------------------------------------
export function calcTownGridOutput(state, p) {
  const grid = p.townGrid || Array(16).fill(null);
  let goldIncome = 0;
  let riceHarvestBonus = 0;
  let horsesPerMonth = 0;
  let gunsPerMonth = 0;
  let cannonsPerMonth = 0;
  let autoRecruitPerMonth = 0;
  let trainBonus = 0;
  let armsBonus = 0;
  let loyaltyBonus = 0;
  let cultureBonus = 0;
  let prestigeBonus = 0;
  const cellDetails = Array(16).fill(null);

  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  for (let idx = 0; idx < 16; idx++) {
    const cell = grid[idx];
    if (!cell) continue;
    const bDef = CASTLE_TOWN_BUILDINGS.find((b) => b.id === cell.type);
    if (!bDef) continue;

    const r = Math.floor(idx / 4);
    const c = idx % 4;
    let adjMatches = 0;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < 4 && nc >= 0 && nc < 4) {
        const nb = grid[nr * 4 + nc];
        if (nb && bDef.adjTarget.includes(nb.type)) {
          adjMatches += 1;
        }
      }
    }

    const lv = cell.lv || 1;
    const synMult =
      cell.type === "paddy"
        ? 1.0 + adjMatches * 0.35
        : cell.type === "town" || cell.type === "nanban"
        ? 1.0 + adjMatches * 0.25
        : 1.0 + adjMatches * 0.3;

    if (cell.type === "paddy") {
      riceHarvestBonus += Math.floor(160 * lv * synMult);
    } else if (cell.type === "town") {
      goldIncome += Math.floor(55 * lv * synMult);
    } else if (cell.type === "smith") {
      gunsPerMonth += Math.floor(18 * lv * synMult);
      if (lv >= 2) cannonsPerMonth += Math.floor(2 * (lv - 1) * synMult);
    } else if (cell.type === "ranch") {
      horsesPerMonth += Math.floor(18 * lv * synMult);
    } else if (cell.type === "barracks") {
      autoRecruitPerMonth += Math.floor(35 * lv * synMult);
      trainBonus += 2 * lv;
      if (adjMatches > 0) armsBonus += 2 * lv;
    } else if (cell.type === "temple") {
      loyaltyBonus += 2 * lv;
      cultureBonus += 2 * lv + (adjMatches > 0 ? lv : 0);
      prestigeBonus += 10 * lv;
    } else if (cell.type === "nanban") {
      gunsPerMonth += Math.floor(12 * lv * synMult);
      cannonsPerMonth += Math.floor(3 * lv * synMult);
      cultureBonus += 3 * lv;
      goldIncome += Math.floor(50 * lv * synMult);
    }

    cellDetails[idx] = {
      ...cell,
      meta: bDef,
      adjMatches,
      synPct: Math.round((synMult - 1.0) * 100),
    };
  }

  return {
    goldIncome,
    riceHarvestBonus,
    horsesPerMonth,
    gunsPerMonth,
    cannonsPerMonth,
    autoRecruitPerMonth,
    trainBonus,
    armsBonus,
    loyaltyBonus,
    cultureBonus,
    prestigeBonus,
    cellDetails,
  };
}

export function cmdBuildOrUpgradePlot(state, pid, slotIdx, buildingType) {
  const p = state.provinces[pid];
  if (!p || p.owner !== "織田") return { ok: false, msg: "自領の城を選択してください。" };
  if (!isPlotUnlocked(p, slotIdx)) {
    return { ok: false, msg: "この区画は未解放です。「天守増築」で城郭規模を広げてください。" };
  }
  if (state.ap <= 0) return { ok: false, msg: "労力(AP)が不足しています。" };

  const existing = p.townGrid[slotIdx];
  const targetType = existing ? existing.type : buildingType;
  const bDef = CASTLE_TOWN_BUILDINGS.find((b) => b.id === targetType);
  if (!bDef) return { ok: false, msg: "建設する施設を選択してください。" };

  const curLv = existing ? existing.lv : 0;
  if (curLv >= bDef.maxLv) {
    return { ok: false, msg: `${bDef.name}はすでに最大Lv.${bDef.maxLv}です。` };
  }

  const cost = Math.floor(bDef.costGold * (1 + curLv * 0.5));
  if (p.gold < cost) {
    return { ok: false, msg: `資金が不足しています（必要: 金${cost.toLocaleString()}）` };
  }

  p.gold -= cost;
  p.townGrid[slotIdx] = { type: targetType, lv: curLv + 1 };
  p.control = Math.min(100, (p.control ?? 65) + 5);
  state.ap = Math.max(0, state.ap - 1);
  if (p.lord) addOfficerMerit(state, p.lord, 25);

  const actWord = curLv === 0 ? "建設" : "拡張";
  const msg = `${bDef.icon} ${p.castle || p.name}の城下町に【${bDef.name} Lv.${curLv + 1}】を${actWord}！（金-${cost}・労力1 / 掌握+5%）`;
  appendLog(state, msg);
  pushTicker(state, bDef.icon, `${p.castle || p.name}城下に${bDef.name}Lv.${curLv + 1}${actWord}`);
  return { ok: true, msg };
}

export function cmdDemolishPlot(state, pid, slotIdx) {
  const p = state.provinces[pid];
  if (!p || p.owner !== "織田" || !p.townGrid[slotIdx]) {
    return { ok: false, msg: "撤去する施設がありません。" };
  }
  const old = p.townGrid[slotIdx];
  const bDef = CASTLE_TOWN_BUILDINGS.find((b) => b.id === old.type);
  p.townGrid[slotIdx] = null;
  const msg = `${p.castle || p.name}城下の【${bDef?.name || "施設"}】を更地に戻しました（労力消費なし）。`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdUpgradeKeep(state, pid) {
  const p = state.provinces[pid];
  if (!p || p.owner !== "織田") return { ok: false, msg: "自領の城を選択してください。" };
  if (state.ap <= 0) return { ok: false, msg: "労力(AP)が不足しています。" };
  const tier = getCastleKeepTier(p);
  if (tier.tier >= 4 || tier.upgCost <= 0) {
    return { ok: false, msg: "すでに最高規模の【巨城天守】(16区画全解放)です。" };
  }
  if (p.gold < tier.upgCost) {
    return { ok: false, msg: `天守増築には金${tier.upgCost.toLocaleString()}が必要です。` };
  }
  p.gold -= tier.upgCost;
  p.max_def = Math.max(p.max_def, tier.nextDef + 40);
  p.defense = Math.max(p.defense, tier.nextDef);
  state.ap = Math.max(0, state.ap - 1);
  const newTier = getCastleKeepTier(p);
  const msg = `🏯 ${p.castle || p.name}を【${newTier.name}】へ天守増築！城壁${p.defense}・城下区画が${newTier.slots}マスに拡張！`;
  appendLog(state, msg);
  pushTicker(state, "🏯", `${p.castle || p.name}が【${newTier.name}】へ増築！`);
  return { ok: true, msg };
}

// ------------------------------------------------------------
// コア計算（能力・身分・政策・威信・労力・収支予測）
// ------------------------------------------------------------
export function getOffStat(state, name) {
  return (
    state.officers[name] || {
      統率: 78,
      武勇: 78,
      知略: 78,
      政道: 78,
      蛮勇: 60,
      age: 28,
      lifespan: 90,
      alive: true,
      merit: 60,
    }
  );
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
  const oldRank = getOfficerRank(state, name);
  st.merit = (st.merit ?? 60) + amt;
  const newRank = getOfficerRank(state, name);
  if (newRank.id > oldRank.id) {
    const msg = `🎖【昇進】${name}が功績を挙げ【${newRank.name}】へ昇進しました！`;
    appendLog(state, msg);
    pushTicker(state, "🎖", `${name}が${newRank.name}へ昇進`);
    return msg;
  }
  return null;
}

export function getPolicyLv(state, policyId) {
  return state.policies?.[policyId] || 0;
}

export function getTotalPolicyUpkeep(state) {
  let sum = 0;
  for (const pol of SHINSEI_POLICIES) {
    const lv = getPolicyLv(state, pol.id);
    if (lv > 0) sum += pol.upkeep[lv - 1];
  }
  return sum;
}

export function calcOdaPrestige(state) {
  const odaLands = Object.values(state.provinces).filter((p) => p.owner === "織田");
  let score = 50 + odaLands.length * 35 + state.courtRankIdx * 45 + (state.prestigeBonus || 0);
  if (state.provinces[2]?.owner === "織田") score += 120;
  for (const p of odaLands) {
    const tOut = calcTownGridOutput(state, p);
    score += Math.floor(p.culture / 10) + tOut.prestigeBonus;
  }
  for (const pol of SHINSEI_POLICIES) {
    const lv = getPolicyLv(state, pol.id);
    if (lv > 0) score += pol.prestige[lv - 1];
  }
  return score;
}

export function calcMaxLabor(state) {
  const odaLands = Object.values(state.provinces).filter((p) => p.owner === "織田");
  const offCnt = odaLands.reduce((acc, p) => acc + p.officers.length, 0);
  const seidoBonus = getPolicyLv(state, "seido") * 2;
  return Math.max(2, offCnt + seidoBonus);
}

export function getTotalSoldiers(p) {
  return (p.ash || 0) + (p.cav || 0) + (p.gun || 0) + (p.drg || 0);
}

export function calcMonthlyNetGoldForProvince(state, p) {
  const rakuichiMult = p.owner === "織田" ? 1.0 + getPolicyLv(state, "rakuichi") * 0.2 : 1.0;
  const controlMult = 0.75 + ((p.control ?? 65) / 100.0) * 0.45;
  const tOut = calcTownGridOutput(state, p);

  const monthlyTax = Math.floor(
    p.town * 0.24 * (1.0 + p.culture / 300.0) * Math.min(1.45, 0.85 + p.pop / 240000.0) * rakuichiMult * controlMult
  );
  const upkeepGold = Math.floor(p.fort * 6);
  return monthlyTax - upkeepGold + p.mine * 75 + p.port * 60 + tOut.goldIncome;
}

export function calcMonthlyRiceEatForProvince(p) {
  const tot = getTotalSoldiers(p);
  if (tot <= 0) return 0;
  return Math.max(3, Math.floor(tot / 42.0));
}

export function calcHarvestForProvince(state, p, seasonMult = 3.1) {
  const tOut = calcTownGridOutput(state, p);
  const kangaiMult = p.owner === "織田" ? 1.0 + getPolicyLv(state, "kangai") * 0.2 : 1.0;
  const farmBonus = Math.floor(tOut.riceHarvestBonus * (seasonMult >= 2.5 ? 1.0 : 0.5));
  return (
    Math.floor(p.kokudaka * seasonMult * Math.min(1.4, 0.85 + p.pop / 240000.0) * kangaiMult) +
    farmBonus
  );
}

export function calcOdaMonthlyEstimates(state) {
  const odaLands = Object.values(state.provinces).filter((p) => p.owner === "織田");
  const grossGold = odaLands.reduce((a, p) => a + calcMonthlyNetGoldForProvince(state, p), 0);
  const polUpkeep = getTotalPolicyUpkeep(state);
  const monthlyRiceEat = odaLands.reduce((a, p) => a + calcMonthlyRiceEatForProvince(p), 0);
  const estAutumnHarvest = odaLands.reduce((a, p) => a + calcHarvestForProvince(state, p, 3.1), 0);
  const horsesProd = odaLands.reduce((a, p) => a + calcTownGridOutput(state, p).horsesPerMonth, 0);
  const gunsProd = odaLands.reduce((a, p) => a + calcTownGridOutput(state, p).gunsPerMonth, 0);
  const cannonsProd = odaLands.reduce((a, p) => a + calcTownGridOutput(state, p).cannonsPerMonth, 0);
  return {
    netGold: grossGold - polUpkeep,
    policyUpkeep: polUpkeep,
    monthlyRiceEat,
    estAutumnHarvest,
    horsesProd,
    gunsProd,
    cannonsProd,
  };
}

export function getEffectiveBuyu(state, name, isCharge = false) {
  const st = getOffStat(state, name);
  return st.武勇 + Math.floor(st.蛮勇 * (isCharge ? 0.35 : 0.22));
}

export function getMaxMineLv(p) {
  return Math.min(50, BASE_MAX_MINE_LV + Math.max(0, Math.floor((p.culture - 80) / 4)));
}

export function getMaxPortLv(p) {
  return Math.min(50, BASE_MAX_PORT_LV + Math.max(0, Math.floor((p.culture - 80) / 4)));
}

export function getMaxKokudaka(p) {
  return Math.max(800, Math.floor(p.pop / 75) + Math.floor(p.culture * 9));
}

export function getMaxTown(p) {
  return Math.max(800, Math.floor(p.pop / 75) + Math.floor(p.culture * 11));
}

export function getMaxCulture(p) {
  return p.max_cul ?? 100;
}

export function getMaxPopCap(p) {
  return 35000 + (p.kokudaka + p.town) * 70 + p.culture * 550;
}

export function getBestPolOfficer(state, p) {
  if (!p.officers || p.officers.length === 0) return ["代官", 75];
  let best = p.officers[0];
  let bestVal = getOffStat(state, best).政道;
  for (const o of p.officers) {
    const val = getOffStat(state, o).政道;
    if (val > bestVal) {
      best = o;
      bestVal = val;
    }
  }
  return [best, bestVal];
}

export function getCastleGradeInfo(defenseVal, fortCnt) {
  let gradeName, tileLabel;
  if (defenseVal >= 360) {
    gradeName = "巨城天守";
    tileLabel = "巨城";
  } else if (defenseVal >= 260) {
    gradeName = "平山城";
    tileLabel = "山城";
  } else if (defenseVal >= 150) {
    gradeName = "平城";
    tileLabel = "平城";
  } else if (defenseVal > 0) {
    gradeName = "砦・土塁";
    tileLabel = "砦";
  } else {
    gradeName = "防壁崩壊";
    tileLabel = "崩壊";
  }
  const mult = 1.0 + defenseVal / 320.0 + fortCnt * 0.1;
  const cutPct = Math.floor((1.0 - 1.0 / mult) * 100);
  return { gradeName, tileLabel, mult, cutPct };
}

export function getCurrentRankData(state) {
  return COURT_RANKS[Math.min(COURT_RANKS.length - 1, state.courtRankIdx)];
}

export function handleOfficerDeath(state, deadName) {
  if (state.officers[deadName]) {
    state.officers[deadName].alive = false;
  }
  let affectedFaction = null;
  for (const pid of Object.keys(state.provinces)) {
    const p = state.provinces[pid];
    p.officers = p.officers.filter((o) => o !== deadName);
    p.ronin = p.ronin.filter((r) => r !== deadName);
    if (p.lord === deadName) p.lord = p.officers[0] || p.daimyo;
    if (p.daimyo === deadName) affectedFaction = p.owner;
  }
  let successor = null;
  if (affectedFaction) {
    const facLands = Object.values(state.provinces).filter((p) => p.owner === affectedFaction);
    const allOffs = facLands.flatMap((p) => p.officers);
    if (allOffs.length > 0) {
      allOffs.sort((a, b) => {
        const sa = getOffStat(state, a);
        const sb = getOffStat(state, b);
        return sb.統率 + sb.政道 - (sa.統率 + sa.政道);
      });
      successor = allOffs[0];
    } else {
      successor = `${affectedFaction}一門`;
      for (const p of facLands) {
        if (p.officers.length === 0) p.officers.push(successor);
      }
    }
    for (const p of facLands) {
      p.daimyo = successor;
      if (!p.officers.includes(p.lord)) p.lord = p.officers[0] || successor;
    }
    if (state.daimyoStats[affectedFaction]) {
      state.daimyoStats[affectedFaction].名前 = successor;
    }
  }
  return successor;
}

export function addDaimyoExp(state, faction, amt) {
  const st = state.daimyoStats[faction];
  if (!st) return false;
  if (st.Lv >= 10) {
    st.exp = 0;
    return false;
  }
  st.exp += amt;
  if (st.exp >= st.Lv * 150) {
    st.Lv += 1;
    st.exp = 0;
    st.統率 = Math.min(110, st.統率 + 1);
    st.武勇 = Math.min(110, st.武勇 + 1);
    st.政道 = Math.min(110, st.政道 + 1);
    return true;
  }
  return false;
}

export function checkAutoCourtPromotion(state) {
  const myPids = Object.keys(state.provinces)
    .map(Number)
    .filter((pid) => state.provinces[pid].owner === "織田");
  const numLands = myPids.length;
  const maxCul = myPids.reduce((acc, pid) => Math.max(acc, state.provinces[pid].culture), 50);
  let targetLv = state.courtRankIdx;
  for (const r of COURT_RANKS) {
    if (numLands >= r.req_lands) targetLv = Math.max(targetLv, r.lv);
  }
  if (myPids.includes(2) && targetLv < 3) targetLv = 3;
  if (maxCul >= 90 && targetLv < 2) targetLv = 2;

  if (targetLv > state.courtRankIdx) {
    state.courtRankIdx = targetLv;
    const rData = getCurrentRankData(state);
    const st = state.daimyoStats["織田"];
    st.統率 = Math.min(110, st.統率 + 2);
    st.政道 = Math.min(110, st.政道 + 2);
    for (const pid of myPids) {
      state.provinces[pid].loyalty = Math.min(100, state.provinces[pid].loyalty + 8);
    }
    const msg = `👑 朝廷より官位勅許！当主・${st.名前}に新官位【${rData.title}】が授与されました！`;
    appendLog(state, msg);
    pushTicker(state, "👑", `${st.名前}、${rData.title}に叙任`);
    return msg;
  }
  return null;
}

// ------------------------------------------------------------
// 城主任命・政策発令/撤廃
// ------------------------------------------------------------
export function cmdAppointLord(state, pid, officerName) {
  const p = state.provinces[pid];
  if (!p || p.owner !== "織田" || !p.officers.includes(officerName)) {
    return { ok: false, msg: "自領に在籍する武将を指定してください。" };
  }
  p.lord = officerName;
  const rk = getOfficerRank(state, officerName);
  const msg = `🏯 ${p.castle || p.name}の城主に【${officerName}】(${rk.name})を任命しました！（労力消費なし）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdEnactPolicy(state, policyId) {
  const pol = SHINSEI_POLICIES.find((x) => x.id === policyId);
  if (!pol) return { ok: false, msg: "政策が見つかりません。" };
  if (state.ap <= 0) return { ok: false, msg: "労力(AP)が不足しています。" };
  const odaLands = Object.values(state.provinces).filter((p) => p.owner === "織田");
  if (odaLands.length < pol.reqLands) {
    return { ok: false, msg: `この政策の発令には織田領 ${pol.reqLands}か国以上が必要です。` };
  }
  const curLv = getPolicyLv(state, policyId);
  if (curLv >= pol.maxLv) return { ok: false, msg: `【${pol.name}】はすでに最大Lv${pol.maxLv}です。` };

  const cost = pol.enactCost[curLv];
  const richest = odaLands.reduce((a, b) => (b.gold > a.gold ? b : a));
  if (richest.gold < cost) {
    return { ok: false, msg: `最大国庫（${richest.name}: 金${richest.gold.toLocaleString()}）に金${cost.toLocaleString()}が必要です。` };
  }

  richest.gold -= cost;
  state.policies[policyId] = curLv + 1;
  state.ap = Math.max(0, state.ap - 1);
  if (policyId === "seido") {
    state.maxAp = calcMaxLabor(state);
    state.ap += 2;
  }
  const msg = `📜 政策【${pol.name} Lv.${curLv + 1}】を発令しました！（発令費: 金${cost.toLocaleString()} / 維持費: ${pol.upkeep[curLv]}/月）`;
  appendLog(state, msg);
  pushTicker(state, "📜", `政策【${pol.name} Lv.${curLv + 1}】発令！`);
  return { ok: true, msg };
}

export function cmdRevokePolicy(state, policyId) {
  const pol = SHINSEI_POLICIES.find((x) => x.id === policyId);
  if (!pol) return { ok: false, msg: "政策が見つかりません。" };
  const curLv = getPolicyLv(state, policyId);
  if (curLv <= 0) return { ok: false, msg: "発令されていません。" };
  state.policies[policyId] = 0;
  state.maxAp = calcMaxLabor(state);
  const msg = `政策【${pol.name}】を撤廃しました。`;
  appendLog(state, msg);
  return { ok: true, msg };
}

// ------------------------------------------------------------
// 家臣からの「具申（Gushin）」
// ------------------------------------------------------------
export function generateGushinProposals(state) {
  const odaPids = Object.keys(state.provinces)
    .map(Number)
    .filter((pid) => state.provinces[pid].owner === "織田");
  if (odaPids.length === 0) return [];

  const proposals = [];
  const sairyoMult = 1.0 + getPolicyLv(state, "sairyo") * 0.25;
  const maxCount = Math.min(5, 3 + (getPolicyLv(state, "sairyo") >= 2 ? 1 : 0));

  const econPid = randChoice(odaPids);
  const econP = state.provinces[econPid];
  const econOff = getBestPolOfficer(state, econP)[0];
  const townGain = Math.floor(55 * sairyoMult);
  proposals.push({
    id: `g_market_${state.year}_${state.month}_${econPid}`,
    type: "market",
    icon: "🏮",
    shortLabel: "市場拡張",
    officer: econOff,
    pid: econPid,
    costGold: 220,
    costAp: 1,
    summary: `${econP.castle || econP.name}の商業 +${townGain}・掌握 +8%`,
    quote: `「殿！${econP.castle || econP.name}の城下に市を広げれば、商業が大きく伸びまする！」`,
  });

  const equipPid = randChoice(odaPids);
  const eqP = state.provinces[equipPid];
  const eqOff = eqP.lord || eqP.officers[0] || "織田家臣";
  const addEq = Math.floor(90 * sairyoMult);
  proposals.push({
    id: `g_equip_${state.year}_${state.month}_${equipPid}`,
    type: "equip_boost",
    icon: "⚒",
    shortLabel: "軍備増産",
    officer: eqOff,
    pid: equipPid,
    costGold: 260,
    costAp: 1,
    summary: `${eqP.castle || eqP.name}に軍馬+${addEq}・鉄砲+${addEq}・大筒+6を緊急調達`,
    quote: `「鍛冶と牧場に褒美を与え、軍馬と鉄砲・大筒を一気に揃えましょうぞ！」`,
  });

  const adjEnemyPids = [];
  for (const pid of odaPids) {
    for (const a of state.provinces[pid].adj) {
      if (state.provinces[a].owner !== "織田" && !state.alliances.includes(state.provinces[a].owner)) {
        if (!adjEnemyPids.includes(a)) adjEnemyPids.push(a);
      }
    }
  }
  if (adjEnemyPids.length > 0) {
    const tgtPid = randChoice(adjEnemyPids);
    const tgtP = state.provinces[tgtPid];
    const allOdaOffs = odaPids.flatMap((id) => state.provinces[id].officers);
    allOdaOffs.sort((a, b) => getOffStat(state, b).知略 - getOffStat(state, a).知略);
    const schemer = allOdaOffs[0] || "木下藤吉郎";

    const pullable = tgtP.officers.filter((o) => o !== tgtP.daimyo);
    if (pullable.length > 0 && Math.random() < 0.5) {
      const targetOff = randChoice(pullable);
      proposals.push({
        id: `g_pull_${state.year}_${state.month}_${tgtPid}`,
        type: "pull",
        icon: "🕵",
        shortLabel: "引抜工作",
        officer: schemer,
        pid: odaPids[0],
        targetPid: tgtPid,
        targetOfficer: targetOff,
        costGold: 320,
        costAp: 1,
        summary: `${tgtP.name}(${tgtP.owner}家)の【${targetOff}】を織田家へ引き抜く`,
        quote: `「${tgtP.owner}家の${targetOff}に不満の色あり。某が直々に調略し引き抜いてみせましょう！」`,
      });
    } else {
      proposals.push({
        id: `g_burn_${state.year}_${state.month}_${tgtPid}`,
        type: "burn",
        icon: "🔥",
        shortLabel: "焼討調略",
        officer: schemer,
        pid: odaPids[0],
        targetPid: tgtPid,
        costGold: 180,
        costAp: 1,
        summary: `${tgtP.castle || tgtP.name}の兵糧・城壁・守備兵を奇襲焼討`,
        quote: `「${tgtP.castle || tgtP.name}の兵糧蔵に忍びを放ち、敵の出鼻を挫きましょう！」`,
      });
    }
  }

  const roninPid = odaPids.find((id) => state.provinces[id].ronin.length > 0);
  if (roninPid) {
    const rp = state.provinces[roninPid];
    const rName = rp.ronin[0];
    proposals.push({
      id: `g_ronin_${state.year}_${state.month}_${roninPid}`,
      type: "hire_ronin",
      icon: "📜",
      shortLabel: "名将登用",
      officer: rp.lord || rp.officers[0] || "織田信長",
      pid: roninPid,
      targetOfficer: rName,
      costGold: 150,
      costAp: 1,
      summary: `${rp.name}の在野名将【${rName}】を召し抱える`,
      quote: `「${rp.name}に在野の逸材・${rName}殿がおりまする！今すぐ召し抱えるべきです！」`,
    });
  } else {
    const milPid = randChoice(odaPids);
    const mp = state.provinces[milPid];
    const milOff = mp.officers[1 % mp.officers.length] || mp.lord;
    const addTroops = Math.floor(260 * sairyoMult);
    proposals.push({
      id: `g_drill_${state.year}_${state.month}_${milPid}`,
      type: "recruit_boost",
      icon: "⚔",
      shortLabel: "精兵募集",
      officer: milOff,
      pid: milPid,
      costGold: 260,
      costAp: 1,
      summary: `${mp.castle || mp.name}に兵士+${addTroops}名・練度+8（民忠低下なし）`,
      quote: `「諸国の兵が集まっております。${mp.castle || mp.name}で精兵を募りましょう！」`,
    });
  }

  return proposals.slice(0, maxCount);
}

export function cmdExecuteGushin(state, proposalId) {
  const idx = (state.gushin || []).findIndex((g) => g.id === proposalId);
  if (idx === -1) return { ok: false, msg: "その具申はすでに処理済みです。" };
  const g = state.gushin[idx];
  if (state.ap < g.costAp) return { ok: false, msg: "労力(AP)が不足しています。" };

  const odaLands = Object.values(state.provinces).filter((p) => p.owner === "織田");
  const payProv =
    state.provinces[g.pid]?.owner === "織田" && state.provinces[g.pid].gold >= g.costGold
      ? state.provinces[g.pid]
      : odaLands.reduce((a, b) => (b.gold > a.gold ? b : a));

  if (!payProv || payProv.gold < g.costGold) {
    return { ok: false, msg: `資金が不足しています（必要: 金${g.costGold}）` };
  }

  payProv.gold -= g.costGold;
  state.ap = Math.max(0, state.ap - g.costAp);
  state.gushin.splice(idx, 1);

  const sairyoMult = 1.0 + getPolicyLv(state, "sairyo") * 0.25;
  let resultMsg = "";

  if (g.type === "market") {
    const p = state.provinces[g.pid];
    const gain = Math.floor(55 * sairyoMult);
    p.town = Math.min(getMaxTown(p), p.town + gain);
    p.control = Math.min(100, (p.control ?? 65) + 8);
    resultMsg = `🏮【具申採用：市場拡張】${g.officer}の献策により${p.castle || p.name}の商業 +${gain}・掌握 +8%！`;
  } else if (g.type === "equip_boost") {
    const p = state.provinces[g.pid];
    const addEq = Math.floor(90 * sairyoMult);
    p.horses = (p.horses || 0) + addEq;
    p.guns = (p.guns || 0) + addEq;
    p.cannons = (p.cannons || 0) + 6;
    resultMsg = `⚒【具申採用：軍備増産】${p.castle || p.name}に軍馬+${addEq}・鉄砲+${addEq}・大筒+6を配備！`;
  } else if (g.type === "pull") {
    const tgt = state.provinces[g.targetPid];
    const dst = state.provinces[g.pid];
    const schInt = getOffStat(state, g.officer).知略;
    const prob = Math.min(0.75, 0.42 + (schInt - 80) * 0.01 + getCurrentRankData(state).dip_bonus * 0.5);
    if (tgt && tgt.officers.includes(g.targetOfficer) && Math.random() < prob) {
      tgt.officers = tgt.officers.filter((o) => o !== g.targetOfficer);
      if (tgt.lord === g.targetOfficer) tgt.lord = tgt.officers[0] || tgt.daimyo;
      dst.officers.push(g.targetOfficer);
      resultMsg = `🕵【引抜成功！】${g.officer}の調略により、${tgt.owner}家の【${g.targetOfficer}】が織田家へ寝返りました！`;
      pushTicker(state, "🕵", `${g.targetOfficer}を織田家へ引抜成功！`);
    } else {
      resultMsg = `🕵【引抜失敗】${g.targetOfficer}への調略は敵方の警戒に阻まれ失敗しました。`;
    }
  } else if (g.type === "burn") {
    const tgt = state.provinces[g.targetPid];
    const lr = Math.floor(randInt(400, 750) * sairyoMult);
    const ld = Math.floor(35 * sairyoMult);
    const ls = Math.floor(randInt(70, 140) * sairyoMult);
    tgt.rice = Math.max(0, tgt.rice - lr);
    tgt.defense = Math.max(0, tgt.defense - ld);
    tgt.ash = Math.max(0, tgt.ash - ls);
    resultMsg = `🔥【焼討成功！】${g.officer}の奇襲で${tgt.castle || tgt.name}の兵糧-${lr}・城壁-${ld}・兵-${ls}！`;
    pushTicker(state, "🔥", `${tgt.castle || tgt.name}への焼討成功`);
  } else if (g.type === "hire_ronin") {
    const p = state.provinces[g.pid];
    if (p.ronin.includes(g.targetOfficer)) {
      p.ronin = p.ronin.filter((r) => r !== g.targetOfficer);
      p.officers.push(g.targetOfficer);
      resultMsg = `📜【名将登用】${g.officer}の推挙により【${g.targetOfficer}】を召し抱えました！`;
      pushTicker(state, "📜", `名将・${g.targetOfficer}が織田家へ仕官`);
    } else {
      resultMsg = "対象の浪人はすでに他家へ仕官していました。";
    }
  } else if (g.type === "recruit_boost") {
    const p = state.provinces[g.pid];
    const add = Math.floor(260 * sairyoMult);
    p.ash += add;
    p.tr = Math.min(100, p.tr + 8);
    resultMsg = `⚔【精兵募集】${g.officer}の献策により${p.castle || p.name}に兵士 +${add}名・練度 +8！`;
  }

  addOfficerMerit(state, g.officer, 40);
  appendLog(state, resultMsg);
  return { ok: true, msg: resultMsg };
}

// ------------------------------------------------------------
// 軍備コマンド（募兵 ＋ 軍馬・鉄砲・大筒の緊急調達 ＋ 訓練・武装）
// ------------------------------------------------------------
export function cmdRecruitTroops(state, pid, cnt) {
  const p = state.provinces[pid];
  const popLimit = Math.max(0, Math.min(p.pop - 15000, Math.floor(p.pop / 8), 600 * state.ap));
  const maxAfford = Math.min(p.gold, p.rice, popLimit);
  if (cnt < 1 || cnt > maxAfford) {
    return { ok: false, msg: "金・兵糧・徴兵可能人口または労力(AP)が不足しています。" };
  }
  const apUsed = Math.max(1, Math.min(state.ap, Math.ceil(cnt / 600.0)));
  p.gold -= cnt;
  p.rice -= cnt;
  p.pop -= cnt;
  const curTot = getTotalSoldiers(p);
  p.tr = Math.floor((curTot * p.tr + cnt * 35) / (curTot + cnt));
  p.ash += cnt;

  const heinoLv = getPolicyLv(state, "heino");
  const dropMult = heinoLv > 0 ? Math.max(0.35, 1.0 - heinoLv * 0.22) : 1.0;
  const drop = Math.max(1, Math.floor(Math.min(30, Math.max(2, Math.floor(cnt / 40))) * dropMult));
  p.loyalty = Math.max(5, p.loyalty - drop);
  state.ap = Math.max(0, state.ap - apUsed);
  const msg = `${p.castle || p.name}にて兵士 ${cnt}名 を募集！（消費: 金${cnt.toLocaleString()}・糧${cnt.toLocaleString()}・労力${apUsed} / 民忠-${drop}）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdProduceEquipment(state, pid, eqType, qty) {
  const p = state.provinces[pid];
  if (state.ap <= 0) return { ok: false, msg: "労力(AP)が不足しています。" };
  const teppoLv = p.owner === "織田" ? getPolicyLv(state, "teppo") : 0;
  const unitCost =
    eqType === "horses"
      ? 2
      : eqType === "guns"
      ? Math.max(2, 3 - (teppoLv >= 1 ? 1 : 0))
      : Math.max(16, 22 - teppoLv * 2);
  const label = eqType === "horses" ? "軍馬" : eqType === "guns" ? "鉄砲" : "大筒";
  const unitWord = eqType === "horses" ? "頭" : eqType === "guns" ? "挺" : "門";

  const maxQty = Math.floor(p.gold / unitCost);
  if (qty < 1 || qty > maxQty) {
    return { ok: false, msg: `資金が不足しています（単価: 金${unitCost} / 最大:${maxQty}${unitWord}）` };
  }
  const cost = qty * unitCost;
  p.gold -= cost;
  p[eqType] = (p[eqType] || 0) + qty;
  state.ap = Math.max(0, state.ap - 1);
  const msg = `${p.castle || p.name}にて【${label}】を ${qty}${unitWord} 緊急調達！（消費: 金${cost.toLocaleString()}・労力1）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdTrain(state, pid, inv) {
  const p = state.provinces[pid];
  if (p.tr >= 100) return { ok: false, msg: "訓練度はすでに100です。" };
  const maxR = Math.min(300 * state.ap, p.rice);
  if (inv < 20 || inv > maxR) return { ok: false, msg: "投入兵糧が範囲外です。" };
  const apUsed = Math.max(1, Math.min(state.ap, Math.ceil(inv / 300.0)));
  p.rice -= inv;
  const bestLead = p.officers.reduce((acc, o) => Math.max(acc, getOffStat(state, o).統率), 75);
  const rBonus = getCurrentRankData(state).eff_bonus * (1.0 + getPolicyLv(state, "heino") * 0.12);
  const gain = Math.max(2, Math.floor((inv / 15.0) * (bestLead / 85.0) * rBonus));
  p.tr = Math.min(100, p.tr + gain);
  state.ap = Math.max(0, state.ap - apUsed);
  const msg = `${p.castle || p.name}で軍事教練を実施：訓練度 +${gain} → ${p.tr}（消費: 兵糧${inv}・労力${apUsed}）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdArms(state, pid, inv) {
  const p = state.provinces[pid];
  if (p.ar >= 100) return { ok: false, msg: "武装度はすでに100です。" };
  const maxG = Math.min(300 * state.ap, p.gold);
  if (inv < 20 || inv > maxG) return { ok: false, msg: "投入金が範囲外です。" };
  const apUsed = Math.max(1, Math.min(state.ap, Math.ceil(inv / 300.0)));
  p.gold -= inv;
  const rBonus = getCurrentRankData(state).eff_bonus * (1.0 + getPolicyLv(state, "heino") * 0.12);
  const gain = Math.max(
    2,
    Math.floor((inv / 15.0) * (1.0 + p.port * 0.08 + p.culture / 200.0) * rBonus)
  );
  p.ar = Math.min(100, p.ar + gain);
  state.ap = Math.max(0, state.ap - apUsed);
  const msg = `${p.castle || p.name}で武具整備を実施：武装度 +${gain} → ${p.ar}（消費: 金${inv}・労力${apUsed}）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdInvestLandTown(state, pid, inv) {
  const p = state.provinces[pid];
  const curMaxK = getMaxKokudaka(p);
  const curMaxT = getMaxTown(p);
  if (p.kokudaka >= curMaxK && p.town >= curMaxT) {
    return {
      ok: false,
      msg: "現在の人口・文化規模における石高・商業上限に達しています。「文化振興」を行うか人口の増加を待ってください。",
    };
  }
  const maxInv = Math.min(300 * state.ap, p.gold);
  if (inv < 20 || inv > maxInv) return { ok: false, msg: "投入金が範囲外です。" };
  const apUsed = Math.max(1, Math.min(state.ap, Math.ceil(inv / 300.0)));
  const [bestOff, polVal] = getBestPolOfficer(state, p);
  const rBonus = getCurrentRankData(state).eff_bonus;
  p.gold -= inv;
  const gk = Math.max(4, Math.floor((inv / 6.0) * (polVal / 85.0) * rBonus));
  const gt = Math.max(4, Math.floor((inv / 6.0) * (polVal / 85.0) * rBonus));
  p.kokudaka = Math.min(curMaxK, p.kokudaka + gk);
  p.town = Math.min(curMaxT, p.town + gt);
  p.pop = Math.min(getMaxPopCap(p), p.pop + (gk + gt) * 20);
  p.control = Math.min(100, (p.control ?? 65) + 4 * apUsed);
  state.ap = Math.max(0, state.ap - apUsed);
  addDaimyoExp(state, "織田", 20 * apUsed);
  addOfficerMerit(state, bestOff, 20 * apUsed);
  const msg = `${p.castle || p.name}で開墾・楽市投資：石高+${gk} / 商業+${gt} / 掌握+${4 * apUsed}%（消費: 金${inv}・労力${apUsed}）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdInvestCulture(state, pid, inv) {
  const p = state.provinces[pid];
  const maxInv = Math.min(300 * state.ap, p.gold);
  if (inv < 50 || inv > maxInv) return { ok: false, msg: "投入金が範囲外です。" };
  const apUsed = Math.max(1, Math.min(state.ap, Math.ceil(inv / 300.0)));
  const [bestOff, polVal] = getBestPolOfficer(state, p);
  const rBonus = getCurrentRankData(state).eff_bonus;
  p.gold -= inv;
  p.max_cul = (p.max_cul ?? 100) + 3 * apUsed;
  const gc = Math.max(2, Math.floor((inv / 16.0) * (polVal / 80.0) * rBonus));
  p.culture = Math.min(p.max_cul, p.culture + gc);
  p.loyalty = Math.min(100, p.loyalty + 4 * apUsed);
  state.ap = Math.max(0, state.ap - apUsed);
  addOfficerMerit(state, bestOff, 18 * apUsed);
  const promoMsg = checkAutoCourtPromotion(state);
  const msg =
    `${p.name}で文化・茶の湯振興：文化+${gc} → ${p.culture}/${p.max_cul}（消費: 金${inv}・労力${apUsed}）` +
    (promoMsg ? `\n${promoMsg}` : "");
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdFloodAndAlms(state, pid, inv) {
  const p = state.provinces[pid];
  const maxInv = Math.min(250 * state.ap, p.gold);
  if (inv < 20 || inv > maxInv) return { ok: false, msg: "投入金が範囲外です。" };
  const apUsed = Math.max(1, Math.min(state.ap, Math.ceil(inv / 250.0)));
  const [bestOff, polVal] = getBestPolOfficer(state, p);
  const rBonus = getCurrentRankData(state).eff_bonus;
  p.gold -= inv;
  const gain = Math.max(2, Math.floor((inv / 9.0) * (polVal / 80.0) * rBonus));
  p.flood = Math.min(100, p.flood + gain);
  p.loyalty = Math.min(100, p.loyalty + Math.max(3, Math.floor(gain / 2)));
  p.pop = Math.min(getMaxPopCap(p), p.pop + gain * 35);
  state.ap = Math.max(0, state.ap - apUsed);
  addOfficerMerit(state, bestOff, 15 * apUsed);
  const msg = `${p.name}で治水・施し実施：治水+${gain} → ${p.flood} / 民忠→${p.loyalty}（消費: 金${inv}・労力${apUsed}）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdRepairCastle(state, pid, inv) {
  const p = state.provinces[pid];
  if (p.defense >= p.max_def) return { ok: false, msg: "城壁はすでに最大まで修復されています。" };
  const maxG = Math.min(300 * state.ap, p.gold);
  if (inv < 20 || inv > maxG) return { ok: false, msg: "投入金が範囲外です。" };
  const apUsed = Math.max(1, Math.min(state.ap, Math.ceil(inv / 300.0)));
  const rBonus = getCurrentRankData(state).eff_bonus;
  p.gold -= inv;
  p.defense = Math.min(p.max_def, p.defense + Math.floor(inv * 0.45 * rBonus));
  state.ap = Math.max(0, state.ap - apUsed);
  const msg = `${p.castle || p.name}の城壁を修復：城壁 ${p.defense}/${p.max_def}（消費: 金${inv}・労力${apUsed}）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdBuildFort(state, pid, cnt) {
  const p = state.provinces[pid];
  const maxF = Math.min(MAX_FORT - p.fort, state.ap, Math.floor(p.gold / 350), Math.floor(p.rice / 200));
  if (cnt < 1 || cnt > maxF) return { ok: false, msg: "出丸砦の築造数が上限外または物資・労力不足です。" };
  p.gold -= 350 * cnt;
  p.rice -= 200 * cnt;
  p.fort += cnt;
  p.max_def = Math.min(MAX_CASTLE, p.max_def + 25 * cnt);
  p.defense = Math.min(p.max_def, p.defense + 25 * cnt);
  state.ap = Math.max(0, state.ap - cnt);
  const msg = `${p.castle || p.name}に出丸砦を ${cnt}基 築造（計${p.fort}/${MAX_FORT}基 / 消費: 金${350 * cnt}・兵糧${200 * cnt}・労力${cnt}）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdDigMine(state, pid, cnt) {
  const p = state.provinces[pid];
  const maxM = getMaxMineLv(p);
  const maxUp = Math.min(maxM - p.mine, state.ap * 2, Math.floor(p.gold / 300));
  if (p.mine === 0 || cnt < 1 || cnt > maxUp) {
    return { ok: false, msg: "金山開発が不可能です（上限到達または金・労力不足）。" };
  }
  const apUsed = Math.max(1, Math.min(state.ap, Math.ceil(cnt / 2.0)));
  p.gold -= 300 * cnt;
  p.mine += cnt;
  state.ap = Math.max(0, state.ap - apUsed);
  const msg = `${p.name}の金山を Lv${p.mine}/${maxM} に拡張！（消費: 金${300 * cnt}・労力${apUsed}）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdDevPort(state, pid, cnt) {
  const p = state.provinces[pid];
  const maxP = getMaxPortLv(p);
  const maxUp = Math.min(maxP - p.port, state.ap * 2, Math.floor(p.gold / 250));
  if (p.port === 0 || cnt < 1 || cnt > maxUp) {
    return { ok: false, msg: "港湾開発が不可能です（上限到達または金・労力不足）。" };
  }
  const apUsed = Math.max(1, Math.min(state.ap, Math.ceil(cnt / 2.0)));
  p.gold -= 250 * cnt;
  p.port += cnt;
  p.max_cul = (p.max_cul ?? 100) + 2 * cnt;
  p.culture = Math.min(p.max_cul, p.culture + 3 * cnt);
  p.town = Math.min(getMaxTown(p), p.town + 25 * cnt);
  state.ap = Math.max(0, state.ap - apUsed);
  const msg = `${p.name}の港湾を Lv${p.port}/${maxP} に拡張！（商業+${25 * cnt} / 南蛮文化+${3 * cnt} / 消費: 金${250 * cnt}・労力${apUsed}）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdRecruitRonin(state, pid, roninName) {
  const p = state.provinces[pid];
  if (p.owner !== "織田" || !p.ronin.includes(roninName)) {
    return { ok: false, msg: "対象の浪人が見当たりません。" };
  }
  if (state.ap <= 0 || p.gold < 150) {
    return { ok: false, msg: "仕官支度金（金150）または労力（1）が不足しています。" };
  }
  p.gold -= 150;
  p.ronin = p.ronin.filter((r) => r !== roninName);
  p.officers.push(roninName);
  state.ap = Math.max(0, state.ap - 1);
  const msg = `${p.name}にて名将【${roninName}】を召し抱えました！（消費: 金150・労力1）`;
  appendLog(state, msg);
  pushTicker(state, "📜", `名将・${roninName}を登用`);
  return { ok: true, msg };
}

export function cmdTransferOfficer(state, srcPid, dstPid, offName) {
  const src = state.provinces[srcPid];
  const dst = state.provinces[dstPid];
  if (!src || !dst || src.owner !== "織田" || dst.owner !== "織田") {
    return { ok: false, msg: "自領同士を選択してください。" };
  }
  if (src.officers.length <= 1) {
    return { ok: false, msg: "最低1名の城代武将を残す必要があります。" };
  }
  if (!src.officers.includes(offName) || state.ap <= 0) {
    return { ok: false, msg: "武将または労力(AP)が不足しています。" };
  }
  src.officers = src.officers.filter((o) => o !== offName);
  if (src.lord === offName) src.lord = src.officers[0] || src.daimyo;
  dst.officers.push(offName);
  state.ap = Math.max(0, state.ap - 1);
  const msg = `武将【${offName}】が ${src.castle || src.name} から ${dst.castle || dst.name} へ着任しました！（消費: 労力1）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdCourtDonation(state) {
  if (state.ap <= 0) return { ok: false, msg: "労力(AP)が不足しています。" };
  if (state.courtRankIdx >= COURT_RANKS.length - 1) {
    return { ok: false, msg: "すでに最高官位（征夷大将軍）です。" };
  }
  const myLands = Object.values(state.provinces).filter((v) => v.owner === "織田");
  if (myLands.length === 0) return { ok: false, msg: "自領がありません。" };
  const richest = myLands.reduce((a, b) => (b.gold > a.gold ? b : a));
  const reqGold = 600 + state.courtRankIdx * 300;
  if (richest.gold < reqGold) {
    return { ok: false, msg: `最大国庫（${richest.name}: 金${richest.gold}）に金 ${reqGold} が必要です。` };
  }
  richest.gold -= reqGold;
  state.courtRankIdx += 1;
  const newR = getCurrentRankData(state);
  state.daimyoStats["織田"].統率 = Math.min(110, state.daimyoStats["織田"].統率 + 2);
  state.daimyoStats["織田"].政道 = Math.min(110, state.daimyoStats["織田"].政道 + 2);
  state.ap = Math.max(0, state.ap - 1);
  const msg = `👑 朝廷献金（${richest.name}より金${reqGold}・労力1）により【${newR.title}】に叙任されました！`;
  appendLog(state, msg);
  pushTicker(state, "👑", `${newR.title}に叙任！`);
  return { ok: true, msg };
}

export function cmdAlliance(state, targetPid) {
  if (state.ap <= 0) return { ok: false, msg: "労力(AP)が不足しています。" };
  const p = state.provinces[targetPid];
  const targetOwner = p.owner;
  if (targetOwner === "織田" || state.alliances.includes(targetOwner)) {
    return { ok: false, msg: "すでに自領または同盟済みです。" };
  }
  const myLands = Object.values(state.provinces).filter((v) => v.owner === "織田");
  const richest = myLands.reduce((a, b) => (b.gold > a.gold ? b : a));
  if (richest.gold < 600) return { ok: false, msg: "使者支度金（金600）が不足しています。" };

  const myMaxCulture = myLands.reduce((acc, v) => Math.max(acc, v.culture), 50);
  const rData = getCurrentRankData(state);
  const prestigeBonus = Math.min(0.15, calcOdaPrestige(state) / 3000.0);
  const culBonusProb = (myMaxCulture - 50) * 0.004 + rData.dip_bonus + prestigeBonus;

  richest.gold -= 600;
  state.ap = Math.max(0, state.ap - 1);
  if (Math.random() < Math.min(0.88, 0.5 + culBonusProb)) {
    state.alliances.push(targetOwner);
    const msg = `🤝 ${p.daimyo}（${targetOwner}家）と同盟を締結しました！（消費: 金600・労力1）`;
    appendLog(state, msg);
    pushTicker(state, "🤝", `${targetOwner}家と同盟締結`);
    return { ok: true, msg };
  }
  const msg = `使者を派遣しましたが、${p.daimyo}に同盟を拒絶されました…（消費: 金600・労力1）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdBreakAlliance(state, targetOwner) {
  if (state.ap <= 0) return { ok: false, msg: "労力(AP)が不足しています。" };
  if (!state.alliances.includes(targetOwner)) {
    return { ok: false, msg: "同盟関係にありません。" };
  }
  state.alliances = state.alliances.filter((a) => a !== targetOwner);
  state.ap = Math.max(0, state.ap - 1);
  const msg = `📜 ${targetOwner}家へ手切れ状を送付し、同盟を破棄しました！（消費: 労力1）`;
  appendLog(state, msg);
  pushTicker(state, "📜", `${targetOwner}家との同盟を破棄`);
  return { ok: true, msg };
}

export function cmdThreat(state, targetPid) {
  if (state.ap <= 0) return { ok: false, msg: "労力(AP)が不足しています。" };
  const p = state.provinces[targetPid];
  const targetOwner = p.owner;
  if (targetOwner === "織田") return { ok: false, msg: "自領には実行できません。" };

  const targetLands = Object.values(state.provinces).filter((v) => v.owner === targetOwner);
  state.ap = Math.max(0, state.ap - 1);

  if (targetLands.length >= 2) {
    const msg = `⚔ ${p.daimyo}（${targetOwner}家・領${targetLands.length}国）は「我らにまだ余力あり！」と降伏勧告を一蹴しました！（消費: 労力1）`;
    appendLog(state, msg);
    return { ok: true, msg };
  }

  const myLands = Object.values(state.provinces).filter((v) => v.owner === "織田");
  const pTot = myLands.reduce((acc, v) => acc + getTotalSoldiers(v), 0);
  const tTot = getTotalSoldiers(p);
  const daimyoSt = getOffStat(state, p.daimyo);
  const pridePenalty = (daimyoSt.統率 + daimyoSt.蛮勇) / 400.0;
  const prestigeBonus = Math.min(0.2, calcOdaPrestige(state) / 2500.0);
  const successProb = Math.max(0.12, Math.min(0.65, 0.45 + prestigeBonus - pridePenalty));

  if (pTot >= Math.max(2500, tTot * 3.8) && Math.random() < successProb) {
    const oldDaimyo = p.daimyo;
    const oldOffs = [...p.officers];
    p.owner = "織田";
    p.daimyo = state.daimyoStats["織田"].名前;
    p.control = 40;
    p.officers = [];
    for (const o of oldOffs) {
      if (o === oldDaimyo) p.ronin.push(o);
      else p.officers.push(o);
    }
    if (p.officers.length === 0) p.officers = ["織田城代"];
    p.lord = p.officers[0];

    const promo = checkAutoCourtPromotion(state);
    const msg =
      `⚔ 降伏勧告成功！孤立無援となった${oldDaimyo}はついに【${p.castle || p.name}】を明け渡しました！` +
      (promo ? `\n${promo}` : "");
    appendLog(state, msg);
    pushTicker(state, "🏳", `${p.castle || p.name}が降伏勧告に屈し開城`);
    return { ok: true, msg };
  }

  const msg = `⚔ ${p.daimyo}は城門を固く閉ざし、徹底抗戦を宣言しました！（消費: 労力1）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdNinja(state, targetPid, type) {
  if (state.ap <= 0) return { ok: false, msg: "労力(AP)が不足しています。" };
  const p = state.provinces[targetPid];
  if (p.owner === "織田") return { ok: false, msg: "敵領を選択してください。" };
  const myLands = Object.values(state.provinces).filter((v) => v.owner === "織田");
  const src = myLands.reduce((a, b) => (b.gold > a.gold ? b : a));
  if (src.gold < 150) return { ok: false, msg: "忍び工作資金（金150）が不足しています。" };

  src.gold -= 150;
  state.ap = Math.max(0, state.ap - 1);
  if (type === "arson") {
    if (Math.random() < 0.65) {
      const lr = randInt(300, 700);
      const ls = randInt(40, 100);
      p.rice = Math.max(0, p.rice - lr);
      p.ash = Math.max(0, p.ash - ls);
      p.defense = Math.max(0, p.defense - 25);
      const msg = `🔥 ${p.castle || p.name}への放火工作成功！兵糧 -${lr}、兵士 -${ls}、城壁 -25！（消費: 金150・労力1）`;
      appendLog(state, msg);
      return { ok: true, msg };
    }
    const msg = `${p.name}へ潜入した忍びは捕縛され、放火工作は失敗しました。（消費: 金150・労力1）`;
    appendLog(state, msg);
    return { ok: true, msg };
  } else {
    if (Math.random() < 0.7) {
      p.loyalty = Math.max(5, p.loyalty - 25);
      const msg = `🗣 ${p.name}への流言飛語成功！民忠が -25 低下（現在:${p.loyalty}）！（消費: 金150・労力1）`;
      appendLog(state, msg);
      return { ok: true, msg };
    }
    const msg = `${p.name}での流言は敵奉行に鎮静化されました。（消費: 金150・労力1）`;
    appendLog(state, msg);
    return { ok: true, msg };
  }
}

export function cmdMerchant(state, pid, action, amount = 0) {
  const p = state.provinces[pid];
  if (!state.merchantPresent || p.owner !== "織田" || state.ap <= 0) {
    return { ok: false, msg: "商人取引を実行できません。" };
  }
  const rakuichiDisc = 1.0 - getPolicyLv(state, "rakuichi") * 0.05;
  if (action === "buy_rice") {
    const effRate = Math.max(0.45, state.riceRate * rakuichiDisc);
    const maxB = Math.floor(p.gold / effRate);
    if (amount < 10 || amount > maxB) return { ok: false, msg: "購入量が範囲外です。" };
    const costG = Math.floor(amount * effRate);
    p.gold -= costG;
    p.rice += amount;
    state.ap = Math.max(0, state.ap - 1);
    const msg = `${p.name}にて兵糧 ${amount}石 を購入（消費: 金${costG.toLocaleString()}・労力1）`;
    appendLog(state, msg);
    return { ok: true, msg };
  }
  if (action === "sell_rice") {
    if (amount < 10 || amount > p.rice) return { ok: false, msg: "売却量が範囲外です。" };
    const gainG = Math.floor(amount * state.riceRate * (0.85 + getPolicyLv(state, "rakuichi") * 0.04));
    p.rice -= amount;
    p.gold += gainG;
    state.ap = Math.max(0, state.ap - 1);
    const msg = `${p.name}にて兵糧 ${amount}石 を売却（獲得: 金${gainG.toLocaleString()} / 消費: 兵糧${amount}・労力1）`;
    appendLog(state, msg);
    return { ok: true, msg };
  }
  if (action === "buy_tea") {
    if (p.gold < 300) return { ok: false, msg: "金300が必要です。" };
    p.gold -= 300;
    p.max_cul = (p.max_cul ?? 100) + 8;
    p.culture = Math.min(p.max_cul, p.culture + 12);
    p.loyalty = Math.min(100, p.loyalty + 8);
    state.prestigeBonus = (state.prestigeBonus || 0) + 12;
    state.ap = Math.max(0, state.ap - 1);
    const promo = checkAutoCourtPromotion(state);
    const msg =
      `${p.name}で名物茶器を購入！文化+12 / 文化上限+8 / 威信+12（消費: 金300・労力1）` +
      (promo ? `\n${promo}` : "");
    appendLog(state, msg);
    return { ok: true, msg };
  }
  return { ok: false, msg: "不明な取引です。" };
}

export function cmdTransport(state, srcPid, dstPid, g, r) {
  const src = state.provinces[srcPid];
  const dst = state.provinces[dstPid];
  if (!src || !dst || src.owner !== "織田" || dst.owner !== "織田" || !src.adj.includes(dstPid)) {
    return { ok: false, msg: "隣接する自領を選択してください。" };
  }
  if (state.ap <= 0) return { ok: false, msg: "労力(AP)が不足しています。" };
  if (g < 0 || r < 0 || g > src.gold || r > src.rice || (g === 0 && r === 0)) {
    return { ok: false, msg: "輸送数量が不正です。" };
  }
  src.gold -= g;
  src.rice -= r;
  dst.gold += g;
  dst.rice += r;
  state.ap = Math.max(0, state.ap - 1);
  const msg = `${src.name}から${dst.name}へ 金${g.toLocaleString()}・兵糧${r.toLocaleString()} を輸送しました！（消費: 労力1）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

// ============================================================
// 『信長の野望・天道』流 全国1枚マップ上シームレス進軍＆自動合戦エンジン
// ============================================================
export function getUnitClassMeta(classId) {
  return UNIT_CLASSES.find((u) => u.id === classId) || UNIT_CLASSES[0];
}

export function getArmyTotalSoldiers(army) {
  return (army.units || []).reduce((acc, u) => acc + Math.max(0, u.count), 0);
}

export function getArmyMapCoords(state, army) {
  const src = state.provinces[army.srcPid];
  const dst = state.provinces[army.dstPid];
  if (!src || !dst) return [600, 500];
  const [x1, y1] = src.center;
  const [x2, y2] = dst.center;

  if (army.status === "besieging") {
    // 城のすぐ手前（進軍方向側）に包囲陣を張る
    const ang = Math.atan2(y1 - y2, x1 - x2);
    return [x2 + Math.cos(ang) * 30, y2 + Math.sin(ang) * 30];
  }

  // 街道ベジェ曲線上の補間位置
  const t = Math.max(0, Math.min(1, army.progress || 0));
  const mx = (x1 + x2) / 2 + (y1 - y2) * 0.08;
  const my = (y1 + y2) / 2 + (x2 - x1) * 0.08;
  const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
  const by = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
  return [bx, by];
}

export function getUnitClassMatchup(attClass, defClass) {
  const isCav = (c) => c === "騎馬隊" || c === "騎馬鉄砲";
  const isGun = (c) => c === "鉄砲隊" || c === "騎馬鉄砲";
  const isAsh = (c) => c === "足軽隊";

  if (isCav(attClass) && isGun(defClass)) return 1.28;
  if (isGun(attClass) && isAsh(defClass)) return 1.28;
  if (isAsh(attClass) && isCav(defClass)) return 1.28;
  if (isGun(attClass) && isCav(defClass)) return 0.84;
  if (isAsh(attClass) && isGun(defClass)) return 0.84;
  if (isCav(attClass) && isAsh(defClass)) return 0.84;
  return 1.0;
}

export function getOfficerSkillName(state, leaderName, unitClass) {
  for (const key of ["sandan", "akazonae", "kurumagakari", "shinsan"]) {
    const sk = TACTICAL_SKILLS[key];
    if (sk.officers.includes(leaderName)) return sk.name;
  }
  const st = getOffStat(state, leaderName);
  if (unitClass === "鉄砲隊" || unitClass === "騎馬鉄砲") return "三段撃ち・鉄砲斉射";
  if (unitClass === "騎馬隊") return "赤備え・疾風猛突撃";
  if (unitClass === "大筒隊") return "国崩し・大筒轟撃";
  if (st.知略 >= 88) return "十面埋伏・神算鬼謀";
  if (st.武勇 >= 88) return "車懸り・八方薙ぎ";
  return "軍配鼓舞・一斉突撃";
}

// ------------------------------------------------------------
// 軍団出陣（装備消費チェック → 全国マップ上に軍団コマを配置）
// ------------------------------------------------------------
export function dispatchArmyOnMap(state, srcPid, targetPid, unitConfigs, cg, cr) {
  const src = state.provinces[srcPid];
  const dst = state.provinces[targetPid];
  if (!src || !dst || src.owner !== "織田") return { ok: false, msg: "自領から出陣してください。" };
  if (state.ap <= 0) return { ok: false, msg: "労力(AP)が不足しています。" };
  if (!src.adj.includes(targetPid)) return { ok: false, msg: `${dst.name}とは街道が直結していません！` };
  if (state.alliances.includes(dst.owner)) {
    return { ok: false, msg: `${dst.daimyo}とは不戦同盟中です！` };
  }
  if (src.officers.length <= 1) {
    return { ok: false, msg: "留守居役を含め2名以上の武将が必要です。" };
  }

  let totTroops = 0;
  let reqHorses = 0;
  let reqGuns = 0;
  let reqCannons = 0;
  const validUnits = [];

  for (const cfg of unitConfigs) {
    if (cfg.count < 0) return { ok: false, msg: "兵数は0以上を指定してください。" };
    if (cfg.count === 0) continue;
    const meta = getUnitClassMeta(cfg.unitClass);
    const h = Math.ceil(cfg.count * meta.reqHorse);
    const g = Math.ceil(cfg.count * meta.reqGun);
    const c = Math.ceil(cfg.count * meta.reqCannon);
    totTroops += cfg.count;
    reqHorses += h;
    reqGuns += g;
    reqCannons += c;
    validUnits.push({
      leader: cfg.leader,
      unitClass: cfg.unitClass,
      count: cfg.count,
      maxCount: cfg.count,
      horses: h,
      guns: g,
      cannons: c,
      gauge: 35,
    });
  }

  if (validUnits.length === 0 || totTroops <= 0) {
    return { ok: false, msg: "出陣する部隊の兵数を1名以上指定してください。" };
  }
  if (totTroops >= getTotalSoldiers(src)) {
    return { ok: false, msg: "城の留守居兵を最低1名残す必要があります。" };
  }
  if (reqHorses > (src.horses || 0)) {
    return { ok: false, msg: `軍馬が不足しています（必要:${reqHorses}頭 / 保有:${src.horses || 0}頭）` };
  }
  if (reqGuns > (src.guns || 0)) {
    return { ok: false, msg: `鉄砲が不足しています（必要:${reqGuns}挺 / 保有:${src.guns || 0}挺）` };
  }
  if (reqCannons > (src.cannons || 0)) {
    return { ok: false, msg: `大筒が不足しています（必要:${reqCannons}門 / 保有:${src.cannons || 0}門）` };
  }
  if (cr < Math.floor(totTroops * 0.5) || cg < 0 || cg > src.gold || cr > src.rice) {
    return { ok: false, msg: "携帯金・携帯兵糧（出撃兵数の半分以上）を確認してください。" };
  }

  // 出陣武将の抽出（最低1名は城に残す）
  let marchingLeaders = [];
  for (const u of validUnits) {
    if (!marchingLeaders.includes(u.leader)) marchingLeaders.push(u.leader);
  }
  if (marchingLeaders.length >= src.officers.length) {
    marchingLeaders = marchingLeaders.slice(0, -1);
    for (const u of validUnits) {
      if (!marchingLeaders.includes(u.leader)) {
        u.leader = marchingLeaders[0];
      }
    }
  }

  src.officers = src.officers.filter((o) => !marchingLeaders.includes(o));
  if (!src.officers.includes(src.lord)) src.lord = src.officers[0] || src.daimyo;

  src.ash = Math.max(0, src.ash - totTroops);
  src.horses = Math.max(0, (src.horses || 0) - reqHorses);
  src.guns = Math.max(0, (src.guns || 0) - reqGuns);
  src.cannons = Math.max(0, (src.cannons || 0) - reqCannons);
  src.gold -= cg;
  src.rice -= cr;
  state.ap = Math.max(0, state.ap - 1);

  const avgSpeed =
    validUnits.reduce((a, u) => a + getUnitClassMeta(u.unitClass).speed, 0) / validUnits.length;

  const army = {
    id: state.nextArmyId++,
    owner: "織田",
    daimyo: state.daimyoStats["織田"].名前,
    srcPid,
    dstPid: targetPid,
    progress: 0.04,
    speedPerDay: avgSpeed,
    units: validUnits,
    marchingLeaders,
    initialTroops: totTroops,
    carGold: cg,
    carRice: cr,
    tr: src.tr,
    ar: src.ar,
    status: "marching",
    combatTargetId: null,
  };

  state.armies.push(army);
  state.simPaused = false; // 出陣と同時にリアルタイム進軍開始！

  const msg = `🚩 織田軍（総大将:${validUnits[0].leader} / 兵${totTroops.toLocaleString()}名）が ${src.castle || src.name} より ${dst.castle || dst.name} へ出陣！`;
  appendLog(state, msg);
  pushTicker(state, "🚩", `織田軍(${validUnits[0].leader}隊 ${totTroops}名)が${dst.castle || dst.name}へ進軍開始！`);
  return { ok: true, msg, army };
}

export function cmdOrderArmyRetreat(state, armyId) {
  const army = (state.armies || []).find((a) => a.id === armyId && a.owner === "織田");
  if (!army) return { ok: false, msg: "対象の軍団が見つかりません。" };
  if (army.status === "retreating") return { ok: false, msg: "すでに帰還中です。" };
  const oldSrc = army.srcPid;
  army.srcPid = army.dstPid;
  army.dstPid = oldSrc;
  army.progress = Math.max(0.05, 1.0 - army.progress);
  army.status = "retreating";
  army.combatTargetId = null;
  const dstP = state.provinces[army.dstPid];
  const msg = `↩ 織田軍（${army.units[0]?.leader}隊）に帰還命令を発令（${dstP?.castle || dstP?.name}へ撤収中）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

// ------------------------------------------------------------
// 1日（デイリー）リアルタイム進行ステップ（街道進軍・自動野戦・包囲攻城戦・AI軍進軍）
// ------------------------------------------------------------
export function stepCampaignDay(state) {
  ensureShinseiFields(state);
  if (state.gameOver) return { monthEnded: false };

  state.mapFx = [];
  state.mapCutin = null;

  const tenkaMult = 1.0 + getPolicyLv(state, "tenkafubu") * 0.12;
  const teppoMult = 1.0 + getPolicyLv(state, "teppo") * 0.14;
  const horoMult = 1.0 + getPolicyLv(state, "horoshu") * 0.15;

  // 1. 街道上の敵対軍団同士の遭遇判定（街道野戦）
  for (let i = 0; i < state.armies.length; i++) {
    const a = state.armies[i];
    if (getArmyTotalSoldiers(a) <= 0) continue;
    for (let j = i + 1; j < state.armies.length; j++) {
      const b = state.armies[j];
      if (getArmyTotalSoldiers(b) <= 0) continue;
      if (a.owner === b.owner) continue;
      if (
        (a.owner === "織田" && state.alliances.includes(b.owner)) ||
        (b.owner === "織田" && state.alliances.includes(a.owner))
      ) {
        continue;
      }

      const sameRoadOpposite = a.srcPid === b.dstPid && a.dstPid === b.srcPid;
      const sameRoadSameDir = a.srcPid === b.srcPid && a.dstPid === b.dstPid;
      if (sameRoadOpposite && a.progress + b.progress >= 0.86) {
        a.status = "fighting_field";
        b.status = "fighting_field";
        a.combatTargetId = b.id;
        b.combatTargetId = a.id;
      } else if (sameRoadSameDir && Math.abs(a.progress - b.progress) <= 0.16) {
        a.status = "fighting_field";
        b.status = "fighting_field";
        a.combatTargetId = b.id;
        b.combatTargetId = a.id;
      }
    }
  }

  // 2. 各軍団の行動処理（街道進軍 / 街道野戦 / 包囲攻城戦）
  const resolvedClashes = new Set();
  for (const army of [...state.armies]) {
    if (getArmyTotalSoldiers(army) <= 0) continue;

    // 兵糧消費（1日あたり兵1000名につき約2石）
    const curTot = getArmyTotalSoldiers(army);
    const dailyEat = Math.max(1, Math.floor(curTot / 450));
    army.carRice = Math.max(0, (army.carRice || 0) - dailyEat);

    if (army.status === "fighting_field") {
      const opp = state.armies.find(
        (x) => x.id === army.combatTargetId && getArmyTotalSoldiers(x) > 0
      );
      if (!opp) {
        army.status = "marching";
        army.combatTargetId = null;
        continue;
      }
      const pairKey = [Math.min(army.id, opp.id), Math.max(army.id, opp.id)].join("_");
      if (!resolvedClashes.has(pairKey)) {
        resolvedClashes.add(pairKey);
        resolveFieldClashTick(state, army, opp, tenkaMult, teppoMult, horoMult);
      }
      continue;
    }

    if (army.status === "besieging") {
      resolveSiegeTick(state, army, tenkaMult, teppoMult, horoMult);
      continue;
    }

    // 街道を進軍中
    army.progress = Math.min(1.0, army.progress + (army.speedPerDay || 0.15));
    if (army.progress >= 1.0) {
      const dst = state.provinces[army.dstPid];
      if (!dst) {
        army.units = [];
        continue;
      }
      if (dst.owner === army.owner) {
        // 自領到着・入城合流
        mergeArmyIntoProvince(state, army, dst);
        army.units = [];
      } else {
        // 敵城へ到達 -> 包囲攻城戦へ突入！
        army.status = "besieging";
        const msg = `🔥 ${army.owner}軍（${army.units[0]?.leader}隊 ${getArmyTotalSoldiers(army)}名）が【${
          dst.castle || dst.name
        }】を包囲！攻城戦開始！`;
        appendLog(state, msg);
        pushTicker(state, "🔥", `${army.owner}軍が${dst.castle || dst.name}を包囲！`);
      }
    }
  }

  // 壊滅した軍団を除去
  state.armies = state.armies.filter((a) => getArmyTotalSoldiers(a) > 0);

  // 3. 5日ごとに他大名AIの富国強兵＆進軍判断
  if (state.day % 5 === 0) {
    runAiStrategicPulse(state);
  }

  // 4. 日付進行＆月末決算
  state.day += 1;
  if (state.day > DAYS_PER_MONTH) {
    const summary = settleMonthEnd(state);
    return { monthEnded: true, summary };
  }

  checkWinOrLose(state);
  return { monthEnded: false };
}

function resolveFieldClashTick(state, a, b, tenkaMult, teppoMult, horoMult) {
  const [fxX, fxY] = getArmyMapCoords(state, a);

  const calcSideStrike = (att, dfn) => {
    const attPol = att.owner === "織田" ? tenkaMult : 1.0;
    let totalDmg = 0;
    let skillTriggered = null;

    for (const u of att.units) {
      if (u.count <= 0) continue;
      const meta = getUnitClassMeta(u.unitClass);
      const st = getOffStat(state, u.leader);
      const effB = getEffectiveBuyu(state, u.leader, u.unitClass.includes("騎馬"));
      const dfnFront = dfn.units.find((x) => x.count > 0) || dfn.units[0];
      const matchMult = dfnFront ? getUnitClassMatchup(u.unitClass, dfnFront.unitClass) : 1.0;
      const gunBonus =
        att.owner === "織田" && (u.unitClass === "鉄砲隊" || u.unitClass === "騎馬鉄砲")
          ? teppoMult
          : 1.0;

      u.gauge = Math.min(100, (u.gauge || 0) + 28 + (att.owner === "織田" ? (horoMult - 1) * 30 : 0));
      let skMult = 1.0;
      if (u.gauge >= 100) {
        u.gauge = 0;
        skMult = 1.65 * (att.owner === "織田" ? horoMult : 1.0);
        skillTriggered = {
          leader: u.leader,
          owner: att.owner,
          skill: getOfficerSkillName(state, u.leader, u.unitClass),
        };
      }

      const raw =
        u.count *
        0.16 *
        meta.fieldMult *
        matchMult *
        ((st.統率 + effB) / 165.0) *
        (1.0 + (att.tr || 80) / 220.0) *
        attPol *
        gunBonus *
        skMult;
      totalDmg += Math.max(8, Math.floor(raw + randInt(6, 16)));
    }
    return { totalDmg, skillTriggered };
  };

  const strikeA = calcSideStrike(a, b);
  const strikeB = calcSideStrike(b, a);

  applyDamageToArmyUnits(state, b, strikeA.totalDmg);
  applyDamageToArmyUnits(state, a, strikeB.totalDmg);

  state.mapFx.push({
    x: fxX,
    y: fxY,
    text: `⚔ ${a.owner}-${strikeB.totalDmg} / ${b.owner}-${strikeA.totalDmg}`,
    color: "#fef08a",
  });

  const trig = strikeA.skillTriggered || strikeB.skillTriggered;
  if (trig && (a.owner === "織田" || b.owner === "織田")) {
    state.mapCutin = {
      title: `⚡ 戦法発動【${trig.skill}】`,
      subtitle: `${trig.owner}軍・${trig.leader}隊が街道野戦で猛威を振るう！`,
    };
  }

  const remA = getArmyTotalSoldiers(a);
  const remB = getArmyTotalSoldiers(b);
  if (remA <= 0 || remB <= 0) {
    const winner = remA > 0 ? a : b;
    const loser = remA > 0 ? b : a;
    winner.status = "marching";
    winner.combatTargetId = null;
    winner.carRice += loser.carRice || 0;
    winner.carGold += loser.carGold || 0;
    if (winner.owner === "織田") {
      for (const u of winner.units) {
        if (u.count > 0) addOfficerMerit(state, u.leader, 45);
      }
    }
    const winMsg = `⚔【街道野戦決着】${winner.owner}軍（${winner.units[0]?.leader}隊）が${loser.owner}軍（${loser.units[0]?.leader}隊）を撃破！`;
    appendLog(state, winMsg);
    pushTicker(state, "⚔", `${winner.owner}軍が街道野戦で${loser.owner}軍を撃破！`);
  }
}

function resolveSiegeTick(state, army, tenkaMult, teppoMult, horoMult) {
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

  const [fxX, fxY] = getArmyMapCoords(state, army);
  const attPol = army.owner === "織田" ? tenkaMult : 1.0;

  let troopDmg = 0;
  let wallDmg = 0;
  let skillTriggered = null;

  for (const u of army.units) {
    if (u.count <= 0) continue;
    const meta = getUnitClassMeta(u.unitClass);
    const st = getOffStat(state, u.leader);
    const gunBonus =
      army.owner === "織田" && (u.unitClass === "鉄砲隊" || u.unitClass === "騎馬鉄砲")
        ? teppoMult
        : 1.0;

    u.gauge = Math.min(100, (u.gauge || 0) + 25);
    let skMult = 1.0;
    if (u.gauge >= 100) {
      u.gauge = 0;
      skMult = 1.55 * (army.owner === "織田" ? horoMult : 1.0);
      skillTriggered = {
        leader: u.leader,
        owner: army.owner,
        skill: getOfficerSkillName(state, u.leader, u.unitClass),
      };
    }

    const basePwr =
      u.count *
      0.15 *
      meta.siegeMult *
      (st.統率 / 85.0) *
      (1.0 + (army.tr || 80) / 220.0) *
      attPol *
      gunBonus *
      skMult;

    // 城壁が残っている間は守備兵への直接被害が軽減され、大筒隊が城壁を大きく削る
    const wallMitigation = 1.0 + (dst.defense || 0) / 260.0;
    troopDmg += Math.max(6, Math.floor(basePwr / wallMitigation + randInt(4, 12)));
    wallDmg += Math.max(3, Math.floor((u.count / 95.0) * meta.wallDmg * (st.統率 / 85.0) * skMult));
  }

  // 城側からの櫓迎撃反撃
  const defTroops = getTotalSoldiers(dst);
  const defLead = dst.officers.length > 0 ? getOffStat(state, dst.officers[0]).統率 : 80;
  const barrageDmg = Math.max(
    5,
    Math.floor(
      (defTroops * 0.11 + (dst.defense || 0) * 0.28 + (dst.fort || 0) * 14) *
        (defLead / 85.0) *
        randUniform(0.85, 1.15)
    )
  );

  dst.defense = Math.max(0, (dst.defense || 0) - wallDmg);
  dst.ash = Math.max(0, (dst.ash || 0) - troopDmg);
  applyDamageToArmyUnits(state, army, barrageDmg);

  state.mapFx.push({
    x: dst.center[0],
    y: dst.center[1] - 24,
    text: `🏯壁-${wallDmg} 兵-${troopDmg}`,
    color: army.owner === "織田" ? "#38bdf8" : "#fb7185",
  });

  if (skillTriggered && (army.owner === "織田" || dst.owner === "織田")) {
    state.mapCutin = {
      title: `⚡ 攻城戦法【${skillTriggered.skill}】`,
      subtitle: `${skillTriggered.owner}軍・${skillTriggered.leader}隊が${dst.castle || dst.name}へ猛攻！`,
    };
  }

  const remAtk = getArmyTotalSoldiers(army);
  const remDef = getTotalSoldiers(dst);

  // 落城判定（守備兵全滅、または城壁崩壊かつ守備兵が攻め手の20%未満で開城）
  if (remAtk > 0 && (remDef <= 0 || (dst.defense <= 0 && remDef < remAtk * 0.2))) {
    dst.ash = 0;
    handleCastleCaptured(state, army, dst);
    army.units = [];
  } else if (remAtk <= 0) {
    const rep = `🛡【防衛成功】${dst.castle || dst.name}（${dst.owner}家）が${army.owner}軍の包囲を撃退しました！`;
    appendLog(state, rep);
    pushTicker(state, "🛡", `${dst.castle || dst.name}が${army.owner}軍を撃退！`);
    if (dst.owner === "織田") {
      for (const o of dst.officers) addOfficerMerit(state, o, 45);
    }
  }
}

function applyDamageToArmyUnits(state, army, totalDmg) {
  let rem = totalDmg;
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
  const tot = getArmyTotalSoldiers(army);
  let sumH = 0, sumG = 0, sumC = 0;
  for (const u of army.units) {
    sumH += u.horses || 0;
    sumG += u.guns || 0;
    sumC += u.cannons || 0;
    if (u.count > 0 && u.leader && !dst.officers.includes(u.leader)) {
      dst.officers.push(u.leader);
    }
  }
  for (const l of army.marchingLeaders || []) {
    if (getOffStat(state, l).alive && !dst.officers.includes(l)) {
      dst.officers.push(l);
    }
  }
  dst.ash = (dst.ash || 0) + tot;
  dst.horses = (dst.horses || 0) + sumH;
  dst.guns = (dst.guns || 0) + sumG;
  dst.cannons = (dst.cannons || 0) + sumC;
  dst.gold += army.carGold || 0;
  dst.rice += army.carRice || 0;
  if (army.owner === "織田") {
    appendLog(state, `🏯 ${army.units[0]?.leader || "織田"}隊（兵${tot}名）が${dst.castle || dst.name}へ入城しました。`);
  }
}

function handleCastleCaptured(state, army, dst) {
  const oldOwner = dst.owner;
  const oldDaimyo = dst.daimyo;
  const defeatedOfficers = dst.officers.filter((o) => getOffStat(state, o).alive);

  const survTroops = getArmyTotalSoldiers(army);
  let survH = 0, survG = 0, survC = 0;
  for (const u of army.units) {
    survH += u.horses || 0;
    survG += u.guns || 0;
    survC += u.cannons || 0;
  }

  dst.owner = army.owner;
  dst.daimyo = state.daimyoStats[army.owner]?.名前 || army.daimyo;
  dst.ash = Math.max(50, survTroops);
  dst.horses = (dst.horses || 0) + survH;
  dst.guns = (dst.guns || 0) + survG;
  dst.cannons = (dst.cannons || 0) + survC;
  dst.gold += army.carGold || 0;
  dst.rice += army.carRice || 0;
  dst.defense = Math.max(60, dst.defense);
  dst.control = 35;

  const validLeaders = (army.marchingLeaders || []).filter((l) => getOffStat(state, l).alive);
  dst.officers = validLeaders.length > 0 ? [...validLeaders] : [dst.daimyo];
  dst.lord = dst.officers[0];

  const remainingLands = Object.values(state.provinces).filter((p) => p.owner === oldOwner);
  const hired = [];
  if (remainingLands.length > 0) {
    remainingLands.sort((a, b) => getTotalSoldiers(b) + b.kokudaka - (getTotalSoldiers(a) + a.kokudaka));
    const retreatDest = remainingLands[0];
    for (const off of defeatedOfficers) {
      if (!retreatDest.officers.includes(off)) {
        if (off === oldDaimyo) retreatDest.officers.unshift(off);
        else retreatDest.officers.push(off);
      }
    }
  } else {
    const hireProb = army.owner === "織田" ? Math.min(0.9, 0.58 + getCurrentRankData(state).dip_bonus) : 0.65;
    for (const off of defeatedOfficers) {
      if (off === oldDaimyo) {
        dst.ronin.push(off);
      } else if (Math.random() < hireProb) {
        dst.officers.push(off);
        hired.push(off);
      } else {
        dst.ronin.push(off);
      }
    }
    pushTicker(state, "💀", `${oldOwner}家は${army.owner}家により滅亡`);
  }

  if (army.owner === "織田") {
    addDaimyoExp(state, "織田", 85);
    for (const l of dst.officers) addOfficerMerit(state, l, 70);
    state.selectedPid = army.dstPid;
    checkAutoCourtPromotion(state);

    // 威風判定
    const ifuTxt = triggerIfuShockwave(state, army.dstPid, army.initialTroops || survTroops);
    const msg =
      `🏆【落城平定】${dst.castle || dst.name}（${dst.name}）を攻略！` +
      (hired.length > 0 ? `（仕官:${hired.join("・")}）` : "") +
      (ifuTxt ? ` ${ifuTxt}` : "");
    appendLog(state, msg);
    pushTicker(state, "🏆", `織田家が${dst.castle || dst.name}を攻略！`);
  } else {
    addDaimyoExp(state, army.owner, 65);
    const msg = `⚔【諸国動乱】${army.owner}軍が【${dst.castle || dst.name}】を攻略しました！`;
    appendLog(state, msg);
    pushTicker(state, "⚔", `${army.owner}家が${dst.castle || dst.name}を攻略`);
  }
}

function triggerIfuShockwave(state, centerPid, totalTroops) {
  const tenkaLv = getPolicyLv(state, "tenkafubu");
  const effTroops = totalTroops + tenkaLv * 400;
  let tier = null;
  if (effTroops >= 4500) tier = "強";
  else if (effTroops >= 2800) tier = "中";
  else if (effTroops >= 1500) tier = "弱";
  if (!tier) return "";

  const centerP = state.provinces[centerPid];
  const prestigeGain = tier === "強" ? 130 : tier === "中" ? 65 : 25;
  state.prestigeBonus = (state.prestigeBonus || 0) + prestigeGain;

  const adjEnemies = centerP.adj
    .map((id) => ({ id, p: state.provinces[id] }))
    .filter(({ p }) => p.owner !== "織田" && !state.alliances.includes(p.owner));

  let flippedName = null;
  for (const { p } of adjEnemies) {
    const loyalDrop = tier === "強" ? 24 : tier === "中" ? 16 : 10;
    const defDrop = tier === "強" ? 60 : tier === "中" ? 35 : 20;
    p.loyalty = Math.max(5, p.loyalty - loyalDrop);
    p.defense = Math.max(0, p.defense - defDrop);

    const ownerLandsCount = Object.values(state.provinces).filter((v) => v.owner === p.owner).length;
    if (
      tier === "強" &&
      !flippedName &&
      (ownerLandsCount === 1 || (p.loyalty <= 35 && getTotalSoldiers(p) < 700)) &&
      Math.random() < 0.25
    ) {
      const oldOwner = p.owner;
      const oldOffs = [...p.officers];
      p.owner = "織田";
      p.daimyo = state.daimyoStats["織田"].名前;
      p.control = 35;
      const remLands = Object.values(state.provinces).filter((v) => v.owner === oldOwner);
      if (remLands.length > 0) {
        for (const o of oldOffs) {
          if (!remLands[0].officers.includes(o)) remLands[0].officers.push(o);
        }
        p.officers = ["織田城代"];
        p.lord = "織田城代";
      } else {
        p.officers = oldOffs.length > 0 ? oldOffs : ["織田城代"];
        p.lord = p.officers[0];
      }
      flippedName = p.castle || p.name;
    }
  }

  pushTicker(state, "🌪", `${centerP.castle || centerP.name}にて【威風・${tier}】発生！(威信+${prestigeGain})`);
  return flippedName
    ? `🌪【威風・${tier}】発生！孤立した${flippedName}が開城！`
    : `🌪【威風・${tier}】発生！(威信+${prestigeGain})`;
}

// ------------------------------------------------------------
// 他大名AIの富国強兵（箱庭建設・装備生産・軍団出陣）
// ------------------------------------------------------------
function runAiStrategicPulse(state) {
  const odaLandsCount = Object.values(state.provinces).filter((p) => p.owner === "織田").length;
  const yearsElapsed = Math.max(0, state.year - 1551);
  const midgameScale = 1.0 + yearsElapsed * 0.3 + Math.max(0, odaLandsCount - 1) * 0.25;
  const warlikeFactions = ["武田", "長尾", "北条", "今川", "本願寺", "斎藤", "足利", "朝倉", "長野"];

  const factions = shuffleArray([
    "本願寺",
    "斎藤",
    "武田",
    "長尾",
    "北条",
    "今川",
    "松平",
    "朝倉",
    "浅井",
    "北畠",
    "足利",
    "畠山",
    "百地",
    "長野",
    "商人",
  ]);

  for (const fac of factions) {
    const facPids = Object.keys(state.provinces)
      .map(Number)
      .filter((pid) => state.provinces[pid].owner === fac);
    if (facPids.length === 0) continue;

    for (const pid of facPids) {
      const p = state.provinces[pid];

      // 浪人登用
      if (p.ronin.length > 0 && p.gold >= 150) {
        p.officers.push(p.ronin.shift());
        p.gold -= 120;
      }

      // 天守増築＆城壁修復
      const tier = getCastleKeepTier(p);
      if (p.defense < p.max_def && p.gold >= 120) {
        p.gold -= 70;
        p.defense = Math.min(p.max_def, p.defense + 45);
      } else if (tier.tier < 4 && p.gold >= tier.upgCost + 250 && Math.random() < 0.35) {
        p.gold -= tier.upgCost;
        p.max_def = Math.max(p.max_def, tier.nextDef + 40);
        p.defense = Math.max(p.defense, tier.nextDef);
      }

      // 箱庭城下町の建設・LvUP（水田・町並・鍛冶屋・牧場・兵舎）
      if (p.gold >= 320 && Math.random() < 0.55) {
        const unlockedIndices = UNLOCK_ORDER.slice(0, getCastleKeepTier(p).slots);
        const emptyIdx = unlockedIndices.find((i) => !p.townGrid[i]);
        if (emptyIdx !== undefined) {
          const bPick =
            fac === "武田"
              ? randChoice(["ranch", "paddy", "barracks"])
              : fac === "本願寺" || fac === "商人"
              ? randChoice(["smith", "town", "nanban"])
              : randChoice(["paddy", "town", "smith", "ranch", "barracks"]);
          p.gold -= 260;
          p.townGrid[emptyIdx] = { type: bPick, lv: 1 };
        } else {
          const upgIdx = unlockedIndices.find((i) => p.townGrid[i] && p.townGrid[i].lv < 3);
          if (upgIdx !== undefined) {
            p.gold -= 320;
            p.townGrid[upgIdx].lv += 1;
          }
        }
      }

      // 兵糧自動買付（兵糧不足防止）
      const totS = getTotalSoldiers(p);
      const desiredRice = Math.max(2400, Math.floor(totS * 1.5));
      if (p.rice < desiredRice && p.gold >= 220) {
        const spend = Math.min(Math.floor(p.gold * 0.4), Math.ceil((desiredRice - p.rice) * 0.85));
        if (spend >= 80) {
          p.gold -= spend;
          p.rice += Math.floor(spend / Math.max(0.75, state.riceRate));
        }
      }

      // 兵士募集＆訓練・武装
      const maxArmy = Math.max(Math.floor(4200 * midgameScale), Math.floor(p.pop * 0.1));
      if (p.gold >= 180 && p.rice >= 900 && totS < maxArmy) {
        const spend = Math.min(260, Math.floor(p.gold * 0.3));
        p.gold -= spend;
        p.rice = Math.max(0, p.rice - Math.floor(spend * 0.35));
        const add = Math.floor(spend * 1.35 * midgameScale);
        p.ash += add;
        p.horses = (p.horses || 0) + Math.floor(add * 0.35);
        p.guns = (p.guns || 0) + Math.floor(add * 0.35);
        if (Math.random() < 0.35) p.cannons = (p.cannons || 0) + 4;
        p.tr = Math.min(100, p.tr + 5);
        p.ar = Math.min(100, p.ar + 5);
      }
    }

    // すでにこの大名の軍団が進軍中なら二重出陣しない
    if (state.armies.some((a) => a.owner === fac)) continue;

    // 隣接国への進軍判断（全国マップ上に実際にAI軍団コマを出陣させる）
    const isWarlike = warlikeFactions.includes(fac);
    const antiOdaCoalition = odaLandsCount >= 4;

    for (const bPid of facPids) {
      const base = state.provinces[bPid];
      const totBase = getTotalSoldiers(base);
      if (totBase < 1300 || base.rice < 1200 || base.officers.length < 2) continue;

      const sendTroops = Math.floor(totBase * 0.68);
      for (const adjPid of base.adj) {
        const target = state.provinces[adjPid];
        if (target.owner === fac) continue;
        if (state.alliances.includes(fac) && target.owner === "織田") continue;

        const defTroops = Math.max(300, getTotalSoldiers(target) + (target.defense || 0) * 1.5);
        const ratio = sendTroops / defTroops;
        const reqRatio = antiOdaCoalition && target.owner === "織田" ? 0.65 : isWarlike ? 0.78 : 0.95;

        if (ratio >= reqRatio && Math.random() < 0.38) {
          const leader1 = base.officers[base.officers.length - 1];
          base.officers = base.officers.filter((o) => o !== leader1);
          base.ash -= sendTroops;
          const sendRice = Math.min(base.rice - 400, Math.floor(sendTroops * 0.9));
          base.rice -= sendRice;

          const u1Count = Math.floor(sendTroops * 0.55);
          const u2Count = sendTroops - u1Count;
          const u2Class =
            fac === "武田"
              ? "騎馬隊"
              : fac === "本願寺" || fac === "商人"
              ? "鉄砲隊"
              : (base.cannons || 0) >= 10
              ? "大筒隊"
              : "足軽隊";

          const aiArmy = {
            id: state.nextArmyId++,
            owner: fac,
            daimyo: base.daimyo,
            srcPid: bPid,
            dstPid: adjPid,
            progress: 0.04,
            speedPerDay: getUnitClassMeta(u2Class).speed,
            units: [
              { leader: leader1, unitClass: "足軽隊", count: u1Count, maxCount: u1Count, gauge: 30 },
              {
                leader: base.officers[0] || base.daimyo,
                unitClass: u2Class,
                count: u2Count,
                maxCount: u2Count,
                gauge: 30,
              },
            ],
            marchingLeaders: [leader1],
            initialTroops: sendTroops,
            carGold: 150,
            carRice: sendRice,
            tr: base.tr,
            ar: base.ar,
            status: "marching",
            combatTargetId: null,
          };
          state.armies.push(aiArmy);
          if (target.owner === "織田") {
            const warn = `🚨【敵軍侵攻！】${fac}軍（${leader1}隊 ${sendTroops}名）が【${target.castle || target.name}】へ進軍開始！`;
            appendLog(state, warn);
            pushTicker(state, "🚨", `${fac}軍が${target.castle || target.name}へ進軍中！`);
          }
          break;
        }
      }
      if (state.armies.some((a) => a.owner === fac)) break;
    }
  }
}

// ------------------------------------------------------------
// 月末決済（年2回収穫＋箱庭城下町の軍馬/鉄砲/大筒生産＋自主内政）
// ------------------------------------------------------------
function settleMonthEnd(state) {
  const reports = [];
  state.merchantPresent = Math.random() < 0.72;
  state.riceRate = Number(randUniform(0.7, 1.55).toFixed(2));

  const seidoMult = 1.0 + getPolicyLv(state, "seido") * 0.15;
  const sairyoMult = 1.0 + getPolicyLv(state, "sairyo") * 0.3;
  const kangaiLv = getPolicyLv(state, "kangai");
  const heinoLv = getPolicyLv(state, "heino");
  const rakuichiLv = getPolicyLv(state, "rakuichi");

  for (const pid of Object.keys(state.provinces).map(Number)) {
    const p = state.provinces[pid];
    if (!p.owner) continue;
    const tOut = calcTownGridOutput(state, p);

    // 箱庭城下町の月次生産（軍馬・鉄砲・大筒・自動募兵・訓練/武装・民忠/文化）
    p.horses = (p.horses || 0) + tOut.horsesPerMonth;
    p.guns = (p.guns || 0) + tOut.gunsPerMonth;
    p.cannons = (p.cannons || 0) + tOut.cannonsPerMonth;
    p.ash += tOut.autoRecruitPerMonth;
    p.tr = Math.min(100, p.tr + tOut.trainBonus + (p.owner === "織田" ? heinoLv * 2 : 0));
    p.ar = Math.min(100, p.ar + tOut.armsBonus + (p.owner === "織田" ? heinoLv * 2 : 0));
    p.loyalty = Math.min(100, p.loyalty + tOut.loyaltyBonus);
    p.culture = Math.min(getMaxCulture(p), p.culture + tOut.cultureBonus);

    // 織田領の城主自主内政
    if (p.owner === "織田" && p.officers.length > 0) {
      const lordName = p.officers.includes(p.lord) ? p.lord : p.officers[0];
      p.lord = lordName;
      const lordSt = getOffStat(state, lordName);
      const lordRank = getOfficerRank(state, lordName);
      const devPower = (lordSt.政道 / 85.0) * lordRank.devMult * seidoMult * sairyoMult;

      p.kokudaka = Math.min(getMaxKokudaka(p), p.kokudaka + Math.max(2, Math.floor(8 * devPower)));
      p.town = Math.min(
        getMaxTown(p),
        p.town + Math.max(2, Math.floor((8 + rakuichiLv * 4) * devPower))
      );
      p.control = Math.min(100, (p.control ?? 65) + Math.max(2, Math.floor(4 * devPower)));
      if (p.defense < p.max_def) {
        p.defense = Math.min(p.max_def, p.defense + Math.floor(6 * devPower));
      }
      addOfficerMerit(state, lordName, 12);
    }

    const capPop = getMaxPopCap(p);
    const popGrowthMult = p.owner === "織田" ? 1.0 + kangaiLv * 0.25 : 1.05;
    if (p.pop < capPop) {
      const baseGrow = Math.max(
        40,
        Math.floor(p.pop * 0.0055 * ((capPop - p.pop) / capPop) * (p.loyalty / 75.0) * popGrowthMult)
      );
      p.pop = Math.min(capPop, p.pop + baseGrow);
    } else if (p.pop > capPop) {
      p.pop = Math.max(capPop, p.pop - 300);
    }

    const netGold = calcMonthlyNetGoldForProvince(state, p);
    p.gold = Math.max(0, p.gold + netGold);

    if (state.month === 6) {
      const summerH = calcHarvestForProvince(state, p, 1.35);
      p.rice += summerH;
      if (p.owner === "織田") reports.push(`🌾【麦秋】${p.castle || p.name}: 夏年貢 +${summerH}石`);
    }
    if (state.month === 9) {
      const autumnH = calcHarvestForProvince(state, p, 3.1);
      p.rice += autumnH;
      if (p.owner === "織田") reports.push(`🌾【秋大収】${p.castle || p.name}: 年貢 +${autumnH}石`);
    }

    const eat = calcMonthlyRiceEatForProvince(p);
    if (eat > 0) p.rice = Math.max(0, p.rice - eat);
  }

  const polUpkeep = getTotalPolicyUpkeep(state);
  if (polUpkeep > 0) {
    const odaLands = Object.values(state.provinces).filter((p) => p.owner === "織田");
    if (odaLands.length > 0) {
      const richest = odaLands.reduce((a, b) => (b.gold > a.gold ? b : a));
      richest.gold = Math.max(0, richest.gold - polUpkeep);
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

  for (const [name, st] of Object.entries(state.officers)) {
    if (!st.alive) continue;
    if (st.age >= st.lifespan && Math.random() < 0.08) {
      const succ = handleOfficerDeath(state, name);
      const dMsg = `【大往生】${name}殿（享年${st.age}歳）が天寿を全うしました。${succ ? `（後継:${succ}）` : ""}`;
      reports.push(dMsg);
      appendLog(state, dMsg);
    }
  }

  state.maxAp = calcMaxLabor(state);
  state.ap = state.maxAp;
  state.gushin = generateGushinProposals(state);
  checkWinOrLose(state);
  return reports;
}

function checkWinOrLose(state) {
  const owners = new Set(Object.values(state.provinces).map((p) => p.owner));
  const odaArmies = (state.armies || []).filter((a) => a.owner === "織田");
  if (owners.size === 1 && owners.has("織田")) {
    state.gameOver = "victory";
    state.simPaused = true;
  } else if (!owners.has("織田") && odaArmies.length === 0) {
    state.gameOver = "defeat";
    state.simPaused = true;
  }
}

export function fastForwardToNextMonth(state) {
  ensureShinseiFields(state);
  let safety = 0;
  let result = { monthEnded: false, summary: [] };
  while (!result.monthEnded && !state.gameOver && safety < 40) {
    result = stepCampaignDay(state);
    safety += 1;
  }
  return result;
}
