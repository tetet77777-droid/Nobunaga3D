// ============================================================
// 信長の野望 - 戦国群雄伝 スマホ縦画面UIコントローラ (3D立体地図＆家紋メダル版)
// 3D陰影起伏日本地図 + 1本指ドラッグ/2本指ピンチズーム + 16大名家紋ピン + 領土発光境界
// ============================================================

import {
  MAP_WIDTH,
  MAP_HEIGHT,
  MAX_CASTLE,
  MAX_FORT,
  BATTLE_SIZE,
  MAX_ROUNDS,
  COURT_RANKS,
  COLOR_MAP,
  INITIAL_PROVINCES,
} from "./data.js";

import {
  createInitialState,
  getOffStat,
  getEffectiveBuyu,
  getMaxMineLv,
  getMaxPortLv,
  getMaxKokudaka,
  getMaxTown,
  getMaxCulture,
  getMaxPopCap,
  getTotalSoldiers,
  getBestPolOfficer,
  getAttackDirection,
  getCastleGradeInfo,
  getCurrentRankData,
  getUnitTacticalSkill,
  previewCombatEstimate,
  cmdRecruit,
  cmdTrain,
  cmdArms,
  cmdInvestLandTown,
  cmdInvestCulture,
  cmdFloodAndAlms,
  cmdRepairCastle,
  cmdExpandCastle,
  cmdBuildFort,
  cmdDigMine,
  cmdDevPort,
  cmdRecruitRonin,
  cmdTransferOfficer,
  cmdCourtDonation,
  cmdAlliance,
  cmdBreakAlliance,
  cmdThreat,
  cmdNinja,
  cmdMerchant,
  cmdTransport,
  prepareMarch,
  createBattleState,
  getBattleCurrentUnit,
  findBattleUnitAt,
  getValidTargetsForAction,
  battleSelectDeployUnit,
  battleCycleDeployFormation,
  battleStartFromDeployment,
  battleClickCell,
  battleCycleFormation,
  battleUnitWait,
  battleRetreat,
  battleActivateSelfSkill,
  battleStepAiTurn,
  applyBattleOutcomeToWorld,
  beginNextTurn,
  continueAiTurnLoop,
} from "./engine.js";

import {
  saveGameSlot,
  loadGameSlot,
  getAllSaveSlots,
  exportSaveJson,
} from "./storage.js";

// ------------------------------------------------------------
// 16大名家 家紋（Kamon）SVGベクター描画（円形メダル内部用 -12..+12座標系）
// ------------------------------------------------------------
function getClanKamonSvg(owner) {
  switch (owner) {
    case "織田": // 織田木瓜
      return `
        <g fill="#fff8e1" stroke="#0b2239" stroke-width="0.7">
          <circle cx="0" cy="-6.2" r="4.1"/><circle cx="5.9" cy="-1.9" r="4.1"/>
          <circle cx="3.6" cy="5.0" r="4.1"/><circle cx="-3.6" cy="5.0" r="4.1"/>
          <circle cx="-5.9" cy="-1.9" r="4.1"/>
          <circle cx="0" cy="0" r="3.4" fill="#ffd54f"/>
        </g>`;
    case "武田": // 武田菱（四つ割菱）
      return `
        <g fill="#fff8e1" stroke="#5d0c0c" stroke-width="0.6">
          <polygon points="0,-9 4.2,-4.6 0,-0.4 -4.2,-4.6"/>
          <polygon points="0,0.4 4.2,4.6 0,9 -4.2,4.6"/>
          <polygon points="-5.0,-4.3 -0.8,0 -5.0,4.3 -9.2,0"/>
          <polygon points="5.0,-4.3 9.2,0 5.0,4.3 0.8,0"/>
        </g>`;
    case "長尾": // 毘（軍神旗印）
      return `<text x="0" y="5" text-anchor="middle" font-size="14" font-weight="900" fill="#ffffff" font-family="serif">毘</text>`;
    case "北条": // 三つ鱗
      return `
        <g fill="#1e293b" stroke="#fff8e1" stroke-width="0.6">
          <polygon points="0,-9 4.6,-0.8 -4.6,-0.8"/>
          <polygon points="-4.8,0 -0.2,8 -9.4,8"/>
          <polygon points="4.8,0 9.4,8 0.2,8"/>
        </g>`;
    case "今川": // 二つ引両（赤鳥風）
      return `
        <g fill="#fff8e1">
          <rect x="-8.5" y="-5.2" width="17" height="3.2" rx="1"/>
          <rect x="-8.5" y="2.0" width="17" height="3.2" rx="1"/>
        </g>`;
    case "松平": // 三つ葉葵
      return `
        <g fill="#fff8e1" stroke="#0f3d1e" stroke-width="0.6">
          <circle cx="0" cy="-5.2" r="4.2"/>
          <circle cx="-4.8" cy="3.4" r="4.2"/>
          <circle cx="4.8" cy="3.4" r="4.2"/>
          <circle cx="0" cy="0.5" r="2.1" fill="#1b5e20"/>
        </g>`;
    case "本願寺": // 蓮華・下り藤
      return `
        <g fill="#fff8e1">
          <path d="M 0,-8 C 5,-8 8,-3 7,3 C 5,7 2,8 0,4 C -2,8 -5,7 -7,3 C -8,-3 -5,-8 0,-8 Z" fill="none" stroke="#fff8e1" stroke-width="2.1"/>
          <circle cx="0" cy="0" r="2.8" fill="#ffd54f"/>
        </g>`;
    case "斎藤": // 撫子（立波）
      return `
        <g fill="#fff8e1">
          <polygon points="0,-9 2.4,-2.6 9,-2.6 3.6,1.4 5.6,8 0,4.2 -5.6,8 -3.6,1.4 -9,-2.6 -2.4,-2.6"/>
          <circle cx="0" cy="0" r="2.2" fill="#5d4037"/>
        </g>`;
    case "浅井": // 三つ盛亀甲
      return `
        <g fill="none" stroke="#fff8e1" stroke-width="1.8">
          <polygon points="0,-8.5 3.6,-6.5 3.6,-2.5 0,-0.5 -3.6,-2.5 -3.6,-6.5"/>
          <polygon points="-4.2,-0.2 -0.6,1.8 -0.6,5.8 -4.2,7.8 -7.8,5.8 -7.8,1.8"/>
          <polygon points="4.2,-0.2 7.8,1.8 7.8,5.8 4.2,7.8 0.6,5.8 0.6,1.8"/>
        </g>`;
    case "朝倉": // 三つ木瓜
      return `
        <g fill="#fff8e1">
          <ellipse cx="0" cy="-5" rx="4.5" ry="3.2"/>
          <ellipse cx="-4.6" cy="3.5" rx="4.5" ry="3.2"/>
          <ellipse cx="4.6" cy="3.5" rx="4.5" ry="3.2"/>
        </g>`;
    case "足利": // 丸に二つ引両
      return `
        <g fill="none" stroke="#fff8e1" stroke-width="2.2">
          <circle cx="0" cy="0" r="8.2"/>
          <line x1="-6.8" y1="-2.4" x2="6.8" y2="-2.4"/>
          <line x1="-6.8" y1="2.4" x2="6.8" y2="2.4"/>
        </g>`;
    case "北畠": // 割菱
      return `
        <g fill="#fff8e1">
          <polygon points="0,-9 8.5,0 0,9 -8.5,0"/>
          <polygon points="0,-4.5 4.2,0 0,4.5 -4.2,0" fill="#bf360c"/>
        </g>`;
    case "畠山": // 二引両
      return `
        <g fill="#fff8e1">
          <rect x="-7.5" y="-5" width="15" height="3.2"/>
          <rect x="-7.5" y="1.8" width="15" height="3.2"/>
        </g>`;
    case "百地": // 忍び十字手裏剣
      return `
        <g fill="#fff8e1">
          <polygon points="0,-9 2.4,-2.4 9,0 2.4,2.4 0,9 -2.4,2.4 -9,0 -2.4,-2.4"/>
          <circle cx="0" cy="0" r="2.2" fill="#3e2723"/>
        </g>`;
    case "商人": // 堺分銅紋
      return `
        <g fill="#1e293b" stroke="#fff8e1" stroke-width="0.9">
          <path d="M -5,-7 L 5,-7 C 3,-2 3,2 5,7 L -5,7 C -3,2 -3,-2 -5,-7 Z"/>
        </g>`;
    case "長野": // 桧扇
      return `
        <g fill="#1e293b" stroke="#fff8e1" stroke-width="0.8">
          <path d="M 0,7 L -8.5,-4 A 11,11 0 0,1 8.5,-4 Z"/>
        </g>`;
    default:
      return `<circle cx="0" cy="0" r="5" fill="#fff8e1"/>`;
  }
}

class NobunagaMobileApp {
  constructor() {
    this.state = this.loadInitialOrAutosave();
    this.activeTab = "map";
    this.provFilter = "oda";
    this.offFilter = "oda";
    this.offSort = "統率";
    this.offQuery = "";
    this.battle = null;
    this.battlePreviewCell = null;
    this.aiTimer = null;

    // 3D立体マップ用カメラ状態（1本指ドラッグ移動・2本指ピンチズーム対応）
    this.mapCam = {
      cx: 600,
      cy: 525,
      zoom: 1.05,
    };

    this.bindGlobalEvents();
    this.renderAll();
  }

  migrateProvinceGeometry(st) {
    if (!st || !st.provinces) return st;
    for (const [pid, baseP] of Object.entries(INITIAL_PROVINCES)) {
      if (st.provinces[pid]) {
        st.provinces[pid].center = structuredClone(baseP.center);
        st.provinces[pid].poly = structuredClone(baseP.poly);
        st.provinces[pid].castle = baseP.castle;
      }
    }
    return st;
  }

  loadInitialOrAutosave() {
    const auto = loadGameSlot("auto");
    if (auto && auto.state && auto.state.provinces) {
      return this.migrateProvinceGeometry(auto.state);
    }
    const init = createInitialState();
    saveGameSlot("auto", init);
    return init;
  }

  bindGlobalEvents() {
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.activeTab = btn.dataset.tab;
        this.renderAll();
      });
    });

    document.getElementById("btn-hdr-next-turn").addEventListener("click", () => {
      if (this.battle) return;
      this.triggerNextTurn();
    });

    document.getElementById("btn-system-menu").addEventListener("click", () => {
      this.openSystemSheet();
    });

    document.getElementById("sheet-backdrop").addEventListener("click", () => {
      if (!this.sheetLocked) {
        this.closeSheet();
      }
    });

    document.getElementById("sheet-close-btn").addEventListener("click", () => {
      if (!this.sheetLocked) {
        this.closeSheet();
      }
    });
  }

  showToast(msg, isWarn = false) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.className = isWarn ? "toast show warn" : "toast show";
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      el.className = "toast";
    }, 3400);
  }

  showAlertModal(title, body, onOk = null) {
    this.openSheet(
      title,
      `
      <div class="alert-body">${this.escapeHtml(body).replace(/\n/g, "<br>")}</div>
      <button class="btn-primary full-w" id="modal-alert-ok">確認</button>
      `,
      true
    );
    document.getElementById("modal-alert-ok").addEventListener("click", () => {
      this.closeSheet(true);
      if (onOk) onOk();
    });
  }

  openSheet(title, htmlContent, locked = false) {
    this.sheetLocked = locked;
    document.getElementById("sheet-title").textContent = title;
    document.getElementById("sheet-body").innerHTML = htmlContent;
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

  escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ----------------------------------------------------------
  // カメラViewBox計算（3Dマップのドラッグ・ズーム用）
  // ----------------------------------------------------------
  getMapViewBox() {
    const z = Math.max(0.95, Math.min(3.2, this.mapCam.zoom));
    const vw = MAP_WIDTH / z;
    const vh = MAP_HEIGHT / z;
    let vx = this.mapCam.cx - vw / 2;
    let vy = this.mapCam.cy - vh / 2;
    vx = Math.max(-40, Math.min(MAP_WIDTH - vw + 40, vx));
    vy = Math.max(-40, Math.min(MAP_HEIGHT - vh + 40, vy));
    this.mapCam.cx = vx + vw / 2;
    this.mapCam.cy = vy + vh / 2;
    return { vx, vy, vw, vh };
  }

  focusCameraOnProvince(pid, targetZoom = null) {
    const p = this.state.provinces[pid];
    if (!p) return;
    this.mapCam.cx = p.center[0];
    this.mapCam.cy = p.center[1];
    if (targetZoom !== null) {
      this.mapCam.zoom = Math.max(0.95, Math.min(3.2, targetZoom));
    }
  }

  // ----------------------------------------------------------
  // 全体再描画
  // ----------------------------------------------------------
  renderAll() {
    this.renderHeader();
    this.renderTabs();

    if (this.battle) {
      document.getElementById("strategy-view").style.display = "none";
      document.getElementById("bottom-tab-bar").style.display = "none";
      document.getElementById("battle-view").style.display = "flex";
      this.renderBattleView();
    } else {
      document.getElementById("battle-view").style.display = "none";
      document.getElementById("strategy-view").style.display = "flex";
      document.getElementById("bottom-tab-bar").style.display = "grid";
      this.renderActiveTabContent();
    }
  }

  renderHeader() {
    const s = this.state;
    const st = s.daimyoStats["織田"];
    const rData = getCurrentRankData(s);
    const odaLands = Object.values(s.provinces).filter((p) => p.owner === "織田");
    const totalGold = odaLands.reduce((a, p) => a + p.gold, 0);
    const totalRice = odaLands.reduce((a, p) => a + p.rice, 0);
    const estNetGold = odaLands.reduce((a, p) => {
      const tax = Math.floor(
        p.town * 0.22 * (1.0 + p.culture / 330.0) * Math.min(1.4, 0.8 + p.pop / 250000.0)
      );
      const upk = Math.floor(p.cav * 0.03 + p.gun * 0.04 + p.drg * 0.06 + p.fort * 8);
      return a + tax - upk + p.mine * 65 + p.port * 50;
    }, 0);

    document.getElementById("hdr-date").textContent = `${s.year}年 ${s.month}月`;
    document.getElementById("hdr-treasury").textContent = `💰${totalGold.toLocaleString()}(${
      estNetGold >= 0 ? "+" : ""
    }${estNetGold}/月) 🌾${totalRice.toLocaleString()}`;
    document.getElementById("hdr-daimyo").textContent = `${st.名前}【${rData.title}】`;
    const mEl = document.getElementById("hdr-merchant");
    mEl.textContent = s.merchantPresent ? `商人(米${s.riceRate.toFixed(1)})` : "商人不在";
    mEl.className = s.merchantPresent ? "badge badge-gold" : "badge badge-muted";
    document.getElementById("hdr-ap").textContent = `AP ${s.ap}`;
    document.getElementById("btn-hdr-next-turn").disabled = Boolean(this.battle);
  }

  renderTabs() {
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === this.activeTab);
    });
  }

  renderActiveTabContent() {
    const container = document.getElementById("strategy-view");
    if (this.activeTab === "map") {
      this.renderMapTab(container);
    } else if (this.activeTab === "provinces") {
      this.renderProvincesTab(container);
    } else if (this.activeTab === "officers") {
      this.renderOfficersTab(container);
    } else if (this.activeTab === "factions") {
      this.renderFactionsTab(container);
    } else if (this.activeTab === "turn") {
      this.renderTurnTab(container);
    }
  }

  // ----------------------------------------------------------
  // タブ1: 3D立体日本列島マップ + 選択領国カード & コマンドデッキ
  // ----------------------------------------------------------
  renderMapTab(container) {
    const s = this.state;
    const p = s.provinces[s.selectedPid];
    const isOda = p.owner === "織田";
    const cInfo = getCastleGradeInfo(p.defense, p.fort);
    const maxK = getMaxKokudaka(p);
    const maxT = getMaxTown(p);
    const maxC = getMaxCulture(p);
    const maxM = getMaxMineLv(p);
    const maxP = getMaxPortLv(p);
    const facList = [
      ...(p.mine > 0 ? [`金山Lv${p.mine}/${maxM}`] : []),
      ...(p.port > 0 ? [`港湾Lv${p.port}/${maxP}`] : []),
    ];

    container.innerHTML = `
      <div class="map-stage">
        <div class="map-float-left">
          <div class="seg-group glass-bar">
            <button class="seg-btn ${s.mapViewMode === "military" ? "active" : ""}" data-mmode="military">兵力</button>
            <button class="seg-btn ${s.mapViewMode === "economy" ? "active" : ""}" data-mmode="economy">経済</button>
            <button class="seg-btn ${s.mapViewMode === "defense" ? "active" : ""}" data-mmode="defense">城塞</button>
          </div>
        </div>

        <div class="map-float-right">
          <button class="map-ctrl-btn" id="btn-zoom-in" title="拡大">＋</button>
          <button class="map-ctrl-btn" id="btn-zoom-out" title="縮小">－</button>
          <button class="map-ctrl-btn" id="btn-zoom-focus" title="選択城へ注目">🎯</button>
          <button class="map-ctrl-btn" id="btn-zoom-reset" title="全体表示">全体</button>
        </div>

        <div class="map-viewport" id="map-viewport">
          ${this.buildJapanSvgMap()}
        </div>

        <div class="map-float-bottom">
          <span>👆 1本指で地図移動 / ピンチで拡大縮小</span>
          <span>同盟: ${s.alliances.length ? s.alliances.join("・") : "なし"}</span>
        </div>
      </div>

      <div class="prov-detail-card">
        <div class="prov-header-row">
          <div class="prov-title-wrap">
            <span class="prov-badge" style="background:${COLOR_MAP[p.owner] || "#ccc"}">${p.owner}家</span>
            <strong class="prov-title">${p.castle || p.name}</strong>
            <span class="prov-subname">(${p.name}・${p.daimyo})</span>
          </div>
          <div class="prov-nav-btns">
            <button class="mini-nav-btn" id="btn-prev-prov">◀</button>
            <button class="mini-nav-btn" id="btn-next-prov">▶</button>
          </div>
        </div>

        <div class="stat-grid-3">
          <div class="stat-cell"><span>人口</span><b>${p.pop.toLocaleString()}</b><small>上限${getMaxPopCap(p).toLocaleString()}</small></div>
          <div class="stat-cell"><span>石高</span><b>${p.kokudaka}</b><small>上限${maxK}</small></div>
          <div class="stat-cell"><span>商業</span><b>${p.town}</b><small>上限${maxT}</small></div>
          <div class="stat-cell highlight-stock"><span>💰 国庫金</span><b>${p.gold.toLocaleString()}</b><small>${facList.join("/") || "特産なし"}</small></div>
          <div class="stat-cell highlight-stock"><span>🌾 兵糧</span><b>${p.rice.toLocaleString()}</b><small>治水${p.flood} / 民忠${p.loyalty}</small></div>
          <div class="stat-cell"><span>城塞/文化</span><b>${cInfo.tileLabel}${p.defense}</b><small>砦${p.fort}基 / 文${p.culture}/${maxC}</small></div>
        </div>

        <div class="troop-bar">
          <span><b>⚔ 総兵力 ${getTotalSoldiers(p).toLocaleString()}名</b> (足${p.ash} 騎${p.cav} 鉄${p.gun} 鉄騎${p.drg})</span>
          <span>練${p.tr} / 武${p.ar}</span>
        </div>

        <div class="officer-strip">
          <div><b>家臣(${p.officers.length}):</b> ${p.officers.join("、") || "なし"}</div>
          <div><b>浪人(${p.ronin.length}):</b> ${p.ronin.join("、") || "なし"} | <b>街道:</b> ${p.adj.map((a) => s.provinces[a].name).join("・")}</div>
        </div>

        <div class="cmd-grid">
          <button class="cmd-btn cmd-war" id="cmd-march" ${!isOda ? "disabled" : ""}>⚔ 出陣・合戦</button>
          <button class="cmd-btn cmd-mil" id="cmd-mil" ${!isOda ? "disabled" : ""}>🛡 軍備・徴兵</button>
          <button class="cmd-btn cmd-dom" id="cmd-dom" ${!isOda ? "disabled" : ""}>🌾 開墾・商文</button>
          <button class="cmd-btn cmd-dom" id="cmd-flood" ${!isOda ? "disabled" : ""}>💧 治水・施し</button>
          <button class="cmd-btn cmd-bld" id="cmd-castle" ${!isOda ? "disabled" : ""}>🏯 城郭・砦</button>
          <button class="cmd-btn cmd-bld" id="cmd-res" ${!isOda || (p.mine === 0 && p.port === 0) ? "disabled" : ""}>⛏ 金山・港湾</button>
          <button class="cmd-btn cmd-hr" id="cmd-ronin" ${!isOda || p.ronin.length === 0 ? "disabled" : ""}>📜 浪人登用</button>
          <button class="cmd-btn cmd-hr" id="cmd-trans-off" ${!isOda || p.officers.length <= 1 ? "disabled" : ""}>🐎 武将異動</button>
          <button class="cmd-btn cmd-dip" id="cmd-dip">👑 外交・朝廷</button>
          <button class="cmd-btn cmd-nin" id="cmd-nin" ${isOda ? "disabled" : ""}>🥷 諜報調略</button>
          <button class="cmd-btn cmd-mer" id="cmd-mer" ${!isOda || !s.merchantPresent ? "disabled" : ""}>⚖ 商人取引</button>
          <button class="cmd-btn cmd-trn" id="cmd-trn" ${!isOda ? "disabled" : ""}>📦 物資輸送</button>
        </div>
      </div>
    `;

    // モード切替
    container.querySelectorAll("[data-mmode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        s.mapViewMode = btn.dataset.mmode;
        this.renderAll();
      });
    });

    // ズーム・フォーカスボタン
    document.getElementById("btn-zoom-in").addEventListener("click", () => {
      this.mapCam.zoom = Math.min(3.2, this.mapCam.zoom * 1.32);
      this.applyCameraToSvg();
    });
    document.getElementById("btn-zoom-out").addEventListener("click", () => {
      this.mapCam.zoom = Math.max(0.95, this.mapCam.zoom / 1.32);
      this.applyCameraToSvg();
    });
    document.getElementById("btn-zoom-focus").addEventListener("click", () => {
      this.focusCameraOnProvince(s.selectedPid, Math.max(2.0, this.mapCam.zoom));
      this.applyCameraToSvg();
    });
    document.getElementById("btn-zoom-reset").addEventListener("click", () => {
      this.mapCam = { cx: 600, cy: 525, zoom: 1.05 };
      this.applyCameraToSvg();
    });

    // ドラッグ＆ピンチズーム操作をSVGにバインド
    this.bindMapPanZoom();

    // 前国・次国巡回
    document.getElementById("btn-prev-prov").addEventListener("click", () => {
      s.selectedPid = s.selectedPid <= 1 ? 20 : s.selectedPid - 1;
      if (this.mapCam.zoom > 1.35) this.focusCameraOnProvince(s.selectedPid);
      this.renderAll();
    });
    document.getElementById("btn-next-prov").addEventListener("click", () => {
      s.selectedPid = s.selectedPid >= 20 ? 1 : s.selectedPid + 1;
      if (this.mapCam.zoom > 1.35) this.focusCameraOnProvince(s.selectedPid);
      this.renderAll();
    });

    document.getElementById("cmd-march").addEventListener("click", () => this.openMarchSheet());
    document.getElementById("cmd-mil").addEventListener("click", () => this.openMilitarySheet());
    document.getElementById("cmd-dom").addEventListener("click", () => this.openCultivateSheet());
    document.getElementById("cmd-flood").addEventListener("click", () => this.openFloodSheet());
    document.getElementById("cmd-castle").addEventListener("click", () => this.openCastleSheet());
    document.getElementById("cmd-res").addEventListener("click", () => this.openResourceSheet());
    document.getElementById("cmd-ronin").addEventListener("click", () => this.openRoninSheet());
    document.getElementById("cmd-trans-off").addEventListener("click", () => this.openTransferOfficerSheet());
    document.getElementById("cmd-dip").addEventListener("click", () => this.openDiplomacySheet());
    document.getElementById("cmd-nin").addEventListener("click", () => this.openNinjaSheet());
    document.getElementById("cmd-mer").addEventListener("click", () => this.openMerchantSheet());
    document.getElementById("cmd-trn").addEventListener("click", () => this.openTransportSheet());
  }

  applyCameraToSvg() {
    const svg = document.getElementById("japan-svg-el");
    if (!svg) return;
    const { vx, vy, vw, vh } = this.getMapViewBox();
    svg.setAttribute("viewBox", `${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`);
  }

  bindMapPanZoom() {
    const vp = document.getElementById("map-viewport");
    const svg = document.getElementById("japan-svg-el");
    if (!vp || !svg) return;

    let dragging = false;
    let movedDist = 0;
    let lastX = 0, lastY = 0;
    let pinchStartDist = 0;
    let pinchStartZoom = 1.0;

    const getTapPid = (target) => {
      const node = target?.closest?.("[data-pid]");
      return node ? Number(node.dataset.pid) : null;
    };

    // Touch events (Androidスマホでの1本指パン＆2本指ピンチズーム)
    vp.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length === 1) {
          dragging = true;
          movedDist = 0;
          lastX = e.touches[0].clientX;
          lastY = e.touches[0].clientY;
        } else if (e.touches.length === 2) {
          dragging = false;
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          pinchStartDist = Math.hypot(dx, dy);
          pinchStartZoom = this.mapCam.zoom;
        }
      },
      { passive: true }
    );

    vp.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches.length === 1 && dragging) {
          e.preventDefault();
          const curX = e.touches[0].clientX;
          const curY = e.touches[0].clientY;
          const dx = curX - lastX;
          const dy = curY - lastY;
          movedDist += Math.hypot(dx, dy);
          const rect = svg.getBoundingClientRect();
          const { vw, vh } = this.getMapViewBox();
          this.mapCam.cx -= (dx / Math.max(1, rect.width)) * vw;
          this.mapCam.cy -= (dy / Math.max(1, rect.height)) * vh;
          lastX = curX;
          lastY = curY;
          this.applyCameraToSvg();
        } else if (e.touches.length === 2 && pinchStartDist > 0) {
          e.preventDefault();
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          const dist = Math.hypot(dx, dy);
          this.mapCam.zoom = Math.max(0.95, Math.min(3.2, pinchStartZoom * (dist / pinchStartDist)));
          movedDist = 99;
          this.applyCameraToSvg();
        }
      },
      { passive: false }
    );

    vp.addEventListener("touchend", (e) => {
      if (dragging && movedDist < 10 && e.changedTouches.length === 1) {
        const pid = getTapPid(e.target);
        if (pid) {
          this.state.selectedPid = pid;
          this.renderAll();
        }
      }
      if (e.touches.length === 0) {
        dragging = false;
        pinchStartDist = 0;
      }
    });

    // Mouse drag & wheel (PCブラウザ確認用)
    vp.addEventListener("mousedown", (e) => {
      dragging = true;
      movedDist = 0;
      lastX = e.clientX;
      lastY = e.clientY;
    });

    vp.addEventListener("mousemove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      movedDist += Math.hypot(dx, dy);
      const rect = svg.getBoundingClientRect();
      const { vw, vh } = this.getMapViewBox();
      this.mapCam.cx -= (dx / Math.max(1, rect.width)) * vw;
      this.mapCam.cy -= (dy / Math.max(1, rect.height)) * vh;
      lastX = e.clientX;
      lastY = e.clientY;
      this.applyCameraToSvg();
    });

    vp.addEventListener("mouseup", (e) => {
      if (dragging && movedDist < 8) {
        const pid = getTapPid(e.target);
        if (pid) {
          this.state.selectedPid = pid;
          this.renderAll();
        }
      }
      dragging = false;
    });

    vp.addEventListener("mouseleave", () => {
      dragging = false;
    });

    vp.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
        this.mapCam.zoom = Math.max(0.95, Math.min(3.2, this.mapCam.zoom * factor));
        this.applyCameraToSvg();
      },
      { passive: false }
    );
  }

  // ----------------------------------------------------------
  // 新生風 3D立体地形＋領土発光境界＋16大名家紋メダル SVGマップ
  // ----------------------------------------------------------
  buildJapanSvgMap() {
    const s = this.state;
    const provs = s.provinces;
    const { vx, vy, vw, vh } = this.getMapViewBox();

    let svg = `<svg id="japan-svg-el" viewBox="${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(
      1
    )} ${vh.toFixed(1)}" class="japan-svg" xmlns="http://www.w3.org/2000/svg">`;

    svg += `
      <defs>
        <filter id="borderGlow" x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation="4.5" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
        <filter id="pinShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000000" flood-opacity="0.75"/>
        </filter>
        <radialGradient id="goldRim" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#fff9c4"/>
          <stop offset="55%" stop-color="#eab308"/>
          <stop offset="100%" stop-color="#854d0e"/>
        </radialGradient>
      </defs>
    `;

    // 1. 背景3D陰影起伏マップ画像（高精細実地理日本列島）
    svg += `<image href="./assets/japan_relief.jpg" x="0" y="0" width="${MAP_WIDTH}" height="${MAP_HEIGHT}" preserveAspectRatio="none"/>`;

    // 2. 各領国の透過勢力ティント＆発光領土境界（新生のような青い・緑の・赤い光彩ライン）
    for (const [pidStr, p] of Object.entries(provs)) {
      const pid = Number(pidStr);
      const col = COLOR_MAP[p.owner] || "#90CAF9";
      const isSel = pid === s.selectedPid;
      const pts = p.poly.map((pt) => pt.join(",")).join(" ");
      // 地形の山肌を活かした透過領土ティント＋外周光彩境界
      svg += `<polygon points="${pts}" fill="${col}" fill-opacity="${
        isSel ? 0.28 : 0.14
      }" stroke="${isSel ? "#FFF59D" : col}" stroke-width="${
        isSel ? 5.5 : 3.2
      }" stroke-opacity="${isSel ? 0.98 : 0.82}" stroke-linejoin="round" filter="${
        isSel || p.owner === "織田" ? "url(#borderGlow)" : ""
      }" data-pid="${pid}" class="map-poly"/>`;
    }

    // 3. 街道ネットワーク（地形に馴染む黄金茶色の曲線街道）
    svg += `<g fill="none" stroke-linecap="round">`;
    for (const [pidStr, p] of Object.entries(provs)) {
      const pid = Number(pidStr);
      const [x1, y1] = p.center;
      for (const adjId of p.adj) {
        if (adjId > pid) {
          const [x2, y2] = provs[adjId].center;
          const mx = (x1 + x2) / 2 + (y1 - y2) * 0.08;
          const my = (y1 + y2) / 2 + (x2 - x1) * 0.08;
          const d = `M ${x1},${y1} Q ${mx.toFixed(1)},${my.toFixed(1)} ${x2},${y2}`;
          svg += `<path d="${d}" stroke="#1c140d" stroke-opacity="0.55" stroke-width="4.2"/>`;
          svg += `<path d="${d}" stroke="#ebd5a0" stroke-opacity="0.72" stroke-width="1.8" stroke-dasharray="6,4"/>`;
        }
      }
    }
    svg += `</g>`;

    // 4. 城郭・円形家紋（Kamon）メダルピン＆漆塗り銘板
    for (const [pidStr, p] of Object.entries(provs)) {
      const pid = Number(pidStr);
      const [cx, cy] = p.center;
      const col = COLOR_MAP[p.owner] || "#90CAF9";
      const isSel = pid === s.selectedPid;

      let subTxt, subCol;
      if (s.mapViewMode === "military") {
        subTxt = `兵${getTotalSoldiers(p)}`;
        subCol = "#93c5fd";
      } else if (s.mapViewMode === "economy") {
        subTxt = `石${p.kokudaka}`;
        subCol = "#fde047";
      } else {
        subTxt = `城${p.defense}`;
        subCol = "#86efac";
      }

      svg += `<g data-pid="${pid}" class="map-node" transform="translate(${cx}, ${cy})">`;

      // 選択中の城は黄金オーラリングを表示
      if (isSel) {
        svg += `<circle cx="0" cy="0" r="27" fill="none" stroke="#fde047" stroke-width="3.2" stroke-dasharray="7,4" opacity="0.95"/>`;
      }

      // 城郭天守シルエット（堅城の視覚表現）
      if (p.defense >= 240) {
        svg += `<path d="M -9,-19 L 9,-19 L 6,-26 L -6,-26 Z M -5,-26 L 5,-26 L 3,-31 L -3,-31 Z" fill="#fef08a" stroke="#1e1b18" stroke-width="1.2"/>`;
      }

      // 円形家紋メダル本体（新生の城郭家紋ピン風）
      svg += `<g filter="url(#pinShadow)">`;
      svg += `<circle cx="0" cy="0" r="19" fill="url(#goldRim)"/>`;
      svg += `<circle cx="0" cy="0" r="15.8" fill="${col}" stroke="#1a1410" stroke-width="1.4"/>`;
      svg += getClanKamonSvg(p.owner);
      svg += `</g>`;

      // 同盟バッジ（同盟中の大名城の右上に緑の印）
      if (s.alliances.includes(p.owner)) {
        svg += `<circle cx="15" cy="-14" r="6.5" fill="#059669" stroke="#ecfdf5" stroke-width="1.2"/>`;
        svg += `<text x="15" y="-11" text-anchor="middle" font-size="8.5" font-weight="900" fill="#ffffff">盟</text>`;
      }

      // 下部の黒漆×金縁コンパクト銘板（国名＋兵数/石高/城壁）
      svg += `<rect x="-36" y="20" width="72" height="25" rx="4" fill="#10151c" fill-opacity="0.88" stroke="${
        isSel ? "#fde047" : "#64748b"
      }" stroke-width="${isSel ? 1.8 : 0.9}"/>`;
      svg += `<text x="0" y="31.5" text-anchor="middle" font-size="11.5" font-weight="800" fill="#ffffff">${p.name}</text>`;
      svg += `<text x="0" y="42.5" text-anchor="middle" font-size="10" font-weight="700" fill="${subCol}">${subTxt}</text>`;

      svg += `</g>`;
    }

    svg += `</svg>`;
    return svg;
  }

  // ----------------------------------------------------------
  // タブ2: 領国一覧
  // ----------------------------------------------------------
  renderProvincesTab(container) {
    const s = this.state;
    const allList = Object.entries(s.provinces).map(([id, p]) => ({ id: Number(id), ...p }));
    const filtered = allList.filter((p) => {
      if (this.provFilter === "oda") return p.owner === "織田";
      if (this.provFilter === "front") {
        return p.owner === "織田" && p.adj.some((a) => s.provinces[a].owner !== "織田");
      }
      return true;
    });

    container.innerHTML = `
      <div class="list-toolbar">
        <div class="seg-group">
          <button class="seg-btn ${this.provFilter === "oda" ? "active" : ""}" data-pf="oda">織田領 (${
      allList.filter((p) => p.owner === "織田").length
    })</button>
          <button class="seg-btn ${this.provFilter === "front" ? "active" : ""}" data-pf="front">前線拠点</button>
          <button class="seg-btn ${this.provFilter === "all" ? "active" : ""}" data-pf="all">全20か国</button>
        </div>
      </div>
      <div class="scroll-list">
        ${filtered
          .map((p) => {
            const cInfo = getCastleGradeInfo(p.defense, p.fort);
            return `
            <div class="list-card ${p.id === s.selectedPid ? "selected-card" : ""}" data-select-pid="${p.id}">
              <div class="list-card-top">
                <div>
                  <span class="prov-badge" style="background:${COLOR_MAP[p.owner] || "#ccc"}">${p.owner}</span>
                  <strong>${p.castle || p.name}</strong> <small>(${p.name}・${p.daimyo})</small>
                </div>
                <span class="pill-stat">兵 ${getTotalSoldiers(p).toLocaleString()}</span>
              </div>
              <div class="list-card-mid">
                <span>石高:${p.kokudaka}/${getMaxKokudaka(p)}</span>
                <span>商業:${p.town}/${getMaxTown(p)}</span>
                <span>文化:${p.culture}/${getMaxCulture(p)}</span>
                <span>${cInfo.tileLabel}:${p.defense} 砦${p.fort}</span>
              </div>
              <div class="list-card-bot">
                <span>金:${p.gold.toLocaleString()} / 糧:${p.rice.toLocaleString()} / 民忠:${p.loyalty}</span>
                <span>武将:${p.officers.length}名</span>
              </div>
            </div>
          `;
          })
          .join("")}
      </div>
    `;

    container.querySelectorAll("[data-pf]").forEach((b) => {
      b.addEventListener("click", () => {
        this.provFilter = b.dataset.pf;
        this.renderAll();
      });
    });

    container.querySelectorAll("[data-select-pid]").forEach((card) => {
      card.addEventListener("click", () => {
        s.selectedPid = Number(card.dataset.selectPid);
        this.focusCameraOnProvince(s.selectedPid, Math.max(1.75, this.mapCam.zoom));
        this.activeTab = "map";
        this.renderAll();
      });
    });
  }

  // ----------------------------------------------------------
  // タブ3: 武将名鑑 (全186名検索・ソート)
  // ----------------------------------------------------------
  renderOfficersTab(container) {
    const s = this.state;
    const rows = [];
    for (const [pidStr, p] of Object.entries(s.provinces)) {
      const pid = Number(pidStr);
      for (const off of p.officers) {
        rows.push({ name: off, pid, provName: p.name, owner: p.owner, status: "現役", stat: getOffStat(s, off) });
      }
      for (const ron of p.ronin) {
        rows.push({ name: ron, pid, provName: p.name, owner: p.owner, status: "浪人", stat: getOffStat(s, ron) });
      }
    }

    const filtered = rows
      .filter((r) => {
        if (this.offFilter === "oda" && !(r.owner === "織田" && r.status === "現役")) return false;
        if (this.offFilter === "ronin" && r.status !== "浪人") return false;
        if (this.offQuery && !r.name.includes(this.offQuery) && !r.provName.includes(this.offQuery)) return false;
        return true;
      })
      .sort((a, b) => {
        if (this.offSort === "age") return a.stat.age - b.stat.age;
        return b.stat[this.offSort] - a.stat[this.offSort];
      });

    container.innerHTML = `
      <div class="list-toolbar col-toolbar">
        <div class="seg-group">
          <button class="seg-btn ${this.offFilter === "oda" ? "active" : ""}" data-of="oda">織田家臣</button>
          <button class="seg-btn ${this.offFilter === "ronin" ? "active" : ""}" data-of="ronin">在野浪人</button>
          <button class="seg-btn ${this.offFilter === "all" ? "active" : ""}" data-of="all">全国現役</button>
        </div>
        <div class="filter-row">
          <input type="search" id="off-search-input" class="search-input" placeholder="武将名・国名で検索..." value="${this.escapeHtml(
            this.offQuery
          )}"/>
          <select id="off-sort-select" class="sort-select">
            <option value="統率" ${this.offSort === "統率" ? "selected" : ""}>統率順</option>
            <option value="武勇" ${this.offSort === "武勇" ? "selected" : ""}>武勇順</option>
            <option value="知略" ${this.offSort === "知略" ? "selected" : ""}>知略順</option>
            <option value="政道" ${this.offSort === "政道" ? "selected" : ""}>政道順</option>
            <option value="蛮勇" ${this.offSort === "蛮勇" ? "selected" : ""}>蛮勇順</option>
            <option value="age" ${this.offSort === "age" ? "selected" : ""}>年齢順</option>
          </select>
        </div>
      </div>

      <div class="scroll-list">
        ${filtered
          .map(
            (r) => `
          <div class="list-card" data-jump-pid="${r.pid}">
            <div class="list-card-top">
              <div>
                <span class="prov-badge" style="background:${
                  r.status === "浪人" ? "#CFD8DC" : COLOR_MAP[r.owner] || "#ccc"
                }">${r.status === "浪人" ? "浪人" : r.owner}</span>
                <strong>${r.name}</strong> <small>(${r.stat.age}歳 / ${r.provName})</small>
              </div>
              <small class="eff-buyu">実効武:${getEffectiveBuyu(s, r.name)}</small>
            </div>
            <div class="stat-pills-5">
              <span>統 <b>${r.stat.統率}</b></span>
              <span>武 <b>${r.stat.武勇}</b></span>
              <span>知 <b>${r.stat.知略}</b></span>
              <span>政 <b>${r.stat.政道}</b></span>
              <span>蛮 <b>${r.stat.蛮勇}</b></span>
            </div>
          </div>
        `
          )
          .join("")}
      </div>
    `;

    container.querySelectorAll("[data-of]").forEach((b) => {
      b.addEventListener("click", () => {
        this.offFilter = b.dataset.of;
        this.renderAll();
      });
    });

    const searchInp = document.getElementById("off-search-input");
    searchInp.addEventListener("input", (e) => {
      this.offQuery = e.target.value.trim();
      this.renderActiveTabContent();
      const reInp = document.getElementById("off-search-input");
      if (reInp) {
        reInp.focus();
        reInp.setSelectionRange(reInp.value.length, reInp.value.length);
      }
    });

    document.getElementById("off-sort-select").addEventListener("change", (e) => {
      this.offSort = e.target.value;
      this.renderAll();
    });

    container.querySelectorAll("[data-jump-pid]").forEach((el) => {
      el.addEventListener("click", () => {
        s.selectedPid = Number(el.dataset.jumpPid);
        this.focusCameraOnProvince(s.selectedPid, Math.max(1.75, this.mapCam.zoom));
        this.activeTab = "map";
        this.renderAll();
      });
    });
  }

  // ----------------------------------------------------------
  // タブ4: 天下情勢・朝廷官位・外交
  // ----------------------------------------------------------
  renderFactionsTab(container) {
    const s = this.state;
    const facMap = {};
    for (const p of Object.values(s.provinces)) {
      if (!facMap[p.owner]) {
        facMap[p.owner] = {
          owner: p.owner,
          daimyo: p.daimyo,
          lands: 0,
          pop: 0,
          koku: 0,
          soldiers: 0,
          officers: 0,
        };
      }
      facMap[p.owner].lands += 1;
      facMap[p.owner].pop += p.pop;
      facMap[p.owner].koku += p.kokudaka;
      facMap[p.owner].soldiers += getTotalSoldiers(p);
      facMap[p.owner].officers += p.officers.length;
    }

    const ranked = Object.values(facMap).sort((a, b) => b.soldiers - a.soldiers);
    const maxSoldiers = Math.max(1, ranked[0]?.soldiers || 1);
    const rData = getCurrentRankData(s);

    container.innerHTML = `
      <div class="scroll-list">
        <div class="info-banner-card">
          <div><b>現在官位:</b> 【${rData.title}】 (Lv.${rData.lv}/7)</div>
          <div class="small-note">内政・訓練効率 +${Math.round(
            (rData.eff_bonus - 1.0) * 100
          )}% | 外交・敵将仕官率 +${Math.round(rData.dip_bonus * 100)}%</div>
          <div class="small-note">同盟国: ${s.alliances.length ? s.alliances.join("・") : "なし"}</div>
          <button class="btn-primary full-w mt-6" id="btn-open-dip-from-tab">👑 朝廷叙任・同盟・降伏勧告を開く</button>
        </div>

        <h3 class="section-heading">天下大名 勢力番付</h3>
        ${ranked
          .map((f, idx) => {
            const pct = Math.max(5, Math.round((f.soldiers / maxSoldiers) * 100));
            const isAlly = s.alliances.includes(f.owner);
            return `
            <div class="list-card">
              <div class="list-card-top">
                <div>
                  <span class="rank-num">${idx + 1}</span>
                  <span class="prov-badge" style="background:${COLOR_MAP[f.owner] || "#ccc"}">${f.owner}</span>
                  <strong>${f.daimyo}</strong>
                  ${isAlly ? `<span class="badge badge-ally">同盟</span>` : ""}
                </div>
                <b>兵 ${f.soldiers.toLocaleString()}</b>
              </div>
              <div class="power-bar-bg"><div class="power-bar-fill" style="width:${pct}%;background:${
              COLOR_MAP[f.owner] || "#90CAF9"
            }"></div></div>
              <div class="list-card-bot">
                <span>領国:${f.lands}国 | 石高:${f.koku.toLocaleString()}</span>
                <span>人口:${f.pop.toLocaleString()} | 武将:${f.officers}名</span>
              </div>
            </div>
          `;
          })
          .join("")}
      </div>
    `;

    document.getElementById("btn-open-dip-from-tab").addEventListener("click", () => {
      this.openDiplomacySheet();
    });
  }

  // ----------------------------------------------------------
  // タブ5: 月次進行・戦国史ログ
  // ----------------------------------------------------------
  renderTurnTab(container) {
    const s = this.state;
    const odaLands = Object.entries(s.provinces)
      .map(([id, p]) => ({ id: Number(id), ...p }))
      .filter((p) => p.owner === "織田");

    container.innerHTML = `
      <div class="turn-panel">
        <button class="btn-next-month" id="btn-advance-month">
          ▶ 翌月へ進める（${s.year}年${s.month}月 終了）
          <small>敵大名軍大攻勢・月次収支・収穫・朝廷叙任判定</small>
        </button>

        <div class="ap-breakdown">
          <b>今月の行動力(AP): 残り ${s.ap} 回</b>
          <div class="small-note">織田領 ${odaLands.length}か国 / 現役家臣計 ${odaLands.reduce(
      (a, p) => a + p.officers.length,
      0
    )}名</div>
        </div>

        <h3 class="section-heading">戦国史・月次報告ログ</h3>
        <div class="log-list">
          ${s.logs.map((l) => `<div class="log-item">${this.escapeHtml(l)}</div>`).join("")}
        </div>
      </div>
    `;

    document.getElementById("btn-advance-month").addEventListener("click", () => {
      this.triggerNextTurn();
    });
  }

  // ----------------------------------------------------------
  // 翌月進行フロー（防衛迎撃戦の割り込み対応）
  // ----------------------------------------------------------
  triggerNextTurn() {
    const res = beginNextTurn(this.state);
    this.handleTurnStepResult(res);
  }

  handleTurnStepResult(res) {
    if (res.status === "DEFENSE_REQUIRED") {
      const ev = res.defenseEvent;
      this.openDefenseFormationSheet(ev);
      return;
    }

    saveGameSlot("auto", this.state);
    this.renderAll();

    const messages = [];
    if (res.aiReports.length > 0) {
      messages.push("【月次戦国情勢報告】\n" + res.aiReports.join("\n"));
    }
    if (res.promoMsg) {
      messages.push(res.promoMsg);
    }
    if (res.deathNoticias.length > 0) {
      messages.push("【諸行無常・訃報】\n" + res.deathNoticias.join("\n"));
    }
    if (res.monthlyReports.length > 0) {
      messages.push(`【${this.state.year}年 月次報告】\n` + res.monthlyReports.slice(0, 12).join("\n"));
    }

    if (this.state.gameOver === "victory") {
      const title = getCurrentRankData(this.state).title;
      this.showAlertModal(
        "★★★★★ 天下統一 ★★★★★",
        `天下静謐！\n【${title}】織田信長は日ノ本全土統一を成し遂げました！`,
        () => {
          this.state = createInitialState();
          saveGameSlot("auto", this.state);
          this.renderAll();
        }
      );
      return;
    }

    if (this.state.gameOver === "defeat") {
      this.showAlertModal(
        "織田家滅亡",
        "無念… すべての織田領国が陥落し、織田家は滅亡しました。",
        () => {
          this.state = createInitialState();
          saveGameSlot("auto", this.state);
          this.renderAll();
        }
      );
      return;
    }

    if (messages.length > 0) {
      this.showAlertModal(`${this.state.year}年${this.state.month}月 情勢報告`, messages.join("\n\n"));
    } else {
      this.showToast(`${this.state.year}年${this.state.month}月になりました（AP:${this.state.ap}）`);
    }
  }

  // ----------------------------------------------------------
  // システムメニュー（セーブ・ロード・JSON出力/読込・新規開始）
  // ----------------------------------------------------------
  openSystemSheet() {
    const slots = getAllSaveSlots();
    this.openSheet(
      "⚙ セーブ・ロード・設定",
      `
      <div class="slot-list">
        ${slots
          .map(
            (sl) => `
          <div class="slot-card">
            <div>
              <strong>${sl.label}</strong>
              <div class="small-note">${
                sl.meta
                  ? `${sl.meta.year}年${sl.meta.month}月 | 織田領${sl.meta.landsCount}国 (${sl.meta.savedAt})`
                  : "データなし"
              }</div>
            </div>
            <div class="slot-btns">
              ${
                sl.id !== "auto"
                  ? `<button class="btn-sm btn-save" data-save-slot="${sl.id}">保存</button>`
                  : ""
              }
              <button class="btn-sm btn-load" data-load-slot="${sl.id}" ${!sl.meta ? "disabled" : ""}>読込</button>
            </div>
          </div>
        `
          )
          .join("")}
      </div>
      <div class="sys-actions">
        <button class="btn-secondary full-w" id="btn-export-json">📥 セーブデータをJSONファイル出力</button>
        <label class="btn-secondary full-w mt-6 file-import-lbl">
          📤 JSONファイルからセーブデータ復元
          <input type="file" id="inp-import-json" accept=".json,application/json" style="display:none;"/>
        </label>
        <button class="btn-danger full-w mt-6" id="btn-new-game">🔄 1551年1月から新しく始める</button>
      </div>
      `
    );

    document.querySelectorAll("[data-save-slot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        saveGameSlot(btn.dataset.saveSlot, this.state);
        this.showToast(`セーブデータ ${btn.dataset.saveSlot} に保存しました`);
        this.openSystemSheet();
      });
    });

    document.querySelectorAll("[data-load-slot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const loaded = loadGameSlot(btn.dataset.loadSlot);
        if (loaded && loaded.state) {
          this.state = this.migrateProvinceGeometry(loaded.state);
          this.closeSheet(true);
          this.renderAll();
          this.showToast("セーブデータを読み込みました");
        }
      });
    });

    document.getElementById("btn-export-json").addEventListener("click", () => {
      exportSaveJson(this.state);
    });

    document.getElementById("inp-import-json").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (parsed && parsed.provinces && parsed.officers) {
            this.state = this.migrateProvinceGeometry(parsed);
            saveGameSlot("auto", this.state);
            this.closeSheet(true);
            this.renderAll();
            this.showToast("JSONセーブデータを復元しました！");
          } else {
            this.showToast("無効なセーブデータ形式です。", true);
          }
        } catch {
          this.showToast("JSONファイルの読み込みに失敗しました。", true);
        }
      };
      reader.readAsText(file);
    });

    document.getElementById("btn-new-game").addEventListener("click", () => {
      this.state = createInitialState();
      saveGameSlot("auto", this.state);
      this.closeSheet(true);
      this.renderAll();
      this.showToast("1551年1月より新規開始しました");
    });
  }

  // ----------------------------------------------------------
  // 共通ヘルパー：使用リソース強調カードHTML生成
  // ----------------------------------------------------------
  buildResourceHeroHtml(title, rowsHtml) {
    return `
      <div class="resource-hero-box">
        <div class="res-hero-title">⚡ ${title}</div>
        <div class="res-hero-grid">${rowsHtml}</div>
      </div>
    `;
  }

  buildResCell(label, beforeVal, afterVal, diffStr, isWarn = false) {
    return `
      <div class="res-cell ${isWarn ? "res-warn" : ""}">
        <span class="res-lbl">${label}</span>
        <div class="res-val">${beforeVal} <span class="res-arrow">➔</span> <b>${afterVal}</b></div>
        <span class="res-diff">${diffStr}</span>
      </div>
    `;
  }

  checkApOrWarn() {
    if (this.state.ap <= 0) {
      this.showToast("今月の行動力(AP)を使い果たしました！「翌月」ボタンを押してください。", true);
      return false;
    }
    return true;
  }

  openMilitarySheet() {
    if (!this.checkApOrWarn()) return;
    const s = this.state;
    const p = s.provinces[s.selectedPid];
    const gunGc = p.culture >= 70 ? 3 : 4;
    const drgGc = p.culture >= 70 ? 5 : 6;
    const popLimit = Math.max(0, Math.min(p.pop - 15000, Math.floor(p.pop / 8), 500 * s.ap));

    const maxAsh = Math.min(p.gold, p.rice, popLimit);
    const maxCav = Math.min(Math.floor(p.gold / 3), Math.floor(p.rice / 2), popLimit);
    const maxGun = Math.min(Math.floor(p.gold / gunGc), p.rice, popLimit);
    const maxDrg = Math.min(Math.floor(p.gold / drgGc), Math.floor(p.rice / 2), popLimit);
    const maxTrR = Math.min(300 * s.ap, p.rice);
    const maxArG = Math.min(300 * s.ap, p.gold);

    this.openSheet(
      `🛡 ${p.castle || p.name} - 軍備・一括徴兵`,
      `
      <div id="mil-res-preview"></div>

      <div class="form-block">
        <label><b>1. 兵種と徴兵数を選択</b> (${p.culture >= 70 ? "★文化70以上:鉄砲割引中" : "文化70で鉄砲割引"})</label>
        <div class="inline-row">
          <select id="mil-utype" class="form-select">
            <option value="足軽" data-max="${maxAsh}" data-gc="1" data-rc="1" data-cur="${p.ash}">足軽 (金1/糧1 | 最大${maxAsh})</option>
            <option value="騎馬" data-max="${maxCav}" data-gc="3" data-rc="2" data-cur="${p.cav}">騎馬 (金3/糧2 | 最大${maxCav})</option>
            <option value="鉄砲" data-max="${maxGun}" data-gc="${gunGc}" data-rc="1" data-cur="${p.gun}">鉄砲 (金${gunGc}/糧1 | 最大${maxGun})</option>
            <option value="鉄騎" data-max="${maxDrg}" data-gc="${drgGc}" data-rc="2" data-cur="${p.drg}">★鉄騎 (金${drgGc}/糧2 | 最大${maxDrg})</option>
          </select>
          <input type="number" id="mil-cnt" class="form-input" min="1" max="${maxAsh}" value="${Math.min(200, maxAsh)}"/>
        </div>
        <div class="quick-btns">
          <button type="button" class="q-btn" data-q="min">最小(1)</button>
          <button type="button" class="q-btn" data-q="500">1AP分(500)</button>
          <button type="button" class="q-btn" data-q="max">最大(${maxAsh})</button>
        </div>
        <button class="btn-primary full-w mt-6" id="btn-exec-recruit" ${popLimit <= 0 ? "disabled" : ""}>徴兵を実行</button>
      </div>

      <div class="form-block">
        <label><b>2. 一括軍事教練</b> (使用: 兵糧300毎1AP / 現練度 ${p.tr}/100)</label>
        <div class="inline-row">
          <input type="number" id="mil-train-r" class="form-input" min="20" max="${maxTrR}" value="${Math.min(300, maxTrR)}"/>
          <button class="btn-secondary" id="btn-exec-train" ${p.tr >= 100 || maxTrR < 20 ? "disabled" : ""}>教練(米使用)</button>
        </div>
      </div>

      <div class="form-block">
        <label><b>3. 一括武具調達</b> (使用: 金300毎1AP / 現武装 ${p.ar}/100)</label>
        <div class="inline-row">
          <input type="number" id="mil-arms-g" class="form-input" min="20" max="${maxArG}" value="${Math.min(300, maxArG)}"/>
          <button class="btn-secondary" id="btn-exec-arms" ${p.ar >= 100 || maxArG < 20 ? "disabled" : ""}>調達(金使用)</button>
        </div>
      </div>
      `
    );

    const selType = document.getElementById("mil-utype");
    const inpCnt = document.getElementById("mil-cnt");
    const previewBox = document.getElementById("mil-res-preview");
    const btnRecruit = document.getElementById("btn-exec-recruit");

    const updatePreview = () => {
      const opt = selType.selectedOptions[0];
      const utype = selType.value;
      const maxM = Number(opt.dataset.max);
      const gc = Number(opt.dataset.gc);
      const rc = Number(opt.dataset.rc);
      const curUnit = Number(opt.dataset.cur);
      const cnt = Math.max(0, Number(inpCnt.value) || 0);
      const costG = cnt * gc;
      const costR = cnt * rc;
      const apUsed = cnt > 0 ? Math.max(1, Math.min(s.ap, Math.ceil(cnt / 500.0))) : 0;

      previewBox.innerHTML = this.buildResourceHeroHtml(
        `使用する物資・兵種【${utype}】`,
        this.buildResCell(`⚔ ${utype}兵数`, `${curUnit}名`, `${curUnit + cnt}名`, `+${cnt}名増加`) +
          this.buildResCell("💰 使用する金", p.gold.toLocaleString(), (p.gold - costG).toLocaleString(), `-${costG.toLocaleString()}金`, costG > p.gold) +
          this.buildResCell("🌾 使用する兵糧", p.rice.toLocaleString(), (p.rice - costR).toLocaleString(), `-${costR.toLocaleString()}石`, costR > p.rice) +
          this.buildResCell("⚡ 消費AP", `${s.ap}`, `${Math.max(0, s.ap - apUsed)}`, `-${apUsed}AP (500人毎1AP)`)
      );
      btnRecruit.textContent = `⚔ 金${costG.toLocaleString()}・兵糧${costR.toLocaleString()}・${apUsed}APで【${utype} ${cnt}名】徴兵`;
      const qMaxBtn = document.querySelector('[data-q="max"]');
      if (qMaxBtn) qMaxBtn.textContent = `最大(${maxM})`;
    };

    selType.addEventListener("change", () => {
      const m = Number(selType.selectedOptions[0].dataset.max);
      inpCnt.max = m;
      inpCnt.value = Math.min(200, m);
      updatePreview();
    });
    inpCnt.addEventListener("input", updatePreview);

    document.querySelectorAll(".q-btn").forEach((qb) => {
      qb.addEventListener("click", () => {
        const m = Number(selType.selectedOptions[0].dataset.max);
        if (qb.dataset.q === "min") inpCnt.value = Math.min(1, m);
        else if (qb.dataset.q === "500") inpCnt.value = Math.min(500, m);
        else inpCnt.value = m;
        updatePreview();
      });
    });

    updatePreview();

    btnRecruit.addEventListener("click", () => {
      const res = cmdRecruit(s, s.selectedPid, selType.value, Number(inpCnt.value));
      if (!res.ok) return this.showToast(res.msg, true);
      this.closeSheet(true);
      this.renderAll();
      this.showToast(res.msg);
    });

    document.getElementById("btn-exec-train").addEventListener("click", () => {
      const res = cmdTrain(s, s.selectedPid, Number(document.getElementById("mil-train-r").value));
      if (!res.ok) return this.showToast(res.msg, true);
      this.closeSheet(true);
      this.renderAll();
      this.showToast(res.msg);
    });

    document.getElementById("btn-exec-arms").addEventListener("click", () => {
      const res = cmdArms(s, s.selectedPid, Number(document.getElementById("mil-arms-g").value));
      if (!res.ok) return this.showToast(res.msg, true);
      this.closeSheet(true);
      this.renderAll();
      this.showToast(res.msg);
    });
  }

  openCultivateSheet() {
    if (!this.checkApOrWarn()) return;
    const s = this.state;
    const p = s.provinces[s.selectedPid];
    const [bestOff, polVal] = getBestPolOfficer(s, p);
    const maxInv = Math.min(300 * s.ap, p.gold);

    this.openSheet(
      `🌾 ${p.name} - 開墾・商業・文化振興`,
      `
      <div id="dom-res-preview"></div>
      <div class="sheet-note">
        担当奉行:【${bestOff}】(政道:${polVal}) | 石高:${p.kokudaka}/${getMaxKokudaka(p)} | 商業:${p.town}/${getMaxTown(p)} | 文化:${p.culture}/${getMaxCulture(p)}
      </div>

      <div class="form-block">
        <label><b>開墾・楽市一括投資</b> (金300毎1AP → 石高・商業・人口UP)</label>
        <div class="inline-row">
          <input type="number" id="dom-land-inv" class="form-input" min="20" max="${maxInv}" value="${Math.min(300, maxInv)}"/>
          <button class="btn-primary" id="btn-exec-land" ${maxInv < 20 ? "disabled" : ""}>投資実行</button>
        </div>
      </div>

      <div class="form-block">
        <label><b>文化・茶の湯一括振興</b> (金300毎1AP → 文化&各上限拡張)</label>
        <div class="inline-row">
          <input type="number" id="dom-cul-inv" class="form-input" min="50" max="${maxInv}" value="${Math.min(300, maxInv)}"/>
          <button class="btn-secondary" id="btn-exec-cul" ${maxInv < 50 ? "disabled" : ""}>振興実行</button>
        </div>
      </div>
      `
    );

    const inpLand = document.getElementById("dom-land-inv");
    const inpCul = document.getElementById("dom-cul-inv");
    const preview = document.getElementById("dom-res-preview");
    const updateDomPreview = (amt) => {
      const v = Math.max(0, Number(amt) || 0);
      const apUsed = v > 0 ? Math.max(1, Math.min(s.ap, Math.ceil(v / 300.0))) : 0;
      preview.innerHTML = this.buildResourceHeroHtml(
        "使用する資金・行動力",
        this.buildResCell("💰 使用する金", p.gold.toLocaleString(), (p.gold - v).toLocaleString(), `-${v.toLocaleString()}金`, v > p.gold) +
          this.buildResCell("⚡ 消費AP", `${s.ap}`, `${Math.max(0, s.ap - apUsed)}`, `-${apUsed}AP (300金毎1AP)`)
      );
    };
    inpLand.addEventListener("input", () => updateDomPreview(inpLand.value));
    inpCul.addEventListener("input", () => updateDomPreview(inpCul.value));
    updateDomPreview(inpLand.value);

    document.getElementById("btn-exec-land").addEventListener("click", () => {
      const res = cmdInvestLandTown(s, s.selectedPid, Number(inpLand.value));
      if (!res.ok) return this.showToast(res.msg, true);
      this.closeSheet(true);
      this.renderAll();
      this.showToast(res.msg);
    });

    document.getElementById("btn-exec-cul").addEventListener("click", () => {
      const res = cmdInvestCulture(s, s.selectedPid, Number(inpCul.value));
      if (!res.ok) return this.showToast(res.msg, true);
      this.closeSheet(true);
      this.renderAll();
      this.showToast(res.msg);
    });
  }

  openFloodSheet() {
    if (!this.checkApOrWarn()) return;
    const s = this.state;
    const p = s.provinces[s.selectedPid];
    const maxInv = Math.min(250 * s.ap, p.gold);

    this.openSheet(
      `💧 ${p.name} - 治水・施し`,
      `
      <div id="flood-res-preview"></div>
      <div class="sheet-note">現在治水:${p.flood}/100 | 現在民忠:${p.loyalty}/100</div>
      <div class="form-block">
        <label>投入する金 (金250毎に1AP消費 / 治水・民忠・人口向上)</label>
        <div class="inline-row">
          <input type="number" id="flood-inv" class="form-input" min="20" max="${maxInv}" value="${Math.min(250, maxInv)}"/>
          <button class="btn-primary" id="btn-exec-flood" ${maxInv < 20 ? "disabled" : ""}>実行</button>
        </div>
      </div>
      `
    );

    const inp = document.getElementById("flood-inv");
    const preview = document.getElementById("flood-res-preview");
    const update = () => {
      const v = Math.max(0, Number(inp.value) || 0);
      const apUsed = v > 0 ? Math.max(1, Math.min(s.ap, Math.ceil(v / 250.0))) : 0;
      preview.innerHTML = this.buildResourceHeroHtml(
        "使用する資金・行動力",
        this.buildResCell("💰 使用する金", p.gold.toLocaleString(), (p.gold - v).toLocaleString(), `-${v.toLocaleString()}金`, v > p.gold) +
          this.buildResCell("⚡ 消費AP", `${s.ap}`, `${Math.max(0, s.ap - apUsed)}`, `-${apUsed}AP (250金毎1AP)`)
      );
    };
    inp.addEventListener("input", update);
    update();

    document.getElementById("btn-exec-flood").addEventListener("click", () => {
      const res = cmdFloodAndAlms(s, s.selectedPid, Number(inp.value));
      if (!res.ok) return this.showToast(res.msg, true);
      this.closeSheet(true);
      this.renderAll();
      this.showToast(res.msg);
    });
  }

  openCastleSheet() {
    if (!this.checkApOrWarn()) return;
    const s = this.state;
    const p = s.provinces[s.selectedPid];
    const cInfo = getCastleGradeInfo(p.defense, p.fort);
    const maxG = Math.min(300 * s.ap, p.gold);
    const maxF = Math.min(MAX_FORT - p.fort, s.ap, Math.floor(p.gold / 350), Math.floor(p.rice / 200));

    this.openSheet(
      `🏯 ${p.castle || p.name} - 城郭・砦普請`,
      `
      ${this.buildResourceHeroHtml(
        "保有国庫・行動力",
        this.buildResCell("💰 保有金", p.gold.toLocaleString(), "各普請で使用", "300金毎1AP / 砦350金") +
          this.buildResCell("🌾 保有兵糧", p.rice.toLocaleString(), "砦築造で使用", "出丸砦1基: 兵糧200") +
          this.buildResCell("⚡ 残りAP", `${s.ap}`, "1〜消費", `${cInfo.gradeName} (被害-${cInfo.cutPct}%)`)
      )}

      <div class="form-block">
        <label><b>一括城壁修復</b> (使用: 金300毎に1AP消費 / 城壁 ${p.defense}/${p.max_def})</label>
        <div class="inline-row">
          <input type="number" id="cas-rep-inv" class="form-input" min="20" max="${maxG}" value="${Math.min(300, maxG)}"/>
          <button class="btn-secondary" id="btn-exec-rep" ${p.defense >= p.max_def || maxG < 20 ? "disabled" : ""}>修復</button>
        </div>
      </div>

      <div class="form-block">
        <label><b>一括巨城拡張</b> (使用: 金300毎に1AP消費 / 上限${MAX_CASTLE})</label>
        <div class="inline-row">
          <input type="number" id="cas-exp-inv" class="form-input" min="50" max="${maxG}" value="${Math.min(300, maxG)}"/>
          <button class="btn-secondary" id="btn-exec-exp" ${p.max_def >= MAX_CASTLE || maxG < 50 ? "disabled" : ""}>拡張</button>
        </div>
      </div>

      <div class="form-block">
        <label><b>出丸砦一括築造</b> (1基使用: 金350・兵糧200・1AP [最大${maxF}基])</label>
        <div class="inline-row">
          <input type="number" id="cas-fort-cnt" class="form-input" min="1" max="${Math.max(1, maxF)}" value="1"/>
          <button class="btn-primary" id="btn-exec-fort" ${maxF <= 0 ? "disabled" : ""}>築造</button>
        </div>
      </div>
      `
    );

    document.getElementById("btn-exec-rep").addEventListener("click", () => {
      const res = cmdRepairCastle(s, s.selectedPid, Number(document.getElementById("cas-rep-inv").value));
      if (!res.ok) return this.showToast(res.msg, true);
      this.closeSheet(true);
      this.renderAll();
      this.showToast(res.msg);
    });

    document.getElementById("btn-exec-exp").addEventListener("click", () => {
      const res = cmdExpandCastle(s, s.selectedPid, Number(document.getElementById("cas-exp-inv").value));
      if (!res.ok) return this.showToast(res.msg, true);
      this.closeSheet(true);
      this.renderAll();
      this.showToast(res.msg);
    });

    document.getElementById("btn-exec-fort").addEventListener("click", () => {
      const res = cmdBuildFort(s, s.selectedPid, Number(document.getElementById("cas-fort-cnt").value));
      if (!res.ok) return this.showToast(res.msg, true);
      this.closeSheet(true);
      this.renderAll();
      this.showToast(res.msg);
    });
  }

  openResourceSheet() {
    if (!this.checkApOrWarn()) return;
    const s = this.state;
    const p = s.provinces[s.selectedPid];
    const maxM = getMaxMineLv(p);
    const maxP = getMaxPortLv(p);
    const maxUpM = p.mine > 0 ? Math.min(maxM - p.mine, s.ap * 2, Math.floor(p.gold / 300)) : 0;
    const maxUpP = p.port > 0 ? Math.min(maxP - p.port, s.ap * 2, Math.floor(p.gold / 250)) : 0;

    this.openSheet(
      `⛏ ${p.name} - 金山・港湾開発`,
      `
      ${this.buildResourceHeroHtml(
        "特産開発コストと保有資金",
        this.buildResCell("💰 保有国庫金", p.gold.toLocaleString(), "開発Lvに応じ消費", "金山300金/Lv・港湾250金/Lv") +
          this.buildResCell("⚡ 残りAP", `${s.ap}`, "2Lv毎1AP", `金山Lv${p.mine}/${maxM} | 港湾Lv${p.port}/${maxP}`)
      )}
      <div class="form-block">
        <label><b>金山一括開発</b> (1Lv: 金300 / 2Lv毎1AP [最大+${maxUpM}Lv])</label>
        <div class="inline-row">
          <input type="number" id="res-mine-cnt" class="form-input" min="1" max="${Math.max(1, maxUpM)}" value="1"/>
          <button class="btn-primary" id="btn-exec-mine" ${maxUpM <= 0 ? "disabled" : ""}>金山開発</button>
        </div>
      </div>
      <div class="form-block">
        <label><b>港湾一括拡張</b> (1Lv: 金250 / 2Lv毎1AP [最大+${maxUpP}Lv])</label>
        <div class="inline-row">
          <input type="number" id="res-port-cnt" class="form-input" min="1" max="${Math.max(1, maxUpP)}" value="1"/>
          <button class="btn-secondary" id="btn-exec-port" ${maxUpP <= 0 ? "disabled" : ""}>港湾拡張</button>
        </div>
      </div>
      `
    );

    document.getElementById("btn-exec-mine").addEventListener("click", () => {
      const res = cmdDigMine(s, s.selectedPid, Number(document.getElementById("res-mine-cnt").value));
      if (!res.ok) return this.showToast(res.msg, true);
      this.closeSheet(true);
      this.renderAll();
      this.showToast(res.msg);
    });

    document.getElementById("btn-exec-port").addEventListener("click", () => {
      const res = cmdDevPort(s, s.selectedPid, Number(document.getElementById("res-port-cnt").value));
      if (!res.ok) return this.showToast(res.msg, true);
      this.closeSheet(true);
      this.renderAll();
      this.showToast(res.msg);
    });
  }

  openRoninSheet() {
    if (!this.checkApOrWarn()) return;
    const s = this.state;
    const p = s.provinces[s.selectedPid];
    this.openSheet(
      `📜 ${p.name} - 浪人登用`,
      `
      ${this.buildResourceHeroHtml(
        "仕官支度金（1名あたり）",
        this.buildResCell("💰 使用する金", p.gold.toLocaleString(), Math.max(0, p.gold - 150).toLocaleString(), "-150金", p.gold < 150) +
          this.buildResCell("⚡ 消費AP", `${s.ap}`, `${s.ap - 1}`, "-1AP")
      )}
      ${p.ronin
        .map((r) => {
          const st = getOffStat(s, r);
          return `
          <div class="slot-card">
            <div>
              <strong>${r}</strong> <small>(${st.age}歳)</small>
              <div class="small-note">統${st.統率} 武${st.武勇} 知${st.知略} 政${st.政道} 蛮${st.蛮勇}</div>
            </div>
            <button class="btn-sm btn-save" data-hire-ronin="${this.escapeHtml(r)}" ${
            p.gold < 150 ? "disabled" : ""
          }>金150で登用</button>
          </div>
        `;
        })
        .join("")}
      `
    );

    document.querySelectorAll("[data-hire-ronin]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const res = cmdRecruitRonin(s, s.selectedPid, btn.dataset.hireRonin);
        if (!res.ok) return this.showToast(res.msg, true);
        this.closeSheet(true);
        this.renderAll();
        this.showToast(res.msg);
      });
    });
  }

  openTransferOfficerSheet() {
    if (!this.checkApOrWarn()) return;
    const s = this.state;
    const src = s.provinces[s.selectedPid];
    const myLands = Object.entries(s.provinces)
      .map(([id, p]) => ({ id: Number(id), name: p.name }))
      .filter((v) => s.provinces[v.id].owner === "織田" && v.id !== s.selectedPid);

    if (myLands.length === 0) {
      this.showToast("異動先となる他の織田領国がまだありません。", true);
      return;
    }

    this.openSheet(
      `🐎 ${src.name} - 武将異動`,
      `
      ${this.buildResourceHeroHtml(
        "使用する行動力",
        this.buildResCell("⚡ 消費AP", `${s.ap}`, `${s.ap - 1}`, "-1AP (資金・兵糧は不要)") +
          this.buildResCell("👤 残留武将数", `${src.officers.length}名`, `${src.officers.length - 1}名`, "最低1名残留")
      )}
      <div class="form-block">
        <label>異動させる武将</label>
        <select id="tr-off-name" class="form-select full-w">
          ${src.officers
            .map((o) => {
              const st = getOffStat(s, o);
              return `<option value="${this.escapeHtml(o)}">${o} (${st.age}歳) 統${st.統率}/武${st.武勇}/知${st.知略}/政${st.政道}</option>`;
            })
            .join("")}
        </select>
      </div>
      <div class="form-block">
        <label>異動先の自領</label>
        <select id="tr-off-dst" class="form-select full-w">
          ${myLands.map((l) => `<option value="${l.id}">${l.id}.${l.name}</option>`).join("")}
        </select>
      </div>
      <button class="btn-primary full-w" id="btn-exec-tr-off">異動発令 (1AP消費)</button>
      `
    );

    document.getElementById("btn-exec-tr-off").addEventListener("click", () => {
      const res = cmdTransferOfficer(
        s,
        s.selectedPid,
        Number(document.getElementById("tr-off-dst").value),
        document.getElementById("tr-off-name").value
      );
      if (!res.ok) return this.showToast(res.msg, true);
      this.closeSheet(true);
      this.renderAll();
      this.showToast(res.msg);
    });
  }

  openDiplomacySheet() {
    if (!this.checkApOrWarn()) return;
    const s = this.state;
    const p = s.provinces[s.selectedPid];
    const rData = getCurrentRankData(s);
    const nextRank = COURT_RANKS[Math.min(COURT_RANKS.length - 1, s.courtRankIdx + 1)];
    const reqGold = 600 + s.courtRankIdx * 300;
    const myLands = Object.values(s.provinces).filter((v) => v.owner === "織田");
    const richest = myLands.reduce((a, b) => (b.gold > a.gold ? b : a));
    const isEnemy = p.owner !== "織田";
    const isAlly = s.alliances.includes(p.owner);

    this.openSheet(
      `👑 外交・朝廷叙任`,
      `
      ${this.buildResourceHeroHtml(
        `最大国庫（${richest.name}）と行動力`,
        this.buildResCell("💰 最大国庫金", richest.gold.toLocaleString(), "朝廷/同盟で使用", `朝廷:${reqGold}金 / 同盟:600金`) +
          this.buildResCell("⚡ 残りAP", `${s.ap}`, `${s.ap - 1}`, "-1AP消費")
      )}
      <div class="sheet-note">
        現官位:【${rData.title}】 | 対象国: ${p.name} (${p.owner}家 / 大名:${p.daimyo})
      </div>
      <div class="stack-btns">
        <button class="btn-primary full-w" id="btn-dip-court" ${
          s.courtRankIdx >= COURT_RANKS.length - 1 ? "disabled" : ""
        }>👑 朝廷献金・叙任奏請 (金${reqGold}・1AP → ${nextRank.title})</button>
        <button class="btn-secondary full-w" id="btn-dip-ally" ${
          !isEnemy || isAlly ? "disabled" : ""
        }>🤝 同盟締結 (金600・1AP → ${p.daimyo}と不可侵条約)</button>
        <button class="btn-secondary full-w" id="btn-dip-break" ${
          !isAlly ? "disabled" : ""
        }>📜 同盟破棄 (1AP → ${p.owner}家へ手切れ状送付)</button>
        <button class="btn-danger full-w" id="btn-dip-threat" ${
          !isEnemy ? "disabled" : ""
        }>⚔ 脅迫・降伏勧告 (1AP → ${p.name}の無血開城を迫る)</button>
      </div>
      `
    );

    document.getElementById("btn-dip-court").addEventListener("click", () => {
      const res = cmdCourtDonation(s);
      if (!res.ok) return this.showToast(res.msg, true);
      this.closeSheet(true);
      this.renderAll();
      this.showAlertModal("👑 官位勅許！", res.msg);
    });

    document.getElementById("btn-dip-ally").addEventListener("click", () => {
      const res = cmdAlliance(s, s.selectedPid);
      if (!res.ok) return this.showToast(res.msg, true);
      this.closeSheet(true);
      this.renderAll();
      this.showAlertModal("外交結果", res.msg);
    });

    document.getElementById("btn-dip-break").addEventListener("click", () => {
      const res = cmdBreakAlliance(s, p.owner);
      if (!res.ok) return this.showToast(res.msg, true);
      this.closeSheet(true);
      this.renderAll();
      this.showToast(res.msg);
    });

    document.getElementById("btn-dip-threat").addEventListener("click", () => {
      const res = cmdThreat(s, s.selectedPid);
      if (!res.ok) return this.showToast(res.msg, true);
      this.closeSheet(true);
      this.renderAll();
      this.showAlertModal("降伏勧告結果", res.msg);
    });
  }

  openNinjaSheet() {
    if (!this.checkApOrWarn()) return;
    const s = this.state;
    const p = s.provinces[s.selectedPid];
    const myLands = Object.values(s.provinces).filter((v) => v.owner === "織田");
    const src = myLands.reduce((a, b) => (b.gold > a.gold ? b : a));

    this.openSheet(
      `🥷 ${p.name} - 諜報調略`,
      `
      ${this.buildResourceHeroHtml(
        `工作資金（${src.name}より支出）`,
        this.buildResCell("💰 使用する金", src.gold.toLocaleString(), Math.max(0, src.gold - 150).toLocaleString(), "-150金", src.gold < 150) +
          this.buildResCell("⚡ 消費AP", `${s.ap}`, `${s.ap - 1}`, "-1AP")
      )}
      <div class="sheet-note">対象国: ${p.name} (${p.daimyo}) | 兵糧:${p.rice} | 城壁:${p.defense} | 民忠:${p.loyalty}</div>
      <div class="stack-btns">
        <button class="btn-danger full-w" id="btn-nin-arson">🔥 放火工作 (金150・1AP → 兵糧庫・城壁・兵力破壊)</button>
        <button class="btn-secondary full-w" id="btn-nin-rumor">🗣 流言飛語 (金150・1AP → 民忠激減・一揆誘発)</button>
      </div>
      `
    );

    document.getElementById("btn-nin-arson").addEventListener("click", () => {
      const res = cmdNinja(s, s.selectedPid, "arson");
      if (!res.ok) return this.showToast(res.msg, true);
      this.closeSheet(true);
      this.renderAll();
      this.showAlertModal("忍び報告", res.msg);
    });

    document.getElementById("btn-nin-rumor").addEventListener("click", () => {
      const res = cmdNinja(s, s.selectedPid, "rumor");
      if (!res.ok) return this.showToast(res.msg, true);
      this.closeSheet(true);
      this.renderAll();
      this.showAlertModal("忍び報告", res.msg);
    });
  }

  openMerchantSheet() {
    if (!this.checkApOrWarn()) return;
    const s = this.state;
    const p = s.provinces[s.selectedPid];
    const maxBuy = Math.floor(p.gold / s.riceRate);

    this.openSheet(
      `⚖ 堺・博多商人取引`,
      `
      ${this.buildResourceHeroHtml(
        `取引相場：1石 = ${s.riceRate.toFixed(2)}金`,
        this.buildResCell("💰 保有金", p.gold.toLocaleString(), "取引で増減", `茶器購入: 300金`) +
          this.buildResCell("🌾 保有兵糧", p.rice.toLocaleString(), "取引で増減", `売却換金率 85%`) +
          this.buildResCell("⚡ 消費AP", `${s.ap}`, `${s.ap - 1}`, "-1AP")
      )}
      <div class="form-block">
        <label><b>兵糧を買う</b> (最大 ${maxBuy}石)</label>
        <div class="inline-row">
          <input type="number" id="mer-buy-amt" class="form-input" min="10" max="${maxBuy}" value="${Math.min(500, maxBuy)}"/>
          <button class="btn-primary" id="btn-mer-buy" ${maxBuy < 10 ? "disabled" : ""}>購入</button>
        </div>
      </div>
      <div class="form-block">
        <label><b>兵糧を売る</b> (85%換金 / 最大 ${p.rice}石)</label>
        <div class="inline-row">
          <input type="number" id="mer-sell-amt" class="form-input" min="10" max="${p.rice}" value="${Math.min(500, p.rice)}"/>
          <button class="btn-secondary" id="btn-mer-sell" ${p.rice < 10 ? "disabled" : ""}>売却</button>
        </div>
      </div>
      <button class="btn-primary full-w mt-6" id="btn-mer-tea" ${p.gold < 300 ? "disabled" : ""}>🍵 名物茶器の購入 (金300・1AP → 文化+12 & 文化上限+8)</button>
      `
    );

    document.getElementById("btn-mer-buy").addEventListener("click", () => {
      const res = cmdMerchant(s, s.selectedPid, "buy_rice", Number(document.getElementById("mer-buy-amt").value));
      if (!res.ok) return this.showToast(res.msg, true);
      this.closeSheet(true);
      this.renderAll();
      this.showToast(res.msg);
    });

    document.getElementById("btn-mer-sell").addEventListener("click", () => {
      const res = cmdMerchant(s, s.selectedPid, "sell_rice", Number(document.getElementById("mer-sell-amt").value));
      if (!res.ok) return this.showToast(res.msg, true);
      this.closeSheet(true);
      this.renderAll();
      this.showToast(res.msg);
    });

    document.getElementById("btn-mer-tea").addEventListener("click", () => {
      const res = cmdMerchant(s, s.selectedPid, "buy_tea");
      if (!res.ok) return this.showToast(res.msg, true);
      this.closeSheet(true);
      this.renderAll();
      this.showAlertModal("茶器買付", res.msg);
    });
  }

  openTransportSheet() {
    if (!this.checkApOrWarn()) return;
    const s = this.state;
    const src = s.provinces[s.selectedPid];
    const adjOda = src.adj.filter((id) => s.provinces[id].owner === "織田");
    if (adjOda.length === 0) {
      this.showToast("隣接する織田領国がありません。", true);
      return;
    }

    this.openSheet(
      `📦 ${src.name} - 物資輸送`,
      `
      <div id="trn-res-preview"></div>
      <div class="form-block">
        <label>輸送先の隣接自領</label>
        <select id="trn-dst" class="form-select full-w">
          ${adjOda.map((id) => `<option value="${id}">${id}.${s.provinces[id].name}</option>`).join("")}
        </select>
      </div>
      <div class="form-block">
        <label>輸送する金 (保有: ${src.gold.toLocaleString()})</label>
        <input type="number" id="trn-gold" class="form-input full-w" min="0" max="${src.gold}" value="${Math.floor(src.gold / 2)}"/>
      </div>
      <div class="form-block">
        <label>輸送する兵糧 (保有: ${src.rice.toLocaleString()})</label>
        <input type="number" id="trn-rice" class="form-input full-w" min="0" max="${src.rice}" value="${Math.floor(src.rice / 2)}"/>
      </div>
      <button class="btn-primary full-w" id="btn-exec-trn">輸送開始 (1AP消費)</button>
      `
    );

    const inpG = document.getElementById("trn-gold");
    const inpR = document.getElementById("trn-rice");
    const preview = document.getElementById("trn-res-preview");
    const update = () => {
      const g = Math.max(0, Number(inpG.value) || 0);
      const r = Math.max(0, Number(inpR.value) || 0);
      preview.innerHTML = this.buildResourceHeroHtml(
        `${src.name}から送り出す物資`,
        this.buildResCell("💰 輸送する金", src.gold.toLocaleString(), (src.gold - g).toLocaleString(), `-${g.toLocaleString()}金`, g > src.gold) +
          this.buildResCell("🌾 輸送する兵糧", src.rice.toLocaleString(), (src.rice - r).toLocaleString(), `-${r.toLocaleString()}石`, r > src.rice) +
          this.buildResCell("⚡ 消費AP", `${s.ap}`, `${s.ap - 1}`, "-1AP")
      );
    };
    inpG.addEventListener("input", update);
    inpR.addEventListener("input", update);
    update();

    document.getElementById("btn-exec-trn").addEventListener("click", () => {
      const res = cmdTransport(
        s,
        s.selectedPid,
        Number(document.getElementById("trn-dst").value),
        Number(inpG.value),
        Number(inpR.value)
      );
      if (!res.ok) return this.showToast(res.msg, true);
      this.closeSheet(true);
      this.renderAll();
      this.showToast(res.msg);
    });
  }

  // ----------------------------------------------------------
  // 出陣・5部隊編成シート
  // ----------------------------------------------------------
  openMarchSheet() {
    if (!this.checkApOrWarn()) return;
    const s = this.state;
    const src = s.provinces[s.selectedPid];
    if (getTotalSoldiers(src) <= 20) {
      this.showToast("守備兵が不足しています。", true);
      return;
    }
    if (src.officers.length <= 1) {
      this.showToast("留守居役を含め2名以上の武将が必要です。", true);
      return;
    }

    const targets = src.adj.filter((id) => !s.alliances.includes(s.provinces[id].owner));
    if (targets.length === 0) {
      this.showToast("出陣可能な隣接国がありません（同盟国除く）。", true);
      return;
    }

    const defaultTypes = ["足軽", src.drg > 0 ? "鉄騎" : "騎馬", "騎馬", "鉄砲", "足軽"];
    const u1A = Math.floor(src.ash / 2);
    const defaultCounts = [u1A, src.drg, src.cav, src.gun, Math.max(0, src.ash - u1A)];

    this.openSheet(
      `⚔ ${src.castle || src.name} - 出陣軍団編成 (最大5部隊)`,
      `
      <div id="march-res-preview"></div>

      <div class="form-block">
        <label>進軍先（隣接国）</label>
        <select id="march-dst" class="form-select full-w">
          ${targets
            .map((id) => {
              const dp = s.provinces[id];
              const dir = getAttackDirection(src, dp);
              return `<option value="${id}">${dp.castle || dp.name} (${dp.name}・${dp.owner}家 / 兵${getTotalSoldiers(dp)} / ${dir.name})</option>`;
            })
            .join("")}
        </select>
      </div>

      ${[0, 1, 2, 3, 4]
        .map(
          (i) => `
        <div class="unit-cfg-row">
          <span class="u-idx">${i === 0 ? "★本陣" : `第${i + 1}隊`}</span>
          <select id="m-lead-${i}" class="form-select sm-sel">
            ${src.officers
              .map(
                (o, idx) =>
                  `<option value="${this.escapeHtml(o)}" ${
                    idx === i % src.officers.length ? "selected" : ""
                  }>${o}</option>`
              )
              .join("")}
          </select>
          <select id="m-type-${i}" class="form-select xs-sel">
            ${["足軽", "騎馬", "鉄砲", "鉄騎"]
              .map((t) => `<option value="${t}" ${t === defaultTypes[i] ? "selected" : ""}>${t}</option>`)
              .join("")}
          </select>
          <input type="number" id="m-cnt-${i}" class="form-input xs-inp" min="0" value="${Math.max(
            0,
            defaultCounts[i]
          )}"/>
        </div>
      `
        )
        .join("")}

      <div class="inline-row mt-6">
        <div class="half-col">
          <label>💰 携帯金 (保有:${src.gold.toLocaleString()})</label>
          <input type="number" id="march-gold" class="form-input full-w" min="0" max="${src.gold}" value="${Math.floor(
      src.gold / 2
    )}"/>
        </div>
        <div class="half-col">
          <label>🌾 携帯米 (出撃兵以上 / 保有:${src.rice.toLocaleString()})</label>
          <input type="number" id="march-rice" class="form-input full-w" min="0" max="${src.rice}" value="${Math.floor(
      src.rice / 2
    )}"/>
        </div>
      </div>

      <button class="btn-danger full-w mt-8" id="btn-confirm-march">⚔ 出陣！</button>
      `
    );

    const preview = document.getElementById("march-res-preview");
    const btnMarch = document.getElementById("btn-confirm-march");
    const inpGold = document.getElementById("march-gold");
    const inpRice = document.getElementById("march-rice");

    const updateMarchPreview = () => {
      let reqAsh = 0, reqCav = 0, reqGun = 0, reqDrg = 0;
      for (let i = 0; i < 5; i++) {
        const t = document.getElementById(`m-type-${i}`).value;
        const c = Math.max(0, Number(document.getElementById(`m-cnt-${i}`).value) || 0);
        if (t === "足軽") reqAsh += c;
        else if (t === "騎馬") reqCav += c;
        else if (t === "鉄砲") reqGun += c;
        else if (t === "鉄騎") reqDrg += c;
      }
      const totOut = reqAsh + reqCav + reqGun + reqDrg;
      const totSrc = getTotalSoldiers(src);
      const staySoldiers = totSrc - totOut;
      const cg = Math.max(0, Number(inpGold.value) || 0);
      const cr = Math.max(0, Number(inpRice.value) || 0);

      const overTroop =
        reqAsh > src.ash || reqCav > src.cav || reqGun > src.gun || reqDrg > src.drg || staySoldiers < 1;
      const lackRice = cr < totOut || cr > src.rice;

      preview.innerHTML = this.buildResourceHeroHtml(
        `出撃兵数・携帯物資サマリー（留守居残存: ${staySoldiers}名）`,
        this.buildResCell("⚔ 総出撃兵数", `${totSrc}名`, `${totOut}名出陣`, `足${reqAsh}/${src.ash} 騎${reqCav}/${src.cav} 鉄${reqGun}/${src.gun} 騎鉄${reqDrg}/${src.drg}`, overTroop) +
          this.buildResCell("🌾 携帯兵糧", src.rice.toLocaleString(), (src.rice - cr).toLocaleString(), lackRice ? `要${totOut}石以上！` : `携帯 ${cr.toLocaleString()}石`, lackRice) +
          this.buildResCell("💰 携帯金", src.gold.toLocaleString(), (src.gold - cg).toLocaleString(), `携帯 ${cg.toLocaleString()}金`, cg > src.gold) +
          this.buildResCell("⚡ 消費AP", `${s.ap}`, `${s.ap - 1}`, "-1AP")
      );
      btnMarch.textContent = `⚔ 兵${totOut}名・米${cr.toLocaleString()}・金${cg.toLocaleString()}で出陣！(1AP)`;
    };

    for (let i = 0; i < 5; i++) {
      document.getElementById(`m-type-${i}`).addEventListener("change", updateMarchPreview);
      document.getElementById(`m-cnt-${i}`).addEventListener("input", updateMarchPreview);
    }
    inpGold.addEventListener("input", updateMarchPreview);
    inpRice.addEventListener("input", updateMarchPreview);
    updateMarchPreview();

    btnMarch.addEventListener("click", () => {
      const dstPid = Number(document.getElementById("march-dst").value);
      const cg = Number(inpGold.value);
      const cr = Number(inpRice.value);
      const configs = [0, 1, 2, 3, 4].map((i) => {
        const utype = document.getElementById(`m-type-${i}`).value;
        return {
          name: `第${i + 1}部隊(${utype})`,
          leader: document.getElementById(`m-lead-${i}`).value,
          type: utype,
          count: Number(document.getElementById(`m-cnt-${i}`).value),
          is_general: i === 0,
        };
      });

      const res = prepareMarch(s, s.selectedPid, dstPid, configs, cg, cr);
      if (!res.ok) return this.showToast(res.msg, true);

      this.closeSheet(true);
      if (res.mode === "reinforce") {
        this.renderAll();
        this.showAlertModal("配備完了", res.msg);
      } else {
        this.battle = createBattleState(s, {
          srcPid: res.srcPid,
          dstPid: res.targetPid,
          playerConfigs: res.unitConfigs,
          carGold: res.cg,
          carRice: res.cr,
          isPlayerDefender: false,
          marchingLeaders: res.marchingLeaders,
        });
        this.battlePreviewCell = null;
        this.renderAll();
        this.checkBattlePopupsAndAi();
      }
    });
  }

  // ----------------------------------------------------------
  // 防衛迎撃・5部隊編成シート
  // ----------------------------------------------------------
  openDefenseFormationSheet(ev) {
    const s = this.state;
    const base = s.provinces[ev.basePid];
    const target = s.provinces[ev.targetPid];
    const dir = getAttackDirection(base, target);
    const totEnemy = Object.values(ev.aiTroops).reduce((a, b) => a + b, 0);
    const cInfo = getCastleGradeInfo(target.defense, target.fort);

    const da = target.ash,
      dc = target.cav,
      dg = target.gun,
      dd = target.drg;
    const defaultTypes = [
      "足軽",
      dd > 0 ? "鉄騎" : "足軽",
      dc > 0 ? "騎馬" : "足軽",
      dg > 0 ? "鉄砲" : "足軽",
      "足軽",
    ];
    const u1Def = da >= 20 ? Math.floor(da / 2) : Math.max(da, dc, dg, dd);
    const defaultCounts = [u1Def, dd, dc, dg, Math.max(0, da - u1Def)];
    const defaultForms = ["方円", "魚鱗", "魚鱗", "鶴翼", "鶴翼"];
    const choices = target.officers.length > 0 ? target.officers : ["織田守備隊長"];

    this.openSheet(
      `🚨 【防衛迎撃戦】${target.castle || target.name}防衛 (${dir.name})`,
      `
      <div class="alert-banner">
        ${base.name}より ${base.owner}軍（${base.daimyo}）が侵攻！<br>
        敵軍勢: 計${totEnemy}名 (足${ev.aiTroops.ash}/騎${ev.aiTroops.cav}/鉄${ev.aiTroops.gun}/鉄騎${ev.aiTroops.drg})<br>
        🏯 ${cInfo.gradeName} (城壁${target.defense}/砦${target.fort}基 → 被害-${cInfo.cutPct}%軽減)
      </div>
      <div id="def-res-preview"></div>

      ${[0, 1, 2, 3, 4]
        .map(
          (i) => `
        <div class="unit-cfg-row">
          <span class="u-idx">${i === 0 ? "★本陣" : `第${i + 1}隊`}</span>
          <select id="d-lead-${i}" class="form-select sm-sel">
            ${choices
              .map(
                (o, idx) =>
                  `<option value="${this.escapeHtml(o)}" ${
                    idx === i % choices.length ? "selected" : ""
                  }>${o}</option>`
              )
              .join("")}
          </select>
          <select id="d-type-${i}" class="form-select xs-sel">
            ${["足軽", "騎馬", "鉄砲", "鉄騎"]
              .map((t) => `<option value="${t}" ${t === defaultTypes[i] ? "selected" : ""}>${t}</option>`)
              .join("")}
          </select>
          <select id="d-form-${i}" class="form-select xs-sel">
            ${["方円", "鶴翼", "魚鱗"]
              .map((fm) => `<option value="${fm}" ${fm === defaultForms[i] ? "selected" : ""}>${fm}</option>`)
              .join("")}
          </select>
          <input type="number" id="d-cnt-${i}" class="form-input xs-inp" min="0" value="${Math.max(
            0,
            defaultCounts[i]
          )}"/>
        </div>
      `
        )
        .join("")}

      <button class="btn-primary full-w mt-8" id="btn-confirm-def">🚩 戦場マップへ進み防衛布陣を指示！</button>
      `,
      true
    );

    const defPreview = document.getElementById("def-res-preview");
    const updateDefPreview = () => {
      let reqAsh = 0, reqCav = 0, reqGun = 0, reqDrg = 0;
      for (let i = 0; i < 5; i++) {
        const t = document.getElementById(`d-type-${i}`).value;
        const c = Math.max(0, Number(document.getElementById(`d-cnt-${i}`).value) || 0);
        if (t === "足軽") reqAsh += c;
        else if (t === "騎馬") reqCav += c;
        else if (t === "鉄砲") reqGun += c;
        else if (t === "鉄騎") reqDrg += c;
      }
      const over = reqAsh > da || reqCav > dc || reqGun > dg || reqDrg > dd;
      defPreview.innerHTML = this.buildResourceHeroHtml(
        "迎撃に投入する守備兵力（AP消費なし）",
        this.buildResCell("🛡 出陣合計", `${da + dc + dg + dd}名`, `${reqAsh + reqCav + reqGun + reqDrg}名`, `足${reqAsh}/${da} 騎${reqCav}/${dc} 鉄${reqGun}/${dg} 騎鉄${reqDrg}/${dd}`, over)
      );
    };
    for (let i = 0; i < 5; i++) {
      document.getElementById(`d-type-${i}`).addEventListener("change", updateDefPreview);
      document.getElementById(`d-cnt-${i}`).addEventListener("input", updateDefPreview);
    }
    updateDefPreview();

    document.getElementById("btn-confirm-def").addEventListener("click", () => {
      let reqAsh = 0,
        reqCav = 0,
        reqGun = 0,
        reqDrg = 0;
      const configs = [0, 1, 2, 3, 4].map((i) => {
        const utype = document.getElementById(`d-type-${i}`).value;
        const cnt = Number(document.getElementById(`d-cnt-${i}`).value);
        if (utype === "足軽") reqAsh += cnt;
        else if (utype === "騎馬") reqCav += cnt;
        else if (utype === "鉄砲") reqGun += cnt;
        else if (utype === "鉄騎") reqDrg += cnt;
        return {
          name: `第${i + 1}部隊(${utype})`,
          leader: document.getElementById(`d-lead-${i}`).value,
          type: utype,
          formation: document.getElementById(`d-form-${i}`).value,
          count: cnt,
          is_general: i === 0,
        };
      });

      if (
        configs[0].count <= 0 ||
        reqAsh > target.ash ||
        reqCav > target.cav ||
        reqGun > target.gun ||
        reqDrg > target.drg
      ) {
        this.showToast("第1部隊（本陣）の配置必須および保有兵数上限を確認してください。", true);
        return;
      }

      this.closeSheet(true);
      this.battle = createBattleState(s, {
        srcPid: ev.basePid,
        dstPid: ev.targetPid,
        playerConfigs: configs,
        isPlayerDefender: true,
        aiAtkTroops: ev.aiTroops,
        defenseContext: {
          ...ev,
          resAsh: target.ash - reqAsh,
          resCav: target.cav - reqCav,
          resGun: target.gun - reqGun,
          resDrg: target.drg - reqDrg,
        },
      });
      this.battlePreviewCell = null;
      this.renderAll();
    });
  }

  // ----------------------------------------------------------
  // 8x8 合戦画面レンダリング & 進行制御
  // ----------------------------------------------------------
  renderBattleView() {
    const b = this.battle;
    const s = this.state;
    const dst = s.provinces[b.dstPid];
    const cInfo = getCastleGradeInfo(dst.defense, dst.fort);
    const cur = getBattleCurrentUnit(b);
    const skill = cur ? getUnitTacticalSkill(s, cur) : null;
    const validTargets =
      !b.deploymentPhase && cur && cur.owner === "織田" && b.selectedAction
        ? getValidTargetsForAction(s, b, cur, b.selectedAction)
        : new Set();

    const pTot = b.playerUnits.filter((u) => u.alive).reduce((a, u) => a + u.count, 0);
    const eTot = b.enemyUnits.filter((u) => u.alive).reduce((a, u) => a + u.count, 0);

    const terrainMeta = {
      0: { label: "平地", cls: "t-plain" },
      1: { label: "森林", cls: "t-forest" },
      2: { label: "水域", cls: "t-water" },
      3: { label: cInfo.tileLabel, cls: "t-castle" },
      4: { label: "山岳", cls: "t-mountain" },
      5: { label: "大橋", cls: "t-bridge" },
      6: { label: "出丸砦", cls: "t-fort" },
    };

    let gridHtml = "";
    for (let y = 0; y < BATTLE_SIZE; y++) {
      for (let x = 0; x < BATTLE_SIZE; x++) {
        const tCode = b.terrain[y][x];
        const tInfo = terrainMeta[tCode];
        const u = findBattleUnitAt(b, y, x);
        const key = `${y},${x}`;
        const isDeployCell = b.deploymentPhase && b.deployableCells.includes(key);
        const isValidTarget = validTargets.has(key);
        const isActiveUnit = cur && u && cur.id === u.id && cur.owner === u.owner;
        const isPreviewSel =
          this.battlePreviewCell && this.battlePreviewCell.y === y && this.battlePreviewCell.x === x;

        let cellInner = `<span class="t-lbl">${isDeployCell ? "◎" : ""}${tInfo.label}</span>`;
        let unitCls = "";
        if (u) {
          unitCls = u.owner === "織田" ? "u-oda" : "u-enemy";
          const gen = u.is_general ? "★" : "";
          const fMark = u.confused ? "乱" : u.formation[0];
          cellInner = `
            <div class="u-name">${gen}${u.leader.slice(0, 3)}[${fMark}]</div>
            <div class="u-cnt">${u.type[0]}:${u.count}</div>
          `;
        }

        gridHtml += `
          <button class="b-cell ${tInfo.cls} ${unitCls} ${isActiveUnit ? "u-active" : ""} ${
          isValidTarget ? "target-hl" : ""
        } ${isPreviewSel ? "target-locked" : ""}" data-by="${y}" data-bx="${x}">
            ${cellInner}
          </button>
        `;
      }
    }

    let statusText = "";
    if (b.deploymentPhase) {
      statusText = `【防衛布陣】「${cur ? cur.leader : ""}」を配置する◎マスをタップ`;
    } else if (b.awaitingPlayer && cur) {
      if (this.battlePreviewCell) {
        const pv = this.battlePreviewCell.info;
        statusText = `🎯 ${pv.targetName} ${pv.matchupLabel} 予想損害:${pv.estDmg}人 ➔ もう一度タップで実行！`;
      } else if (b.selectedAction) {
        statusText = `【${b.selectedAction}】光っている目標マスをタップ！（騎＞鉄＞足＞騎）`;
      } else {
        statusText = `手番：${cur.leader}(${cur.type}) 戦術コマンドを選択`;
      }
    } else {
      statusText = `敵軍【${cur ? cur.leader : ""}】戦術行動中...`;
    }

    const activeUnitDetail = cur
      ? (() => {
          const st = getOffStat(s, cur.leader);
          return `${cur.name} <b>${cur.leader}</b> 統${st.統率}/武${st.武勇}/知${st.知略}/蛮${st.蛮勇} | 兵:<b>${cur.count}</b> | 陣:${cur.formation} | 士気:<b>${cur.morale}</b>`;
        })()
      : "";

    const canUseSkill =
      b.awaitingPlayer && cur && skill && cur.morale >= skill.costMorale;

    const container = document.getElementById("battle-view");
    container.innerHTML = `
      <div class="battle-top-bar">
        <div>
          <strong>${b.isPlayerDefender ? "【防衛戦】" : "【攻城戦】"}${dst.castle || dst.name}</strong>
          <small>[${b.atkDirName} / ${b.mapTypeName}]</small>
        </div>
        <div>第${b.roundNum}/${MAX_ROUNDS}刻 | 天候:<b>${b.weather}</b></div>
      </div>

      <div class="battle-sub-bar">
        <span>🏯${cInfo.gradeName} 城壁:${dst.defense} 砦:${dst.fort} (軽減-${cInfo.cutPct}%)</span>
        <span>織田:<b>${pTot}</b> vs 敵:<b>${eTot}</b></span>
      </div>

      <div class="battle-status-banner">${statusText}</div>

      <div class="battle-grid-wrap">
        <div class="battle-grid">${gridHtml}</div>
      </div>

      <div class="battle-unit-card">${activeUnitDetail}</div>

      <div class="battle-log-strip">${this.escapeHtml(b.battleLogs[0] || "")}</div>

      ${
        b.deploymentPhase
          ? `
        <div class="battle-deck">
          <div class="deploy-unit-strip">
            ${b.playerUnits
              .map(
                (u) => `
              <button class="dep-u-btn ${u.id === b.deploySelectedUnitId ? "active" : ""}" data-dep-uid="${u.id}">
                ${u.id}:${u.leader.slice(0, 3)}(${u.formation[0]})
              </button>
            `
              )
              .join("")}
          </div>
          <div class="inline-row">
            <button class="btn-secondary half-col" id="btn-dep-form">陣形変更 (魚鱗/鶴翼/方円)</button>
            <button class="btn-primary half-col" id="btn-dep-start">⚔ 布陣完了・開戦！</button>
          </div>
        </div>
      `
          : `
        <div class="battle-deck">
          <div class="b-cmd-grid">
            <button class="b-cmd ${b.selectedAction === "移動" ? "sel" : ""}" data-bact="移動" ${
              !b.awaitingPlayer ? "disabled" : ""
            }>1:移動</button>
            <button class="b-cmd ${b.selectedAction === "攻撃" ? "sel" : ""}" data-bact="攻撃" ${
              !b.awaitingPlayer ? "disabled" : ""
            }>2:攻撃</button>
            <button class="b-cmd ${b.selectedAction === "突撃" ? "sel" : ""}" data-bact="突撃" ${
              !b.awaitingPlayer || !cur || !["騎馬", "鉄騎"].includes(cur.type) ? "disabled" : ""
            }>3:突撃</button>
            <button class="b-cmd ${b.selectedAction === "射撃" ? "sel" : ""}" data-bact="射撃" ${
              !b.awaitingPlayer || !cur || !["鉄砲", "鉄騎"].includes(cur.type) ? "disabled" : ""
            }>4:射撃</button>
            <button class="b-cmd ${b.selectedAction === "火計" ? "sel" : ""}" data-bact="火計" ${
              !b.awaitingPlayer ? "disabled" : ""
            }>5:火計</button>
            <button class="b-cmd ${b.selectedAction === "同士討" ? "sel" : ""}" data-bact="同士討" ${
              !b.awaitingPlayer ? "disabled" : ""
            }>6:同士討</button>
            <button class="b-cmd b-skill ${b.selectedAction === "奥義" ? "sel" : ""}" id="btn-b-skill" ${
              !canUseSkill ? "disabled" : ""
            }>⚡${skill ? skill.name.slice(0, 4) : "奥義"}(士${skill ? skill.costMorale : 45})</button>
            <button class="b-cmd" id="btn-b-form" ${!b.awaitingPlayer ? "disabled" : ""}>陣形:${cur ? cur.formation : ""}</button>
            <button class="b-cmd" id="btn-b-wait" ${!b.awaitingPlayer ? "disabled" : ""}>鼓舞待機(+18)</button>
          </div>
          <button class="b-cmd b-retreat full-w" id="btn-b-retreat" ${!b.awaitingPlayer ? "disabled" : ""}>全軍退却</button>
        </div>
      `
      }
    `;

    container.querySelectorAll(".b-cell").forEach((cell) => {
      cell.addEventListener("click", () => {
        const y = Number(cell.dataset.by);
        const x = Number(cell.dataset.bx);

        if (
          !b.deploymentPhase &&
          b.awaitingPlayer &&
          cur &&
          ["攻撃", "突撃", "射撃", "奥義"].includes(b.selectedAction) &&
          validTargets.has(`${y},${x}`)
        ) {
          const target = findBattleUnitAt(b, y, x);
          if (
            target &&
            target.owner !== cur.owner &&
            (!this.battlePreviewCell || this.battlePreviewCell.y !== y || this.battlePreviewCell.x !== x)
          ) {
            const info = previewCombatEstimate(s, b, cur, target, b.selectedAction);
            this.battlePreviewCell = { y, x, info };
            this.renderAll();
            return;
          }
        }

        this.battlePreviewCell = null;
        const res = battleClickCell(s, b, y, x);
        if (!res.ok && res.msg) {
          this.showToast(res.msg, true);
          return;
        }
        this.renderAll();
        this.checkBattlePopupsAndAi();
      });
    });

    if (b.deploymentPhase) {
      container.querySelectorAll("[data-dep-uid]").forEach((btn) => {
        btn.addEventListener("click", () => {
          battleSelectDeployUnit(b, Number(btn.dataset.depUid));
          this.renderAll();
        });
      });
      document.getElementById("btn-dep-form").addEventListener("click", () => {
        battleCycleDeployFormation(b);
        this.renderAll();
      });
      document.getElementById("btn-dep-start").addEventListener("click", () => {
        battleStartFromDeployment(s, b);
        this.renderAll();
        this.checkBattlePopupsAndAi();
      });
    } else {
      container.querySelectorAll("[data-bact]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const act = btn.dataset.bact;
          this.battlePreviewCell = null;
          b.selectedAction = b.selectedAction === act ? null : act;
          this.renderAll();
        });
      });
      document.getElementById("btn-b-skill").addEventListener("click", () => {
        this.battlePreviewCell = null;
        if (skill && skill.range === 0) {
          const res = battleActivateSelfSkill(s, b);
          if (!res.ok && res.msg) this.showToast(res.msg, true);
          this.renderAll();
          this.checkBattlePopupsAndAi();
        } else {
          b.selectedAction = b.selectedAction === "奥義" ? null : "奥義";
          this.renderAll();
        }
      });
      document.getElementById("btn-b-form").addEventListener("click", () => {
        battleCycleFormation(b);
        this.renderAll();
      });
      document.getElementById("btn-b-wait").addEventListener("click", () => {
        this.battlePreviewCell = null;
        battleUnitWait(s, b);
        this.renderAll();
        this.checkBattlePopupsAndAi();
      });
      document.getElementById("btn-b-retreat").addEventListener("click", () => {
        this.battlePreviewCell = null;
        battleRetreat(s, b);
        this.renderAll();
        this.checkBattlePopupsAndAi();
      });
    }
  }

  checkBattlePopupsAndAi() {
    const b = this.battle;
    if (!b) return;

    if (b.lastPopup) {
      const pop = b.lastPopup;
      b.lastPopup = null;
      this.showAlertModal(pop.title, pop.body, () => {
        if (b.battleEnded) {
          this.concludeBattle();
        } else {
          this.checkBattlePopupsAndAi();
        }
      });
      return;
    }

    if (b.battleEnded) {
      this.concludeBattle();
      return;
    }

    if (b.awaitingAi) {
      clearTimeout(this.aiTimer);
      this.aiTimer = setTimeout(() => {
        if (!this.battle || !this.battle.awaitingAi) return;
        battleStepAiTurn(this.state, this.battle);
        this.renderAll();
        this.checkBattlePopupsAndAi();
      }, 380);
    }
  }

  concludeBattle() {
    const finishedBattle = this.battle;
    this.battle = null;
    this.battlePreviewCell = null;
    const outcome = applyBattleOutcomeToWorld(this.state, finishedBattle);
    this.renderAll();

    if (finishedBattle.isPlayerDefender) {
      const ctx = finishedBattle.defenseContext;
      if (outcome.report) ctx.aiReports.push(outcome.report);
      const nextStep = continueAiTurnLoop(
        this.state,
        ctx.remainingFactions,
        ctx.aiReports,
        ctx.monthlyReports
      );
      this.handleTurnStepResult(nextStep);
    } else if (outcome.postMsg) {
      this.showAlertModal(outcome.postTitle, outcome.postMsg);
    }
  }
}

window.addEventListener("DOMContentLoaded", () => {
  new NobunagaMobileApp();
});
