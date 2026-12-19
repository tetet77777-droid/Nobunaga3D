// ============================================================
// 信長の野望 - 烈風伝再現版 統合エンジン (Ver.12 - 90×70高精細箱庭)
// ・90×70（6,300マス）高精細2D全国箱庭グリッド（水田/町並/街道/治水/牧場/鍛冶/寺社/砦/金山）
// ・支城築城（空き地へ新拠点築城＆周囲3×3を領土化）
// ・月次ターン制＋行動力(AP)＋威信(いしん)システム
// ・全国マップ上の部隊進軍＆接触で「別画面・9×9戦術合戦（野戦/攻城戦）」へ移行
// ・一斉攻撃・士気ゲージ・武将特技・城門突破・本丸占拠・オート委任対応
// ============================================================

import {
  VERSION_LABEL,
  GRID_W,
  GRID_H,
  SUB_CASTLE_COST_GOLD,
  SUB_CASTLE_COST_RICE,
  SUB_CASTLE_COST_AP,
  ROAD_COST_GOLD,
  DIKE_COST_GOLD,
  TERRAIN_META,
  DEV_TYPES,
  UNIT_CLASSES,
  COURT_RANKS,
  INITIAL_TERRAIN,
  INITIAL_TILES,
  INITIAL_CASTLES,
  INITIAL_OFFICER_DB,
  INITIAL_DAIMYO_STATS,
  INITIAL_PRESTIGE,
} from "./data.js?v=12";

// ------------------------------------------------------------
// 乱数＆基本ユーティリティ
// ------------------------------------------------------------
export function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
export function randChoice(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
export function shuffleArray(arr) {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}
export function tileKey(x, y) { return `${x},${y}`; }
export function inBounds(x, y) { return x >= 0 && x < GRID_W && y >= 0 && y < GRID_H; }
export function getUnitClassMeta(id) { return UNIT_CLASSES.find((u) => u.id === id) || UNIT_CLASSES[0]; }
export function getDevMeta(id) { return DEV_TYPES.find((d) => d.id === id) || null; }

export function getSeasonInfo(month) {
  if (month >= 3 && month <= 5) return { id: "spring", name: "春", icon: "🌸" };
  if (month >= 6 && month <= 8) return { id: "summer", name: "夏", icon: "🌿" };
  if (month >= 9 && month <= 11) return { id: "autumn", name: "秋", icon: "🍁" };
  return { id: "winter", name: "冬", icon: "❄" };
}

export function getOffStat(state, name) {
  return (
    state.officers[name] || {
      統率: 76, 武勇: 76, 知略: 76, 政道: 76, 蛮勇: 55,
      age: 26, lifespan: 90, alive: true, merit: 60, loyalty: 86,
      art: "槍衾", apt: { 足軽: "B", 騎馬: "B", 鉄砲: "C", 兵器: "C" }, skills: ["鼓舞"],
    }
  );
}
export function getAptMult(apt) { return { S: 1.24, A: 1.12, B: 1.0, C: 0.88 }[apt] || 1.0; }

// ------------------------------------------------------------
// 兵種記憶＆装備不足時は自動で「足軽」へ切替
// ------------------------------------------------------------
export function normalizeUnitClass(c) {
  if (!c) return "足軽";
  if (UNIT_CLASSES.some((u) => u.id === c)) return c;
  if (String(c).includes("鉄騎") || String(c).includes("騎馬鉄砲")) return "鉄騎";
  if (String(c).includes("騎馬")) return "騎馬";
  if (String(c).includes("鉄砲")) return "鉄砲";
  if (String(c).includes("大砲") || String(c).includes("大筒")) return "大砲";
  return "足軽";
}

export function getSavedMarchSetup(state, cid) {
  const c = state.castles?.[cid];
  const raw =
    (c && Array.isArray(c.lastMarchSetup) && c.lastMarchSetup.length && c.lastMarchSetup) ||
    (Array.isArray(state.savedMarchSetup) && state.savedMarchSetup.length && state.savedMarchSetup) ||
    [];
  return [0, 1, 2, 3, 4].map((i) => ({
    unitClass: normalizeUnitClass(raw[i]?.unitClass),
    leader: raw[i]?.leader || null,
  }));
}

export function saveMarchSetup(state, cid, configs) {
  const norm = [0, 1, 2, 3, 4].map((i) => ({
    unitClass: normalizeUnitClass(configs[i]?.unitClass),
    leader: configs[i]?.leader || null,
  }));
  state.savedMarchSetup = norm;
  if (state.castles?.[cid]) state.castles[cid].lastMarchSetup = structuredClone(norm);
}

export function checkEquipForClass(castle, unitClass, count) {
  const m = getUnitClassMeta(unitClass);
  const reqH = Math.ceil(count * m.reqHorse);
  const reqG = Math.ceil(count * m.reqGun);
  const reqC = Math.ceil(count * m.reqCannon);
  return { reqH, reqG, reqC, ok: reqH <= (castle.horses || 0) && reqG <= (castle.guns || 0) && reqC <= (castle.cannons || 0) };
}

// ------------------------------------------------------------
// 初期ステート生成＆整合
// ------------------------------------------------------------
export function calcMaxAp(state) {
  const odaCastles = Object.values(state.castles).filter((c) => c.owner === "織田");
  const mainCnt = odaCastles.filter((c) => c.isMain).length;
  const subCnt = odaCastles.length - mainCnt;
  const prest = state.prestige?.["織田"] || 140;
  return Math.min(90, Math.max(18, 16 + mainCnt * 4 + subCnt * 2 + Math.floor(prest / 28)));
}

export function createInitialState() {
  const castles = structuredClone(INITIAL_CASTLES);
  const officers = structuredClone(INITIAL_OFFICER_DB);
  const daimyoStats = structuredClone(INITIAL_DAIMYO_STATS);
  const prestige = structuredClone(INITIAL_PRESTIGE);
  const tiles = structuredClone(INITIAL_TILES);

  const state = {
    version: VERSION_LABEL,
    year: 1551,
    month: 1,
    weather: "晴れ",
    merchantPresent: true,
    riceRate: 1.0,
    courtRankIdx: 0,
    alliances: ["松平"],
    selectedTile: { x: castles[9].x, y: castles[9].y },
    nextCastleId: 100,
    nextArmyId: 1,
    terrain: structuredClone(INITIAL_TERRAIN),
    tiles,
    castles,
    officers,
    daimyoStats,
    prestige,
    armies: [],
    savedMarchSetup: [0, 1, 2, 3, 4].map(() => ({ unitClass: "足軽", leader: null })),
    ap: 18,
    maxAp: 18,
    tickerEvents: [
      { icon: "🏯", text: "1551年1月 織田信長、清洲城より箱庭天下統一へ出立！" },
      { icon: "🌾", text: "マスをタップして開墾・町並・街道・支城築城を行え" },
    ],
    logs: [
      "[1551年1月] 『信長の野望・烈風伝』再現版 開幕！（全28本城・267武将・90×70・6,300マス全国大箱庭）",
    ],
    gameOver: null,
  };
  state.maxAp = calcMaxAp(state);
  state.ap = state.maxAp;
  return state;
}

export function ensureReppudenState(state) {
  if (!state || !state.castles || !state.terrain || state.terrain.length !== GRID_H || state.terrain[0]?.length !== GRID_W) {
    return createInitialState();
  }
  state.version = VERSION_LABEL;
  if (!state.tiles) state.tiles = {};
  if (!Array.isArray(state.armies)) state.armies = [];
  if (!state.prestige) state.prestige = structuredClone(INITIAL_PRESTIGE);
  if (!state.savedMarchSetup) state.savedMarchSetup = [0, 1, 2, 3, 4].map(() => ({ unitClass: "足軽", leader: null }));
  if (!state.selectedTile) state.selectedTile = { x: 34, y: 45 };
  if (typeof state.maxAp !== "number") state.maxAp = calcMaxAp(state);
  if (typeof state.ap !== "number") state.ap = state.maxAp;
  return state;
}

export function appendLog(state, text) {
  state.logs.unshift(`[${state.year}年${state.month}月] ${text}`);
  if (state.logs.length > 260) state.logs.length = 260;
}

export function pushTicker(state, icon, text) {
  if (!Array.isArray(state.tickerEvents)) state.tickerEvents = [];
  state.tickerEvents.unshift({ icon, text });
  if (state.tickerEvents.length > 16) state.tickerEvents.length = 16;
}

// ------------------------------------------------------------
// 支配領域（テリトリー）＆タイル情報計算
// ------------------------------------------------------------
export function getCastleRadius(castle) {
  if (!castle.isMain) return 2; // 支城は5×5（最大24マス）
  const sc = castle.scale || 1;
  return sc >= 3 ? 5 : sc === 2 ? 4 : 3; // 小城7×7 / 平城9×9 / 巨城11×11！
}

export function buildTerritoryMap(state) {
  const terr = Array.from({ length: GRID_H }, () => Array(GRID_W).fill(null));
  const bestDist = Array.from({ length: GRID_H }, () => Array(GRID_W).fill(999));

  for (const c of Object.values(state.castles)) {
    const rad = getCastleRadius(c);
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const nx = c.x + dx;
        const ny = c.y + dy;
        if (!inBounds(nx, ny)) continue;
        if (state.terrain[ny][nx] === 0) continue;
        const dist = Math.hypot(dx, dy) + (c.isMain ? 0 : 0.15);
        if (dist < bestDist[ny][nx]) {
          bestDist[ny][nx] = dist;
          terr[ny][nx] = c.id;
        }
      }
    }
  }
  return terr;
}

export function getCastleAt(state, x, y) {
  for (const c of Object.values(state.castles)) {
    if (c.x === x && c.y === y) return c;
  }
  return null;
}

export function getArmyAt(state, x, y) {
  return state.armies.find((a) => a.x === x && a.y === y && getArmyTotalTroops(a) > 0) || null;
}

export function getTileData(state, x, y) {
  return state.tiles[tileKey(x, y)] || { dev: null, lv: 0, road: false, dike: false };
}

export function isAdjacentToTerrain(state, x, y, terrainCode) {
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nx = x + dx, ny = y + dy;
    if (inBounds(nx, ny) && state.terrain[ny][nx] === terrainCode) return true;
  }
  return false;
}

export function isAdjacentToRoad(state, x, y) {
  if (getTileData(state, x, y).road) return true;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nx = x + dx, ny = y + dy;
    if (inBounds(nx, ny) && getTileData(state, nx, ny).road) return true;
  }
  return false;
}

export function calcCastleOutput(state, castleId, terrMap = null) {
  const c = state.castles[castleId];
  if (!c) return { gold: 0, harvest: 0, horses: 0, guns: 0, cannons: 0, prestige: 0, loyalty: 0, devTiles: 0, totalTiles: 0 };
  const tm = terrMap || buildTerritoryMap(state);
  let gold = c.isMain ? 85 : 35;
  if (c.isPort) gold += 60;
  let harvest = c.isMain ? 380 : 140;
  let horses = 0, guns = 0, cannons = 0, prestige = 0, loyalty = 0;
  let devTiles = 0, totalTiles = 0;

  const rad = getCastleRadius(c);
  for (let dy = -rad; dy <= rad; dy++) {
    for (let dx = -rad; dx <= rad; dx++) {
      const nx = c.x + dx, ny = c.y + dy;
      if (!inBounds(nx, ny) || tm[ny][nx] !== c.id) continue;
      if (nx === c.x && ny === c.y) continue;
      totalTiles++;
      const td = getTileData(state, nx, ny);
      if (!td.dev) continue;
      devTiles++;
      const lv = td.lv || 1;
      if (td.dev === "paddy") {
        const irr = isAdjacentToTerrain(state, nx, ny, 5) ? 1.35 : 1.0;
        const dikeM = td.dike ? 1.2 : 1.0;
        harvest += Math.floor(125 * lv * irr * dikeM);
      } else if (td.dev === "town") {
        const roadM = isAdjacentToRoad(state, nx, ny) ? 1.3 : 1.0;
        const nearC = Math.abs(dx) <= 2 && Math.abs(dy) <= 2 ? 1.15 : 1.0;
        gold += Math.floor(42 * lv * roadM * nearC);
      } else if (td.dev === "ranch") {
        horses += 16 * lv;
      } else if (td.dev === "smith") {
        guns += 16 * lv;
        if (lv >= 2) cannons += 2 * (lv - 1);
      } else if (td.dev === "temple") {
        loyalty += 1 * lv;
        prestige += 2 * lv;
        gold += 10 * lv;
      } else if (td.dev === "mine_dev") {
        gold += 145 * lv;
      }
    }
  }
  return { gold, harvest, horses, guns, cannons, prestige, loyalty, devTiles, totalTiles };
}

export function getBestOfficerInCastle(state, castle, statKey = "政道") {
  if (!castle.officers?.length) return { name: "代官", val: 72, hasSkill: false };
  const sorted = [...castle.officers].sort((a, b) => (getOffStat(state, b)[statKey] || 70) - (getOffStat(state, a)[statKey] || 70));
  const best = sorted[0];
  const st = getOffStat(state, best);
  return { name: best, val: st[statKey] || 72, hasSkill: (st.skills || []).includes("内政") };
}

// ------------------------------------------------------------
// 箱庭開発コマンド（全国グリッド上の1マスを直接開発！）
// ------------------------------------------------------------
export function cmdDevelopTile(state, x, y, devId) {
  if (!inBounds(x, y)) return { ok: false, msg: "範囲外のマスです。" };
  if (getCastleAt(state, x, y)) return { ok: false, msg: "城マスには開発できません。" };
  const tm = buildTerritoryMap(state);
  const cid = tm[y][x];
  const c = cid ? state.castles[cid] : null;
  if (!c || c.owner !== "織田") return { ok: false, msg: "織田領の支配エリア内のマスを選択してください。" };

  const td = getTileData(state, x, y);
  const targetDev = td.dev || devId;
  const meta = getDevMeta(targetDev);
  if (!meta) return { ok: false, msg: "開発種別が不正です。" };
  const tCode = state.terrain[y][x];
  if (!meta.terrains.includes(tCode)) {
    return { ok: false, msg: `この地形（${TERRAIN_META[tCode].name}）には【${meta.name}】を建設できません。` };
  }
  const curLv = td.dev ? td.lv || 1 : 0;
  if (curLv >= meta.maxLv) return { ok: false, msg: `すでに最大Lv.${meta.maxLv}です。` };

  const best = getBestOfficerInCastle(state, c, "政道");
  const disc = best.hasSkill ? 0.85 : 1.0;
  const cost = Math.floor(meta.costGold * (1 + curLv * 0.5) * disc);
  if (state.ap < meta.ap) return { ok: false, msg: "今月の行動力(AP)が不足しています。左上の「» 翌月」へ進めてください。" };
  if (c.gold < cost) return { ok: false, msg: `${c.name}の資金が不足しています（必要: 金${cost} / 保有: ${c.gold}）` };

  c.gold -= cost;
  state.ap -= meta.ap;
  const nextLv = curLv + 1;
  state.tiles[tileKey(x, y)] = { dev: targetDev, lv: nextLv, road: Boolean(td.road), dike: Boolean(td.dike) };
  if (targetDev === "paddy" && state.terrain[y][x] === 2) {
    state.terrain[y][x] = 1; // 森を開墾すると平地化！
  }
  if (targetDev === "temple") {
    state.prestige["織田"] = (state.prestige["織田"] || 140) + 4;
  }

  const msg = `${meta.icon} (${x},${y})に【${meta.name} Lv.${nextLv}】を${curLv === 0 ? "造成" : "拡張"}！（奉行:${best.name} / 金-${cost}）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdDemolishTile(state, x, y) {
  const tm = buildTerritoryMap(state);
  const c = tm[y]?.[x] ? state.castles[tm[y][x]] : null;
  if (!c || c.owner !== "織田") return { ok: false, msg: "自領マスのみ撤去できます。" };
  const td = getTileData(state, x, y);
  if (!td.dev) return { ok: false, msg: "開発物がありません。" };
  state.tiles[tileKey(x, y)] = { dev: null, lv: 0, road: Boolean(td.road), dike: Boolean(td.dike) };
  return { ok: true, msg: `(${x},${y})の施設を更地に戻しました。` };
}

export function cmdBuildRoad(state, x, y) {
  if (!inBounds(x, y)) return { ok: false, msg: "範囲外。" };
  const tCode = state.terrain[y][x];
  if (tCode === 0 || tCode === 4) return { ok: false, msg: "海・高山には街道を引けません。" };
  const td = getTileData(state, x, y);
  if (td.road) return { ok: false, msg: "すでに街道が整備されています。" };
  if (state.ap < 1) return { ok: false, msg: "行動力(AP)不足です。" };

  const tm = buildTerritoryMap(state);
  let payC = tm[y][x] && state.castles[tm[y][x]]?.owner === "織田" ? state.castles[tm[y][x]] : null;
  if (!payC) {
    // 領外でも自領に隣接または一番近い織田城から出資可能（道引き！）
    const odaC = Object.values(state.castles).filter((c) => c.owner === "織田").sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
    if (odaC.length && Math.hypot(odaC[0].x - x, odaC[0].y - y) <= 13.5) payC = odaC[0];
  }
  if (!payC) return { ok: false, msg: "織田領の近隣マスにのみ街道を敷設できます。" };
  if (payC.gold < ROAD_COST_GOLD) return { ok: false, msg: `金${ROAD_COST_GOLD}が必要です（${payC.name}保有:${payC.gold}）` };

  payC.gold -= ROAD_COST_GOLD;
  state.ap -= 1;
  state.tiles[tileKey(x, y)] = { ...td, road: true };
  const word = tCode === 5 ? "橋を架設" : "街道を整備";
  const msg = `🛣 (${x},${y})に${word}！（移動コスト半減＆隣接町並+30% / 金-${ROAD_COST_GOLD}）`;
  appendLog(state, msg);
  return { ok: true, msg };
}


// 最寄りの街道・織田城から指定マスまで最短ルートで街道を一括敷設（90×70大箱庭向け快適機能！）
export function cmdBuildRoadPath(state, tx, ty) {
  if (!inBounds(tx, ty)) return { ok: false, msg: "範囲外のマスです。" };
  const tCode = state.terrain[ty][tx];
  if (tCode === 0 || tCode === 4) return { ok: false, msg: "海・高山へは街道を引けません。" };
  if (getTileData(state, tx, ty).road) return { ok: false, msg: "すでに街道が整備されています。" };

  const odaCastles = Object.values(state.castles)
    .filter((c) => c.owner === "織田")
    .sort((a, b) => Math.hypot(a.x - tx, a.y - ty) - Math.hypot(b.x - tx, b.y - ty));
  if (!odaCastles.length || Math.hypot(odaCastles[0].x - tx, odaCastles[0].y - ty) > 15.5) {
    return { ok: false, msg: "最寄りの織田城から遠すぎます（15マス以内で実行してください）。" };
  }
  const payC = odaCastles[0];

  // BFS/Dijkstra from (tx, ty) to nearest existing road tile or Oda castle (max 12 new tiles)
  const pq = [{ x: tx, y: ty, cost: 0 }];
  const dist = { [tileKey(tx, ty)]: 0 };
  const prev = {};
  let hit = null;

  while (pq.length) {
    pq.sort((a, b) => a.cost - b.cost);
    const cur = pq.shift();
    if (cur.cost > dist[tileKey(cur.x, cur.y)]) continue;
    if (cur.cost > 14) break;
    const isStart = cur.x === tx && cur.y === ty;
    if (!isStart) {
      const cAt = getCastleAt(state, cur.x, cur.y);
      if ((cAt && cAt.owner === "織田") || getTileData(state, cur.x, cur.y).road) {
        hit = cur;
        break;
      }
    }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (!inBounds(nx, ny)) continue;
      const nt = state.terrain[ny][nx];
      if (nt === 0 || nt === 4) continue;
      const step = nt === 5 ? 1.6 : nt === 3 ? 1.3 : 1.0;
      const nc = cur.cost + step;
      const nk = tileKey(nx, ny);
      if (nc < (dist[nk] ?? 999)) {
        dist[nk] = nc;
        prev[nk] = { x: cur.x, y: cur.y };
        pq.push({ x: nx, y: ny, cost: nc });
      }
    }
  }
  if (!hit) return { ok: false, msg: "近くに繋げる街道・自領城が見つかりません。" };

  const newTiles = [];
  let cur = hit;
  while (cur) {
    if (!getTileData(state, cur.x, cur.y).road) newTiles.push({ x: cur.x, y: cur.y });
    if (cur.x === tx && cur.y === ty) break;
    cur = prev[tileKey(cur.x, cur.y)];
  }
  if (!newTiles.length) return { ok: false, msg: "すでに街道で繋がっています。" };

  const totalCost = newTiles.length * ROAD_COST_GOLD;
  const apCost = Math.min(2, Math.max(1, Math.ceil(newTiles.length / 4)));
  if (state.ap < apCost) return { ok: false, msg: `行動力${apCost}が必要です。` };
  if (payC.gold < totalCost) {
    return { ok: false, msg: `${newTiles.length}マス分の街道費（金${totalCost}）が不足しています（${payC.name}保有:${payC.gold}）` };
  }

  payC.gold -= totalCost;
  state.ap -= apCost;
  for (const pt of newTiles) {
    const td = getTileData(state, pt.x, pt.y);
    state.tiles[tileKey(pt.x, pt.y)] = { ...td, road: true };
  }
  const msg = `🛣 (${tx},${ty})まで街道 ${newTiles.length}マス を一括敷設！（金-${totalCost}・行動-${apCost}）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdBuildDike(state, x, y) {
  const tm = buildTerritoryMap(state);
  const c = tm[y]?.[x] ? state.castles[tm[y][x]] : null;
  if (!c || c.owner !== "織田") return { ok: false, msg: "織田領内のみ治水できます。" };
  if (!isAdjacentToTerrain(state, x, y, 5)) return { ok: false, msg: "河川・湖に隣接するマスで実行できます。" };
  const td = getTileData(state, x, y);
  if (td.dike) return { ok: false, msg: "すでに治水堤防が完成しています。" };
  if (state.ap < 1 || c.gold < DIKE_COST_GOLD) return { ok: false, msg: `金${DIKE_COST_GOLD}・行動力1が必要です。` };

  c.gold -= DIKE_COST_GOLD;
  state.ap -= 1;
  state.tiles[tileKey(x, y)] = { ...td, dike: true };
  const msg = `🌊 (${x},${y})に治水堤防を築造！（水害防止＆水田収穫+20% / 金-${DIKE_COST_GOLD}）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

// ------------------------------------------------------------
// 『烈風伝』名物：支城築城！（空き要衝マスへ新拠点城を建築＆3×3領土化！）
// ------------------------------------------------------------
export function canBuildSubCastleAt(state, x, y) {
  if (!inBounds(x, y)) return { ok: false, reason: "範囲外" };
  const tCode = state.terrain[y][x];
  if (tCode !== 1 && tCode !== 2 && tCode !== 3) return { ok: false, reason: "平地・森・丘陵のみ築城可能" };
  if (getCastleAt(state, x, y)) return { ok: false, reason: "すでに城があります" };
  if (getArmyAt(state, x, y)) return { ok: false, reason: "部隊が駐留しています" };

  // 他城から最低4マス以上離れていること（90×70大箱庭仕様）
  for (const c of Object.values(state.castles)) {
    if (Math.max(Math.abs(c.x - x), Math.abs(c.y - y)) <= 3) {
      return { ok: false, reason: `${c.name}に近すぎます（4マス以上離してください）` };
    }
  }
  // 織田城から最大15マス以内であること
  const odaCastles = Object.values(state.castles).filter((c) => c.owner === "織田");
  odaCastles.sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
  if (!odaCastles.length || Math.hypot(odaCastles[0].x - x, odaCastles[0].y - y) > 15.5) {
    return { ok: false, reason: "最寄りの織田城から遠すぎます（15マス以内）" };
  }
  const srcC = odaCastles[0];
  if (srcC.officers.length <= 1) return { ok: false, reason: `${srcC.name}に城代を送る武将が不足しています` };
  if (srcC.gold < SUB_CASTLE_COST_GOLD || srcC.rice < SUB_CASTLE_COST_RICE) {
    return { ok: false, reason: `${srcC.name}に金${SUB_CASTLE_COST_GOLD}・兵糧${SUB_CASTLE_COST_RICE}が必要` };
  }
  if (state.ap < SUB_CASTLE_COST_AP) return { ok: false, reason: `行動力${SUB_CASTLE_COST_AP}が必要` };
  return { ok: true, srcCastle: srcC };
}

export function cmdBuildSubCastle(state, x, y, customName = "") {
  const chk = canBuildSubCastleAt(state, x, y);
  if (!chk.ok) return { ok: false, msg: chk.reason };
  const src = chk.srcCastle;
  const subName = (customName || "").trim() || `${src.province}支城${state.nextCastleId - 99}`;
  const lord = src.officers.pop();
  if (!src.officers.includes(src.lord)) src.lord = src.officers[0];

  src.gold -= SUB_CASTLE_COST_GOLD;
  src.rice -= SUB_CASTLE_COST_RICE;
  const sendTroops = Math.min(300, Math.max(0, src.soldiers - 100));
  src.soldiers -= sendTroops;
  state.ap -= SUB_CASTLE_COST_AP;

  const newId = state.nextCastleId++;
  state.terrain[y][x] = 1;
  state.tiles[tileKey(x, y)] = { dev: null, lv: 0, road: true, dike: false };
  state.castles[newId] = {
    id: newId,
    name: subName,
    province: src.province,
    isMain: false,
    scale: 1,
    owner: "織田",
    daimyo: state.daimyoStats["織田"].名前,
    x,
    y,
    gold: 300,
    rice: 400,
    soldiers: Math.max(150, sendTroops),
    horses: 80,
    guns: 80,
    cannons: 0,
    defense: 180,
    maxDef: 260,
    tr: src.tr,
    loyalty: 85,
    pop: 18000,
    culture: 55,
    isPort: isAdjacentToTerrain(state, x, y, 0),
    officers: [lord],
    ronin: [],
    lord,
    autoManage: false,
  };
  state.prestige["織田"] = (state.prestige["織田"] || 140) + 12;

  const msg = `🏰【支城築城!!】(${x},${y})に【${subName}】を築城！周囲5×5マス（最大24マス）を織田領に編入！（城主:${lord} / 威信+12）`;
  appendLog(state, msg);
  pushTicker(state, "🏰", `新支城【${subName}】築城！`);
  return { ok: true, msg, castleId: newId };
}

// ------------------------------------------------------------
// 城内政・軍備・人事・外交・計略・商人・輸送
// ------------------------------------------------------------
export function cmdUpgradeCastleScale(state, cid) {
  const c = state.castles[cid];
  if (!c || c.owner !== "織田") return { ok: false, msg: "自領の城を選択してください。" };
  if (!c.isMain) return { ok: false, msg: "支城は規模拡張できません（城壁修復のみ可）。" };
  if ((c.scale || 1) >= 3) return { ok: false, msg: "すでに巨城（最大規模・11×11支配）です。" };
  const cost = c.scale === 1 ? 550 : 1100;
  if (state.ap < 2 || c.gold < cost) return { ok: false, msg: `金${cost}・行動力2が必要です。` };
  c.gold -= cost;
  state.ap -= 2;
  c.scale += 1;
  c.maxDef += 100;
  c.defense = Math.min(c.maxDef, c.defense + 80);
  state.prestige["織田"] = (state.prestige["織田"] || 140) + 18;
  const label = c.scale === 3 ? "巨城（支配エリア11×11解放!!）" : "平城（支配エリア9×9拡張!）";
  const msg = `🏯 ${c.name}を【${label}】へ大規模増築！（威信+18 / 金-${cost}）`;
  appendLog(state, msg);
  pushTicker(state, "🏯", `${c.name}が${c.scale === 3 ? "巨城" : "平城"}へ増築！`);
  return { ok: true, msg };
}

export function cmdRecruit(state, cid, qty) {
  const c = state.castles[cid];
  if (!c || c.owner !== "織田") return { ok: false, msg: "自領のみ募兵できます。" };
  if (state.ap < 1) return { ok: false, msg: "行動力不足です。" };
  const maxQ = Math.min(c.gold, c.rice, Math.max(0, Math.floor(c.pop / 6)));
  if (qty < 1 || qty > maxQ) return { ok: false, msg: `金・兵糧・人口上限を確認してください（最大${maxQ}名）` };
  c.gold -= qty;
  c.rice -= qty;
  c.pop = Math.max(8000, c.pop - qty);
  c.tr = Math.floor((c.soldiers * c.tr + qty * 38) / (c.soldiers + qty));
  c.soldiers += qty;
  c.loyalty = Math.max(10, c.loyalty - Math.min(14, Math.max(1, Math.floor(qty / 65))));
  state.ap -= 1;
  const msg = `🛡 ${c.name}にて兵士 ${qty.toLocaleString()}名 を募兵！（金-${qty}・糧-${qty}）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdBuyEquip(state, cid, eqType, qty) {
  const c = state.castles[cid];
  if (!c || c.owner !== "織田") return { ok: false, msg: "自領のみ調達可能。" };
  if (state.ap < 1) return { ok: false, msg: "行動力不足。" };
  const unitCost = eqType === "horses" ? 2 : eqType === "guns" ? 3 : 18;
  const label = eqType === "horses" ? "軍馬" : eqType === "guns" ? "鉄砲" : "大砲";
  if (qty < 1 || c.gold < qty * unitCost) return { ok: false, msg: `資金不足（単価金${unitCost}）` };
  c.gold -= qty * unitCost;
  c[eqType] = (c[eqType] || 0) + qty;
  state.ap -= 1;
  const msg = `⚒ ${c.name}に【${label}】${qty}を調達（金-${qty * unitCost}）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdTrainCastle(state, cid) {
  const c = state.castles[cid];
  if (!c || c.owner !== "織田" || c.tr >= 100) return { ok: false, msg: "訓練の必要はありません。" };
  if (state.ap < 1 || c.rice < 180) return { ok: false, msg: "兵糧180・行動力1が必要です。" };
  c.rice -= 180;
  state.ap -= 1;
  c.tr = Math.min(100, c.tr + 12);
  return { ok: true, msg: `⚔ ${c.name}で軍事教練（訓練度 → ${c.tr}）` };
}

export function cmdRepairCastle(state, cid) {
  const c = state.castles[cid];
  if (!c || c.owner !== "織田" || c.defense >= c.maxDef) return { ok: false, msg: "修復不要です。" };
  if (state.ap < 1 || c.gold < 180) return { ok: false, msg: "金180・行動力1が必要です。" };
  c.gold -= 180;
  state.ap -= 1;
  c.defense = Math.min(c.maxDef, c.defense + 80);
  return { ok: true, msg: `🧱 ${c.name}の城壁を修復（${c.defense}/${c.maxDef}）` };
}

export function cmdToggleAutoManage(state, cid) {
  const c = state.castles[cid];
  if (!c || c.owner !== "織田") return { ok: false, msg: "自領城のみ設定可能。" };
  c.autoManage = !c.autoManage;
  return { ok: true, msg: `${c.name}の奉行委任を【${c.autoManage ? "ON" : "OFF"}】にしました。` };
}

export function cmdAppointLord(state, cid, name) {
  const c = state.castles[cid];
  if (!c || c.owner !== "織田" || !c.officers.includes(name)) return { ok: false, msg: "無効な武将です。" };
  c.lord = name;
  return { ok: true, msg: `${c.name}の城主に【${name}】を任命しました。` };
}

export function cmdRecruitRonin(state, cid, name) {
  const c = state.castles[cid];
  if (!c || c.owner !== "織田" || !c.ronin.includes(name)) return { ok: false, msg: "浪人がいません。" };
  if (state.ap < 1 || c.gold < 150) return { ok: false, msg: "支度金150・行動力1が必要です。" };
  c.gold -= 150;
  state.ap -= 1;
  c.ronin = c.ronin.filter((r) => r !== name);
  c.officers.push(name);
  appendLog(state, `📜 ${c.name}にて【${name}】を登用！`);
  pushTicker(state, "📜", `名将・${name}が織田家へ仕官`);
  return { ok: true, msg: `【${name}】を召し抱えました！` };
}

export function cmdTransferOfficer(state, srcId, dstId, name) {
  const src = state.castles[srcId], dst = state.castles[dstId];
  if (!src || !dst || src.owner !== "織田" || dst.owner !== "織田") return { ok: false, msg: "自領同士を選んでください。" };
  if (src.officers.length <= 1 || !src.officers.includes(name) || state.ap < 1) return { ok: false, msg: "異動できません（最低1名残留・行動力1）。" };
  src.officers = src.officers.filter((o) => o !== name);
  if (src.lord === name) src.lord = src.officers[0];
  dst.officers.push(name);
  state.ap -= 1;
  return { ok: true, msg: `👤 ${name}を${src.name}→${dst.name}へ異動` };
}

export function cmdTransport(state, srcId, dstId, troops, horses, guns, cannons, gold, rice) {
  const src = state.castles[srcId], dst = state.castles[dstId];
  if (!src || !dst || src.owner !== "織田" || dst.owner !== "織田") return { ok: false, msg: "自領同士を選んでください。" };
  if (state.ap < 1) return { ok: false, msg: "行動力不足。" };
  if (troops >= src.soldiers || horses > src.horses || guns > src.guns || cannons > src.cannons || gold > src.gold || rice > src.rice) {
    return { ok: false, msg: "保有量を超えています。" };
  }
  if (troops + horses + guns + cannons + gold + rice <= 0) return { ok: false, msg: "数量を入力してください。" };
  src.soldiers -= troops; src.horses -= horses; src.guns -= guns; src.cannons -= cannons; src.gold -= gold; src.rice -= rice;
  dst.soldiers += troops; dst.horses += horses; dst.guns += guns; dst.cannons += cannons; dst.gold += gold; dst.rice += rice;
  state.ap -= 1;
  const msg = `📦 ${src.name}→${dst.name}へ輸送完了（兵${troops}/馬${horses}/銃${guns}/金${gold}/米${rice}）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdMerchant(state, cid, action, amt = 0) {
  const c = state.castles[cid];
  if (!state.merchantPresent || !c || c.owner !== "織田" || state.ap < 1) return { ok: false, msg: "商人取引できません。" };
  if (action === "buy_rice") {
    const cost = Math.floor(amt * state.riceRate);
    if (amt < 10 || c.gold < cost) return { ok: false, msg: "資金不足。" };
    c.gold -= cost; c.rice += amt; state.ap -= 1;
    return { ok: true, msg: `⚖ 兵糧 ${amt}石を購入（金-${cost}）` };
  }
  if (action === "sell_rice") {
    if (amt < 10 || c.rice < amt) return { ok: false, msg: "兵糧不足。" };
    const gain = Math.floor(amt * state.riceRate * 0.9);
    c.rice -= amt; c.gold += gain; state.ap -= 1;
    return { ok: true, msg: `⚖ 兵糧 ${amt}石を売却（金+${gain}）` };
  }
  if (action === "buy_tea") {
    if (c.gold < 300) return { ok: false, msg: "金300が必要です。" };
    c.gold -= 300; c.culture += 10; c.loyalty = Math.min(100, c.loyalty + 8);
    state.prestige["織田"] = (state.prestige["織田"] || 140) + 14;
    state.ap -= 1;
    return { ok: true, msg: `🍵 名物家宝を購入！（威信+14・文化+10・民忠+8）` };
  }
  return { ok: false, msg: "不明な取引。" };
}

export function cmdCourtDonation(state) {
  if (state.ap < 1 || state.courtRankIdx >= COURT_RANKS.length - 1) return { ok: false, msg: "奏請できません。" };
  const reqG = 600 + state.courtRankIdx * 350;
  const richest = Object.values(state.castles).filter((x) => x.owner === "織田").sort((a, b) => b.gold - a.gold)[0];
  if (!richest || richest.gold < reqG) return { ok: false, msg: `最大国庫に金${reqG}が必要です。` };
  richest.gold -= reqG;
  state.ap -= 1;
  state.courtRankIdx += 1;
  state.prestige["織田"] = (state.prestige["織田"] || 140) + 45;
  state.maxAp = calcMaxAp(state);
  const rk = COURT_RANKS[state.courtRankIdx];
  const msg = `👑 朝廷より【${rk.title}】に叙任！（威信+45 / 行動力上限UP）`;
  appendLog(state, msg);
  pushTicker(state, "👑", `${rk.title}に叙任！`);
  return { ok: true, msg };
}

export function cmdAlliance(state, targetCid) {
  const c = state.castles[targetCid];
  if (!c || c.owner === "織田" || state.alliances.includes(c.owner) || state.ap < 1) return { ok: false, msg: "同盟できません。" };
  const richest = Object.values(state.castles).filter((x) => x.owner === "織田").sort((a, b) => b.gold - a.gold)[0];
  if (!richest || richest.gold < 500) return { ok: false, msg: "金500が必要です。" };
  richest.gold -= 500;
  state.ap -= 1;
  const pDiff = ((state.prestige["織田"] || 140) - (state.prestige[c.owner] || 140)) / 500;
  if (Math.random() < Math.max(0.25, Math.min(0.9, 0.55 + pDiff))) {
    state.alliances.push(c.owner);
    const msg = `🤝 ${c.owner}家（${c.daimyo}）と同盟を締結！`;
    appendLog(state, msg);
    pushTicker(state, "🤝", `${c.owner}家と同盟締結`);
    return { ok: true, msg };
  }
  return { ok: true, msg: `${c.daimyo}に同盟を断られました…（金-500）` };
}

export function cmdBreakAlliance(state, owner) {
  if (state.ap < 1) return { ok: false, msg: "行動力不足。" };
  state.alliances = state.alliances.filter((x) => x !== owner);
  state.prestige["織田"] = Math.max(30, (state.prestige["織田"] || 140) - 25);
  state.ap -= 1;
  const msg = `📜 ${owner}家との同盟を破棄！（※不義により威信-25）`;
  appendLog(state, msg);
  return { ok: true, msg };
}

export function cmdThreat(state, targetCid) {
  const c = state.castles[targetCid];
  if (!c || c.owner === "織田" || state.ap < 1) return { ok: false, msg: "勧告できません。" };
  state.ap -= 1;
  const myP = state.prestige["織田"] || 140;
  const enP = state.prestige[c.owner] || 140;
  const enLands = Object.values(state.castles).filter((x) => x.owner === c.owner);
  if (enLands.length >= 3 && myP < enP + 180) {
    return { ok: true, msg: `${c.owner}家（威信${enP}）は「まだまだ戦える！」と勧告を一蹴しました。` };
  }
  const prob = Math.max(0.1, Math.min(0.8, 0.25 + (myP - enP) / 300));
  if (myP > enP + 60 && Math.random() < prob) {
    const oldOffs = [...c.officers];
    c.owner = "織田";
    c.daimyo = state.daimyoStats["織田"].名前;
    c.officers = oldOffs.length ? oldOffs : ["織田城代"];
    c.lord = c.officers[0];
    state.prestige["織田"] += 25;
    const msg = `🏳【威信開城!!】織田家の威信(${myP})に圧され、${c.name}が無血開城しました！`;
    appendLog(state, msg);
    pushTicker(state, "🏳", `${c.name}が威信に屈し無血開城！`);
    return { ok: true, msg };
  }
  return { ok: true, msg: `${c.name}は城門を閉ざし徹底抗戦を宣言しました。` };
}

export function cmdNinja(state, targetCid, kind) {
  const c = state.castles[targetCid];
  if (!c || c.owner === "織田" || state.ap < 1) return { ok: false, msg: "計略できません。" };
  const richest = Object.values(state.castles).filter((x) => x.owner === "織田").sort((a, b) => b.gold - a.gold)[0];
  if (!richest || richest.gold < 180) return { ok: false, msg: "工作資金（金180）が必要です。" };
  richest.gold -= 180;
  state.ap -= 1;
  const prestBonus = Math.min(0.2, ((state.prestige["織田"] || 140) - (state.prestige[c.owner] || 140)) / 800);
  if (kind === "arson") {
    if (Math.random() < 0.62) {
      const lr = randInt(350, 700), ld = randInt(30, 60);
      c.rice = Math.max(0, c.rice - lr);
      c.defense = Math.max(0, c.defense - ld);
      return { ok: true, msg: `🔥 ${c.name}へ焼討成功！（兵糧-${lr}・城壁-${ld}）` };
    }
    return { ok: true, msg: "焼討は敵方に見つかり失敗しました。" };
  }
  if (kind === "pull") {
    const pullable = c.officers.filter((o) => o !== c.daimyo);
    if (!pullable.length) return { ok: false, msg: "引き抜ける家臣がいません。" };
    if (Math.random() < 0.36 + prestBonus) {
      const tgt = randChoice(pullable);
      c.officers = c.officers.filter((o) => o !== tgt);
      richest.officers.push(tgt);
      const msg = `🕵 引抜成功！${c.owner}家の【${tgt}】が織田家へ寝返りました！`;
      appendLog(state, msg);
      pushTicker(state, "🕵", `${tgt}を引き抜き成功！`);
      return { ok: true, msg };
    }
    return { ok: true, msg: "引き抜きは拒絶されました。" };
  }
  if (Math.random() < 0.68) {
    c.loyalty = Math.max(5, c.loyalty - 25);
    return { ok: true, msg: `🗣 ${c.name}で流言成功！（民忠 → ${c.loyalty}）` };
  }
  return { ok: true, msg: "流言工作は失敗しました。" };
}

// ------------------------------------------------------------
// 全国グリッド上の軍団出陣・移動（ターン制）
// ------------------------------------------------------------
export function getArmyTotalTroops(army) {
  return (army?.units || []).reduce((acc, u) => acc + Math.max(0, u.count), 0);
}

export function cmdDispatchArmy(state, cid, unitConfigs, cg, cr) {
  const c = state.castles[cid];
  if (!c || c.owner !== "織田") return { ok: false, msg: "自領の城から出陣してください。" };
  if (state.ap < 1) return { ok: false, msg: "行動力不足です。" };
  if (c.officers.length <= 1) return { ok: false, msg: "留守居役を含め2名以上の武将が必要です。" };

  // 城に隣接する通行可能マスを探す
  let spawn = null;
  for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0], [1, -1], [-1, -1], [1, 1], [-1, 1]]) {
    const nx = c.x + dx, ny = c.y + dy;
    if (inBounds(nx, ny) && TERRAIN_META[state.terrain[ny][nx]].passable && !getCastleAt(state, nx, ny) && !getArmyAt(state, nx, ny)) {
      spawn = { x: nx, y: ny };
      break;
    }
  }
  if (!spawn) return { ok: false, msg: "城の周囲に出陣できる空きマスがありません。" };

  let tot = 0, reqH = 0, reqG = 0, reqC = 0;
  const validUnits = [];
  const normSave = [];

  for (let i = 0; i < 5; i++) {
    const cfg = unitConfigs[i] || { unitClass: "足軽", count: 0, leader: c.officers[0] };
    const uClass = normalizeUnitClass(cfg.unitClass);
    const cnt = Math.max(0, Number(cfg.count) || 0);
    normSave.push({ unitClass: uClass, leader: cfg.leader });
    if (cnt === 0) continue;
    const eq = checkEquipForClass(c, uClass, cnt);
    tot += cnt; reqH += eq.reqH; reqG += eq.reqG; reqC += eq.reqC;
    validUnits.push({
      id: i + 1,
      leader: cfg.leader,
      unitClass: uClass,
      count: cnt,
      maxCount: cnt,
      horses: eq.reqH,
      guns: eq.reqG,
      cannons: eq.reqC,
      isGeneral: i === 0,
    });
  }

  saveMarchSetup(state, cid, normSave);

  if (!validUnits.length || tot <= 0) return { ok: false, msg: "1兵以上編成してください。" };
  if (tot >= c.soldiers) return { ok: false, msg: "城の留守居兵を最低1名残してください。" };
  if (reqH > c.horses || reqG > c.guns || reqC > c.cannons) {
    return { ok: false, msg: `装備不足（要: 馬${reqH}/銃${reqG}/砲${reqC}）。不足隊は足軽にしてください。` };
  }
  if (cr < Math.floor(tot * 0.4) || cg < 0 || cg > c.gold || cr > c.rice) {
    return { ok: false, msg: "携行兵糧（兵数の40%以上）または金を確認してください。" };
  }

  let leaders = [...new Set(validUnits.map((u) => u.leader))];
  if (leaders.length >= c.officers.length) {
    leaders = leaders.slice(0, -1);
    for (const u of validUnits) if (!leaders.includes(u.leader)) u.leader = leaders[0];
  }
  c.officers = c.officers.filter((o) => !leaders.includes(o));
  if (!c.officers.includes(c.lord)) c.lord = c.officers[0];

  c.soldiers -= tot; c.horses -= reqH; c.guns -= reqG; c.cannons -= reqC; c.gold -= cg; c.rice -= cr;
  state.ap -= 1;

  const minMove = validUnits.reduce((acc, u) => Math.min(acc, getUnitClassMeta(u.unitClass).mapMove), 14);
  const army = {
    id: state.nextArmyId++,
    owner: "織田",
    daimyo: state.daimyoStats["織田"].名前,
    homeCastleId: cid,
    x: spawn.x,
    y: spawn.y,
    maxMove: minMove + 2,
    remMove: minMove + 2,
    units: validUnits,
    marchingLeaders: leaders,
    carGold: cg,
    carRice: cr,
    tr: c.tr,
    autoTargetCastleId: null,
  };
  state.armies.push(army);
  state.selectedTile = { x: spawn.x, y: spawn.y };

  const msg = `🚩 ${c.name}より【${validUnits[0].leader}軍団(${tot.toLocaleString()}名)】が出陣！`;
  appendLog(state, msg);
  pushTicker(state, "🚩", `${validUnits[0].leader}軍団(${tot}名)が出陣`);
  return { ok: true, msg, army };
}

export function getMapTileMoveCost(state, x, y) {
  const tCode = state.terrain[y][x];
  if (!TERRAIN_META[tCode].passable) return 99;
  const td = getTileData(state, x, y);
  if (td.road) return 1; // 街道上は1マス＝コスト1で高速進軍！
  return TERRAIN_META[tCode].moveCost;
}

export function getArmyMoveRange(state, army) {
  const reach = new Map(); // key -> { x, y, cost, action: "move"|"enter"|"battle_field"|"battle_siege" }
  if (!army || army.remMove <= 0) return reach;
  const pq = [{ x: army.x, y: army.y, cost: 0 }];
  const best = { [tileKey(army.x, army.y)]: 0 };

  while (pq.length > 0) {
    pq.sort((a, b) => a.cost - b.cost);
    const cur = pq.shift();
    if (cur.cost > best[tileKey(cur.x, cur.y)]) continue;

    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (!inBounds(nx, ny)) continue;
      const stepC = getMapTileMoveCost(state, nx, ny);
      if (stepC >= 99) continue;
      const nCost = cur.cost + stepC;
      if (nCost > army.remMove) continue;
      const k = tileKey(nx, ny);

      const otherA = getArmyAt(state, nx, ny);
      const otherC = getCastleAt(state, nx, ny);
      if (otherA && otherA.id !== army.id) {
        if (otherA.owner !== army.owner && !(army.owner === "織田" && state.alliances.includes(otherA.owner))) {
          reach.set(k, { x: nx, y: ny, cost: nCost, action: "battle_field", targetArmyId: otherA.id });
        }
        continue;
      }
      if (otherC) {
        if (otherC.owner === army.owner) {
          reach.set(k, { x: nx, y: ny, cost: nCost, action: "enter", targetCastleId: otherC.id });
        } else if (!(army.owner === "織田" && state.alliances.includes(otherC.owner))) {
          reach.set(k, { x: nx, y: ny, cost: nCost, action: "battle_siege", targetCastleId: otherC.id });
        }
        continue;
      }
      if (nCost < (best[k] ?? 999)) {
        best[k] = nCost;
        reach.set(k, { x: nx, y: ny, cost: nCost, action: "move" });
        pq.push({ x: nx, y: ny, cost: nCost });
      }
    }
  }
  return reach;
}

export function cmdMoveArmyOnMap(state, armyId, tx, ty) {
  const army = state.armies.find((a) => a.id === armyId);
  if (!army) return { ok: false, msg: "軍団が見つかりません。" };
  const range = getArmyMoveRange(state, army);
  const info = range.get(tileKey(tx, ty));
  if (!info) return { ok: false, msg: "今月の移動力の範囲外です（街道を引くと長距離移動できます）。" };

  if (info.action === "enter") {
    const dst = state.castles[info.targetCastleId];
    mergeArmyIntoCastle(army, dst);
    state.armies = state.armies.filter((a) => a.id !== army.id);
    state.selectedTile = { x: dst.x, y: dst.y };
    const msg = `🏰 軍団が【${dst.name}】へ入城・合流しました！`;
    appendLog(state, msg);
    return { ok: true, mode: "entered", msg };
  }

  if (info.action === "battle_field") {
    const enemy = state.armies.find((a) => a.id === info.targetArmyId);
    army.remMove = 0;
    const battle = createTacticalBattle(state, {
      kind: "field",
      atkArmy: army,
      defArmy: enemy,
      defCastle: null,
      tileX: tx,
      tileY: ty,
      isPlayerDefender: false,
    });
    return { ok: true, mode: "battle", battle };
  }

  if (info.action === "battle_siege") {
    const dstC = state.castles[info.targetCastleId];
    army.remMove = 0;
    const battle = createTacticalBattle(state, {
      kind: "siege",
      atkArmy: army,
      defArmy: null,
      defCastle: dstC,
      tileX: tx,
      tileY: ty,
      isPlayerDefender: false,
    });
    return { ok: true, mode: "battle", battle };
  }

  army.x = tx;
  army.y = ty;
  army.remMove = Math.max(0, army.remMove - info.cost);
  state.selectedTile = { x: tx, y: ty };
  return { ok: true, mode: "moved", msg: `🚩 (${tx},${ty})へ進軍（残り機動 ${army.remMove}）` };
}

function mergeArmyIntoCastle(army, dst) {
  let t = 0, h = 0, g = 0, ca = 0;
  for (const u of army.units) {
    t += Math.max(0, u.count); h += u.horses || 0; g += u.guns || 0; ca += u.cannons || 0;
  }
  dst.soldiers += t; dst.horses += h; dst.guns += g; dst.cannons += ca;
  dst.gold += army.carGold || 0; dst.rice += army.carRice || 0;
  for (const l of army.marchingLeaders || []) {
    if (!dst.officers.includes(l)) dst.officers.push(l);
  }
}

// ============================================================
// 『烈風伝』別画面・戦術合戦エンジン（9×9 野戦＆攻城戦）
// ============================================================
export const TAC_SIZE = 9;
// 0:plain, 1:forest, 2:hill, 3:water, 4:bridge, 5:wall, 6:gate, 7:honmaru, 8:tower

function buildCastleDefUnits(state, castle) {
  const offs = castle.officers?.length ? castle.officers : [castle.daimyo];
  const tot = Math.max(80, castle.soldiers);
  const u1 = Math.floor(tot * 0.35), u2 = Math.floor(tot * 0.25), u3 = Math.floor(tot * 0.2), u4 = tot - u1 - u2 - u3;
  const specCls =
    castle.owner === "武田" || castle.owner === "長尾"
      ? "騎馬"
      : castle.owner === "雑賀" || castle.owner === "本願寺" || castle.owner === "商人"
      ? "鉄砲"
      : "足軽";
  return [
    { id: 101, leader: offs[0], unitClass: "足軽", count: u1, maxCount: u1, isGeneral: true },
    { id: 102, leader: offs[1 % offs.length], unitClass: specCls, count: u2, maxCount: u2, isGeneral: false },
    { id: 103, leader: offs[2 % offs.length], unitClass: "鉄砲", count: u3, maxCount: u3, isGeneral: false },
    { id: 104, leader: offs[3 % offs.length], unitClass: "足軽", count: u4, maxCount: u4, isGeneral: false },
  ].filter((u) => u.count > 0);
}

export function createTacticalBattle(state, { kind, atkArmy, defArmy, defCastle, tileX, tileY, isPlayerDefender, aiTurnCtx = null }) {
  const grid = Array.from({ length: TAC_SIZE }, () => Array(TAC_SIZE).fill(0));
  let gateHp = 0;

  if (kind === "siege") {
    // 烈風伝の攻城戦マップ：上段に本丸・城壁・櫓・城門・水堀！
    for (let x = 1; x <= 7; x++) grid[3][x] = 5; // 外壁
    grid[3][4] = 6; // 城門
    grid[3][2] = 8; grid[3][6] = 8; // 櫓
    for (let x = 0; x < TAC_SIZE; x++) {
      if (x !== 4) grid[4][x] = 3; // 水堀
    }
    grid[4][4] = 4; // 大手橋
    grid[0][4] = 7; // 本丸
    grid[1][2] = 5; grid[1][6] = 5;
    grid[6][1] = 1; grid[6][7] = 1;
    gateHp = Math.max(80, Math.floor((defCastle?.defense || 220) * 0.85));
  } else {
    // 野戦マップ（全国マップの地形を反映）
    const baseT = state.terrain[tileY]?.[tileX] ?? 1;
    if (baseT === 5) {
      for (let x = 0; x < TAC_SIZE; x++) grid[4][x] = 3;
      grid[4][2] = 4; grid[4][6] = 4;
    } else if (baseT === 3) {
      grid[3][2] = 2; grid[3][6] = 2; grid[5][2] = 2; grid[5][6] = 2;
      grid[4][4] = 2;
    } else {
      grid[3][1] = 1; grid[3][7] = 1; grid[5][1] = 1; grid[5][7] = 1;
      grid[4][3] = 2; grid[4][5] = 2;
    }
  }

  const atkSpawns = [[8, 4], [7, 2], [7, 6], [7, 4], [8, 2]];
  const defSpawns = kind === "siege" ? [[0, 4], [2, 3], [2, 5], [2, 4], [1, 4]] : [[0, 4], [1, 2], [1, 6], [1, 4], [0, 2]];

  const rawAtk = atkArmy.units.filter((u) => u.count > 0);
  const rawDef = defArmy ? defArmy.units.filter((u) => u.count > 0) : buildCastleDefUnits(state, defCastle);

  const mkUnit = (u, idx, owner, spawns, side) => ({
    uid: `${side}_${idx + 1}`,
    side,
    owner,
    leader: u.leader,
    unitClass: normalizeUnitClass(u.unitClass),
    count: u.count,
    maxCount: u.maxCount || u.count,
    isGeneral: idx === 0,
    x: spawns[idx % spawns.length][1],
    y: spawns[idx % spawns.length][0],
    alive: true,
    acted: false,
    confused: false,
    skillUsed: false,
  });

  const playerRaw = isPlayerDefender ? rawDef : rawAtk;
  const enemyRaw = isPlayerDefender ? rawAtk : rawDef;
  const playerSpawns = isPlayerDefender ? defSpawns : atkSpawns;
  const enemySpawns = isPlayerDefender ? atkSpawns : defSpawns;
  const enemyOwner = isPlayerDefender ? atkArmy.owner : (defArmy ? defArmy.owner : defCastle.owner);

  const playerUnits = playerRaw.slice(0, 5).map((u, i) => mkUnit(u, i, "織田", playerSpawns, "player"));
  const enemyUnits = enemyRaw.slice(0, 5).map((u, i) => mkUnit(u, i, enemyOwner, enemySpawns, "enemy"));

  // 威信差で初期士気ボーナス！
  const pBonus = Math.max(-15, Math.min(20, Math.floor(((state.prestige["織田"] || 140) - (state.prestige[enemyOwner] || 140)) / 18)));

  return {
    kind,
    title: kind === "siege" ? `【${isPlayerDefender ? "防衛" : "攻城"}戦】${defCastle.name}` : `【野戦】織田軍 vs ${enemyOwner}軍`,
    isPlayerDefender,
    atkArmyId: atkArmy.id,
    defArmyId: defArmy?.id ?? null,
    defCastleId: defCastle?.id ?? null,
    enemyOwner,
    turn: 1,
    maxTurns: 20,
    weather: state.weather || "晴れ",
    grid,
    gateHp,
    maxGateHp: Math.max(1, gateHp),
    gateBroken: gateHp <= 0,
    playerUnits,
    enemyUnits,
    playerMorale: Math.min(100, Math.max(45, 75 + pBonus)),
    enemyMorale: Math.min(100, Math.max(45, 75 - pBonus)),
    selectedUid: playerUnits[0]?.uid || null,
    selectedSkill: null, // null | "charge" | "volley" | "confuse" | "rally" | "volley_all"
    ended: false,
    victory: null,
    endReason: "",
    logs: [kind === "siege" ? `⚔ 攻城戦開戦！城門を突破し【本丸】占拠または敵撃破を目指せ！` : `⚔ 野戦開戦！敵を包囲し【一斉攻撃】で士気を砕け！`],
    aiTurnCtx,
  };
}

export function tacUnitAt(b, x, y) {
  return [...b.playerUnits, ...b.enemyUnits].find((u) => u.alive && u.x === x && u.y === y) || null;
}

export function tacIsPassable(b, x, y) {
  if (x < 0 || x >= TAC_SIZE || y < 0 || y >= TAC_SIZE) return false;
  const t = b.grid[y][x];
  if (t === 3 || t === 5 || t === 8) return false;
  if (t === 6 && !b.gateBroken) return false;
  return true;
}

export function tacGetMoveCells(b, unit) {
  const res = new Set();
  if (!unit || !unit.alive || unit.acted || unit.confused) return res;
  const maxStep = getUnitClassMeta(unit.unitClass).tacMove;
  const q = [{ x: unit.x, y: unit.y, d: 0 }];
  const seen = { [tileKey(unit.x, unit.y)]: 0 };
  while (q.length) {
    const cur = q.shift();
    if (cur.d >= maxStep) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (!tacIsPassable(b, nx, ny)) continue;
      if (tacUnitAt(b, nx, ny)) continue;
      const k = tileKey(nx, ny);
      if (cur.d + 1 < (seen[k] ?? 99)) {
        seen[k] = cur.d + 1;
        res.add(k);
        q.push({ x: nx, y: ny, d: cur.d + 1 });
      }
    }
  }
  return res;
}

export function tacGetAttackTargets(b, unit) {
  const targets = []; // { x, y, type: "unit"|"gate", targetUid? }
  if (!unit || !unit.alive || unit.acted || unit.confused) return targets;
  const rng = getUnitClassMeta(unit.unitClass).range;
  const foes = unit.side === "player" ? b.enemyUnits : b.playerUnits;
  for (const e of foes) {
    if (!e.alive) continue;
    const dist = Math.abs(e.x - unit.x) + Math.abs(e.y - unit.y);
    if (dist >= 1 && dist <= rng) targets.push({ x: e.x, y: e.y, type: "unit", targetUid: e.uid });
  }
  if (b.kind === "siege" && !b.gateBroken) {
    const gd = Math.abs(4 - unit.x) + Math.abs(3 - unit.y);
    if (gd >= 1 && gd <= rng) targets.push({ x: 4, y: 3, type: "gate" });
  }
  return targets;
}

export function tacCanCoopAttack(b, att, tgtUnit) {
  if (!att || !tgtUnit || !tgtUnit.alive) return [];
  const allies = (att.side === "player" ? b.playerUnits : b.enemyUnits).filter(
    (u) => u.alive && !u.confused && Math.abs(u.x - tgtUnit.x) + Math.abs(u.y - tgtUnit.y) === 1
  );
  return allies.length >= 2 && allies.some((u) => u.uid === att.uid) ? allies : [];
}

function getTacMatchup(aCls, dCls) {
  if ((aCls === "騎馬" || aCls === "鉄騎") && dCls === "鉄砲") return 1.3;
  if ((aCls === "鉄砲" || aCls === "鉄騎") && dCls === "足軽") return 1.3;
  if (aCls === "足軽" && (dCls === "騎馬" || dCls === "鉄騎")) return 1.3;
  return 1.0;
}

export function tacMoveUnit(b, uid, tx, ty) {
  const u = b.playerUnits.find((x) => x.uid === uid);
  if (!u) return false;
  if (!tacGetMoveCells(b, u).has(tileKey(tx, ty))) return false;
  u.x = tx; u.y = ty;
  // 攻城戦・本丸占拠チェック！
  if (b.kind === "siege" && !b.isPlayerDefender && tx === 4 && ty === 0) {
    b.ended = true;
    b.victory = true;
    b.endReason = `🏯 ${u.leader}隊が敵城【本丸】を占拠！大勝利です！`;
  }
  return true;
}

export function tacAttackTarget(state, b, att, tx, ty, skillMode = null) {
  if (!att || !att.alive || att.acted) return false;
  const meta = getUnitClassMeta(att.unitClass);
  const st = getOffStat(state, att.leader);
  const aptM = getAptMult(st.apt?.[meta.aptKey] || "B");

  // 城門攻撃
  if (b.kind === "siege" && !b.gateBroken && tx === 4 && ty === 3) {
    const wallDmg = Math.max(18, Math.floor((att.count / 12) * meta.wallDmg * aptM + randInt(10, 22)));
    b.gateHp = Math.max(0, b.gateHp - wallDmg);
    att.acted = true;
    b.logs.unshift(`🚪 ${att.leader}隊が城門を攻撃！門耐久 -${wallDmg}（残${b.gateHp}）`);
    if (b.gateHp <= 0) {
      b.gateBroken = true;
      b.grid[3][4] = 0;
      b.enemyMorale = Math.max(0, b.enemyMorale - 15);
      b.logs.unshift("💥 城門を破壊！！城内本丸への道が開かれました！（敵士気-15）");
    }
    checkTacEnd(b);
    return true;
  }

  const dfn = tacUnitAt(b, tx, ty);
  if (!dfn || dfn.side === att.side) return false;

  // 混乱特技
  if (skillMode === "confuse") {
    att.acted = true;
    att.skillUsed = true;
    const dSt = getOffStat(state, dfn.leader);
    const prob = Math.max(0.35, Math.min(0.92, 0.58 + (st.知略 - dSt.知略) * 0.015));
    if (Math.random() < prob) {
      dfn.confused = true;
      if (att.side === "player") b.enemyMorale = Math.max(0, b.enemyMorale - 10);
      else b.playerMorale = Math.max(0, b.playerMorale - 10);
      b.logs.unshift(`🌀 ${att.leader}の計略【混乱】成功！${dfn.leader}隊は動揺し行動不能！（士気-10）`);
    } else {
      b.logs.unshift(`🌀 ${att.leader}の混乱は${dfn.leader}に見破られた…`);
    }
    checkTacEnd(b);
    return true;
  }

  // 一斉攻撃チェック
  const coopAllies = skillMode === "coop" ? tacCanCoopAttack(b, att, dfn) : [];
  const rainM = (att.unitClass === "鉄砲" || att.unitClass === "鉄騎") && b.weather === "雨" ? 0.65 : 1.0;
  const skillM = skillMode === "charge" ? 1.52 : skillMode === "volley" ? 1.48 : coopAllies.length >= 2 ? 1.68 : 1.0;
  const tDef = { 0: 1.0, 1: 1.2, 2: 1.3, 4: 1.0, 7: 1.4 }[b.grid[dfn.y][dfn.x]] || 1.0;

  let baseCount = att.count;
  if (coopAllies.length >= 2) {
    baseCount = Math.floor(coopAllies.reduce((acc, u) => acc + u.count, 0) * 0.65);
  }

  const dmg = Math.max(
    18,
    Math.floor(
      baseCount * 0.32 * meta.atk * aptM * getTacMatchup(att.unitClass, dfn.unitClass) * rainM * skillM * ((st.統率 + st.武勇) / 168) / tDef +
        randInt(8, 22)
    )
  );
  dfn.count = Math.max(0, dfn.count - dmg);

  // 反撃（隣接かつ遠距離射撃でない場合）
  const dist = Math.abs(dfn.x - att.x) + Math.abs(dfn.y - att.y);
  let ret = 0;
  if (dfn.count > 0 && dist === 1 && !dfn.confused && skillMode !== "volley") {
    ret = Math.max(5, Math.floor(dfn.count * (coopAllies.length >= 2 ? 0.08 : 0.16) + randInt(3, 9)));
    att.count = Math.max(0, att.count - ret);
  }

  att.acted = true;
  if (skillMode === "charge" || skillMode === "volley") att.skillUsed = true;

  const mDrop = coopAllies.length >= 2 ? 16 : skillMode ? 12 : Math.max(4, Math.floor(dmg / 45));
  if (att.side === "player") b.enemyMorale = Math.max(0, b.enemyMorale - mDrop);
  else b.playerMorale = Math.max(0, b.playerMorale - mDrop);

  const label =
    coopAllies.length >= 2
      ? `🔥【一斉攻撃×${coopAllies.length}】`
      : skillMode === "charge"
      ? "⚡【突撃】"
      : skillMode === "volley"
      ? "🔫【三段撃ち】"
      : "⚔";
  b.logs.unshift(`${label} ${att.leader}隊 ➔ ${dfn.leader}隊に -${dmg}${ret ? ` (反撃-${ret})` : ""}`);

  if (dfn.count <= 0) {
    dfn.alive = false;
    if (att.side === "player") b.enemyMorale = Math.max(0, b.enemyMorale - 18);
    else b.playerMorale = Math.max(0, b.playerMorale - 18);
    b.logs.unshift(`💥 ${dfn.leader}隊を撃破！！（士気-18）`);
  }
  if (att.count <= 0) att.alive = false;

  checkTacEnd(b);
  return true;
}

export function tacUseRally(b, uid) {
  const u = b.playerUnits.find((x) => x.uid === uid && x.alive && !x.acted);
  if (!u) return false;
  u.acted = true;
  u.skillUsed = true;
  b.playerMorale = Math.min(100, b.playerMorale + 16);
  for (const a of b.playerUnits) {
    if (a.alive) {
      a.confused = false;
      a.count = Math.min(a.maxCount, a.count + Math.floor(a.maxCount * 0.06));
    }
  }
  b.logs.unshift(`📯 ${u.leader}の【鼓舞】！自軍士気+16・混乱回復！`);
  return true;
}

export function tacEndPlayerTurn(state, b) {
  if (b.ended) return;
  // 敵AI行動
  for (const eu of b.enemyUnits) {
    if (!eu.alive) continue;
    if (eu.confused) { eu.confused = false; continue; }
    eu.acted = false;

    const tgts = tacGetAttackTargets(b, eu);
    if (tgts.length > 0) {
      tacAttackTarget(state, b, eu, tgts[0].x, tgts[0].y);
      if (b.ended) return;
      continue;
    }

    // 移動：攻城側なら本丸(4,0)、それ以外は最寄りの織田部隊へ
    const goal =
      b.kind === "siege" && b.isPlayerDefender
        ? { x: 4, y: b.gateBroken ? 0 : 4 }
        : b.playerUnits.filter((p) => p.alive).sort((a, c) => Math.abs(a.x - eu.x) + Math.abs(a.y - eu.y) - (Math.abs(c.x - eu.x) + Math.abs(c.y - eu.y)))[0];
    if (goal) {
      const cells = [...tacGetMoveCells(b, eu)].map((k) => {
        const [x, y] = k.split(",").map(Number);
        return { x, y, d: Math.abs(goal.x - x) + Math.abs(goal.y - y) };
      });
      if (cells.length) {
        cells.sort((a, c) => a.d - c.d);
        eu.x = cells[0].x; eu.y = cells[0].y;
        if (b.kind === "siege" && b.isPlayerDefender && eu.x === 4 && eu.y === 0) {
          b.ended = true; b.victory = false; b.endReason = "敵軍に本丸を占拠され落城しました…";
          return;
        }
      }
    }
    const tgts2 = tacGetAttackTargets(b, eu);
    if (tgts2.length > 0) {
      tacAttackTarget(state, b, eu, tgts2[0].x, tgts2[0].y);
      if (b.ended) return;
    }
  }

  // 次ターン開始
  b.turn += 1;
  for (const u of [...b.playerUnits, ...b.enemyUnits]) {
    u.acted = false;
    if (u.side === "player" && u.confused && Math.random() < 0.65) u.confused = false;
  }
  if (b.turn > b.maxTurns) {
    b.ended = true;
    b.victory = b.isPlayerDefender;
    b.endReason = b.isPlayerDefender ? "20ターン守り抜き、敵軍を撃退しました！" : "時間切れ（兵糧不足）により撤退します。";
  } else {
    const aliveP = b.playerUnits.find((u) => u.alive);
    b.selectedUid = aliveP?.uid || null;
  }
  checkTacEnd(b);
}

export function tacAutoStepPlayerTurn(state, b) {
  if (b.ended) return;
  for (const pu of b.playerUnits) {
    if (!pu.alive || pu.acted || pu.confused) continue;
    const goal =
      b.kind === "siege" && !b.isPlayerDefender
        ? { x: 4, y: b.gateBroken ? 0 : 4 }
        : b.enemyUnits.filter((e) => e.alive).sort((a, c) => Math.abs(a.x - pu.x) + Math.abs(a.y - pu.y) - (Math.abs(c.x - pu.x) + Math.abs(c.y - pu.y)))[0];

    let tgts = tacGetAttackTargets(b, pu);
    if (!tgts.length && goal) {
      const cells = [...tacGetMoveCells(b, pu)].map((k) => {
        const [x, y] = k.split(",").map(Number);
        return { x, y, d: Math.abs(goal.x - x) + Math.abs(goal.y - y) };
      });
      if (cells.length) {
        cells.sort((a, c) => a.d - c.d);
        tacMoveUnit(b, pu.uid, cells[0].x, cells[0].y);
        if (b.ended) return;
      }
      tgts = tacGetAttackTargets(b, pu);
    }
    if (tgts.length) {
      const t = tgts[0];
      const dfn = t.type === "unit" ? tacUnitAt(b, t.x, t.y) : null;
      const coop = dfn ? tacCanCoopAttack(b, pu, dfn) : [];
      tacAttackTarget(state, b, pu, t.x, t.y, coop.length >= 2 ? "coop" : null);
      if (b.ended) return;
    } else {
      pu.acted = true;
    }
  }
  tacEndPlayerTurn(state, b);
}

export function tacAutoResolveAll(state, b) {
  let guard = 0;
  while (!b.ended && guard < 25) {
    tacAutoStepPlayerTurn(state, b);
    guard++;
  }
}

export function tacRetreat(b) {
  b.ended = true;
  b.victory = false;
  b.endReason = "全軍退却を下知し、戦場を離脱しました。";
}

function checkTacEnd(b) {
  if (b.ended) return;
  const pAlive = b.playerUnits.some((u) => u.alive);
  const eAlive = b.enemyUnits.some((u) => u.alive);
  if (!eAlive || b.enemyMorale <= 0) {
    b.ended = true;
    b.victory = true;
    b.endReason = !eAlive ? "敵部隊を殲滅！織田軍の完全勝利です！" : "敵軍の士気が尽き総崩れとなりました！大勝利！";
  } else if (!pAlive || b.playerMorale <= 0) {
    b.ended = true;
    b.victory = false;
    b.endReason = !pAlive ? "我が軍は壊滅し敗北しました…" : "我が軍の士気が尽き総崩れとなりました…";
  }
}

// 戦術合戦の結果を全国マップへ反映！
export function applyBattleResult(state, b) {
  const atkArmy = state.armies.find((a) => a.id === b.atkArmyId);
  const defArmy = b.defArmyId ? state.armies.find((a) => a.id === b.defArmyId) : null;
  const defCastle = b.defCastleId ? state.castles[b.defCastleId] : null;

  const syncUnits = (army, tacUnits) => {
    if (!army) return;
    army.units = tacUnits
      .filter((tu) => tu.alive && tu.count > 0)
      .map((tu, idx) => ({
        id: idx + 1,
        leader: tu.leader,
        unitClass: tu.unitClass,
        count: tu.count,
        maxCount: tu.maxCount,
        isGeneral: idx === 0,
      }));
  };

  let summary = "";
  if (!b.isPlayerDefender) {
    syncUnits(atkArmy, b.playerUnits);
    if (b.kind === "field") {
      syncUnits(defArmy, b.enemyUnits);
      if (b.victory) {
        state.armies = state.armies.filter((a) => a.id !== b.defArmyId);
        state.prestige["織田"] = (state.prestige["織田"] || 140) + 18;
        state.prestige[b.enemyOwner] = Math.max(20, (state.prestige[b.enemyOwner] || 100) - 18);
        summary = `⚔ 野戦勝利！${b.enemyOwner}軍団を撃破！（織田威信+18）`;
      } else {
        if (!atkArmy || getArmyTotalTroops(atkArmy) <= 0) state.armies = state.armies.filter((a) => a.id !== b.atkArmyId);
        state.prestige["織田"] = Math.max(20, (state.prestige["織田"] || 140) - 12);
        summary = `野戦は敗退に終わりました（織田威信-12）。`;
      }
    } else if (b.kind === "siege" && defCastle) {
      const remDef = b.enemyUnits.filter((u) => u.alive).reduce((a, u) => a + u.count, 0);
      defCastle.soldiers = remDef;
      if (b.victory) {
        const oldOwner = defCastle.owner;
        const oldDaimyo = defCastle.daimyo;
        const oldOffs = [...defCastle.officers];
        defCastle.owner = "織田";
        defCastle.daimyo = state.daimyoStats["織田"].名前;
        defCastle.defense = Math.max(80, Math.floor(defCastle.defense * 0.5));
        defCastle.soldiers = Math.max(100, getArmyTotalTroops(atkArmy));
        defCastle.gold += atkArmy?.carGold || 0;
        defCastle.rice += atkArmy?.carRice || 0;
        defCastle.officers = atkArmy?.marchingLeaders?.length ? [...atkArmy.marchingLeaders] : ["織田城代"];
        defCastle.lord = defCastle.officers[0];
        state.armies = state.armies.filter((a) => a.id !== b.atkArmyId);

        const remLands = Object.values(state.castles).filter((x) => x.owner === oldOwner);
        if (remLands.length > 0) {
          for (const o of oldOffs) if (!remLands[0].officers.includes(o)) remLands[0].officers.push(o);
        } else {
          for (const o of oldOffs) {
            if (o === oldDaimyo) defCastle.ronin.push(o);
            else if (Math.random() < 0.7) defCastle.officers.push(o);
            else defCastle.ronin.push(o);
          }
          pushTicker(state, "💀", `${oldOwner}家滅亡！`);
        }
        state.prestige["織田"] = (state.prestige["織田"] || 140) + 32;
        state.prestige[oldOwner] = Math.max(10, (state.prestige[oldOwner] || 100) - 35);
        state.selectedTile = { x: defCastle.x, y: defCastle.y };
        summary = `🏆【落城!!】${defCastle.name}を攻略！（織田威信+32 / 支配エリア獲得）`;
        pushTicker(state, "🏆", `${defCastle.name}を攻略！`);
      } else {
        if (!atkArmy || getArmyTotalTroops(atkArmy) <= 0) state.armies = state.armies.filter((a) => a.id !== b.atkArmyId);
        state.prestige["織田"] = Math.max(20, (state.prestige["織田"] || 140) - 12);
        summary = `${defCastle.name}攻城戦は敗退に終わりました。`;
      }
    }
  } else {
    // プレイヤー防衛戦
    syncUnits(atkArmy, b.enemyUnits);
    if (b.kind === "siege" && defCastle) {
      const remOda = b.playerUnits.filter((u) => u.alive).reduce((a, u) => a + u.count, 0);
      if (b.victory) {
        defCastle.soldiers = Math.max(50, remOda);
        state.armies = state.armies.filter((a) => a.id !== b.atkArmyId);
        state.prestige["織田"] = (state.prestige["織田"] || 140) + 25;
        summary = `🛡【防衛大勝利】${defCastle.name}にて${b.enemyOwner}軍を撃退！（威信+25）`;
      } else {
        defCastle.owner = b.enemyOwner;
        defCastle.daimyo = state.daimyoStats[b.enemyOwner]?.名前 || b.enemyOwner;
        defCastle.soldiers = Math.max(120, getArmyTotalTroops(atkArmy));
        defCastle.officers = atkArmy?.marchingLeaders?.length ? [...atkArmy.marchingLeaders] : [defCastle.daimyo];
        defCastle.lord = defCastle.officers[0];
        state.armies = state.armies.filter((a) => a.id !== b.atkArmyId);
        state.prestige["織田"] = Math.max(20, (state.prestige["織田"] || 140) - 25);
        summary = `⚠【落城悲報】${defCastle.name}が${b.enemyOwner}軍に陥落しました…`;
      }
    }
  }

  state.maxAp = calcMaxAp(state);
  appendLog(state, summary);
  checkGameOver(state);
  return summary;
}

// ------------------------------------------------------------
// 月次ターン終了（収支・四季収穫・委任自動開発・全AI大名家行動）
// ------------------------------------------------------------
export function endPlayerTurn(state) {
  ensureReppudenState(state);
  const reports = [];
  const tm = buildTerritoryMap(state);

  state.merchantPresent = Math.random() < 0.78;
  state.riceRate = Number((0.7 + Math.random() * 0.85).toFixed(2));
  const rW = Math.random();
  state.weather = rW < 0.22 ? "雨" : rW < 0.34 ? "霧" : "晴れ";

  // 1. 全城の月次生産・収穫・兵糧消費
  for (const c of Object.values(state.castles)) {
    const out = calcCastleOutput(state, c.id, tm);
    c.gold = Math.max(0, c.gold + out.gold);
    c.horses = (c.horses || 0) + out.horses;
    c.guns = (c.guns || 0) + out.guns;
    c.cannons = (c.cannons || 0) + out.cannons;
    c.loyalty = Math.min(100, c.loyalty + out.loyalty);
    if (out.prestige > 0) state.prestige[c.owner] = (state.prestige[c.owner] || 100) + out.prestige;

    if (state.month === 6) {
      const h = Math.floor(out.harvest * 0.45);
      c.rice += h;
      if (c.owner === "織田") reports.push(`🌿【麦秋】${c.name}: 兵糧 +${h}`);
    } else if (state.month === 9) {
      c.rice += out.harvest;
      if (c.owner === "織田") reports.push(`🍁【秋大豊作】${c.name}: 兵糧 +${out.harvest}`);
    }

    const eat = Math.max(4, Math.floor(c.soldiers / 40));
    c.rice = Math.max(0, c.rice - eat);
    c.pop = Math.min(130000, c.pop + Math.floor(c.pop * 0.004));

    // 委任ONの織田城：自動で最大3マス箱庭開発・増築！
    if (c.owner === "織田" && c.autoManage && c.gold >= 220) {
      for (let step = 0; step < 3; step++) {
        if (c.gold < 200 || !autoDevelopOneTileForCastle(state, c, tm)) break;
      }
    }
  }

  // 2. 全国マップ上の織田軍団の移動力回復＆兵糧消費
  for (const a of state.armies) {
    a.remMove = a.maxMove;
    if (a.owner === "織田") {
      a.carRice = Math.max(0, (a.carRice || 0) - Math.max(5, Math.floor(getArmyTotalTroops(a) / 25)));
    }
  }

  // 3. AI大名家（全22家）の箱庭開発・募兵・出陣＆進軍
  const aiFactions = shuffleArray(Object.keys(state.daimyoStats).filter((f) => f !== "織田"));
  return continueAiTurn(state, aiFactions, reports);
}

function autoDevelopOneTileForCastle(state, c, tm) {
  const rad = getCastleRadius(c);
  for (let dy = -rad; dy <= rad; dy++) {
    for (let dx = -rad; dx <= rad; dx++) {
      const nx = c.x + dx, ny = c.y + dy;
      if (!inBounds(nx, ny) || tm[ny][nx] !== c.id || (nx === c.x && ny === c.y)) continue;
      const td = getTileData(state, nx, ny);
      const tCode = state.terrain[ny][nx];
      if (!td.dev && (tCode === 1 || tCode === 2 || tCode === 3 || tCode === 6)) {
        const pick = tCode === 6 ? "mine_dev" : td.road ? "town" : isAdjacentToTerrain(state, nx, ny, 5) && tCode !== 3 ? "paddy" : randChoice(["paddy", "town", "ranch", "smith"]);
        const meta = getDevMeta(pick);
        if (meta && meta.terrains.includes(tCode) && c.gold >= meta.costGold) {
          c.gold -= meta.costGold;
          state.tiles[tileKey(nx, ny)] = { dev: pick, lv: 1, road: Boolean(td.road), dike: Boolean(td.dike) };
          if (pick === "paddy" && tCode === 2) state.terrain[ny][nx] = 1;
          return true;
        }
      }
    }
  }
  // 空きマスがなければLv.1施設をLv.2へ自動増築
  for (let dy = -rad; dy <= rad; dy++) {
    for (let dx = -rad; dx <= rad; dx++) {
      const nx = c.x + dx, ny = c.y + dy;
      if (!inBounds(nx, ny) || tm[ny][nx] !== c.id || (nx === c.x && ny === c.y)) continue;
      const td = getTileData(state, nx, ny);
      if (td.dev && (td.lv || 1) < 2) {
        const meta = getDevMeta(td.dev);
        const upgCost = Math.floor((meta?.costGold || 180) * 1.5);
        if (meta && c.gold >= upgCost) {
          c.gold -= upgCost;
          state.tiles[tileKey(nx, ny)] = { ...td, lv: 2 };
          return true;
        }
      }
    }
  }
  return false;
}

export function continueAiTurn(state, remainingFactions, reports) {
  const tm = buildTerritoryMap(state);

  while (remainingFactions.length > 0) {
    const fac = remainingFactions.shift();
    const facCastles = Object.values(state.castles).filter((c) => c.owner === fac);
    if (!facCastles.length) continue;

    // 1. AIの箱庭開発＆募兵
    for (const c of facCastles) {
      if (c.ronin.length && c.gold >= 160) {
        c.officers.push(c.ronin.shift());
        c.gold -= 150;
      }
      if (c.gold >= 240 && Math.random() < 0.75) {
        autoDevelopOneTileForCastle(state, c, tm);
        if (c.gold >= 300) autoDevelopOneTileForCastle(state, c, tm);
      }
      if (c.rice < Math.max(1800, c.soldiers * 1.4) && c.gold >= 200) {
        c.gold -= 180;
        c.rice += Math.floor(180 / Math.max(0.75, state.riceRate));
      }
      if (c.gold >= 220 && c.rice >= 800 && c.soldiers < 3600) {
        c.gold -= 180; c.rice -= 180; c.soldiers += 220; c.horses += 50; c.guns += 50; c.tr = Math.min(100, c.tr + 3);
      }
    }

    // 2. AI軍団の進軍（すでにマップ上に出ている場合）
    const facArmies = state.armies.filter((a) => a.owner === fac);
    for (const a of facArmies) {
      const tgt = state.castles[a.autoTargetCastleId];
      if (!tgt || tgt.owner === fac || (state.alliances.includes(fac) && tgt.owner === "織田")) {
        const home = state.castles[a.homeCastleId];
        if (home && home.owner === fac) mergeArmyIntoCastle(a, home);
        state.armies = state.armies.filter((x) => x.id !== a.id);
        continue;
      }
      const rng = getArmyMoveRange(state, a);
      const siegeHit = [...rng.values()].find((v) => v.action === "battle_siege" && v.targetCastleId === tgt.id);
      if (siegeHit) {
        if (tgt.owner === "織田") {
          const battle = createTacticalBattle(state, {
            kind: "siege", atkArmy: a, defArmy: null, defCastle: tgt,
            tileX: tgt.x, tileY: tgt.y, isPlayerDefender: true,
            aiTurnCtx: { remainingFactions, reports },
          });
          return { status: "DEFENSE_BATTLE", battle };
        }
        // AI vs AI 簡易決着
        const atkP = getArmyTotalTroops(a);
        if (atkP > tgt.soldiers * 0.95) {
          tgt.owner = fac; tgt.daimyo = a.daimyo; tgt.soldiers = Math.max(150, Math.floor(atkP * 0.65));
          tgt.officers = a.marchingLeaders.length ? [...a.marchingLeaders] : [a.daimyo];
          tgt.lord = tgt.officers[0];
          state.prestige[fac] = (state.prestige[fac] || 100) + 25;
          const r = `⚔【諸国動乱】${fac}軍が${tgt.name}を攻略！`;
          reports.push(r); appendLog(state, r); pushTicker(state, "⚔", `${fac}家が${tgt.name}攻略`);
        } else {
          tgt.soldiers = Math.max(60, tgt.soldiers - Math.floor(atkP * 0.45));
        }
        state.armies = state.armies.filter((x) => x.id !== a.id);
        continue;
      }
      // 目標城へ近づくマスへ移動
      const moves = [...rng.values()].filter((v) => v.action === "move");
      if (moves.length) {
        moves.sort((p1, p2) => Math.hypot(p1.x - tgt.x, p1.y - tgt.y) - Math.hypot(p2.x - tgt.x, p2.y - tgt.y));
        a.x = moves[0].x; a.y = moves[0].y;
      }
    }

    // 3. 新規AI出陣（最寄りの手薄な敵城へ）
    if (!state.armies.some((a) => a.owner === fac) && Math.random() < 0.25) {
      const strong = facCastles.find((c) => c.soldiers >= 1350 && c.rice >= 1200 && c.officers.length >= 2);
      if (strong) {
        const enemies = Object.values(state.castles)
          .filter((c) => c.owner !== fac && !(state.alliances.includes(fac) && c.owner === "織田") && Math.hypot(c.x - strong.x, c.y - strong.y) <= 18.5)
          .sort((a, b) => a.soldiers - b.soldiers);
        if (enemies.length && strong.soldiers * 0.65 >= enemies[0].soldiers * 0.9) {
          const dst = enemies[0];
          let sp = null;
          for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
            const nx = strong.x + dx, ny = strong.y + dy;
            if (inBounds(nx, ny) && TERRAIN_META[state.terrain[ny][nx]].passable && !getCastleAt(state, nx, ny) && !getArmyAt(state, nx, ny)) {
              sp = { x: nx, y: ny }; break;
            }
          }
          if (sp) {
            const send = Math.floor(strong.soldiers * 0.62);
            const lead = strong.officers.pop();
            strong.soldiers -= send;
            strong.rice = Math.max(0, strong.rice - Math.floor(send * 0.7));
            const cls = fac === "武田" ? "騎馬" : fac === "雑賀" || fac === "本願寺" ? "鉄砲" : "足軽";
            state.armies.push({
              id: state.nextArmyId++,
              owner: fac, daimyo: strong.daimyo, homeCastleId: strong.id,
              x: sp.x, y: sp.y, maxMove: 12, remMove: 12,
              units: [
                { id: 1, leader: lead, unitClass: "足軽", count: Math.floor(send * 0.55), maxCount: Math.floor(send * 0.55), isGeneral: true },
                { id: 2, leader: strong.officers[0] || strong.daimyo, unitClass: cls, count: send - Math.floor(send * 0.55), maxCount: send - Math.floor(send * 0.55), isGeneral: false },
              ],
              marchingLeaders: [lead], carGold: 100, carRice: Math.floor(send * 0.7), tr: strong.tr,
              autoTargetCastleId: dst.id,
            });
            if (dst.owner === "織田") {
              const w = `🚨【敵軍出陣！】${fac}軍(${lead}隊 ${send}名)が【${dst.name}】へ進軍開始！`;
              reports.push(w); appendLog(state, w); pushTicker(state, "🚨", `${fac}軍が${dst.name}へ進軍中！`);
            }
          }
        }
      }
    }
  }

  // 月を進める
  state.month += 1;
  if (state.month > 12) {
    state.month = 1;
    state.year += 1;
    for (const o of Object.values(state.officers)) if (o.alive) o.age += 1;
  }
  state.maxAp = calcMaxAp(state);
  state.ap = state.maxAp;
  checkGameOver(state);
  return { status: "TURN_COMPLETE", reports };
}

function checkGameOver(state) {
  const owners = new Set(Object.values(state.castles).map((c) => c.owner));
  if (owners.size === 1 && owners.has("織田")) state.gameOver = "victory";
  else if (!owners.has("織田") && !state.armies.some((a) => a.owner === "織田")) state.gameOver = "defeat";
}
