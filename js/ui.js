// ============================================================
// 信長の野望 - 烈風伝再現版 UI＆2D箱庭Canvasレンダラー (Ver.12 - 90×70高精細大箱庭)
// ・Canvas 2Dによる90×70（6,300マス）全国大箱庭マップ（季節変化・自動接続街道・水田/町並/天守・勢力境界線）
// ・タップ一発で開墾・町並・街道・治水・牧場・鍛冶・寺社・砦・支城築城
// ・全国マップ上の軍団移動→敵接触で「別画面・9×9戦術合戦（野戦/攻城戦）」へ移行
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
  COLOR_MAP,
} from "./data.js?v=12";

import {
  tileKey,
  inBounds,
  getUnitClassMeta,
  getDevMeta,
  getSeasonInfo,
  getOffStat,
  normalizeUnitClass,
  getSavedMarchSetup,
  checkEquipForClass,
  createInitialState,
  ensureReppudenState,
  buildTerritoryMap,
  getCastleAt,
  getArmyAt,
  getTileData,
  isAdjacentToTerrain,
  isAdjacentToRoad,
  calcCastleOutput,
  cmdDevelopTile,
  cmdDemolishTile,
  cmdBuildRoad,
  cmdBuildRoadPath,
  cmdBuildDike,
  canBuildSubCastleAt,
  cmdBuildSubCastle,
  cmdUpgradeCastleScale,
  cmdRecruit,
  cmdBuyEquip,
  cmdTrainCastle,
  cmdRepairCastle,
  cmdToggleAutoManage,
  cmdAppointLord,
  cmdRecruitRonin,
  cmdTransferOfficer,
  cmdTransport,
  cmdMerchant,
  cmdCourtDonation,
  cmdAlliance,
  cmdBreakAlliance,
  cmdThreat,
  cmdNinja,
  getArmyTotalTroops,
  cmdDispatchArmy,
  getArmyMoveRange,
  cmdMoveArmyOnMap,
  TAC_SIZE,
  tacUnitAt,
  tacGetMoveCells,
  tacGetAttackTargets,
  tacCanCoopAttack,
  tacMoveUnit,
  tacAttackTarget,
  tacUseRally,
  tacEndPlayerTurn,
  tacAutoStepPlayerTurn,
  tacAutoResolveAll,
  tacRetreat,
  applyBattleResult,
  endPlayerTurn,
  continueAiTurn,
} from "./engine.js?v=12";

import {
  saveGameSlot,
  loadGameSlot,
  getAllSaveSlots,
  exportSaveJson,
} from "./storage.js?v=12";

const BASE_TILE = 34;

function getAptClass(a) { return a === "S" ? "apt-s" : a === "A" ? "apt-a" : a === "B" ? "apt-b" : "apt-c"; }

class ReppudenApp {
  constructor() {
    const auto = loadGameSlot("auto");
    if (auto && auto.state && auto.state.castles) {
      this.state = ensureReppudenState(auto.state);
    } else {
      this.state = createInitialState();
      saveGameSlot("auto", this.state);
    }
    this.activeTab = "map";
    this.mapOverlay = "normal"; // "normal" | "territory"
    this.marchingArmyId = null; // 移動先選択中の自軍ID
    this.battle = null;         // 別画面・9×9戦術合戦ステート
    this.rosterSub = "officers";
    this.offFilter = "oda";
    this.offSort = "統率";
    this.offQuery = "";

    // カメラ初期位置：尾張・清洲城(13,18)付近をクッキリ拡大表示
    const owari = this.state.castles[9] || Object.values(this.state.castles)[0];
    this.cam = {
      wx: (owari.x + 0.5) * BASE_TILE,
      wy: (owari.y + 0.5) * BASE_TILE,
      zoom: 0.88,
    };

    this.bindGlobalEvents();
    this.renderAll();
  }

  bindGlobalEvents() {
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.activeTab = btn.dataset.tab;
        this.marchingArmyId = null;
        this.renderAll();
      });
    });

    document.getElementById("btn-hdr-next-turn").addEventListener("click", () => {
      if (this.battle) return;
      this.triggerEndTurn();
    });

    document.getElementById("btn-system-menu").addEventListener("click", () => this.openSystemSheet());
    document.getElementById("sheet-backdrop").addEventListener("click", () => { if (!this.sheetLocked) this.closeSheet(); });
    document.getElementById("sheet-close-btn").addEventListener("click", () => { if (!this.sheetLocked) this.closeSheet(); });
  }

  esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  showToast(msg, warn = false) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.className = warn ? "toast show warn" : "toast show";
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => { el.className = "toast"; }, 3400);
  }

  showAlert(title, body, onOk = null) {
    this.openSheet(
      title,
      `<div class="alert-body">${this.esc(body).replace(/\n/g, "<br>")}</div>
       <button class="btn-primary full-w" id="modal-ok">確認</button>`,
      true
    );
    document.getElementById("modal-ok").addEventListener("click", () => {
      this.closeSheet(true);
      if (onOk) onOk();
    });
  }

  openSheet(title, html, locked = false) {
    this.sheetLocked = locked;
    document.getElementById("sheet-title").textContent = title;
    document.getElementById("sheet-body").innerHTML = html;
    document.getElementById("sheet-close-btn").style.display = locked ? "none" : "inline-flex";
    document.getElementById("sheet-backdrop").classList.add("open");
    document.getElementById("bottom-sheet").classList.add("open");
  }

  closeSheet(force = false) {
    if (this.sheetLocked && !force) return;
    this.sheetLocked = false;
    document.getElementById("sheet-backdrop").classList.remove("open");
    document.getElementById("bottom-sheet").classList.remove("open");
  }

  focusTile(x, y, zoom = null) {
    this.cam.wx = (x + 0.5) * BASE_TILE;
    this.cam.wy = (y + 0.5) * BASE_TILE;
    if (zoom !== null) this.cam.zoom = Math.max(0.13, Math.min(2.4, zoom));
  }

  renderAll() {
    this.renderHeader();
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === this.activeTab));

    if (this.battle) {
      document.getElementById("strategy-view").style.display = "none";
      document.getElementById("bottom-tab-bar").style.display = "none";
      document.getElementById("battle-view").style.display = "flex";
      this.renderBattleView();
    } else {
      document.getElementById("battle-view").style.display = "none";
      document.getElementById("strategy-view").style.display = "flex";
      document.getElementById("bottom-tab-bar").style.display = "grid";
      const main = document.getElementById("strategy-view");
      if (this.activeTab === "map") this.renderMapTab(main);
      else if (this.activeTab === "castles") this.renderCastlesTab(main);
      else if (this.activeTab === "armies") this.renderArmiesTab(main);
      else if (this.activeTab === "roster") this.renderRosterTab(main);
      else if (this.activeTab === "log") this.renderLogTab(main);
    }
  }

  renderHeader() {
    const s = this.state;
    const odaC = Object.values(s.castles).filter((c) => c.owner === "織田");
    const gold = odaC.reduce((a, c) => a + c.gold, 0);
    const rice = odaC.reduce((a, c) => a + c.rice, 0);
    const season = getSeasonInfo(s.month);

    document.getElementById("hdr-date").textContent = `${s.year}年 ${s.month}月`;
    document.getElementById("hdr-season").textContent = `${season.icon}${season.name}・${s.weather}`;
    document.getElementById("hdr-treasury").textContent = `💰${gold.toLocaleString()} 🌾${rice.toLocaleString()}`;
    document.getElementById("hdr-prestige").textContent = `👑威信 ${s.prestige["織田"] || 140}`;
    document.getElementById("hdr-ap").textContent = `⚡行動 ${s.ap}/${s.maxAp}`;
    document.getElementById("btn-hdr-next-turn").disabled = Boolean(this.battle);
  }

  // ------------------------------------------------------------
  // タブ1: 『烈風伝』2Dグリッド全国箱庭マップ
  // ------------------------------------------------------------
  renderMapTab(container) {
    const s = this.state;
    const { x, y } = s.selectedTile;
    const terrMap = buildTerritoryMap(s);
    const marchingArmy = this.marchingArmyId ? s.armies.find((a) => a.id === this.marchingArmyId) : null;
    if (this.marchingArmyId && !marchingArmy) this.marchingArmyId = null;

    const tickers = (s.tickerEvents || []).slice(0, 2);

    container.innerHTML = `
      <div class="map-stage">
        <div class="map-float-left">
          ${
            marchingArmy
              ? `<div class="mode-pill march-mode">🚩 進軍先タップ（残機動${marchingArmy.remMove}）<button class="btn-xs btn-secondary" id="btn-cancel-march" style="margin-left:4px;">解除</button></div>`
              : `<div class="mode-pill">🗾 90×70大箱庭 (${x},${y})</div>`
          }
        </div>

        <div class="map-float-right">
          <div class="seg-group glass-bar mini-seg">
            <button class="seg-btn ${this.mapOverlay === "normal" ? "active" : ""}" data-ov="normal">箱庭</button>
            <button class="seg-btn ${this.mapOverlay === "territory" ? "active" : ""}" data-ov="territory">勢力</button>
          </div>
          <div class="zoom-stack">
            <button class="map-ctrl-btn" id="btn-z-in">＋</button>
            <button class="map-ctrl-btn" id="btn-z-out">－</button>
            <button class="map-ctrl-btn" id="btn-z-home" title="織田本城へ">🏯</button>
            <button class="map-ctrl-btn" id="btn-z-all" title="全国全体">全</button>
          </div>
        </div>

        <div class="map-canvas-wrap" id="map-canvas-wrap">
          <canvas id="reppuden-canvas"></canvas>
        </div>

        <div class="ticker-dock">
          ${tickers.map((t) => `<div class="ticker-line"><span>${t.icon}</span> ${this.esc(t.text)}</div>`).join("")}
        </div>
      </div>

      ${this.buildInspectorHtml(x, y, terrMap)}
    `;

    this.drawReppudenCanvas(terrMap);
    this.bindCanvasEvents(terrMap);
    this.bindInspectorEvents(x, y, terrMap);

    const cm = document.getElementById("btn-cancel-march");
    if (cm) cm.addEventListener("click", () => { this.marchingArmyId = null; this.renderAll(); });

    container.querySelectorAll("[data-ov]").forEach((b) => {
      b.addEventListener("click", () => { this.mapOverlay = b.dataset.ov; this.renderAll(); });
    });
    document.getElementById("btn-z-in").addEventListener("click", () => { this.cam.zoom = Math.min(2.4, this.cam.zoom * 1.28); this.drawReppudenCanvas(terrMap); });
    document.getElementById("btn-z-out").addEventListener("click", () => { this.cam.zoom = Math.max(0.13, this.cam.zoom / 1.28); this.drawReppudenCanvas(terrMap); });
    document.getElementById("btn-z-home").addEventListener("click", () => {
      const home = Object.values(s.castles).find((c) => c.owner === "織田" && c.isMain) || Object.values(s.castles)[0];
      if (home) { s.selectedTile = { x: home.x, y: home.y }; this.focusTile(home.x, home.y, 0.92); this.renderAll(); }
    });
    document.getElementById("btn-z-all").addEventListener("click", () => {
      const wEl = document.getElementById('map-canvas-wrap'); const fitZ = wEl ? Math.min(wEl.clientWidth / (GRID_W * BASE_TILE), wEl.clientHeight / (GRID_H * BASE_TILE)) * 0.96 : 0.14; this.cam = { wx: (GRID_W * BASE_TILE) / 2, wy: (GRID_H * BASE_TILE) / 2, zoom: Math.max(0.13, fitZ) };
      this.drawReppudenCanvas(terrMap);
    });
  }

  // ------------------------------------------------------------
  // Canvas 2D 高精細レトロ箱庭タイルマップ描画！
  // ------------------------------------------------------------
  drawReppudenCanvas(terrMap) {
    const canvas = document.getElementById("reppuden-canvas");
    const wrap = document.getElementById("map-canvas-wrap");
    if (!canvas || !wrap) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = wrap.clientWidth || 380;
    const H = wrap.clientHeight || 320;
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const s = this.state;
    const T = BASE_TILE * this.cam.zoom;
    const worldW = GRID_W * BASE_TILE;
    const worldH = GRID_H * BASE_TILE;
    this.cam.wx = Math.max(0, Math.min(worldW, this.cam.wx));
    this.cam.wy = Math.max(0, Math.min(worldH, this.cam.wy));

    const ox = W / 2 - this.cam.wx * this.cam.zoom;
    const oy = H / 2 - this.cam.wy * this.cam.zoom;

    // 背景（深い海）
    ctx.fillStyle = "#0e2947";
    ctx.fillRect(0, 0, W, H);

    const season = getSeasonInfo(s.month).id;
    const plainCol = { spring: "#7cb356", summer: "#639e46", autumn: "#8c9c4e", winter: "#9bb0a0" }[season];
    const paddyCol = { spring: "#5aa3b8", summer: "#4fa832", autumn: "#d9a734", winter: "#cbd8de" }[season];

    const minX = Math.max(0, Math.floor(-ox / T) - 1);
    const maxX = Math.min(GRID_W - 1, Math.ceil((W - ox) / T) + 1);
    const minY = Math.max(0, Math.floor(-oy / T) - 1);
    const maxY = Math.min(GRID_H - 1, Math.ceil((H - oy) / T) + 1);

    // 1. 地形＆支配領土ティント＆箱庭施設描画
    for (let gy = minY; gy <= maxY; gy++) {
      for (let gx = minX; gx <= maxX; gx++) {
        const px = ox + gx * T;
        const py = oy + gy * T;
        const tCode = s.terrain[gy][gx];
        const td = getTileData(s, gx, gy);

        // ベース地形色
        if (tCode === 0) {
          ctx.fillStyle = (gx + gy) % 2 === 0 ? "#102e4f" : "#123458";
          ctx.fillRect(px, py, T + 0.5, T + 0.5);
          continue;
        }
        ctx.fillStyle =
          tCode === 1 ? plainCol :
          tCode === 2 ? (season === "winter" ? "#6d8575" : "#447a3f") :
          tCode === 3 ? (season === "winter" ? "#948f82" : "#968052") :
          tCode === 4 ? "#645952" :
          tCode === 5 ? "#2e82d4" :
          "#b58d2a";
        ctx.fillRect(px, py, T + 0.5, T + 0.5);

        // 支配エリアティント
        const domCid = terrMap[gy][gx];
        if (domCid && s.castles[domCid]) {
          const domCol = COLOR_MAP[s.castles[domCid].owner] || "#fff";
          ctx.save();
          ctx.globalAlpha = this.mapOverlay === "territory" ? 0.42 : 0.14;
          ctx.fillStyle = domCol;
          ctx.fillRect(px, py, T, T);
          ctx.restore();
        }

        // 地形ディテール（森の木・丘・高山雪峰・川波・金脈）
        if (tCode === 2 && !td.dev && T >= 18) {
          ctx.fillStyle = "#224a24";
          for (const [dx, dy] of [[0.28, 0.35], [0.68, 0.42], [0.46, 0.72]]) {
            ctx.beginPath();
            ctx.moveTo(px + T * dx, py + T * (dy - 0.16));
            ctx.lineTo(px + T * (dx + 0.13), py + T * (dy + 0.1));
            ctx.lineTo(px + T * (dx - 0.13), py + T * (dy + 0.1));
            ctx.closePath();
            ctx.fill();
          }
        } else if (tCode === 4) {
          ctx.fillStyle = "#473e38";
          ctx.beginPath();
          ctx.moveTo(px + T * 0.5, py + T * 0.1);
          ctx.lineTo(px + T * 0.92, py + T * 0.88);
          ctx.lineTo(px + T * 0.08, py + T * 0.88);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#f1f5f9";
          ctx.beginPath();
          ctx.moveTo(px + T * 0.5, py + T * 0.1);
          ctx.lineTo(px + T * 0.68, py + T * 0.42);
          ctx.lineTo(px + T * 0.32, py + T * 0.42);
          ctx.closePath();
          ctx.fill();
        } else if (tCode === 5 && T >= 16) {
          ctx.strokeStyle = "rgba(255,255,255,0.35)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px + T * 0.2, py + T * 0.35);
          ctx.lineTo(px + T * 0.75, py + T * 0.35);
          ctx.moveTo(px + T * 0.3, py + T * 0.68);
          ctx.lineTo(px + T * 0.8, py + T * 0.68);
          ctx.stroke();
        } else if (tCode === 6) {
          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.arc(px + T * 0.5, py + T * 0.5, T * 0.22, 0, Math.PI * 2);
          ctx.fill();
        }

        // 箱庭開発物（水田・町並・牧場・鍛冶・寺社・砦・金山坑）
        if (td.dev) {
          const lv = td.lv || 1;
          if (td.dev === "paddy") {
            ctx.fillStyle = paddyCol;
            ctx.fillRect(px + T * 0.1, py + T * 0.1, T * 0.8, T * 0.8);
            ctx.strokeStyle = "rgba(30,45,20,0.45)";
            ctx.lineWidth = 1;
            ctx.strokeRect(px + T * 0.1, py + T * 0.1, T * 0.8, T * 0.8);
            if (T >= 18) {
              ctx.beginPath();
              ctx.moveTo(px + T * 0.5, py + T * 0.1); ctx.lineTo(px + T * 0.5, py + T * 0.9);
              ctx.moveTo(px + T * 0.1, py + T * 0.5); ctx.lineTo(px + T * 0.9, py + T * 0.5);
              ctx.stroke();
            }
          } else if (td.dev === "town") {
            const houses = lv >= 3 ? [[0.14, 0.14], [0.54, 0.14], [0.14, 0.54], [0.54, 0.54]] : lv === 2 ? [[0.14, 0.18], [0.54, 0.18], [0.34, 0.54]] : [[0.2, 0.28], [0.52, 0.44]];
            for (const [hx, hy] of houses) {
              ctx.fillStyle = "#e7dcc8";
              ctx.fillRect(px + T * hx, py + T * (hy + 0.1), T * 0.3, T * 0.22);
              ctx.fillStyle = "#5c4033";
              ctx.fillRect(px + T * (hx - 0.03), py + T * hy, T * 0.36, T * 0.13);
            }
          } else if (td.dev === "ranch") {
            ctx.strokeStyle = "#d4a373"; ctx.lineWidth = 1.6;
            ctx.strokeRect(px + T * 0.14, py + T * 0.16, T * 0.72, T * 0.68);
            if (T >= 18) { ctx.font = `${Math.floor(T * 0.45)}px sans-serif`; ctx.textAlign = "center"; ctx.fillText("🐎", px + T * 0.5, py + T * 0.66); }
          } else if (td.dev === "smith") {
            ctx.fillStyle = "#7f1d1d";
            ctx.fillRect(px + T * 0.16, py + T * 0.2, T * 0.68, T * 0.58);
            if (T >= 18) { ctx.font = `${Math.floor(T * 0.44)}px sans-serif`; ctx.textAlign = "center"; ctx.fillText("🔫", px + T * 0.5, py + T * 0.66); }
          } else if (td.dev === "temple") {
            ctx.fillStyle = "#b91c1c";
            ctx.fillRect(px + T * 0.18, py + T * 0.22, T * 0.64, T * 0.12);
            if (T >= 18) { ctx.font = `${Math.floor(T * 0.48)}px sans-serif`; ctx.textAlign = "center"; ctx.fillText("⛩", px + T * 0.5, py + T * 0.72); }
          } else if (td.dev === "fort") {
            ctx.fillStyle = "#57534e"; ctx.fillRect(px + T * 0.16, py + T * 0.16, T * 0.68, T * 0.68);
            ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.4; ctx.strokeRect(px + T * 0.16, py + T * 0.16, T * 0.68, T * 0.68);
            if (T >= 18) { ctx.font = `${Math.floor(T * 0.42)}px sans-serif`; ctx.textAlign = "center"; ctx.fillText("🛡", px + T * 0.5, py + T * 0.66); }
          } else if (td.dev === "mine_dev") {
            ctx.fillStyle = "#854d0e"; ctx.fillRect(px + T * 0.16, py + T * 0.16, T * 0.68, T * 0.68);
            if (T >= 18) { ctx.font = `${Math.floor(T * 0.44)}px sans-serif`; ctx.textAlign = "center"; ctx.fillText("⛏", px + T * 0.5, py + T * 0.66); }
          }
          // Lv表示ドット
          if (T >= 22 && lv >= 2) {
            ctx.fillStyle = "#fef08a";
            for (let k = 0; k < lv; k++) {
              ctx.beginPath(); ctx.arc(px + T * (0.22 + k * 0.2), py + T * 0.88, Math.max(1.6, T * 0.06), 0, Math.PI * 2); ctx.fill();
            }
          }
        }

        // 街道（上下左右の街道マスと自動接続！）
        if (td.road) {
          const cx = px + T * 0.5, cy = py + T * 0.5;
          ctx.strokeStyle = tCode === 5 ? "#a16207" : "#e8d29d";
          ctx.lineWidth = Math.max(2.2, T * 0.16);
          ctx.lineCap = "round";
          ctx.beginPath();
          let linked = false;
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            if (inBounds(gx + dx, gy + dy) && getTileData(s, gx + dx, gy + dy).road) {
              ctx.moveTo(cx, cy);
              ctx.lineTo(cx + dx * T * 0.52, cy + dy * T * 0.52);
              linked = true;
            }
          }
          if (!linked) { ctx.moveTo(cx - 2, cy); ctx.lineTo(cx + 2, cy); }
          ctx.stroke();
        }

        // 治水堤防
        if (td.dike) {
          ctx.strokeStyle = "#93c5fd";
          ctx.lineWidth = 2;
          ctx.strokeRect(px + 2, py + 2, T - 4, T - 4);
        }

        // マス目グリッド線（引きズーム時は省略して超高速＆見やすく）
        if (T >= 11) {
          ctx.strokeStyle = "rgba(0,0,0,0.2)";
          ctx.lineWidth = 0.65;
          ctx.strokeRect(px, py, T, T);
        }

        // 支配勢力の外周境界線（烈風伝の勢力圏表示！）
        if (domCid && s.castles[domCid]) {
          const own = s.castles[domCid].owner;
          ctx.strokeStyle = COLOR_MAP[own] || "#fff";
          ctx.lineWidth = Math.max(1.5, T * 0.08);
          for (const [dx, dy, x1, y1, x2, y2] of [
            [0, -1, px, py, px + T, py],
            [0, 1, px, py + T, px + T, py + T],
            [-1, 0, px, py, px, py + T],
            [1, 0, px + T, py, px + T, py + T],
          ]) {
            const nx = gx + dx, ny = gy + dy;
            const nCid = inBounds(nx, ny) ? terrMap[ny][nx] : null;
            const nOwn = nCid && s.castles[nCid] ? s.castles[nCid].owner : null;
            if (nOwn !== own) {
              ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
            }
          }
        }
      }
    }

    // 2. 進軍先ハイライト（軍団移動モード中）
    const mArmy = this.marchingArmyId ? s.armies.find((a) => a.id === this.marchingArmyId) : null;
    if (mArmy) {
      const range = getArmyMoveRange(s, mArmy);
      for (const info of range.values()) {
        const px = ox + info.x * T, py = oy + info.y * T;
        ctx.fillStyle =
          info.action === "battle_field" || info.action === "battle_siege"
            ? "rgba(239, 68, 68, 0.45)"
            : info.action === "enter"
            ? "rgba(34, 197, 94, 0.45)"
            : "rgba(250, 204, 21, 0.34)";
        ctx.fillRect(px + 1, py + 1, T - 2, T - 2);
        ctx.strokeStyle =
          info.action === "battle_field" || info.action === "battle_siege" ? "#fca5a5" : "#fef08a";
        ctx.lineWidth = 2;
        ctx.strokeRect(px + 1.5, py + 1.5, T - 3, T - 3);
      }
    }

    // 3. 本城＆支城の天守グラフィック＋城名プレート
    for (const c of Object.values(s.castles)) {
      if (c.x < minX - 1 || c.x > maxX + 1 || c.y < minY - 1 || c.y > maxY + 1) continue;
      const px = ox + c.x * T, py = oy + c.y * T;
      const col = COLOR_MAP[c.owner] || "#94a3b8";

      const drawS = Math.max(T, c.isMain ? 10 : 7);
      const dpx = px + (T - drawS) / 2;
      const dpy = py + (T - drawS) / 2;
      // 城の石垣土台＋大名色枠
      ctx.fillStyle = col;
      ctx.fillRect(dpx + 0.5, dpy + 0.5, drawS - 1, drawS - 1);
      ctx.strokeStyle = c.isMain ? "#fef08a" : "#e2e8f0";
      ctx.lineWidth = c.isMain ? Math.max(1.3, Math.min(2.2, drawS * 0.1)) : 1.2;
      ctx.strokeRect(dpx + 1, dpy + 1, drawS - 2, drawS - 2);

      // 白壁天守のドットイラスト
      if (drawS >= 14) {
        ctx.fillStyle = "#f8fafc";
        if (c.isMain) {
          ctx.fillRect(dpx + drawS * 0.2, dpy + drawS * 0.48, drawS * 0.6, drawS * 0.36);
          ctx.fillRect(dpx + drawS * 0.3, dpy + drawS * 0.25, drawS * 0.4, drawS * 0.25);
          ctx.fillStyle = "#1e293b";
          ctx.fillRect(dpx + drawS * 0.14, dpy + drawS * 0.44, drawS * 0.72, drawS * 0.09);
          ctx.fillRect(dpx + drawS * 0.24, dpy + drawS * 0.2, drawS * 0.52, drawS * 0.09);
        } else {
          ctx.fillRect(dpx + drawS * 0.26, dpy + drawS * 0.38, drawS * 0.48, drawS * 0.42);
          ctx.fillStyle = "#334155";
          ctx.fillRect(dpx + drawS * 0.2, dpy + drawS * 0.32, drawS * 0.6, drawS * 0.1);
        }
      }

      // 城名プレート（全体引き時は本城のみ、拡大時は支城も表示）
      if (T >= 18 || (c.isMain && T >= 10)) {
        const lbl = c.name.slice(0, 5);
        const fs = Math.max(8, Math.min(11, Math.floor(T * 0.31)));
        ctx.font = `800 ${fs}px sans-serif`;
        const tw = ctx.measureText(lbl).width + 6;
        const bx = px + T / 2 - tw / 2;
        const by = py + T + 1;
        ctx.fillStyle = "rgba(12, 16, 22, 0.88)";
        ctx.fillRect(bx, by, tw, fs + 4);
        ctx.strokeStyle = col;
        ctx.lineWidth = 1;
        ctx.strokeRect(bx, by, tw, fs + 4);
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.fillText(lbl, px + T / 2, by + fs + 1.5);
      }
    }

    // 4. 全国マップ上の出陣軍団コマ
    for (const a of s.armies) {
      const tot = getArmyTotalTroops(a);
      if (tot <= 0) continue;
      const px = ox + a.x * T, py = oy + a.y * T;
      const col = COLOR_MAP[a.owner] || "#38bdf8";
      ctx.fillStyle = col;
      const rad = Math.max(5.5, T * 0.42);
      ctx.beginPath();
      ctx.arc(px + T * 0.5, py + T * 0.5, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = a.owner === "織田" && a.remMove > 0 ? "#fef08a" : "#ffffff";
      ctx.lineWidth = 2.0;
      ctx.stroke();

      if (T >= 14) {
        ctx.fillStyle = "#ffffff";
        ctx.font = `900 ${Math.max(8, Math.floor(T * 0.28))}px sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText(`${tot}`, px + T * 0.5, py + T * 0.6);
      }
    }

    // 5. 選択カーソル枠
    const sel = s.selectedTile;
    const spx = ox + sel.x * T, spy = oy + sel.y * T;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.6;
    ctx.strokeRect(spx + 1, spy + 1, T - 2, T - 2);
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(spx - 1, spy - 1, T + 2, T + 2);
  }

  bindCanvasEvents(terrMap) {
    const wrap = document.getElementById("map-canvas-wrap");
    const canvas = document.getElementById("reppuden-canvas");
    if (!wrap || !canvas) return;

    let dragging = false, moved = 0, lx = 0, ly = 0, pDist = 0, pZoom = 1;

    const screenToTile = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      const T = BASE_TILE * this.cam.zoom;
      const ox = rect.width / 2 - this.cam.wx * this.cam.zoom;
      const oy = rect.height / 2 - this.cam.wy * this.cam.zoom;
      const gx = Math.floor((sx - ox) / T);
      const gy = Math.floor((sy - oy) / T);
      return gx >= 0 && gx < GRID_W && gy >= 0 && gy < GRID_H ? { x: gx, y: gy } : null;
    };

    const handleTap = (clientX, clientY) => {
      const hit = screenToTile(clientX, clientY);
      if (!hit) return;
      const s = this.state;

      if (this.marchingArmyId) {
        const res = cmdMoveArmyOnMap(s, this.marchingArmyId, hit.x, hit.y);
        if (res.ok) {
          if (res.mode === "battle") {
            this.marchingArmyId = null;
            this.battle = res.battle;
            this.renderAll();
            return;
          }
          if (res.mode === "entered") this.marchingArmyId = null;
          this.showToast(res.msg);
          this.renderAll();
          return;
        }
        // 範囲外をタップしたら通常選択へ戻す
        this.marchingArmyId = null;
      }

      s.selectedTile = hit;
      const tappedArmy = getArmyAt(s, hit.x, hit.y);
      if (tappedArmy && tappedArmy.owner === "織田" && tappedArmy.remMove > 0) {
        this.marchingArmyId = tappedArmy.id;
      }
      this.renderAll();
    };

    wrap.addEventListener("touchstart", (e) => {
      if (e.touches.length === 1) {
        dragging = true; moved = 0; lx = e.touches[0].clientX; ly = e.touches[0].clientY;
      } else if (e.touches.length === 2) {
        dragging = false;
        pDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        pZoom = this.cam.zoom;
      }
    }, { passive: true });

    wrap.addEventListener("touchmove", (e) => {
      if (e.touches.length === 1 && dragging) {
        e.preventDefault();
        const cx = e.touches[0].clientX, cy = e.touches[0].clientY;
        const dx = cx - lx, dy = cy - ly;
        moved += Math.hypot(dx, dy);
        this.cam.wx -= dx / this.cam.zoom;
        this.cam.wy -= dy / this.cam.zoom;
        lx = cx; ly = cy;
        this.drawReppudenCanvas(terrMap);
      } else if (e.touches.length === 2 && pDist > 0) {
        e.preventDefault();
        const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        this.cam.zoom = Math.max(0.13, Math.min(2.4, pZoom * (dist / pDist)));
        moved = 99;
        this.drawReppudenCanvas(terrMap);
      }
    }, { passive: false });

    wrap.addEventListener("touchend", (e) => {
      if (dragging && moved < 10 && e.changedTouches.length === 1) {
        handleTap(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
      }
      if (e.touches.length === 0) { dragging = false; pDist = 0; }
    });

    wrap.addEventListener("mousedown", (e) => { dragging = true; moved = 0; lx = e.clientX; ly = e.clientY; });
    wrap.addEventListener("mousemove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lx, dy = e.clientY - ly;
      moved += Math.hypot(dx, dy);
      this.cam.wx -= dx / this.cam.zoom;
      this.cam.wy -= dy / this.cam.zoom;
      lx = e.clientX; ly = e.clientY;
      this.drawReppudenCanvas(terrMap);
    });
    wrap.addEventListener("mouseup", (e) => {
      if (dragging && moved < 8) handleTap(e.clientX, e.clientY);
      dragging = false;
    });
    wrap.addEventListener("mouseleave", () => { dragging = false; });
    wrap.addEventListener("wheel", (e) => {
      e.preventDefault();
      this.cam.zoom = Math.max(0.13, Math.min(2.4, this.cam.zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15)));
      this.drawReppudenCanvas(terrMap);
    }, { passive: false });
  }

  // ------------------------------------------------------------
  // マップ下部：選択中の城／軍団／箱庭タイル操作カード
  // ------------------------------------------------------------
  buildInspectorHtml(x, y, terrMap) {
    const s = this.state;
    const army = getArmyAt(s, x, y);
    const castle = getCastleAt(s, x, y);

    // 1. 軍団がいるマス
    if (army) {
      const isOda = army.owner === "織田";
      return `
        <div class="inspector-card">
          <div class="ins-head">
            <div class="ins-title-wrap">
              <span class="prov-badge" style="background:${COLOR_MAP[army.owner] || "#999"}">${army.owner}軍団</span>
              <strong class="ins-title">${army.units[0]?.leader || army.daimyo}隊 (${getArmyTotalTroops(army).toLocaleString()}名)</strong>
            </div>
            <span class="keep-chip">機動 ${army.remMove}/${army.maxMove}</span>
          </div>
          <div class="mini-strip">
            <span>編成: ${army.units.map((u) => `${u.leader.slice(0, 3)}(${u.unitClass[0]}:${u.count})`).join(" / ")}</span>
            <span>🌾携行米 ${army.carRice || 0}</span>
          </div>
          <div class="cmd-grid-3">
            <button class="cmd-btn cmd-war" id="a-march" ${!isOda || army.remMove <= 0 ? "disabled" : ""}>🚩 進軍先タップ</button>
            <button class="cmd-btn cmd-town" id="a-focus">🎯 軍団へ注目</button>
            <button class="cmd-btn cmd-trn" id="a-info">📋 部隊詳細</button>
          </div>
        </div>
      `;
    }

    // 2. 本城または支城のマス
    if (castle) {
      const isOda = castle.owner === "織田";
      const out = calcCastleOutput(s, castle.id, terrMap);
      const scaleName = !castle.isMain ? "支城(5×5)" : castle.scale >= 3 ? "巨城(11×11)" : castle.scale === 2 ? "平城(9×9)" : "小城(7×7)";
      return `
        <div class="inspector-card">
          <div class="ins-head">
            <div class="ins-title-wrap">
              <span class="prov-badge" style="background:${COLOR_MAP[castle.owner] || "#999"}">${castle.owner}</span>
              <strong class="ins-title">${castle.name}</strong>
              <span class="ins-sub">(${castle.province})</span>
              <span class="keep-chip">${scaleName}</span>
            </div>
            <button class="btn-xs ${castle.autoManage ? "btn-save" : "btn-secondary"}" id="c-auto" ${!isOda ? "disabled" : ""}>${castle.autoManage ? "委任ON" : "委任OFF"}</button>
          </div>
          <div class="mini-strip">
            <span>城主:<b>${castle.lord || castle.officers[0]}</b></span>
            <span>壁:<b>${castle.defense}/${castle.maxDef}</b></span>
            <span>開発:<b>${out.devTiles}/${out.totalTiles}マス</b></span>
            <span>民忠:<b>${castle.loyalty}</b></span>
          </div>
          <div class="stat-grid-3">
            <div class="stat-cell hl-gold"><span>💰 金 / 🌾 兵糧</span><b>${castle.gold.toLocaleString()}</b><small>糧 ${castle.rice.toLocaleString()}</small></div>
            <div class="stat-cell hl-blue"><span>⚔ 兵力 / 練度</span><b>${castle.soldiers.toLocaleString()}</b><small>練${castle.tr} / 将${castle.officers.length}${castle.ronin.length ? `・浪${castle.ronin.length}` : ""}</small></div>
            <div class="stat-cell"><span>月収 / 秋収穫</span><b>+${out.gold}金</b><small>秋 +${out.harvest}石</small></div>
          </div>
          <div class="equip-bar">
            <span>🐎軍馬 <b>${castle.horses}</b><small>(+${out.horses})</small></span>
            <span>🔫鉄砲 <b>${castle.guns}</b><small>(+${out.guns})</small></span>
            <span>💣大砲 <b>${castle.cannons}</b><small>(+${out.cannons})</small></span>
          </div>
          <div class="cmd-grid-4">
            <button class="cmd-btn cmd-war" id="c-march" ${!isOda ? "disabled" : ""}>⚔ 出陣</button>
            <button class="cmd-btn cmd-mil" id="c-mil" ${!isOda ? "disabled" : ""}>🛡 募兵・装備</button>
            <button class="cmd-btn cmd-subc" id="c-upg" ${!isOda || !castle.isMain || castle.scale >= 3 ? "disabled" : ""}>🏯 城普請</button>
            <button class="cmd-btn cmd-trn" id="c-trn" ${!isOda ? "disabled" : ""}>📦 輸送</button>
            <button class="cmd-btn cmd-hr" id="c-hr" ${!isOda ? "disabled" : ""}>👤 人事</button>
            <button class="cmd-btn cmd-dip" id="c-dip">👑 外交・朝廷</button>
            <button class="cmd-btn cmd-nin" id="c-nin" ${isOda ? "disabled" : ""}>🥷 計略</button>
            <button class="cmd-btn cmd-mer" id="c-mer" ${!isOda || !s.merchantPresent ? "disabled" : ""}>⚖ 商人</button>
          </div>
        </div>
      `;
    }

    // 3. 通常の箱庭マス（水田・町並・街道・治水・支城築城！）
    const tCode = s.terrain[y][x];
    const tMeta = TERRAIN_META[tCode];
    const td = getTileData(s, x, y);
    const devMeta = td.dev ? getDevMeta(td.dev) : null;
    const domCid = terrMap[y][x];
    const domC = domCid ? s.castles[domCid] : null;
    const isOdaTile = domC && domC.owner === "織田";
    const nearRiver = isAdjacentToTerrain(s, x, y, 5);
    const nearRoad = isAdjacentToRoad(s, x, y);
    const subChk = canBuildSubCastleAt(s, x, y);

    const bonusTags = [];
    if (nearRiver) bonusTags.push("💧河川隣接(水田+35%)");
    if (nearRoad) bonusTags.push("🛣街道効果(町並+30%)");
    if (td.dike) bonusTags.push("🌊治水済(+20%)");
    if (tCode === 6) bonusTags.push("⛏金山鉱脈");

    return `
      <div class="inspector-card">
        <div class="ins-head">
          <div class="ins-title-wrap">
            ${domC ? `<span class="prov-badge" style="background:${COLOR_MAP[domC.owner] || "#999"}">${domC.name}領</span>` : `<span class="prov-badge" style="background:#475569">無主地</span>`}
            <strong class="ins-title">${tMeta.name} (${x},${y})</strong>
            <span class="keep-chip">${devMeta ? `${devMeta.icon}${devMeta.name} Lv.${td.lv}` : "未開発"}</span>
          </div>
          ${domC ? `<span class="ins-sub">城金:${domC.gold.toLocaleString()}</span>` : ""}
        </div>

        <div class="mini-strip">
          <span>${bonusTags.length ? bonusTags.join(" / ") : "地形防御×" + tMeta.defBonus}</span>
          <span>街道:${td.road ? "整備済(機動1)" : "未整備"}</span>
        </div>

        ${
          isOdaTile
            ? `
          <div class="cmd-grid-4">
            ${
              td.dev
                ? `<button class="cmd-btn cmd-paddy" id="t-upg" ${td.lv >= devMeta.maxLv ? "disabled" : ""}>⬆ Lv.${td.lv + 1}増築</button>
                   <button class="cmd-btn cmd-nin" id="t-del">🗑 撤去</button>`
                : tCode === 6
                ? `<button class="cmd-btn cmd-war" id="t-mine">⛏ 金山採掘</button>
                   <button class="cmd-btn cmd-town" id="t-more">🏗 他施設</button>`
                : `<button class="cmd-btn cmd-paddy" id="t-paddy" ${tCode !== 1 && tCode !== 2 ? "disabled" : ""}>🌾 開墾水田</button>
                   <button class="cmd-btn cmd-town" id="t-town" ${tCode === 5 || tCode === 0 || tCode === 4 ? "disabled" : ""}>🏮 町並商業</button>`
            }
            <button class="cmd-btn cmd-road" id="t-road" ${td.road || tCode === 0 || tCode === 4 ? "disabled" : ""}>🛣 ${tCode === 5 ? "架橋" : "街道"}(${ROAD_COST_GOLD})</button>
            <button class="cmd-btn cmd-mil" id="t-more2" ${td.dev ? "disabled" : ""}>⚒ 牧/鍛/寺/砦</button>
          </div>
          <div class="inline-row">
            ${!td.road && tCode !== 0 && tCode !== 4 ? `<button class="btn-xs btn-secondary half-col" id="t-rpath">🛣 ここ迄一括街道</button>` : ""}
            ${nearRiver && !td.dike ? `<button class="btn-xs btn-save half-col" id="t-dike">🌊 治水堤防(金${DIKE_COST_GOLD})</button>` : ""}
          </div>
        `
            : `
          <div class="cmd-grid-4">
            <button class="cmd-btn cmd-subc" id="t-subc" ${!subChk.ok ? "disabled" : ""}>🏰 支城築城</button>
            <button class="cmd-btn cmd-road" id="t-road" ${td.road || tCode === 0 || tCode === 4 ? "disabled" : ""}>🛣 1マス道</button>
            <button class="cmd-btn cmd-town" id="t-rpath" ${td.road || tCode === 0 || tCode === 4 ? "disabled" : ""}>🛣 一括街道</button>
            <button class="cmd-btn cmd-trn" id="t-subinfo">${subChk.ok ? "✨ 築城可" : "ℹ 築城条件"}</button>
          </div>
        `
        }
      </div>
    `;
  }

  bindInspectorEvents(x, y, terrMap) {
    const s = this.state;
    const army = getArmyAt(s, x, y);
    const castle = getCastleAt(s, x, y);

    if (army) {
      const mBtn = document.getElementById("a-march");
      if (mBtn) mBtn.addEventListener("click", () => { this.marchingArmyId = army.id; this.renderAll(); this.showToast("進軍先の黄色/赤マスをタップしてください"); });
      document.getElementById("a-focus").addEventListener("click", () => { this.focusTile(army.x, army.y, 0.96); this.renderAll(); });
      document.getElementById("a-info").addEventListener("click", () => {
        this.showAlert(`🚩 ${army.owner}軍団 詳細`, army.units.map((u) => `${getUnitClassMeta(u.unitClass).icon} ${u.leader}（${u.unitClass}）：${u.count}名`).join("\n"));
      });
      return;
    }

    if (castle) {
      document.getElementById("c-auto").addEventListener("click", () => { const r = cmdToggleAutoManage(s, castle.id); this.showToast(r.msg, !r.ok); this.renderAll(); });
      document.getElementById("c-march").addEventListener("click", () => this.openMarchSheet(castle.id));
      document.getElementById("c-mil").addEventListener("click", () => this.openMilitarySheet(castle.id));
      document.getElementById("c-upg").addEventListener("click", () => { const r = cmdUpgradeCastleScale(s, castle.id); this.showToast(r.msg, !r.ok); this.renderAll(); });
      document.getElementById("c-trn").addEventListener("click", () => this.openTransportSheet(castle.id));
      document.getElementById("c-hr").addEventListener("click", () => this.openHrSheet(castle.id));
      document.getElementById("c-dip").addEventListener("click", () => this.openDiplomacySheet(castle.id));
      document.getElementById("c-nin").addEventListener("click", () => this.openNinjaSheet(castle.id));
      document.getElementById("c-mer").addEventListener("click", () => this.openMerchantSheet(castle.id));
      return;
    }

    const bindDev = (id, devType) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("click", () => { const r = cmdDevelopTile(s, x, y, devType); this.showToast(r.msg, !r.ok); this.renderAll(); });
    };
    bindDev("t-paddy", "paddy");
    bindDev("t-town", "town");
    bindDev("t-mine", "mine_dev");
    bindDev("t-upg", getTileData(s, x, y).dev);

    const del = document.getElementById("t-del");
    if (del) del.addEventListener("click", () => { const r = cmdDemolishTile(s, x, y); this.showToast(r.msg, !r.ok); this.renderAll(); });
    const rd = document.getElementById("t-road");
    if (rd) rd.addEventListener("click", () => { const r = cmdBuildRoad(s, x, y); this.showToast(r.msg, !r.ok); this.renderAll(); });
    const rp = document.getElementById("t-rpath");
    if (rp) rp.addEventListener("click", () => { const r = cmdBuildRoadPath(s, x, y); this.showToast(r.msg, !r.ok); this.renderAll(); });
    const dk = document.getElementById("t-dike");
    if (dk) dk.addEventListener("click", () => { const r = cmdBuildDike(s, x, y); this.showToast(r.msg, !r.ok); this.renderAll(); });
    const more = document.getElementById("t-more2") || document.getElementById("t-more");
    if (more) more.addEventListener("click", () => this.openDevPickerSheet(x, y));

    const sub = document.getElementById("t-subc");
    if (sub) sub.addEventListener("click", () => this.openSubCastleSheet(x, y));
    const subi = document.getElementById("t-subinfo");
    if (subi) subi.addEventListener("click", () => {
      const chk = canBuildSubCastleAt(s, x, y);
      this.showToast(chk.ok ? "このマスに支城を築城できます（周囲5×5を領土化）" : `築城不可: ${chk.reason}`, !chk.ok);
    });
  }

  openDevPickerSheet(x, y) {
    const s = this.state;
    const tCode = s.terrain[y][x];
    this.openSheet(
      `🏗 (${x},${y}) に箱庭施設を建設`,
      `<div class="fac-list">
        ${DEV_TYPES.filter((d) => d.terrains.includes(tCode)).map((d) => `
          <div class="slot-card">
            <div><strong>${d.icon} ${d.name}</strong><div class="small-note">${d.desc}</div></div>
            <button class="btn-sm btn-save" data-pdev="${d.id}">金${d.costGold}</button>
          </div>
        `).join("")}
      </div>`
    );
    document.querySelectorAll("[data-pdev]").forEach((b) => {
      b.addEventListener("click", () => {
        const r = cmdDevelopTile(s, x, y, b.dataset.pdev);
        this.showToast(r.msg, !r.ok);
        if (r.ok) { this.closeSheet(true); this.renderAll(); }
      });
    });
  }

  openSubCastleSheet(x, y) {
    const s = this.state;
    const chk = canBuildSubCastleAt(s, x, y);
    if (!chk.ok) return this.showToast(chk.reason, true);
    this.openSheet(
      `🏰 支城築城 (${x},${y})`,
      `<div class="sheet-note">
        最寄りの【${chk.srcCastle.name}】より城代1名と資材を送り、新たな支城を築きます。<br>
        <b>必要:</b> 金${SUB_CASTLE_COST_GOLD}・兵糧${SUB_CASTLE_COST_RICE}・行動力${SUB_CASTLE_COST_AP}<br>
        <b>効果:</b> 周囲5×5マス（最大24マス）を織田領に取り込み、前線拠点・箱庭開拓が可能に！（威信+12）
      </div>
      <div class="form-block"><label>新しい支城の名前</label><input id="sc-name" class="form-input full-w" value="墨俣城"/></div>
      <button class="btn-primary full-w mt-6" id="sc-go">🏰 支城を築城する！</button>`
    );
    document.getElementById("sc-go").addEventListener("click", () => {
      const r = cmdBuildSubCastle(s, x, y, document.getElementById("sc-name").value);
      this.showToast(r.msg, !r.ok);
      if (r.ok) { this.closeSheet(true); this.renderAll(); }
    });
  }

  // ------------------------------------------------------------
  // 『烈風伝』別画面・戦術合戦ビュー（9×9 野戦＆攻城戦）
  // ------------------------------------------------------------
  renderBattleView() {
    const b = this.battle;
    const s = this.state;
    const selU = b.playerUnits.find((u) => u.uid === b.selectedUid && u.alive) || b.playerUnits.find((u) => u.alive && !u.acted) || b.playerUnits.find((u) => u.alive);
    if (selU) b.selectedUid = selU.uid;

    const moveCells = !b.ended && selU ? tacGetMoveCells(b, selU) : new Set();
    const atkTargets = !b.ended && selU ? tacGetAttackTargets(b, selU) : [];
    const atkKeys = new Set(atkTargets.map((t) => tileKey(t.x, t.y)));

    // 一斉攻撃可能な隣接敵があるか判定
    const coopTarget = selU && !selU.acted && atkTargets.find((t) => t.type === "unit" && tacCanCoopAttack(b, selU, tacUnitAt(b, t.x, t.y)).length >= 2);
    const selSkills = selU ? getOffStat(s, selU.leader).skills || [] : [];

    const tMetaMap = {
      0: { lbl: "", cls: "bt-plain" },
      1: { lbl: "森", cls: "bt-forest" },
      2: { lbl: "丘", cls: "bt-hill" },
      3: { lbl: "濠", cls: "bt-water" },
      4: { lbl: "橋", cls: "bt-bridge" },
      5: { lbl: "壁", cls: "bt-wall" },
      6: { lbl: `門${b.gateHp}`, cls: "bt-gate" },
      7: { lbl: "本丸", cls: "bt-honmaru" },
      8: { lbl: "櫓", cls: "bt-tower" },
    };

    let boardHtml = "";
    for (let y = 0; y < TAC_SIZE; y++) {
      for (let x = 0; x < TAC_SIZE; x++) {
        const k = tileKey(x, y);
        const tm = tMetaMap[b.grid[y][x]] || tMetaMap[0];
        const u = tacUnitAt(b, x, y);
        const canM = moveCells.has(k);
        const canA = atkKeys.has(k);
        const isSel = u && selU && u.uid === selU.uid;
        let cls = `b-cell ${tm.cls}`;
        if (canM) cls += " can-move";
        if (canA) cls += " can-atk";
        if (isSel) cls += " u-sel";
        if (u) cls += u.side === "player" ? " bu-oda" : " bu-enemy";
        if (u && u.acted) cls += " bu-acted";

        let inner = `<span>${tm.lbl}</span>`;
        if (u) {
          inner = `<div class="bu-name">${u.isGeneral ? "★" : ""}${u.leader.slice(0, 3)}</div>
                   <div class="bu-cnt">${u.count}</div>
                   <div class="bu-tag">${u.confused ? "混乱" : u.unitClass[0]}</div>`;
        }
        boardHtml += `<div class="${cls}" data-bx="${x}" data-by="${y}">${inner}</div>`;
      }
    }

    const pTot = b.playerUnits.filter((u) => u.alive).reduce((a, u) => a + u.count, 0);
    const eTot = b.enemyUnits.filter((u) => u.alive).reduce((a, u) => a + u.count, 0);
    const container = document.getElementById("battle-view");

    container.innerHTML = `
      <div class="battle-top-bar">
        <strong>${b.title}</strong>
        <span>第${b.turn}/${b.maxTurns}T | ${b.weather}${b.kind === "siege" ? ` | 門:${b.gateBroken ? "破壊済" : b.gateHp}` : ""}</span>
      </div>

      <div class="morale-row">
        <span class="m-oda">織田 ${pTot} (士${b.playerMorale})</span>
        <div class="m-bar-wrap">
          <div class="m-track"><div class="m-fill-oda" style="width:${b.playerMorale}%"></div></div>
          <div class="m-track"><div class="m-fill-ene" style="width:${b.enemyMorale}%"></div></div>
        </div>
        <span class="m-ene">敵 ${eTot} (士${b.enemyMorale})</span>
      </div>

      <div class="battle-board-wrap">
        <div class="battle-board">${boardHtml}</div>
      </div>

      <div class="battle-log">${this.esc(b.logs[0] || "")}</div>

      ${
        b.ended
          ? `<div class="battle-deck">
               <div class="b-unit-info"><b>${this.esc(b.endReason)}</b></div>
               <button class="btn-primary full-w" id="b-conclude">⚔ 全国箱庭マップへ戻る</button>
             </div>`
          : `<div class="battle-deck">
               <div class="b-unit-info">
                 <span>${selU ? `選択: <b>${selU.leader}</b>(${selU.unitClass}/${selU.count}名) ${selU.acted ? "[行動済]" : b.selectedSkill ? `[特技:${b.selectedSkill}→敵タップ]` : "[黄マス移動/赤マス攻撃]"}` : "全隊行動済"}</span>
                 <small>特技: ${selSkills.join("・")}</small>
               </div>
               <div class="b-cmd-grid">
                 <button class="b-cmd ${coopTarget ? "hl-red" : ""}" id="b-coop" ${!coopTarget ? "disabled" : ""}>🔥 一斉攻撃</button>
                 <button class="b-cmd ${b.selectedSkill === "charge" || b.selectedSkill === "volley" ? "hl-gold" : ""}" id="b-atksk" ${!selU || selU.acted || selU.skillUsed ? "disabled" : ""}>⚡ ${selU?.unitClass === "鉄砲" || selU?.unitClass === "鉄騎" ? "三段撃" : "突撃"}</button>
                 <button class="b-cmd ${b.selectedSkill === "confuse" ? "hl-gold" : ""}" id="b-conf" ${!selU || selU.acted || selU.skillUsed ? "disabled" : ""}>🌀 混乱</button>
                 <button class="b-cmd" id="b-rally" ${!selU || selU.acted || selU.skillUsed ? "disabled" : ""}>📯 鼓舞</button>
                 <button class="b-cmd hl-blue" id="b-endturn">▶ 敵番へ</button>
                 <button class="b-cmd" id="b-auto1">🤖 1T委任</button>
                 <button class="b-cmd hl-gold" id="b-autofull">⏭ 即決着</button>
                 <button class="b-cmd hl-red" id="b-retreat">↩ 退却</button>
               </div>
             </div>`
      }
    `;

    if (b.ended) {
      document.getElementById("b-conclude").addEventListener("click", () => this.concludeBattle());
      return;
    }

    container.querySelectorAll("[data-bx]").forEach((cell) => {
      cell.addEventListener("click", () => {
        const cx = Number(cell.dataset.bx), cy = Number(cell.dataset.by);
        const clickedU = tacUnitAt(b, cx, cy);
        if (clickedU && clickedU.side === "player") {
          b.selectedUid = clickedU.uid;
          b.selectedSkill = null;
          this.renderAll();
          return;
        }
        if (selU && !selU.acted) {
          if (atkKeys.has(tileKey(cx, cy))) {
            tacAttackTarget(s, b, selU, cx, cy, b.selectedSkill);
            b.selectedSkill = null;
            this.renderAll();
            return;
          }
          if (moveCells.has(tileKey(cx, cy))) {
            tacMoveUnit(b, selU.uid, cx, cy);
            this.renderAll();
          }
        }
      });
    });

    document.getElementById("b-coop").addEventListener("click", () => {
      if (coopTarget && selU) {
        tacAttackTarget(s, b, selU, coopTarget.x, coopTarget.y, "coop");
        this.renderAll();
      }
    });
    document.getElementById("b-atksk").addEventListener("click", () => {
      b.selectedSkill = selU?.unitClass === "鉄砲" || selU?.unitClass === "鉄騎" ? "volley" : "charge";
      this.showToast("赤枠の敵部隊をタップして発動！");
      this.renderAll();
    });
    document.getElementById("b-conf").addEventListener("click", () => {
      b.selectedSkill = "confuse";
      this.showToast("赤枠の敵部隊をタップして混乱を仕掛けます");
      this.renderAll();
    });
    document.getElementById("b-rally").addEventListener("click", () => {
      if (selU) { tacUseRally(b, selU.uid); this.renderAll(); }
    });
    document.getElementById("b-endturn").addEventListener("click", () => { tacEndPlayerTurn(s, b); this.renderAll(); });
    document.getElementById("b-auto1").addEventListener("click", () => { tacAutoStepPlayerTurn(s, b); this.renderAll(); });
    document.getElementById("b-autofull").addEventListener("click", () => { tacAutoResolveAll(s, b); this.renderAll(); });
    document.getElementById("b-retreat").addEventListener("click", () => { tacRetreat(b); this.renderAll(); });
  }

  concludeBattle() {
    const finished = this.battle;
    this.battle = null;
    const summary = applyBattleResult(this.state, finished);
    saveGameSlot("auto", this.state);

    if (finished.aiTurnCtx) {
      const ctx = finished.aiTurnCtx;
      ctx.reports.push(summary);
      const next = continueAiTurn(this.state, ctx.remainingFactions, ctx.reports);
      this.handleTurnEndResult(next);
      return;
    }

    this.renderAll();
    if (this.state.gameOver) return this.showGameOver();
    this.showAlert("合戦結果", summary);
  }

  // ------------------------------------------------------------
  // タブ2: 本城・支城一覧
  // ------------------------------------------------------------
  renderCastlesTab(container) {
    const s = this.state;
    const tm = buildTerritoryMap(s);
    const odaC = Object.values(s.castles).filter((c) => c.owner === "織田");
    const otherC = Object.values(s.castles).filter((c) => c.owner !== "織田");

    const card = (c) => {
      const out = calcCastleOutput(s, c.id, tm);
      return `<div class="list-card" data-jump-c="${c.id}">
        <div class="list-card-top">
          <div><span class="prov-badge" style="background:${COLOR_MAP[c.owner] || "#999"}">${c.owner}</span> <strong>${c.name}</strong> <span class="rank-chip">${c.isMain ? "本城" : "支城"}</span></div>
          <b>兵 ${c.soldiers.toLocaleString()}</b>
        </div>
        <div class="list-card-bot">
          <span>💰${c.gold.toLocaleString()}(+${out.gold}) 🌾${c.rice.toLocaleString()}</span>
          <span>開発:${out.devTiles}/${out.totalTiles} | 壁:${c.defense}</span>
        </div>
      </div>`;
    };

    container.innerHTML = `
      <div class="panel-flex">
        <div class="sub-heading">🏯 織田家 本城・支城 (${odaC.length}城)</div>
        <div class="scroll-list">
          ${odaC.map(card).join("")}
          <div class="sub-heading">他家の城 (${otherC.length}城)</div>
          ${otherC.map(card).join("")}
        </div>
      </div>
    `;
    container.querySelectorAll("[data-jump-c]").forEach((el) => {
      el.addEventListener("click", () => {
        const c = s.castles[Number(el.dataset.jumpC)];
        if (c) { s.selectedTile = { x: c.x, y: c.y }; this.focusTile(c.x, c.y, 0.92); this.activeTab = "map"; this.renderAll(); }
      });
    });
  }

  // ------------------------------------------------------------
  // タブ3: 出陣中の軍団一覧
  // ------------------------------------------------------------
  renderArmiesTab(container) {
    const s = this.state;
    container.innerHTML = `
      <div class="panel-flex">
        <div class="sub-heading">🚩 全国マップ上に出陣中の軍団 (${s.armies.length}軍団)</div>
        <div class="scroll-list">
          ${
            s.armies.length
              ? s.armies.map((a) => `
                <div class="list-card" data-jump-a="${a.id}">
                  <div class="list-card-top">
                    <div><span class="prov-badge" style="background:${COLOR_MAP[a.owner] || "#999"}">${a.owner}</span> <strong>${a.units[0]?.leader || a.daimyo}軍団</strong></div>
                    <b>兵 ${getArmyTotalTroops(a).toLocaleString()} / 機動${a.remMove}</b>
                  </div>
                  <div class="list-card-bot"><span>位置:(${a.x},${a.y})</span><span>${a.units.map((u) => `${u.unitClass}:${u.count}`).join(" ")}</span></div>
                </div>`).join("")
              : `<div class="sheet-note">現在マップ上に出陣している軍団はありません。城をタップして「⚔ 出陣」してください。</div>`
          }
        </div>
      </div>
    `;
    container.querySelectorAll("[data-jump-a]").forEach((el) => {
      el.addEventListener("click", () => {
        const a = s.armies.find((x) => x.id === Number(el.dataset.jumpA));
        if (a) {
          s.selectedTile = { x: a.x, y: a.y };
          if (a.owner === "織田" && a.remMove > 0) this.marchingArmyId = a.id;
          this.focusTile(a.x, a.y, 0.96);
          this.activeTab = "map";
          this.renderAll();
        }
      });
    });
  }

  // ------------------------------------------------------------
  // タブ4: 武将名鑑(267名)＆大名威信ランキング(23家)
  // ------------------------------------------------------------
  renderRosterTab(container) {
    const s = this.state;
    const tabs = `<div class="seg-group">
      <button class="seg-btn ${this.rosterSub === "officers" ? "active" : ""}" data-rs="officers">武将名鑑(267)</button>
      <button class="seg-btn ${this.rosterSub === "prestige" ? "active" : ""}" data-rs="prestige">威信・勢力番付(23)</button>
    </div>`;

    let body = "";
    if (this.rosterSub === "officers") {
      const rows = [];
      for (const c of Object.values(s.castles)) {
        for (const o of c.officers) rows.push({ name: o, c, status: "現役", st: getOffStat(s, o) });
        for (const r of c.ronin) rows.push({ name: r, c, status: "浪人", st: getOffStat(s, r) });
      }
      const flt = rows
        .filter((r) => {
          if (this.offFilter === "oda" && !(r.c.owner === "織田" && r.status === "現役")) return false;
          if (this.offFilter === "ronin" && r.status !== "浪人") return false;
          if (this.offQuery && !r.name.includes(this.offQuery) && !r.c.name.includes(this.offQuery)) return false;
          return true;
        })
        .sort((a, b) => (this.offSort === "age" ? a.st.age - b.st.age : b.st[this.offSort] - a.st[this.offSort]));

      body = `
        <div class="seg-group">
          <button class="seg-btn ${this.offFilter === "oda" ? "active" : ""}" data-of="oda">織田家臣</button>
          <button class="seg-btn ${this.offFilter === "ronin" ? "active" : ""}" data-of="ronin">在野浪人</button>
          <button class="seg-btn ${this.offFilter === "all" ? "active" : ""}" data-of="all">全国</button>
        </div>
        <div class="inline-row">
          <input id="off-q" class="search-input" placeholder="武将名・城名..." value="${this.esc(this.offQuery)}"/>
          <select id="off-s" class="sort-select">
            <option value="統率" ${this.offSort === "統率" ? "selected" : ""}>統率順</option>
            <option value="武勇" ${this.offSort === "武勇" ? "selected" : ""}>武勇順</option>
            <option value="知略" ${this.offSort === "知略" ? "selected" : ""}>知略順</option>
            <option value="政道" ${this.offSort === "政道" ? "selected" : ""}>政道順</option>
            <option value="age" ${this.offSort === "age" ? "selected" : ""}>年齢順</option>
          </select>
        </div>
        <div class="scroll-list">
          ${flt.map((r) => {
            const apt = r.st.apt || { 足軽: "B", 騎馬: "B", 鉄砲: "C", 兵器: "C" };
            return `<div class="list-card" data-jc="${r.c.id}">
              <div class="list-card-top">
                <div><span class="prov-badge" style="background:${r.status === "浪人" ? "#64748b" : COLOR_MAP[r.c.owner] || "#999"}">${r.status === "浪人" ? "浪" : r.c.owner}</span> <strong>${r.name}</strong> <span class="rank-chip">${(r.st.skills || []).join("・")}</span></div>
                <small class="eff-txt">${r.c.name}</small>
              </div>
              <div class="apt-row">
                <span>統<b>${r.st.統率}</b> 武<b>${r.st.武勇}</b> 知<b>${r.st.知略}</b> 政<b>${r.st.政道}</b></span>
                <span class="apt-chips">
                  足<em class="${getAptClass(apt.足軽)}">${apt.足軽}</em>
                  騎<em class="${getAptClass(apt.騎馬)}">${apt.騎馬}</em>
                  鉄<em class="${getAptClass(apt.鉄砲)}">${apt.鉄砲}</em>
                  兵<em class="${getAptClass(apt.兵器)}">${apt.兵器}</em>
                </span>
              </div>
            </div>`;
          }).join("")}
        </div>
      `;
    } else {
      const map = {};
      for (const c of Object.values(s.castles)) {
        if (!map[c.owner]) map[c.owner] = { owner: c.owner, daimyo: c.daimyo, castles: 0, soldiers: 0, prestige: s.prestige[c.owner] || 100 };
        map[c.owner].castles++;
        map[c.owner].soldiers += c.soldiers;
      }
      const ranked = Object.values(map).sort((a, b) => b.prestige - a.prestige);
      const maxP = Math.max(1, ranked[0]?.prestige || 1);
      body = `
        <div class="scroll-list">
          ${ranked.map((f, i) => `
            <div class="list-card">
              <div class="list-card-top">
                <div><span class="rank-num">${i + 1}</span> <span class="prov-badge" style="background:${COLOR_MAP[f.owner] || "#999"}">${f.owner}</span> <strong>${f.daimyo}</strong> ${s.alliances.includes(f.owner) ? `<span class="badge badge-ally">盟</span>` : ""}</div>
                <b class="eff-txt">👑威信 ${f.prestige}</b>
              </div>
              <div class="power-bar-bg"><div class="power-bar-fill" style="width:${Math.max(5, Math.round((f.prestige / maxP) * 100))}%;background:${COLOR_MAP[f.owner] || "#999"}"></div></div>
              <div class="list-card-bot"><span>城数: ${f.castles}城</span><span>総兵力: ${f.soldiers.toLocaleString()}</span></div>
            </div>
          `).join("")}
        </div>
      `;
    }

    container.innerHTML = `<div class="panel-flex">${tabs}${body}</div>`;
    container.querySelectorAll("[data-rs]").forEach((b) => b.addEventListener("click", () => { this.rosterSub = b.dataset.rs; this.renderAll(); }));
    container.querySelectorAll("[data-of]").forEach((b) => b.addEventListener("click", () => { this.offFilter = b.dataset.of; this.renderAll(); }));
    const q = document.getElementById("off-q");
    if (q) q.addEventListener("input", (e) => { this.offQuery = e.target.value.trim(); this.renderAll(); const rq = document.getElementById("off-q"); if (rq) { rq.focus(); rq.setSelectionRange(rq.value.length, rq.value.length); } });
    const so = document.getElementById("off-s");
    if (so) so.addEventListener("change", (e) => { this.offSort = e.target.value; this.renderAll(); });
    container.querySelectorAll("[data-jc]").forEach((el) => el.addEventListener("click", () => {
      const c = s.castles[Number(el.dataset.jc)];
      if (c) { s.selectedTile = { x: c.x, y: c.y }; this.focusTile(c.x, c.y, 0.92); this.activeTab = "map"; this.renderAll(); }
    }));
  }

  // ------------------------------------------------------------
  // タブ5: 進行・戦国史ログ
  // ------------------------------------------------------------
  renderLogTab(container) {
    const s = this.state;
    const tm = buildTerritoryMap(s);
    const odaC = Object.values(s.castles).filter((c) => c.owner === "織田");
    const sumG = odaC.reduce((a, c) => a + calcCastleOutput(s, c.id, tm).gold, 0);
    const sumH = odaC.reduce((a, c) => a + calcCastleOutput(s, c.id, tm).harvest, 0);
    const rk = COURT_RANKS[s.courtRankIdx];

    container.innerHTML = `
      <div class="panel-flex">
        <button class="btn-next-month" id="l-next">
          » 翌月へターン終了（${s.year}年${s.month}月 終了）
          <small>月次収入・四季収穫・委任開拓・他22大名家の行動を実行</small>
        </button>
        <div class="infra-card">
          <b>織田家（${rk.title} / 威信 ${s.prestige["織田"] || 140}）</b>
          <div class="small-note">領城:${odaC.length}城 | 月次金収:+${sumG.toLocaleString()} | 予測秋収穫:+${sumH.toLocaleString()}石</div>
        </div>
        <div class="sub-heading">📜 戦国史ログ</div>
        <div class="log-list">${s.logs.map((l) => `<div class="log-item">${this.esc(l)}</div>`).join("")}</div>
      </div>
    `;
    document.getElementById("l-next").addEventListener("click", () => this.triggerEndTurn());
  }

  triggerEndTurn() {
    this.marchingArmyId = null;
    const res = endPlayerTurn(this.state);
    this.handleTurnEndResult(res);
  }

  handleTurnEndResult(res) {
    if (res.status === "DEFENSE_BATTLE") {
      this.battle = res.battle;
      this.renderAll();
      return;
    }
    saveGameSlot("auto", this.state);
    this.renderAll();
    if (this.state.gameOver) return this.showGameOver();
    if (res.reports?.length) {
      this.showAlert(`${this.state.year}年${this.state.month}月 情勢・収穫報告`, res.reports.join("\n"));
    } else {
      this.showToast(`${this.state.year}年${this.state.month}月へ進行（行動力・部隊機動が回復）`);
    }
  }

  showGameOver() {
    const win = this.state.gameOver === "victory";
    this.showAlert(
      win ? "★★★★★ 天下統一達成 ★★★★★" : "織田家滅亡",
      win ? `織田信長は全領国を平定し天下布武を成し遂げました！（最終威信:${this.state.prestige["織田"]}）` : "織田家は滅亡しました…",
      () => { this.state = createInitialState(); saveGameSlot("auto", this.state); this.renderAll(); }
    );
  }

  // ------------------------------------------------------------
  // 各種コマンドボトムシート（出陣・募兵装備・人事・輸送・外交・計略・商人・設定）
  // ------------------------------------------------------------
  openMarchSheet(cid) {
    const s = this.state;
    const c = s.castles[cid];
    if (c.officers.length <= 1) return this.showToast("留守居役を含め2名以上の武将が必要です。", true);

    const saved = getSavedMarchSetup(s, cid);
    const totalAvail = Math.max(0, c.soldiers - 50);
    const autoCounts = [Math.floor(totalAvail * 0.35), Math.floor(totalAvail * 0.25), Math.floor(totalAvail * 0.25), Math.floor(totalAvail * 0.15), 0];

    let remH = c.horses || 0, remG = c.guns || 0, remC = c.cannons || 0;
    const fallbackNote = [];
    const chosen = saved.map((row, i) => {
      const cls = normalizeUnitClass(row.unitClass);
      const cnt = autoCounts[i];
      if (cnt <= 0 || cls === "足軽") return cls;
      const m = getUnitClassMeta(cls);
      const nH = Math.ceil(cnt * m.reqHorse), nG = Math.ceil(cnt * m.reqGun), nC = Math.ceil(cnt * m.reqCannon);
      if (nH <= remH && nG <= remG && nC <= remC) { remH -= nH; remG -= nG; remC -= nC; return cls; }
      fallbackNote.push(`第${i + 1}隊:${cls}→足軽`);
      return "足軽";
    });

    this.openSheet(
      `⚔ ${c.name} - 軍団編成（前回兵種継承）`,
      `
      ${fallbackNote.length ? `<div class="sheet-note warn-note">※装備不足のため自動切替: ${fallbackNote.join("・")}</div>` : ""}
      <div id="m-prev"></div>
      ${[0, 1, 2, 3, 4].map((i) => {
        const dLead = saved[i]?.leader && c.officers.includes(saved[i].leader) ? saved[i].leader : c.officers[i % c.officers.length];
        return `<div class="unit-cfg-row">
          <span class="u-idx">${i === 0 ? "★総大将" : `第${i + 1}隊`}</span>
          <select id="ml-${i}" class="form-select sm-sel">${c.officers.map((o) => `<option value="${this.esc(o)}" ${o === dLead ? "selected" : ""}>${o}</option>`).join("")}</select>
          <select id="mc-${i}" class="form-select xs-sel">${UNIT_CLASSES.map((u) => `<option value="${u.id}" ${u.id === chosen[i] ? "selected" : ""}>${u.id}</option>`).join("")}</select>
          <input id="mn-${i}" type="number" class="form-input xs-inp" min="0" value="${autoCounts[i]}"/>
        </div>`;
      }).join("")}
      <div class="inline-row mt-6">
        <div class="half-col"><label>💰携帯金 (保${c.gold})</label><input id="m-g" type="number" class="form-input full-w" min="0" max="${c.gold}" value="${Math.floor(c.gold * 0.25)}"/></div>
        <div class="half-col"><label>🌾携帯米 (保${c.rice})</label><input id="m-r" type="number" class="form-input full-w" min="0" max="${c.rice}" value="${Math.floor(c.rice * 0.5)}"/></div>
      </div>
      <button class="btn-danger full-w mt-8" id="m-go">🚩 全国箱庭マップへ出陣！</button>
      `
    );

    const prev = document.getElementById("m-prev");
    const upd = () => {
      let tot = 0, rH = 0, rG = 0, rC = 0;
      for (let i = 0; i < 5; i++) {
        const cls = document.getElementById(`mc-${i}`).value;
        const cnt = Math.max(0, Number(document.getElementById(`mn-${i}`).value) || 0);
        const eq = checkEquipForClass(c, cls, cnt);
        tot += cnt; rH += eq.reqH; rG += eq.reqG; rC += eq.reqC;
      }
      const warn = rH > c.horses || rG > c.guns || rC > c.cannons || tot >= c.soldiers;
      prev.innerHTML = `<div class="res-hero ${warn ? "warn" : ""}">出陣兵: <b>${tot}/${c.soldiers}</b> ｜ 装備要: 🐎${rH}/${c.horses} 🔫${rG}/${c.guns} 💣${rC}/${c.cannons}</div>`;
    };
    for (let i = 0; i < 5; i++) {
      document.getElementById(`mc-${i}`).addEventListener("change", upd);
      document.getElementById(`mn-${i}`).addEventListener("input", upd);
    }
    upd();

    document.getElementById("m-go").addEventListener("click", () => {
      const cfgs = [0, 1, 2, 3, 4].map((i) => ({ leader: document.getElementById(`ml-${i}`).value, unitClass: document.getElementById(`mc-${i}`).value, count: Number(document.getElementById(`mn-${i}`).value) }));
      const r = cmdDispatchArmy(s, cid, cfgs, Number(document.getElementById("m-g").value), Number(document.getElementById("m-r").value));
      if (!r.ok) return this.showToast(r.msg, true);
      this.closeSheet(true);
      this.marchingArmyId = r.army.id;
      this.renderAll();
      this.showToast("出陣完了！進軍先の黄色/赤マスをタップしてください");
    });
  }

  openMilitarySheet(cid) {
    const s = this.state, c = s.castles[cid];
    this.openSheet(
      `🛡 ${c.name} - 募兵・装備調達・訓練`,
      `<div class="sheet-note">兵:${c.soldiers} | 🐎${c.horses} | 🔫${c.guns} | 💣${c.cannons} | 練${c.tr} | 壁${c.defense}/${c.maxDef}</div>
       <div class="form-block"><label>募兵（1名: 金1・糧1・行動力1）</label><div class="inline-row"><input id="ms-rec" type="number" class="form-input" value="300"/><button class="btn-primary" id="ms-rb">募兵</button></div></div>
       <div class="form-block"><label>装備調達（馬2/銃3/砲18金・行動力1）</label><div class="inline-row"><select id="ms-eq" class="form-select"><option value="horses">🐎軍馬</option><option value="guns">🔫鉄砲</option><option value="cannons">💣大砲</option></select><input id="ms-q" type="number" class="form-input" value="60"/><button class="btn-secondary" id="ms-eb">調達</button></div></div>
       <div class="inline-row mt-6">
         <button class="btn-secondary half-col" id="ms-tb">⚔ 訓練(糧180)</button>
         <button class="btn-secondary half-col" id="ms-rp">🧱 城壁修復(金180)</button>
       </div>`
    );
    document.getElementById("ms-rb").addEventListener("click", () => { const r = cmdRecruit(s, cid, Number(document.getElementById("ms-rec").value)); this.showToast(r.msg, !r.ok); if (r.ok) { this.closeSheet(true); this.renderAll(); } });
    document.getElementById("ms-eb").addEventListener("click", () => { const r = cmdBuyEquip(s, cid, document.getElementById("ms-eq").value, Number(document.getElementById("ms-q").value)); this.showToast(r.msg, !r.ok); if (r.ok) { this.closeSheet(true); this.renderAll(); } });
    document.getElementById("ms-tb").addEventListener("click", () => { const r = cmdTrainCastle(s, cid); this.showToast(r.msg, !r.ok); if (r.ok) { this.closeSheet(true); this.renderAll(); } });
    document.getElementById("ms-rp").addEventListener("click", () => { const r = cmdRepairCastle(s, cid); this.showToast(r.msg, !r.ok); if (r.ok) { this.closeSheet(true); this.renderAll(); } });
  }

  openTransportSheet(cid) {
    const s = this.state, c = s.castles[cid];
    const others = Object.values(s.castles).filter((x) => x.owner === "織田" && x.id !== cid);
    if (!others.length) return this.showToast("輸送先の他の自領城がありません。", true);
    this.openSheet(
      `📦 ${c.name} - 物資輸送 (行動力1)`,
      `<div class="form-block"><label>輸送先の城</label><select id="tr-d" class="form-select full-w">${others.map((x) => `<option value="${x.id}">${x.name} (${x.isMain ? "本城" : "支城"})</option>`).join("")}</select></div>
       <div class="inline-row"><div class="half-col"><label>兵士(保${c.soldiers})</label><input id="tr-t" type="number" class="form-input full-w" value="0"/></div><div class="half-col"><label>軍馬(保${c.horses})</label><input id="tr-h" type="number" class="form-input full-w" value="0"/></div></div>
       <div class="inline-row"><div class="half-col"><label>鉄砲(保${c.guns})</label><input id="tr-g" type="number" class="form-input full-w" value="0"/></div><div class="half-col"><label>大砲(保${c.cannons})</label><input id="tr-c" type="number" class="form-input full-w" value="0"/></div></div>
       <div class="inline-row"><div class="half-col"><label>金(保${c.gold})</label><input id="tr-go" type="number" class="form-input full-w" value="${Math.floor(c.gold / 2)}"/></div><div class="half-col"><label>兵糧(保${c.rice})</label><input id="tr-ri" type="number" class="form-input full-w" value="${Math.floor(c.rice / 2)}"/></div></div>
       <button class="btn-primary full-w mt-8" id="tr-ok">📦 輸送実行</button>`
    );
    document.getElementById("tr-ok").addEventListener("click", () => {
      const r = cmdTransport(s, cid, Number(document.getElementById("tr-d").value), Number(document.getElementById("tr-t").value), Number(document.getElementById("tr-h").value), Number(document.getElementById("tr-g").value), Number(document.getElementById("tr-c").value), Number(document.getElementById("tr-go").value), Number(document.getElementById("tr-ri").value));
      this.showToast(r.msg, !r.ok); if (r.ok) { this.closeSheet(true); this.renderAll(); }
    });
  }

  openHrSheet(cid) {
    const s = this.state, c = s.castles[cid];
    const others = Object.values(s.castles).filter((x) => x.owner === "織田" && x.id !== cid);
    this.openSheet(
      `👤 ${c.name} - 人事`,
      `<div class="form-block"><label>城主任命（現: ${c.lord}）</label><div class="inline-row"><select id="hr-l" class="form-select">${c.officers.map((o) => `<option value="${this.esc(o)}" ${o === c.lord ? "selected" : ""}>${o}</option>`).join("")}</select><button class="btn-secondary" id="hr-lb">任命</button></div></div>
       <div class="form-block"><label>在野浪人の登用 (金150・行動1)</label>
         ${c.ronin.length ? c.ronin.map((r) => `<div class="slot-card"><div><strong>${r}</strong> <small>統${getOffStat(s, r).統率}/武${getOffStat(s, r).武勇}/知${getOffStat(s, r).知略}/政${getOffStat(s, r).政道}</small></div><button class="btn-sm btn-save" data-ron="${this.esc(r)}">登用</button></div>`).join("") : `<div class="small-note">浪人はいません。</div>`}
       </div>
       ${others.length && c.officers.length > 1 ? `<div class="form-block"><label>他城へ異動 (行動1)</label><div class="inline-row"><select id="hr-o" class="form-select">${c.officers.map((o) => `<option value="${this.esc(o)}">${o}</option>`).join("")}</select><select id="hr-d" class="form-select">${others.map((x) => `<option value="${x.id}">${x.name}</option>`).join("")}</select><button class="btn-primary" id="hr-mb">異動</button></div></div>` : ""}`
    );
    document.getElementById("hr-lb").addEventListener("click", () => { const r = cmdAppointLord(s, cid, document.getElementById("hr-l").value); this.showToast(r.msg, !r.ok); if (r.ok) { this.closeSheet(true); this.renderAll(); } });
    document.querySelectorAll("[data-ron]").forEach((b) => b.addEventListener("click", () => { const r = cmdRecruitRonin(s, cid, b.dataset.ron); this.showToast(r.msg, !r.ok); if (r.ok) { this.closeSheet(true); this.renderAll(); } }));
    const mb = document.getElementById("hr-mb");
    if (mb) mb.addEventListener("click", () => { const r = cmdTransferOfficer(s, cid, Number(document.getElementById("hr-d").value), document.getElementById("hr-o").value); this.showToast(r.msg, !r.ok); if (r.ok) { this.closeSheet(true); this.renderAll(); } });
  }

  openDiplomacySheet(cid) {
    const s = this.state, c = s.castles[cid];
    const isEn = c.owner !== "織田", isAl = s.alliances.includes(c.owner);
    const rk = COURT_RANKS[s.courtRankIdx];
    this.openSheet(
      `👑 外交・朝廷（現官位: ${rk.title} / 威信 ${s.prestige["織田"]}）`,
      `<div class="stack-btns">
        <button class="btn-primary full-w" id="dp-c" ${s.courtRankIdx >= COURT_RANKS.length - 1 ? "disabled" : ""}>👑 朝廷献金・叙任 (金${600 + s.courtRankIdx * 350} → 威信+45)</button>
        <button class="btn-secondary full-w" id="dp-a" ${!isEn || isAl ? "disabled" : ""}>🤝 ${c.owner}家と同盟締結 (金500)</button>
        <button class="btn-secondary full-w" id="dp-b" ${!isAl ? "disabled" : ""}>📜 ${c.owner}家との同盟破棄 (※威信-25)</button>
        <button class="btn-danger full-w" id="dp-t" ${!isEn ? "disabled" : ""}>🏳 ${c.name}へ威信・降伏勧告</button>
      </div>`
    );
    document.getElementById("dp-c").addEventListener("click", () => { const r = cmdCourtDonation(s); this.showToast(r.msg, !r.ok); this.closeSheet(true); this.renderAll(); });
    document.getElementById("dp-a").addEventListener("click", () => { const r = cmdAlliance(s, cid); this.showToast(r.msg, !r.ok); this.closeSheet(true); this.renderAll(); });
    document.getElementById("dp-b").addEventListener("click", () => { const r = cmdBreakAlliance(s, c.owner); this.showToast(r.msg, !r.ok); this.closeSheet(true); this.renderAll(); });
    document.getElementById("dp-t").addEventListener("click", () => { const r = cmdThreat(s, cid); this.showToast(r.msg, !r.ok); this.closeSheet(true); this.renderAll(); });
  }

  openNinjaSheet(cid) {
    const s = this.state, c = s.castles[cid];
    this.openSheet(
      `🥷 ${c.name} へ計略工作 (金180・行動1)`,
      `<div class="stack-btns">
        <button class="btn-danger full-w" id="nj-a">🔥 焼討（兵糧・城壁破壊）</button>
        <button class="btn-primary full-w" id="nj-p">🕵 引抜工作（敵家臣を寝返らせる）</button>
        <button class="btn-secondary full-w" id="nj-r">🗣 流言飛語（民忠低下）</button>
      </div>`
    );
    document.getElementById("nj-a").addEventListener("click", () => { const r = cmdNinja(s, cid, "arson"); this.closeSheet(true); this.renderAll(); this.showToast(r.msg, !r.ok); });
    document.getElementById("nj-p").addEventListener("click", () => { const r = cmdNinja(s, cid, "pull"); this.closeSheet(true); this.renderAll(); this.showToast(r.msg, !r.ok); });
    document.getElementById("nj-r").addEventListener("click", () => { const r = cmdNinja(s, cid, "rumor"); this.closeSheet(true); this.renderAll(); this.showToast(r.msg, !r.ok); });
  }

  openMerchantSheet(cid) {
    const s = this.state;
    this.openSheet(
      `⚖ 商人取引（米相場: 1石 = 金${s.riceRate.toFixed(2)}）`,
      `<div class="form-block"><label>兵糧購入</label><div class="inline-row"><input id="mr-b" type="number" class="form-input" value="500"/><button class="btn-primary" id="mr-bb">購入</button></div></div>
       <div class="form-block"><label>兵糧売却</label><div class="inline-row"><input id="mr-s" type="number" class="form-input" value="500"/><button class="btn-secondary" id="mr-sb">売却</button></div></div>
       <button class="btn-primary full-w mt-6" id="mr-tea">🍵 家宝・名物茶器購入 (金300 → 威信+14・民忠+8)</button>`
    );
    document.getElementById("mr-bb").addEventListener("click", () => { const r = cmdMerchant(s, cid, "buy_rice", Number(document.getElementById("mr-b").value)); this.showToast(r.msg, !r.ok); if (r.ok) { this.closeSheet(true); this.renderAll(); } });
    document.getElementById("mr-sb").addEventListener("click", () => { const r = cmdMerchant(s, cid, "sell_rice", Number(document.getElementById("mr-s").value)); this.showToast(r.msg, !r.ok); if (r.ok) { this.closeSheet(true); this.renderAll(); } });
    document.getElementById("mr-tea").addEventListener("click", () => { const r = cmdMerchant(s, cid, "buy_tea"); this.showToast(r.msg, !r.ok); if (r.ok) { this.closeSheet(true); this.renderAll(); } });
  }

  openSystemSheet() {
    const slots = getAllSaveSlots();
    this.openSheet(
      `⚙ 設定・セーブ (${VERSION_LABEL})`,
      `<div class="slot-list">${slots.map((sl) => `
        <div class="slot-card">
          <div><strong>${sl.label}</strong><div class="small-note">${sl.meta ? `${sl.meta.year}年${sl.meta.month}月 | ${sl.meta.castlesCount}城・威信${sl.meta.prestige || 0}` : "データなし"}</div></div>
          <div class="inline-row">
            ${sl.id !== "auto" ? `<button class="btn-sm btn-save" data-sv="${sl.id}">保存</button>` : ""}
            <button class="btn-sm btn-load" data-ld="${sl.id}" ${!sl.meta ? "disabled" : ""}>読込</button>
          </div>
        </div>`).join("")}</div>
       <button class="btn-secondary full-w mt-6" id="sys-exp">📥 JSONバックアップ出力</button>
       <label class="btn-secondary full-w mt-6" style="display:flex;align-items:center;justify-content:center;cursor:pointer;">
         📤 JSONバックアップ復元
         <input type="file" id="sys-imp" accept=".json,application/json" style="display:none;"/>
       </label>
       <button class="btn-danger full-w mt-6" id="sys-new">🔄 1551年1月から新規開始</button>`
    );
    document.querySelectorAll("[data-sv]").forEach((b) => b.addEventListener("click", () => { saveGameSlot(b.dataset.sv, this.state); this.showToast("保存しました"); this.openSystemSheet(); }));
    document.querySelectorAll("[data-ld]").forEach((b) => b.addEventListener("click", () => { const l = loadGameSlot(b.dataset.ld); if (l?.state) { this.state = ensureReppudenState(l.state); this.closeSheet(true); this.renderAll(); this.showToast("読み込みました"); } }));
    document.getElementById("sys-exp").addEventListener("click", () => exportSaveJson(this.state));
    document.getElementById("sys-imp").addEventListener("change", (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        try {
          const p = JSON.parse(rd.result);
          if (p && p.castles && p.terrain) {
            this.state = ensureReppudenState(p);
            saveGameSlot("auto", this.state);
            this.closeSheet(true); this.renderAll();
            this.showToast("JSONデータを復元しました");
          } else this.showToast("無効なセーブ形式です", true);
        } catch { this.showToast("読込失敗", true); }
      };
      rd.readAsText(f);
    });
    document.getElementById("sys-new").addEventListener("click", () => { this.state = createInitialState(); saveGameSlot("auto", this.state); this.closeSheet(true); this.renderAll(); this.showToast("新規開始しました"); });
  }
}

window.addEventListener("DOMContentLoaded", () => { new ReppudenApp(); });
