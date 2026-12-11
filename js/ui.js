// ============================================================
// 信長の野望 - 戦国群雄伝 天下創世×天道 スマホ縦画面UIコントローラ
// 『天下創世』4x4箱庭城下町・隣接ボーナス・天守増築・軍馬/鉄砲/大筒装備編成
// 『天道』全国1枚マップ上シームレス進軍・自動野戦・包囲攻城戦（完全放置観戦対応）
// ============================================================

import {
  MAP_WIDTH,
  MAP_HEIGHT,
  MAX_CASTLE,
  MAX_FORT,
  DAYS_PER_MONTH,
  CASTLE_TOWN_BUILDINGS,
  CASTLE_KEEP_TIERS,
  UNIT_CLASSES,
  COURT_RANKS,
  SHINSEI_POLICIES,
  COLOR_MAP,
  INITIAL_PROVINCES,
} from "./data.js";

import {
  getCastleKeepTier,
  isPlotUnlocked,
  ensureShinseiFields,
  createInitialState,
  calcTownGridOutput,
  cmdBuildOrUpgradePlot,
  cmdDemolishPlot,
  cmdUpgradeKeep,
  getOffStat,
  getOfficerRank,
  getPolicyLv,
  getTotalPolicyUpkeep,
  calcOdaPrestige,
  calcOdaMonthlyEstimates,
  getMaxMineLv,
  getMaxPortLv,
  getMaxKokudaka,
  getMaxTown,
  getMaxCulture,
  getTotalSoldiers,
  getBestPolOfficer,
  getCastleGradeInfo,
  getCurrentRankData,
  cmdAppointLord,
  cmdEnactPolicy,
  cmdRevokePolicy,
  cmdExecuteGushin,
  cmdRecruitTroops,
  cmdProduceEquipment,
  cmdTrain,
  cmdArms,
  cmdInvestLandTown,
  cmdInvestCulture,
  cmdFloodAndAlms,
  cmdRepairCastle,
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
  getUnitClassMeta,
  getArmyTotalSoldiers,
  getArmyMapCoords,
  dispatchArmyOnMap,
  cmdOrderArmyRetreat,
  stepCampaignDay,
  fastForwardToNextMonth,
} from "./engine.js";

import {
  saveGameSlot,
  loadGameSlot,
  getAllSaveSlots,
  exportSaveJson,
} from "./storage.js";

// ------------------------------------------------------------
// 16大名家 家紋（Kamon）SVGベクター描画
// ------------------------------------------------------------
function getClanKamonSvg(owner) {
  switch (owner) {
    case "織田":
      return `
        <g fill="#fff8e1" stroke="#0b2239" stroke-width="0.7">
          <circle cx="0" cy="-6.2" r="4.1"/><circle cx="5.9" cy="-1.9" r="4.1"/>
          <circle cx="3.6" cy="5.0" r="4.1"/><circle cx="-3.6" cy="5.0" r="4.1"/>
          <circle cx="-5.9" cy="-1.9" r="4.1"/>
          <circle cx="0" cy="0" r="3.4" fill="#ffd54f"/>
        </g>`;
    case "武田":
      return `
        <g fill="#fff8e1" stroke="#5d0c0c" stroke-width="0.6">
          <polygon points="0,-9 4.2,-4.6 0,-0.4 -4.2,-4.6"/>
          <polygon points="0,0.4 4.2,4.6 0,9 -4.2,4.6"/>
          <polygon points="-5.0,-4.3 -0.8,0 -5.0,4.3 -9.2,0"/>
          <polygon points="5.0,-4.3 9.2,0 5.0,4.3 0.8,0"/>
        </g>`;
    case "長尾":
      return `<text x="0" y="5" text-anchor="middle" font-size="14" font-weight="900" fill="#ffffff" font-family="serif">毘</text>`;
    case "北条":
      return `
        <g fill="#1e293b" stroke="#fff8e1" stroke-width="0.6">
          <polygon points="0,-9 4.6,-0.8 -4.6,-0.8"/>
          <polygon points="-4.8,0 -0.2,8 -9.4,8"/>
          <polygon points="4.8,0 9.4,8 0.2,8"/>
        </g>`;
    case "今川":
      return `
        <g fill="#fff8e1">
          <rect x="-8.5" y="-5.2" width="17" height="3.2" rx="1"/>
          <rect x="-8.5" y="2.0" width="17" height="3.2" rx="1"/>
        </g>`;
    case "松平":
      return `
        <g fill="#fff8e1" stroke="#0f3d1e" stroke-width="0.6">
          <circle cx="0" cy="-5.2" r="4.2"/>
          <circle cx="-4.8" cy="3.4" r="4.2"/>
          <circle cx="4.8" cy="3.4" r="4.2"/>
          <circle cx="0" cy="0.5" r="2.1" fill="#1b5e20"/>
        </g>`;
    case "本願寺":
      return `
        <g fill="#fff8e1">
          <path d="M 0,-8 C 5,-8 8,-3 7,3 C 5,7 2,8 0,4 C -2,8 -5,7 -7,3 C -8,-3 -5,-8 0,-8 Z" fill="none" stroke="#fff8e1" stroke-width="2.1"/>
          <circle cx="0" cy="0" r="2.8" fill="#ffd54f"/>
        </g>`;
    case "斎藤":
      return `
        <g fill="#fff8e1">
          <polygon points="0,-9 2.4,-2.6 9,-2.6 3.6,1.4 5.6,8 0,4.2 -5.6,8 -3.6,1.4 -9,-2.6 -2.4,-2.6"/>
          <circle cx="0" cy="0" r="2.2" fill="#5d4037"/>
        </g>`;
    case "浅井":
      return `
        <g fill="none" stroke="#fff8e1" stroke-width="1.8">
          <polygon points="0,-8.5 3.6,-6.5 3.6,-2.5 0,-0.5 -3.6,-2.5 -3.6,-6.5"/>
          <polygon points="-4.2,-0.2 -0.6,1.8 -0.6,5.8 -4.2,7.8 -7.8,5.8 -7.8,1.8"/>
          <polygon points="4.2,-0.2 7.8,1.8 7.8,5.8 4.2,7.8 0.6,5.8 0.6,1.8"/>
        </g>`;
    case "朝倉":
      return `
        <g fill="#fff8e1">
          <ellipse cx="0" cy="-5" rx="4.5" ry="3.2"/>
          <ellipse cx="-4.6" cy="3.5" rx="4.5" ry="3.2"/>
          <ellipse cx="4.6" cy="3.5" rx="4.5" ry="3.2"/>
        </g>`;
    case "足利":
      return `
        <g fill="none" stroke="#fff8e1" stroke-width="2.2">
          <circle cx="0" cy="0" r="8.2"/>
          <line x1="-6.8" y1="-2.4" x2="6.8" y2="-2.4"/>
          <line x1="-6.8" y1="2.4" x2="6.8" y2="2.4"/>
        </g>`;
    case "北畠":
      return `
        <g fill="#fff8e1">
          <polygon points="0,-9 8.5,0 0,9 -8.5,0"/>
          <polygon points="0,-4.5 4.2,0 0,4.5 -4.2,0" fill="#bf360c"/>
        </g>`;
    case "畠山":
      return `
        <g fill="#fff8e1">
          <rect x="-7.5" y="-5" width="15" height="3.2"/>
          <rect x="-7.5" y="1.8" width="15" height="3.2"/>
        </g>`;
    case "百地":
      return `
        <g fill="#fff8e1">
          <polygon points="0,-9 2.4,-2.4 9,0 2.4,2.4 0,9 -2.4,2.4 -9,0 -2.4,-2.4"/>
          <circle cx="0" cy="0" r="2.2" fill="#3e2723"/>
        </g>`;
    case "商人":
      return `
        <g fill="#1e293b" stroke="#fff8e1" stroke-width="0.9">
          <path d="M -5,-7 L 5,-7 C 3,-2 3,2 5,7 L -5,7 C -3,2 -3,-2 -5,-7 Z"/>
        </g>`;
    case "長野":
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
    this.offFilter = "oda";
    this.offSort = "統率";
    this.offQuery = "";
    this.gushinOpen = true;
    this.simTimer = null;

    this.mapCam = {
      cx: 600,
      cy: 525,
      zoom: 1.05,
    };

    this.bindGlobalEvents();
    this.renderAll();
    this.syncCampaignLoop();
  }

  migrateSaveState(st) {
    if (!st || !st.provinces) return st;
    for (const [pid, baseP] of Object.entries(INITIAL_PROVINCES)) {
      if (st.provinces[pid]) {
        st.provinces[pid].center = structuredClone(baseP.center);
        st.provinces[pid].poly = structuredClone(baseP.poly);
        st.provinces[pid].castle = baseP.castle;
      }
    }
    return ensureShinseiFields(st);
  }

  loadInitialOrAutosave() {
    const auto = loadGameSlot("auto");
    if (auto && auto.state && auto.state.provinces) {
      return this.migrateSaveState(auto.state);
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
      this.triggerFastForwardMonth();
    });

    document.getElementById("btn-system-menu").addEventListener("click", () => {
      this.openSystemSheet();
    });

    document.getElementById("sheet-backdrop").addEventListener("click", () => {
      if (!this.sheetLocked) this.closeSheet();
    });

    document.getElementById("sheet-close-btn").addEventListener("click", () => {
      if (!this.sheetLocked) this.closeSheet();
    });
  }

  // ----------------------------------------------------------
  // 『天道』リアルタイム全国マップ進行ループ
  // ----------------------------------------------------------
  syncCampaignLoop() {
    clearInterval(this.simTimer);
    this.simTimer = null;
    const s = this.state;
    if (s.gameOver || s.simPaused) return;

    const intervalMs = s.simSpeed === 2 ? 320 : 680;
    this.simTimer = setInterval(() => {
      if (this.state.gameOver || this.state.simPaused) {
        clearInterval(this.simTimer);
        this.simTimer = null;
        return;
      }
      const res = stepCampaignDay(this.state);
      this.renderAll();
      if (res.monthEnded) {
        saveGameSlot("auto", this.state);
        if (res.summary && res.summary.length > 0) {
          this.showToast(res.summary[0]);
        }
      }
      if (this.state.gameOver) {
        this.handleGameOverState();
      }
    }, intervalMs);
  }

  triggerFastForwardMonth() {
    this.state.simPaused = true;
    this.syncCampaignLoop();
    const res = fastForwardToNextMonth(this.state);
    saveGameSlot("auto", this.state);
    this.renderAll();

    if (this.state.gameOver) {
      this.handleGameOverState();
      return;
    }
    if (res.summary && res.summary.length > 0) {
      this.showAlertModal(`${this.state.year}年${this.state.month}月 収支・情勢報告`, res.summary.join("\n"));
    } else {
      this.showToast(`${this.state.year}年${this.state.month}月へ進行（軍馬・鉄砲・大筒を生産完了）`);
    }
  }

  handleGameOverState() {
    this.state.simPaused = true;
    this.syncCampaignLoop();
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
    } else if (this.state.gameOver === "defeat") {
      this.showAlertModal(
        "織田家滅亡",
        "無念… すべての織田領国が陥落し、織田家は滅亡しました。",
        () => {
          this.state = createInitialState();
          saveGameSlot("auto", this.state);
          this.renderAll();
        }
      );
    }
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

  renderAll() {
    this.renderHeader();
    this.renderTabs();
    const container = document.getElementById("strategy-view");
    if (this.activeTab === "map") {
      this.renderMapTab(container);
    } else if (this.activeTab === "town") {
      this.renderTownTab(container);
    } else if (this.activeTab === "officers") {
      this.renderOfficersTab(container);
    } else if (this.activeTab === "factions") {
      this.renderFactionsTab(container);
    } else if (this.activeTab === "turn") {
      this.renderTurnTab(container);
    }
  }

  renderHeader() {
    const s = this.state;
    const st = s.daimyoStats["織田"];
    const odaLands = Object.values(s.provinces).filter((p) => p.owner === "織田");
    const totalGold = odaLands.reduce((a, p) => a + p.gold, 0);
    const totalRice = odaLands.reduce((a, p) => a + p.rice, 0);
    const est = calcOdaMonthlyEstimates(s);
    const prestige = calcOdaPrestige(s);

    document.getElementById("hdr-date").textContent = `${s.year}年 ${s.month}月 ${s.day || 1}日`;
    document.getElementById("hdr-treasury").textContent = `💰${totalGold.toLocaleString()}(${
      est.netGold >= 0 ? "+" : ""
    }${est.netGold}/月) 🌾${totalRice.toLocaleString()}`;
    document.getElementById("hdr-daimyo").textContent = `🌸${st.名前}`;
    document.getElementById("hdr-prestige").textContent = `👑威信 ${prestige}`;
    document.getElementById("hdr-ap").textContent = `🔨労力 ${s.ap}/${s.maxAp || s.ap}`;
  }

  renderTabs() {
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === this.activeTab);
    });
  }

  // ----------------------------------------------------------
  // タブ1: 『天道』全国1枚マップ上シームレス進軍＆自動合戦ビュー
  // ----------------------------------------------------------
  renderMapTab(container) {
    const s = this.state;
    const p = s.provinces[s.selectedPid];
    const isOda = p.owner === "織田";
    const keepTier = getCastleKeepTier(p);
    const cInfo = getCastleGradeInfo(p.defense, p.fort);
    const lordName = p.lord || p.officers[0] || p.daimyo;
    const lordRank = getOfficerRank(s, lordName);
    const tOut = calcTownGridOutput(s, p);

    const gushinList = s.gushin || [];
    const tickers = (s.tickerEvents || []).slice(0, 2);
    const activeArmies = s.armies || [];

    container.innerHTML = `
      <div class="map-stage">
        <!-- 左上フローティング：具申（Gushin）パネル -->
        <div class="gushin-dock">
          <button class="gushin-toggle-bar" id="btn-toggle-gushin">
            <span>📜 具申 (${gushinList.length})</span>
            <span>${this.gushinOpen ? "▾" : "▸"}</span>
          </button>
          ${
            this.gushinOpen
              ? `
            <div class="gushin-list">
              ${
                gushinList.length > 0
                  ? gushinList
                      .map(
                        (g) => `
                  <button class="gushin-item-btn" data-gid="${this.escapeHtml(g.id)}">
                    <span class="g-ico">${g.icon}</span>
                    <span class="g-txt"><b>${g.shortLabel}</b><small>${g.officer.slice(0, 4)}</small></span>
                  </button>
                `
                      )
                      .join("")
                  : `<div class="gushin-empty">今月の具申済</div>`
              }
            </div>
          `
              : ""
          }
        </div>

        <!-- 右上フローティング：『天道』リアルタイム時間進行（進行/停止/2x）＋ズーム -->
        <div class="map-float-right">
          <div class="time-ctrl-row">
            <button class="time-btn ${!s.simPaused ? "running" : "paused"}" id="btn-sim-toggle">
              ${s.simPaused ? "▶ 進行" : "⏸ 停止"}
            </button>
            <button class="time-btn speed-btn" id="btn-sim-speed">${s.simSpeed}x</button>
          </div>
          <div class="seg-group glass-bar mini-seg">
            <button class="seg-btn ${s.mapViewMode === "military" ? "active" : ""}" data-mmode="military">兵</button>
            <button class="seg-btn ${s.mapViewMode === "economy" ? "active" : ""}" data-mmode="economy">経</button>
            <button class="seg-btn ${s.mapViewMode === "defense" ? "active" : ""}" data-mmode="defense">城</button>
          </div>
          <div class="zoom-stack">
            <button class="map-ctrl-btn" id="btn-zoom-in" title="拡大">＋</button>
            <button class="map-ctrl-btn" id="btn-zoom-out" title="縮小">－</button>
            <button class="map-ctrl-btn" id="btn-zoom-focus" title="選択城へ注目">🎯</button>
            <button class="map-ctrl-btn" id="btn-zoom-reset" title="全体表示">全</button>
          </div>
        </div>

        <!-- 3D立体日本列島マップ＋リアルタイム軍団進軍・野戦・攻城 -->
        <div class="map-viewport" id="map-viewport">
          ${this.buildJapanSvgMap()}
        </div>

        ${
          s.mapCutin
            ? `
          <div class="map-cutin-box">
            <div class="mc-title">${this.escapeHtml(s.mapCutin.title)}</div>
            <div class="mc-sub">${this.escapeHtml(s.mapCutin.subtitle)}</div>
          </div>
        `
            : ""
        }

        <!-- 右下フローティング：戦国速報ティッカー -->
        <div class="ticker-dock">
          ${tickers
            .map(
              (tk) => `<div class="ticker-line"><span>${tk.icon}</span> ${this.escapeHtml(tk.text)}</div>`
            )
            .join("")}
        </div>
      </div>

      <div class="prov-detail-card">
        <div class="prov-header-row">
          <div class="prov-title-wrap">
            <span class="prov-badge" style="background:${COLOR_MAP[p.owner] || "#ccc"}">${p.owner}家</span>
            <strong class="prov-title">${p.castle || p.name}</strong>
            <span class="keep-chip">${keepTier.name}</span>
          </div>
          <div class="prov-nav-btns">
            <button class="mini-nav-btn" id="btn-prev-prov">◀</button>
            <button class="mini-nav-btn" id="btn-next-prov">▶</button>
          </div>
        </div>

        <!-- 知行＆箱庭生産サマリーバー -->
        <div class="chigyo-strip">
          <span>👤城主: <b>${lordName}</b><em class="rank-chip">${lordRank.name}</em></span>
          <span>掌握 <b>${p.control ?? 65}%</b></span>
          <span>進軍中軍団: <b>${activeArmies.length}</b></span>
        </div>

        <div class="stat-grid-3">
          <div class="stat-cell"><span>人口 / 治水</span><b>${p.pop.toLocaleString()}</b><small>治水${p.flood} / 民忠${p.loyalty}</small></div>
          <div class="stat-cell"><span>石高 / 商業</span><b>${p.kokudaka}/${p.town}</b><small>上限${getMaxKokudaka(p)}/${getMaxTown(p)}</small></div>
          <div class="stat-cell"><span>城壁 / 文化</span><b>${cInfo.tileLabel}${p.defense}</b><small>被害-${cInfo.cutPct}% / 文${p.culture}</small></div>
          <div class="stat-cell highlight-stock"><span>💰 国庫金</span><b>${p.gold.toLocaleString()}</b><small>金${p.mine} 港${p.port}</small></div>
          <div class="stat-cell highlight-stock"><span>🌾 兵糧</span><b>${p.rice.toLocaleString()}</b><small>${s.merchantPresent ? `相場${s.riceRate.toFixed(1)}` : "商人不在"}</small></div>
          <div class="stat-cell highlight-troop"><span>⚔ 兵士</span><b>${getTotalSoldiers(p).toLocaleString()}</b><small>練${p.tr} / 武${p.ar}</small></div>
        </div>

        <!-- 『天下創世』装備在庫バー（軍馬・鉄砲・大筒） -->
        <div class="equip-bar">
          <span>🐎軍馬: <b>${(p.horses || 0).toLocaleString()}</b><small>(+${tOut.horsesPerMonth}/月)</small></span>
          <span>🔫鉄砲: <b>${(p.guns || 0).toLocaleString()}</b><small>(+${tOut.gunsPerMonth}/月)</small></span>
          <span>💣大筒: <b>${(p.cannons || 0).toLocaleString()}</b><small>(+${tOut.cannonsPerMonth}/月)</small></span>
        </div>

        <div class="cmd-grid">
          <button class="cmd-btn cmd-war" id="cmd-march" ${!isOda ? "disabled" : ""}>⚔ 軍団出陣</button>
          <button class="cmd-btn cmd-chigyo" id="cmd-town" ${!isOda ? "disabled" : ""}>🏘 城下町箱庭</button>
          <button class="cmd-btn cmd-mil" id="cmd-mil" ${!isOda ? "disabled" : ""}>🛡 募兵・装備</button>
          <button class="cmd-btn cmd-pol" id="cmd-policy">📜 政策評定</button>
          <button class="cmd-btn cmd-dom" id="cmd-dom" ${!isOda ? "disabled" : ""}>🌾 開墾・商文</button>
          <button class="cmd-btn cmd-dom" id="cmd-flood" ${!isOda ? "disabled" : ""}>💧 治水・施し</button>
          <button class="cmd-btn cmd-bld" id="cmd-res" ${!isOda || (p.mine === 0 && p.port === 0) ? "disabled" : ""}>⛏ 金山・港湾</button>
          <button class="cmd-btn cmd-hr" id="cmd-hr" ${!isOda ? "disabled" : ""}>👤 登用・異動</button>
          <button class="cmd-btn cmd-dip" id="cmd-dip">👑 外交・朝廷</button>
          <button class="cmd-btn cmd-nin" id="cmd-nin" ${isOda ? "disabled" : ""}>🥷 諜報調略</button>
          <button class="cmd-btn cmd-mer" id="cmd-mer" ${!isOda || !s.merchantPresent ? "disabled" : ""}>⚖ 商人取引</button>
          <button class="cmd-btn cmd-trn" id="cmd-trn" ${!isOda ? "disabled" : ""}>📦 物資輸送</button>
        </div>
      </div>
    `;

    // 時間進行トグル＆速度
    document.getElementById("btn-sim-toggle").addEventListener("click", () => {
      s.simPaused = !s.simPaused;
      this.renderAll();
      this.syncCampaignLoop();
    });
    document.getElementById("btn-sim-speed").addEventListener("click", () => {
      s.simSpeed = s.simSpeed === 1 ? 2 : 1;
      this.renderAll();
      this.syncCampaignLoop();
    });

    // 具申パネル
    document.getElementById("btn-toggle-gushin").addEventListener("click", () => {
      this.gushinOpen = !this.gushinOpen;
      this.renderAll();
    });
    container.querySelectorAll("[data-gid]").forEach((btn) => {
      btn.addEventListener("click", () => this.openGushinDetailSheet(btn.dataset.gid));
    });

    // マップモード切替
    container.querySelectorAll("[data-mmode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        s.mapViewMode = btn.dataset.mmode;
        this.renderAll();
      });
    });

    // カメラズーム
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

    this.bindMapPanZoom();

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
    document.getElementById("cmd-town").addEventListener("click", () => {
      this.activeTab = "town";
      this.renderAll();
    });
    document.getElementById("cmd-mil").addEventListener("click", () => this.openMilitarySheet());
    document.getElementById("cmd-policy").addEventListener("click", () => this.openPolicySheet());
    document.getElementById("cmd-dom").addEventListener("click", () => this.openCultivateSheet());
    document.getElementById("cmd-flood").addEventListener("click", () => this.openFloodSheet());
    document.getElementById("cmd-res").addEventListener("click", () => this.openResourceSheet());
    document.getElementById("cmd-hr").addEventListener("click", () => this.openHrSheet());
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

    const handleTapTarget = (target) => {
      const armyNode = target?.closest?.("[data-army-id]");
      if (armyNode) {
        this.openArmyInspectSheet(Number(armyNode.dataset.armyId));
        return;
      }
      const provNode = target?.closest?.("[data-pid]");
      if (provNode) {
        this.state.selectedPid = Number(provNode.dataset.pid);
        this.renderAll();
      }
    };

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
        handleTapTarget(e.target);
      }
      if (e.touches.length === 0) {
        dragging = false;
        pinchStartDist = 0;
      }
    });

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
        handleTapTarget(e.target);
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
          <feGaussianBlur stdDeviation="4.8" result="blur"/>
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

    svg += `<image href="./assets/japan_relief.jpg" x="0" y="0" width="${MAP_WIDTH}" height="${MAP_HEIGHT}" preserveAspectRatio="none"/>`;

    // 領土透過ティント＋発光勢力境界
    for (const [pidStr, p] of Object.entries(provs)) {
      const pid = Number(pidStr);
      const col = COLOR_MAP[p.owner] || "#90CAF9";
      const isSel = pid === s.selectedPid;
      const pts = p.poly.map((pt) => pt.join(",")).join(" ");
      svg += `<polygon points="${pts}" fill="${col}" fill-opacity="${
        isSel ? 0.27 : 0.13
      }" stroke="${isSel ? "#FFF59D" : col}" stroke-width="${
        isSel ? 5.6 : 3.4
      }" stroke-opacity="${isSel ? 0.98 : 0.86}" stroke-linejoin="round" filter="${
        isSel || p.owner === "織田" ? "url(#borderGlow)" : ""
      }" data-pid="${pid}" class="map-poly"/>`;
    }

    // 街道ネットワーク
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

    // 城・家紋メダル＆天守冠
    for (const [pidStr, p] of Object.entries(provs)) {
      const pid = Number(pidStr);
      const [cx, cy] = p.center;
      const col = COLOR_MAP[p.owner] || "#90CAF9";
      const isSel = pid === s.selectedPid;
      const isBesieged = (s.armies || []).some((a) => a.dstPid === pid && a.status === "besieging");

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
      if (isBesieged) {
        svg += `<circle cx="0" cy="0" r="32" fill="rgba(239,68,68,0.22)" stroke="#ef4444" stroke-width="3.5" stroke-dasharray="6,4"/>`;
      } else if (isSel) {
        svg += `<circle cx="0" cy="0" r="27" fill="none" stroke="#fde047" stroke-width="3.2" stroke-dasharray="7,4" opacity="0.95"/>`;
      }
      if (p.defense >= 260) {
        svg += `<path d="M -9,-19 L 9,-19 L 6,-26 L -6,-26 Z M -5,-26 L 5,-26 L 3,-31 L -3,-31 Z" fill="#fef08a" stroke="#1e1b18" stroke-width="1.2"/>`;
      }
      svg += `<g filter="url(#pinShadow)">`;
      svg += `<circle cx="0" cy="0" r="19" fill="url(#goldRim)"/>`;
      svg += `<circle cx="0" cy="0" r="15.8" fill="${col}" stroke="#1a1410" stroke-width="1.4"/>`;
      svg += getClanKamonSvg(p.owner);
      svg += `</g>`;

      if (s.alliances.includes(p.owner)) {
        svg += `<circle cx="15" cy="-14" r="6.5" fill="#059669" stroke="#ecfdf5" stroke-width="1.2"/>`;
        svg += `<text x="15" y="-11" text-anchor="middle" font-size="8.5" font-weight="900" fill="#ffffff">盟</text>`;
      }

      svg += `<rect x="-36" y="20" width="72" height="25" rx="4" fill="#10151c" fill-opacity="0.88" stroke="${
        isSel ? "#fde047" : "#64748b"
      }" stroke-width="${isSel ? 1.8 : 0.9}"/>`;
      svg += `<text x="0" y="31.5" text-anchor="middle" font-size="11.5" font-weight="800" fill="#ffffff">${p.name}</text>`;
      svg += `<text x="0" y="42.5" text-anchor="middle" font-size="10" font-weight="700" fill="${subCol}">${subTxt}</text>`;
      svg += `</g>`;
    }

    // ----------------------------------------------------------
    // 『天道』全国マップ上の進軍軍団コマ（街道移動・野戦激突・包囲戦）
    // ----------------------------------------------------------
    for (const army of s.armies || []) {
      const tot = getArmyTotalSoldiers(army);
      if (tot <= 0) continue;
      const [ax, ay] = getArmyMapCoords(s, army);
      const col = COLOR_MAP[army.owner] || "#38bdf8";
      const leaderName = army.units[0]?.leader || army.owner;
      const statusBadge =
        army.status === "fighting_field"
          ? "⚔激突"
          : army.status === "besieging"
          ? "🔥包囲"
          : army.status === "retreating"
          ? "↩帰還"
          : "🚩進軍";

      svg += `<g data-army-id="${army.id}" class="map-node" transform="translate(${ax.toFixed(1)}, ${ay.toFixed(
        1
      )})" filter="url(#pinShadow)">`;
      if (army.status === "fighting_field") {
        svg += `<circle cx="0" cy="0" r="22" fill="rgba(250,204,21,0.3)" stroke="#facc15" stroke-width="2.5"/>`;
      }
      // 軍団旗印（盾型バッジ）
      svg += `<rect x="-24" y="-16" width="48" height="28" rx="6" fill="${col}" stroke="#fef08a" stroke-width="2"/>`;
      svg += `<text x="0" y="-4" text-anchor="middle" font-size="9.5" font-weight="900" fill="#ffffff" stroke="#000" stroke-width="0.4">${statusBadge}</text>`;
      svg += `<text x="0" y="8" text-anchor="middle" font-size="10.5" font-weight="900" fill="#fef08a">${tot}</text>`;
      svg += `<rect x="-26" y="13" width="52" height="13" rx="3" fill="#090d16" fill-opacity="0.88"/>`;
      svg += `<text x="0" y="22.5" text-anchor="middle" font-size="9" font-weight="800" fill="#f8fafc">${leaderName.slice(
        0,
        4
      )}</text>`;
      svg += `</g>`;
    }

    // フローティングダメージ・戦果表示
    for (const fx of s.mapFx || []) {
      svg += `<g transform="translate(${fx.x.toFixed(1)}, ${fx.y.toFixed(1)})" pointer-events="none">`;
      svg += `<rect x="-58" y="-14" width="116" height="22" rx="6" fill="#090d16" fill-opacity="0.9" stroke="${fx.color}" stroke-width="1.6"/>`;
      svg += `<text x="0" y="1" text-anchor="middle" font-size="11.5" font-weight="900" fill="${fx.color}">${this.escapeHtml(
        fx.text
      )}</text>`;
      svg += `</g>`;
    }

    svg += `</svg>`;
    return svg;
  }

  // ----------------------------------------------------------
  // 進軍中軍団のインスペクト＆帰還指示シート
  // ----------------------------------------------------------
  openArmyInspectSheet(armyId) {
    const s = this.state;
    const army = (s.armies || []).find((a) => a.id === armyId);
    if (!army) return;
    const srcP = s.provinces[army.srcPid];
    const dstP = s.provinces[army.dstPid];
    const isOda = army.owner === "織田";
    const statusLabel =
      army.status === "fighting_field"
        ? "⚔ 街道野戦中（自動交戦）"
        : army.status === "besieging"
        ? "🔥 城郭包囲・攻城中（自動攻撃）"
        : army.status === "retreating"
        ? "↩ 自領へ帰還中"
        : `🚩 進軍中 (${Math.round((army.progress || 0) * 100)}%)`;

    this.openSheet(
      `🚩 ${army.owner}軍団（総大将:${army.units[0]?.leader}）`,
      `
      <div class="sheet-note">
        <b>行動状況:</b> ${statusLabel}<br>
        <b>進軍経路:</b> ${srcP?.castle || srcP?.name} ➔ ${dstP?.castle || dstP?.name}<br>
        <b>携帯物資:</b> 🌾兵糧 ${(army.carRice || 0).toLocaleString()}石 / 💰金 ${(army.carGold || 0).toLocaleString()}
      </div>
      <div class="fac-list">
        ${army.units
          .map((u) => {
            const meta = getUnitClassMeta(u.unitClass);
            return `
            <div class="slot-card">
              <div>
                <strong>${meta.icon} ${u.leader}（${u.unitClass}）</strong>
                <div class="small-note">装備: 🐎${u.horses || 0} 🔫${u.guns || 0} 💣${u.cannons || 0}</div>
              </div>
              <span class="pill-stat">兵 ${u.count.toLocaleString()}</span>
            </div>
          `;
          })
          .join("")}
      </div>
      ${
        isOda && army.status !== "retreating"
          ? `<button class="btn-danger full-w mt-6" id="btn-army-retreat">↩ この軍団に帰還命令を出す</button>`
          : ""
      }
      `
    );

    const retBtn = document.getElementById("btn-army-retreat");
    if (retBtn) {
      retBtn.addEventListener("click", () => {
        const res = cmdOrderArmyRetreat(s, army.id);
        if (!res.ok) return this.showToast(res.msg, true);
        this.closeSheet(true);
        this.renderAll();
        this.showToast(res.msg);
      });
    }
  }

  // ----------------------------------------------------------
  // タブ2: 『天下創世』4x4 箱庭城下町建設＆天守増築ビュー
  // ----------------------------------------------------------
  renderTownTab(container) {
    const s = this.state;
    const p = s.provinces[s.selectedPid];
    const isOda = p.owner === "織田";
    const keepTier = getCastleKeepTier(p);
    const tOut = calcTownGridOutput(s, p);

    let gridCellsHtml = "";
    for (let idx = 0; idx < 16; idx++) {
      const unlocked = isPlotUnlocked(p, idx);
      const cell = tOut.cellDetails[idx];

      if (!unlocked) {
        gridCellsHtml += `
          <div class="town-plot locked">
            <span class="tp-lock">🔒</span>
            <small>要天守増築</small>
          </div>
        `;
      } else if (!cell) {
        gridCellsHtml += `
          <button class="town-plot empty" data-plot-idx="${idx}" ${!isOda ? "disabled" : ""}>
            <span class="tp-plus">＋</span>
            <small>区画建設</small>
          </button>
        `;
      } else {
        gridCellsHtml += `
          <button class="town-plot built ${cell.adjMatches > 0 ? "synergy" : ""}" data-plot-idx="${idx}" ${
          !isOda ? "disabled" : ""
        }>
            <div class="tp-top">
              <span class="tp-ico">${cell.meta.icon}</span>
              <span class="tp-lv">Lv.${cell.lv}</span>
            </div>
            <div class="tp-name">${cell.meta.name}</div>
            ${
              cell.adjMatches > 0
                ? `<div class="tp-syn">✨連係+${cell.synPct}%</div>`
                : `<div class="tp-sub">単体稼働</div>`
            }
          </button>
        `;
      }
    }

    container.innerHTML = `
      <div class="town-view-wrap">
        <div class="prov-header-row">
          <div class="prov-title-wrap">
            <span class="prov-badge" style="background:${COLOR_MAP[p.owner] || "#ccc"}">${p.owner}家</span>
            <strong class="prov-title">${p.castle || p.name} 城下町</strong>
            <span class="keep-chip">${keepTier.name} (${keepTier.slots}/16区画)</span>
          </div>
          <div class="prov-nav-btns">
            <button class="mini-nav-btn" id="btn-town-prev">◀</button>
            <button class="mini-nav-btn" id="btn-town-next">▶</button>
          </div>
        </div>

        <!-- 天守増築＆城主任命バー -->
        <div class="keep-upgrade-bar">
          <div>
            <b>城壁:${p.defense}/${p.max_def}</b> | 城主:<b>${p.lord || p.officers[0]}</b>
            <div class="small-note">保有金: <b>${p.gold.toLocaleString()}</b> | 労力: <b>${s.ap}/${s.maxAp || s.ap}</b></div>
          </div>
          <div class="inline-row">
            <button class="btn-sm btn-secondary" id="btn-town-lord" ${!isOda ? "disabled" : ""}>👤城主</button>
            <button class="btn-sm btn-primary" id="btn-town-keep-upg" ${
              !isOda || keepTier.tier >= 4 || p.gold < keepTier.upgCost || s.ap <= 0 ? "disabled" : ""
            }>${keepTier.tier >= 4 ? "巨城天守済" : `🏯天守増築(金${keepTier.upgCost})`}</button>
          </div>
        </div>

        <!-- 城下町月次生産サマリー -->
        <div class="town-prod-strip">
          <span>💰金+${tOut.goldIncome}/月</span>
          <span>🌾収穫+${tOut.riceHarvestBonus}</span>
          <span>🐎軍馬+${tOut.horsesPerMonth}/月</span>
          <span>🔫鉄砲+${tOut.gunsPerMonth}/月</span>
          <span>💣大筒+${tOut.cannonsPerMonth}/月</span>
          <span>⚔募兵+${tOut.autoRecruitPerMonth}/月</span>
        </div>

        <!-- 4x4 箱庭城下町グリッド -->
        <div class="town-grid-4x4">
          ${gridCellsHtml}
        </div>

        <div class="sheet-note">
          <b>💡『天下創世』隣接ボーナス:</b> 同じ施設や相性の良い施設（水田×水田、町並×町並、鍛冶屋×町並、牧場×水田、兵舎×鍛冶/牧場）を上下左右に並べて配置すると生産効率が大幅アップします！
        </div>
      </div>
    `;

    document.getElementById("btn-town-prev").addEventListener("click", () => {
      s.selectedPid = s.selectedPid <= 1 ? 20 : s.selectedPid - 1;
      this.renderAll();
    });
    document.getElementById("btn-town-next").addEventListener("click", () => {
      s.selectedPid = s.selectedPid >= 20 ? 1 : s.selectedPid + 1;
      this.renderAll();
    });

    document.getElementById("btn-town-lord").addEventListener("click", () => {
      this.openAppointLordSheet();
    });

    document.getElementById("btn-town-keep-upg").addEventListener("click", () => {
      const res = cmdUpgradeKeep(s, s.selectedPid);
      if (!res.ok) return this.showToast(res.msg, true);
      this.renderAll();
      this.showToast(res.msg);
    });

    container.querySelectorAll("[data-plot-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.openPlotBuildSheet(Number(btn.dataset.plotIdx));
      });
    });
  }

  openAppointLordSheet() {
    const s = this.state;
    const p = s.provinces[s.selectedPid];
    this.openSheet(
      `👤 ${p.castle || p.name} - 城主任命（労力0）`,
      `
      <div class="sheet-note">城主を任命すると、毎月末に政道・身分に応じた自主内政を自動実行します。</div>
      <div class="fac-list">
        ${p.officers
          .map((o) => {
            const st = getOffStat(s, o);
            const rk = getOfficerRank(s, o);
            const isCur = p.lord === o;
            return `
            <div class="slot-card">
              <div>
                <strong>${o}</strong> <span class="rank-chip">${rk.name}</span>
                <div class="small-note">政道:${st.政道} / 統率:${st.統率} / 武勇:${st.武勇} / 知略:${st.知略}</div>
              </div>
              <button class="btn-sm btn-save" data-set-lord="${this.escapeHtml(o)}" ${
              isCur ? "disabled" : ""
            }>${isCur ? "現城主" : "任命"}</button>
            </div>
          `;
          })
          .join("")}
      </div>
      `
    );

    document.querySelectorAll("[data-set-lord]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const res = cmdAppointLord(s, s.selectedPid, btn.dataset.setLord);
        if (!res.ok) return this.showToast(res.msg, true);
        this.closeSheet(true);
        this.renderAll();
        this.showToast(res.msg);
      });
    });
  }

  openPlotBuildSheet(slotIdx) {
    const s = this.state;
    const p = s.provinces[s.selectedPid];
    const existing = p.townGrid[slotIdx];

    if (existing) {
      const bDef = CASTLE_TOWN_BUILDINGS.find((b) => b.id === existing.type);
      const maxed = existing.lv >= bDef.maxLv;
      const upgCost = Math.floor(bDef.costGold * (1 + existing.lv * 0.5));
      this.openSheet(
        `${bDef.icon} 区画#${slotIdx + 1}：${bDef.name} Lv.${existing.lv}`,
        `
        <div class="sheet-note">
          <b>施設効果:</b> ${bDef.desc}<br>
          <b>隣接ボーナス:</b> ${bDef.adjLabel}
        </div>
        <button class="btn-primary full-w" id="btn-upg-plot" ${
          maxed || p.gold < upgCost || s.ap <= 0 ? "disabled" : ""
        }>${maxed ? "最大Lv.3到達" : `⬆ Lv.${existing.lv + 1}へ増築 (金${upgCost}・労力1)`}</button>
        <button class="btn-danger full-w mt-6" id="btn-del-plot">🗑 更地に戻す（労力消費なし）</button>
        `
      );

      document.getElementById("btn-upg-plot").addEventListener("click", () => {
        const res = cmdBuildOrUpgradePlot(s, s.selectedPid, slotIdx, existing.type);
        if (!res.ok) return this.showToast(res.msg, true);
        this.closeSheet(true);
        this.renderAll();
        this.showToast(res.msg);
      });
      document.getElementById("btn-del-plot").addEventListener("click", () => {
        const res = cmdDemolishPlot(s, s.selectedPid, slotIdx);
        if (!res.ok) return this.showToast(res.msg, true);
        this.closeSheet(true);
        this.renderAll();
        this.showToast(res.msg);
      });
      return;
    }

    // 空き区画に新規建設
    const r = Math.floor(slotIdx / 4);
    const c = slotIdx % 4;
    const neighbors = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ]
      .map(([dr, dc]) => {
        const nr = r + dr,
          nc = c + dc;
        if (nr < 0 || nr >= 4 || nc < 0 || nc >= 4) return null;
        return p.townGrid[nr * 4 + nc];
      })
      .filter(Boolean);

    this.openSheet(
      `🏘 区画#${slotIdx + 1} に城下施設を建設（保有金:${p.gold.toLocaleString()} / 労力:${s.ap}）`,
      `
      <div class="fac-list">
        ${CASTLE_TOWN_BUILDINGS.map((b) => {
          const synCount = neighbors.filter((nb) => b.adjTarget.includes(nb.type)).length;
          return `
            <div class="slot-card">
              <div>
                <strong>${b.icon} ${b.name}</strong>
                ${synCount > 0 ? `<span class="badge badge-ally">✨隣接ボーナス×${synCount}!</span>` : ""}
                <div class="small-note">${b.desc}</div>
                <div class="small-note">（${b.adjLabel}）</div>
              </div>
              <button class="btn-sm btn-save" data-new-btype="${b.id}" ${
            p.gold < b.costGold || s.ap <= 0 ? "disabled" : ""
          }>金${b.costGold}</button>
            </div>
          `;
        }).join("")}
      </div>
      `
    );

    document.querySelectorAll("[data-new-btype]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const res = cmdBuildOrUpgradePlot(s, s.selectedPid, slotIdx, btn.dataset.newBtype);
        if (!res.ok) return this.showToast(res.msg, true);
        this.closeSheet(true);
        this.renderAll();
        this.showToast(res.msg);
      });
    });
  }

  // ----------------------------------------------------------
  // 『天下創世』装備組み合わせ出陣シート（足軽・騎馬・鉄砲・騎馬鉄砲・大筒）
  // ----------------------------------------------------------
  openMarchSheet() {
    if (!this.checkApOrWarn()) return;
    const s = this.state;
    const src = s.provinces[s.selectedPid];
    const totSrc = getTotalSoldiers(src);
    if (totSrc <= 20) {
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

    const availOut = Math.max(0, totSrc - 50);
    const defaultCounts = [
      Math.floor(availOut * 0.4),
      Math.min(src.horses || 0, Math.floor(availOut * 0.25)),
      Math.min(src.guns || 0, Math.floor(availOut * 0.25)),
      Math.min((src.cannons || 0) * 10, Math.floor(availOut * 0.1)),
      0,
    ];
    const defaultClasses = [
      "足軽隊",
      defaultCounts[1] > 0 ? "騎馬隊" : "足軽隊",
      defaultCounts[2] > 0 ? "鉄砲隊" : "足軽隊",
      defaultCounts[3] > 0 ? "大筒隊" : "足軽隊",
      "足軽隊",
    ];

    this.openSheet(
      `⚔ ${src.castle || src.name} - 装備編成＆街道進軍`,
      `
      <div id="march-res-preview"></div>
      <div class="form-block">
        <label>進軍目標（隣接城）※全国マップ上で自動進軍・野戦・攻城します</label>
        <select id="march-dst" class="form-select full-w">
          ${targets
            .map((id) => {
              const dp = s.provinces[id];
              return `<option value="${id}">${dp.castle || dp.name} (${dp.name}・${dp.owner}家 / 兵${getTotalSoldiers(dp)} / 城壁${dp.defense})</option>`;
            })
            .join("")}
        </select>
      </div>
      ${[0, 1, 2, 3, 4]
        .map(
          (i) => `
        <div class="unit-cfg-row">
          <span class="u-idx">${i === 0 ? "★主将" : `第${i + 1}隊`}</span>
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
          <select id="m-class-${i}" class="form-select xs-sel">
            ${UNIT_CLASSES.map(
              (uc) => `<option value="${uc.id}" ${uc.id === defaultClasses[i] ? "selected" : ""}>${uc.id}</option>`
            ).join("")}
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
      src.gold * 0.4
    )}"/>
        </div>
        <div class="half-col">
          <label>🌾 携帯米 (出撃兵の半分以上 / 保有:${src.rice.toLocaleString()})</label>
          <input type="number" id="march-rice" class="form-input full-w" min="0" max="${src.rice}" value="${Math.floor(
      src.rice * 0.55
    )}"/>
        </div>
      </div>
      <button class="btn-danger full-w mt-8" id="btn-confirm-march">🚩 軍団出陣！（全国マップへ進軍）</button>
      `
    );

    const preview = document.getElementById("march-res-preview");
    const btnMarch = document.getElementById("btn-confirm-march");
    const inpGold = document.getElementById("march-gold");
    const inpRice = document.getElementById("march-rice");

    const updateMarchPreview = () => {
      let totOut = 0, reqH = 0, reqG = 0, reqC = 0;
      for (let i = 0; i < 5; i++) {
        const cls = document.getElementById(`m-class-${i}`).value;
        const c = Math.max(0, Number(document.getElementById(`m-cnt-${i}`).value) || 0);
        const meta = getUnitClassMeta(cls);
        totOut += c;
        reqH += Math.ceil(c * meta.reqHorse);
        reqG += Math.ceil(c * meta.reqGun);
        reqC += Math.ceil(c * meta.reqCannon);
      }
      const stay = totSrc - totOut;
      const cg = Math.max(0, Number(inpGold.value) || 0);
      const cr = Math.max(0, Number(inpRice.value) || 0);
      const eqWarn =
        reqH > (src.horses || 0) || reqG > (src.guns || 0) || reqC > (src.cannons || 0) || stay < 1;
      const riceWarn = cr < Math.floor(totOut * 0.5) || cr > src.rice;

      preview.innerHTML = this.buildResourceHeroHtml(
        `出陣兵力・装備消費サマリー（留守居残存: ${stay}名）`,
        this.buildResCell("⚔ 出撃兵数", `${totSrc}名`, `${totOut}名`, `労力 -1`, stay < 1) +
          this.buildResCell(
            "🐎🔫💣 装備",
            `馬${src.horses || 0} 銃${src.guns || 0} 筒${src.cannons || 0}`,
            `馬-${reqH} 銃-${reqG} 筒-${reqC}`,
            eqWarn ? "装備または留守兵不足！" : "装備在庫OK",
            eqWarn
          ) +
          this.buildResCell("🌾 携帯兵糧", src.rice.toLocaleString(), (src.rice - cr).toLocaleString(), riceWarn ? `要${Math.floor(totOut * 0.5)}石以上` : `携帯 ${cr}石`, riceWarn) +
          this.buildResCell("💰 携帯金", src.gold.toLocaleString(), (src.gold - cg).toLocaleString(), `携帯 ${cg}金`, cg > src.gold)
      );
      btnMarch.textContent = `🚩 兵${totOut}名（馬${reqH}/銃${reqG}/筒${reqC}）で出陣！(1労力)`;
    };

    for (let i = 0; i < 5; i++) {
      document.getElementById(`m-class-${i}`).addEventListener("change", updateMarchPreview);
      document.getElementById(`m-cnt-${i}`).addEventListener("input", updateMarchPreview);
    }
    inpGold.addEventListener("input", updateMarchPreview);
    inpRice.addEventListener("input", updateMarchPreview);
    updateMarchPreview();

    btnMarch.addEventListener("click", () => {
      const dstPid = Number(document.getElementById("march-dst").value);
      const configs = [0, 1, 2, 3, 4].map((i) => ({
        leader: document.getElementById(`m-lead-${i}`).value,
        unitClass: document.getElementById(`m-class-${i}`).value,
        count: Number(document.getElementById(`m-cnt-${i}`).value),
      }));

      const res = dispatchArmyOnMap(s, s.selectedPid, dstPid, configs, Number(inpGold.value), Number(inpRice.value));
      if (!res.ok) return this.showToast(res.msg, true);

      this.closeSheet(true);
      this.renderAll();
      this.syncCampaignLoop();
      this.showToast(res.msg);
    });
  }

  // ----------------------------------------------------------
  // 募兵・軍馬/鉄砲/大筒緊急調達・訓練・武装シート
  // ----------------------------------------------------------
  openMilitarySheet() {
    if (!this.checkApOrWarn()) return;
    const s = this.state;
    const p = s.provinces[s.selectedPid];
    const popLimit = Math.max(0, Math.min(p.pop - 15000, Math.floor(p.pop / 8), 600 * s.ap));
    const maxRec = Math.min(p.gold, p.rice, popLimit);
    const maxTrR = Math.min(300 * s.ap, p.rice);
    const maxArG = Math.min(300 * s.ap, p.gold);

    this.openSheet(
      `🛡 ${p.castle || p.name} - 募兵・装備調達・訓練`,
      `
      ${this.buildResourceHeroHtml(
        "現在の兵士・装備備蓄（城下施設で毎月自動生産）",
        this.buildResCell("⚔ 駐屯兵士", `${p.ash}名`, `練${p.tr} / 武${p.ar}`, `保有金:${p.gold} / 糧:${p.rice}`) +
          this.buildResCell("🐎🔫💣 装備", `馬${p.horses || 0} 銃${p.guns || 0}`, `大筒 ${p.cannons || 0}門`, `残り労力: ${s.ap}`)
      )}

      <div class="form-block">
        <label><b>1. 兵士募集</b> (1名: 金1・兵糧1 / 600名毎1労力 [最大${maxRec}名])</label>
        <div class="inline-row">
          <input type="number" id="mil-rec-cnt" class="form-input" min="1" max="${maxRec}" value="${Math.min(300, maxRec)}"/>
          <button class="btn-primary" id="btn-exec-rec" ${maxRec <= 0 ? "disabled" : ""}>募兵実行</button>
        </div>
      </div>

      <div class="form-block">
        <label><b>2. 軍馬・鉄砲・大筒 緊急買付</b> (1労力消費)</label>
        <div class="inline-row">
          <select id="mil-eq-type" class="form-select">
            <option value="horses">🐎 軍馬 (単価:金2)</option>
            <option value="guns">🔫 鉄砲 (単価:金3)</option>
            <option value="cannons">💣 大筒 (単価:金22)</option>
          </select>
          <input type="number" id="mil-eq-qty" class="form-input" min="1" max="500" value="50"/>
          <button class="btn-secondary" id="btn-exec-eq">調達</button>
        </div>
      </div>

      <div class="form-block">
        <label><b>3. 軍事教練</b> (兵糧300毎1労力 / 練度UP)</label>
        <div class="inline-row">
          <input type="number" id="mil-train-r" class="form-input" min="20" max="${maxTrR}" value="${Math.min(300, maxTrR)}"/>
          <button class="btn-secondary" id="btn-exec-train" ${p.tr >= 100 || maxTrR < 20 ? "disabled" : ""}>教練</button>
        </div>
      </div>

      <div class="form-block">
        <label><b>4. 武具整備</b> (金300毎1労力 / 武装UP)</label>
        <div class="inline-row">
          <input type="number" id="mil-arms-g" class="form-input" min="20" max="${maxArG}" value="${Math.min(300, maxArG)}"/>
          <button class="btn-secondary" id="btn-exec-arms" ${p.ar >= 100 || maxArG < 20 ? "disabled" : ""}>整備</button>
        </div>
      </div>
      `
    );

    document.getElementById("btn-exec-rec").addEventListener("click", () => {
      const res = cmdRecruitTroops(s, s.selectedPid, Number(document.getElementById("mil-rec-cnt").value));
      if (!res.ok) return this.showToast(res.msg, true);
      this.closeSheet(true);
      this.renderAll();
      this.showToast(res.msg);
    });
    document.getElementById("btn-exec-eq").addEventListener("click", () => {
      const res = cmdProduceEquipment(
        s,
        s.selectedPid,
        document.getElementById("mil-eq-type").value,
        Number(document.getElementById("mil-eq-qty").value)
      );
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

  // ----------------------------------------------------------
  // 具申詳細シート
  // ----------------------------------------------------------
  openGushinDetailSheet(gid) {
    const s = this.state;
    const g = (s.gushin || []).find((x) => x.id === gid);
    if (!g) return;
    const st = getOffStat(s, g.officer);
    const rk = getOfficerRank(s, g.officer);
    const odaLands = Object.values(s.provinces).filter((p) => p.owner === "織田");
    const payProv =
      s.provinces[g.pid]?.owner === "織田" && s.provinces[g.pid].gold >= g.costGold
        ? s.provinces[g.pid]
        : odaLands.reduce((a, b) => (b.gold > a.gold ? b : a));

    this.openSheet(
      `${g.icon} 家臣からの具申【${g.shortLabel}】`,
      `
      <div class="gushin-dialogue-box">
        <div class="gd-head">
          <strong>${g.officer}</strong> <span class="rank-chip">${rk.name}</span>
          <small>統${st.統率} 武${st.武勇} 知${st.知略} 政${st.政道}</small>
        </div>
        <div class="gd-quote">${this.escapeHtml(g.quote)}</div>
      </div>

      ${this.buildResourceHeroHtml(
        `具申実行に必要な物資（支出元: ${payProv.castle || payProv.name}）`,
        this.buildResCell("💰 使用する金", payProv.gold.toLocaleString(), (payProv.gold - g.costGold).toLocaleString(), `-${g.costGold}金`, payProv.gold < g.costGold) +
          this.buildResCell("🔨 消費労力", `${s.ap}`, `${s.ap - g.costAp}`, `-${g.costAp}労力`, s.ap < g.costAp)
      )}

      <div class="sheet-note"><b>期待効果:</b> ${this.escapeHtml(g.summary)}（採用で${g.officer}の功績 +40）</div>

      <button class="btn-primary full-w" id="btn-accept-gushin" ${
        payProv.gold < g.costGold || s.ap < g.costAp ? "disabled" : ""
      }>${g.icon} 金${g.costGold}・労力${g.costAp}で具申を採用する</button>
      `
    );

    document.getElementById("btn-accept-gushin").addEventListener("click", () => {
      const res = cmdExecuteGushin(s, g.id);
      if (!res.ok) return this.showToast(res.msg, true);
      this.closeSheet(true);
      this.renderAll();
      this.showAlertModal("具申実行結果", res.msg);
    });
  }

  // ----------------------------------------------------------
  // 政策評定シート
  // ----------------------------------------------------------
  openPolicySheet() {
    const s = this.state;
    const odaLands = Object.values(s.provinces).filter((p) => p.owner === "織田");
    const richest = odaLands.reduce((a, b) => (b.gold > a.gold ? b : a));
    const totalUpkeep = getTotalPolicyUpkeep(s);

    this.openSheet(
      `📜 織田家 政策評定（威信 ${calcOdaPrestige(s)}）`,
      `
      ${this.buildResourceHeroHtml(
        `最大国庫（${richest.castle || richest.name}）と政策維持費`,
        this.buildResCell("💰 最大国庫金", richest.gold.toLocaleString(), "発令費に使用", `現・政策維持費: -${totalUpkeep}/月`) +
          this.buildResCell("🔨 残り労力", `${s.ap}/${s.maxAp || s.ap}`, "発令に1労力", `織田領: ${odaLands.length}か国`)
      )}
      <div class="fac-list">
        ${SHINSEI_POLICIES.map((pol) => {
          const lv = getPolicyLv(s, pol.id);
          const maxed = lv >= pol.maxLv;
          const nextCost = maxed ? 0 : pol.enactCost[lv];
          const curUp = lv > 0 ? pol.upkeep[lv - 1] : 0;
          const nextUp = maxed ? curUp : pol.upkeep[lv];
          const locked = odaLands.length < pol.reqLands;
          return `
            <div class="policy-card ${lv > 0 ? "pol-active" : ""}">
              <div class="list-card-top">
                <strong>📜 ${pol.name} <span class="pol-lv-badge">Lv.${lv}/${pol.maxLv}</span></strong>
                <small class="small-note">維持費: ${curUp}→${nextUp}/月</small>
              </div>
              <div class="small-note">${pol.desc}</div>
              <div class="inline-row mt-6">
                <button class="btn-sm btn-save half-col" data-enact-pol="${pol.id}" ${
                  locked || maxed || richest.gold < nextCost || s.ap <= 0 ? "disabled" : ""
                }>${
                  locked
                    ? `要${pol.reqLands}国以上`
                    : maxed
                    ? "最大Lv発令中"
                    : `金${nextCost.toLocaleString()}・1労力でLv.${lv + 1}発令`
                }</button>
                ${
                  lv > 0
                    ? `<button class="btn-sm btn-danger" data-revoke-pol="${pol.id}">撤廃</button>`
                    : ""
                }
              </div>
            </div>
          `;
        }).join("")}
      </div>
      `
    );

    document.querySelectorAll("[data-enact-pol]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const res = cmdEnactPolicy(s, btn.dataset.enactPol);
        if (!res.ok) return this.showToast(res.msg, true);
        this.renderAll();
        this.showToast(res.msg);
        this.openPolicySheet();
      });
    });

    document.querySelectorAll("[data-revoke-pol]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const res = cmdRevokePolicy(s, btn.dataset.revokePol);
        if (!res.ok) return this.showToast(res.msg, true);
        this.renderAll();
        this.showToast(res.msg);
        this.openPolicySheet();
      });
    });
  }

  // ----------------------------------------------------------
  // 登用・異動シート
  // ----------------------------------------------------------
  openHrSheet() {
    if (!this.checkApOrWarn()) return;
    const s = this.state;
    const src = s.provinces[s.selectedPid];
    const myLands = Object.entries(s.provinces)
      .map(([id, p]) => ({ id: Number(id), name: p.name, castle: p.castle }))
      .filter((v) => s.provinces[v.id].owner === "織田" && v.id !== s.selectedPid);

    this.openSheet(
      `👤 ${src.castle || src.name} - 浪人登用・武将異動`,
      `
      ${this.buildResourceHeroHtml(
        "人事コマンド費用",
        this.buildResCell("💰 国庫金", src.gold.toLocaleString(), "浪人登用150金", `浪人:${src.ronin.length}名`) +
          this.buildResCell("🔨 残り労力", `${s.ap}/${s.maxAp || s.ap}`, "-1労力", `在籍家臣:${src.officers.length}名`)
      )}
      <div class="form-block">
        <label><b>1. 在野浪人の登用</b>（支度金150・1労力）</label>
        ${
          src.ronin.length > 0
            ? src.ronin
                .map((r) => {
                  const st = getOffStat(s, r);
                  return `
                  <div class="slot-card">
                    <div>
                      <strong>${r}</strong> <small>(${st.age}歳)</small>
                      <div class="small-note">統${st.統率} 武${st.武勇} 知${st.知略} 政${st.政道} 蛮${st.蛮勇}</div>
                    </div>
                    <button class="btn-sm btn-save" data-hire-ronin="${this.escapeHtml(r)}" ${
                    src.gold < 150 ? "disabled" : ""
                  }>金150で登用</button>
                  </div>`;
                })
                .join("")
            : `<div class="sheet-note">この国に在野浪人はいません。</div>`
        }
      </div>
      <div class="form-block">
        <label><b>2. 家臣の他城への異動</b>（1労力・最低1名残留）</label>
        ${
          myLands.length > 0 && src.officers.length > 1
            ? `
            <select id="tr-off-name" class="form-select full-w">
              ${src.officers
                .map((o) => {
                  const st = getOffStat(s, o);
                  const rk = getOfficerRank(s, o);
                  return `<option value="${this.escapeHtml(o)}">${o} [${rk.name}] 統${st.統率}/武${st.武勇}/知${st.知略}/政${st.政道}</option>`;
                })
                .join("")}
            </select>
            <select id="tr-off-dst" class="form-select full-w mt-6">
              ${myLands.map((l) => `<option value="${l.id}">${l.castle || l.name} (${l.name})</option>`).join("")}
            </select>
            <button class="btn-primary full-w mt-6" id="btn-exec-tr-off">異動発令 (1労力消費)</button>
          `
            : `<div class="sheet-note">異動可能な他の織田領国、または残留可能な家臣が不足しています。</div>`
        }
      </div>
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

    const trBtn = document.getElementById("btn-exec-tr-off");
    if (trBtn) {
      trBtn.addEventListener("click", () => {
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
        <label><b>開墾・楽市一括投資</b> (金300毎1労力 → 石高・商業・掌握UP)</label>
        <div class="inline-row">
          <input type="number" id="dom-land-inv" class="form-input" min="20" max="${maxInv}" value="${Math.min(300, maxInv)}"/>
          <button class="btn-primary" id="btn-exec-land" ${maxInv < 20 ? "disabled" : ""}>投資実行</button>
        </div>
      </div>
      <div class="form-block">
        <label><b>文化・茶の湯一括振興</b> (金300毎1労力 → 文化&各上限拡張)</label>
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
        "使用する資金・労力",
        this.buildResCell("💰 使用する金", p.gold.toLocaleString(), (p.gold - v).toLocaleString(), `-${v.toLocaleString()}金`, v > p.gold) +
          this.buildResCell("🔨 消費労力", `${s.ap}`, `${Math.max(0, s.ap - apUsed)}`, `-${apUsed}労力 (300金毎1)`)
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
      `💧 ${p.name} - 治水・施し・城壁修復`,
      `
      <div id="flood-res-preview"></div>
      <div class="sheet-note">治水:${p.flood}/100 | 民忠:${p.loyalty}/100 | 城壁:${p.defense}/${p.max_def} | 砦:${p.fort}/${MAX_FORT}</div>
      <div class="form-block">
        <label><b>治水・施し</b> (金250毎1労力 / 治水・民忠・人口向上)</label>
        <div class="inline-row">
          <input type="number" id="flood-inv" class="form-input" min="20" max="${maxInv}" value="${Math.min(250, maxInv)}"/>
          <button class="btn-primary" id="btn-exec-flood" ${maxInv < 20 ? "disabled" : ""}>実行</button>
        </div>
      </div>
      <div class="form-block">
        <label><b>城壁修復・出丸砦築造</b></label>
        <div class="inline-row">
          <button class="btn-secondary half-col" id="btn-exec-rep" ${p.defense >= p.max_def || p.gold < 200 ? "disabled" : ""}>城壁修復(金200)</button>
          <button class="btn-secondary half-col" id="btn-exec-fort" ${p.fort >= MAX_FORT || p.gold < 350 || p.rice < 200 ? "disabled" : ""}>出丸砦築造(金350)</button>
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
        "使用する資金・労力",
        this.buildResCell("💰 使用する金", p.gold.toLocaleString(), (p.gold - v).toLocaleString(), `-${v.toLocaleString()}金`, v > p.gold) +
          this.buildResCell("🔨 消費労力", `${s.ap}`, `${Math.max(0, s.ap - apUsed)}`, `-${apUsed}労力`)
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
    document.getElementById("btn-exec-rep").addEventListener("click", () => {
      const res = cmdRepairCastle(s, s.selectedPid, 200);
      if (!res.ok) return this.showToast(res.msg, true);
      this.closeSheet(true);
      this.renderAll();
      this.showToast(res.msg);
    });
    document.getElementById("btn-exec-fort").addEventListener("click", () => {
      const res = cmdBuildFort(s, s.selectedPid, 1);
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
          this.buildResCell("🔨 残り労力", `${s.ap}`, "2Lv毎1労力", `金山Lv${p.mine}/${maxM} | 港湾Lv${p.port}/${maxP}`)
      )}
      <div class="form-block">
        <label><b>金山一括開発</b> (1Lv: 金300 / 2Lv毎1労力 [最大+${maxUpM}Lv])</label>
        <div class="inline-row">
          <input type="number" id="res-mine-cnt" class="form-input" min="1" max="${Math.max(1, maxUpM)}" value="1"/>
          <button class="btn-primary" id="btn-exec-mine" ${maxUpM <= 0 ? "disabled" : ""}>金山開発</button>
        </div>
      </div>
      <div class="form-block">
        <label><b>港湾一括拡張</b> (1Lv: 金250 / 2Lv毎1労力 [最大+${maxUpP}Lv])</label>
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
        `最大国庫（${richest.name}）と威信 (${calcOdaPrestige(s)})`,
        this.buildResCell("💰 最大国庫金", richest.gold.toLocaleString(), "朝廷/同盟で使用", `朝廷:${reqGold}金 / 同盟:600金`) +
          this.buildResCell("🔨 残り労力", `${s.ap}`, `${s.ap - 1}`, "-1労力消費")
      )}
      <div class="sheet-note">
        現官位:【${rData.title}】 | 対象国: ${p.castle || p.name} (${p.owner}家 / 大名:${p.daimyo})
      </div>
      <div class="stack-btns">
        <button class="btn-primary full-w" id="btn-dip-court" ${
          s.courtRankIdx >= COURT_RANKS.length - 1 ? "disabled" : ""
        }>👑 朝廷献金・叙任奏請 (金${reqGold}・1労力 → ${nextRank.title})</button>
        <button class="btn-secondary full-w" id="btn-dip-ally" ${
          !isEnemy || isAlly ? "disabled" : ""
        }>🤝 同盟締結 (金600・1労力 → ${p.daimyo}と不可侵条約)</button>
        <button class="btn-secondary full-w" id="btn-dip-break" ${
          !isAlly ? "disabled" : ""
        }>📜 同盟破棄 (1労力 → ${p.owner}家へ手切れ状送付)</button>
        <button class="btn-danger full-w" id="btn-dip-threat" ${
          !isEnemy ? "disabled" : ""
        }>⚔ 脅迫・降伏勧告 (1労力 → 残り1国の弱小勢力へ開城要求)</button>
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
      `🥷 ${p.castle || p.name} - 諜報調略`,
      `
      ${this.buildResourceHeroHtml(
        `工作資金（${src.name}より支出）`,
        this.buildResCell("💰 使用する金", src.gold.toLocaleString(), Math.max(0, src.gold - 150).toLocaleString(), "-150金", src.gold < 150) +
          this.buildResCell("🔨 消費労力", `${s.ap}`, `${s.ap - 1}`, "-1労力")
      )}
      <div class="sheet-note">対象国: ${p.castle || p.name} (${p.daimyo}) | 兵糧:${p.rice} | 城壁:${p.defense} | 民忠:${p.loyalty}</div>
      <div class="stack-btns">
        <button class="btn-danger full-w" id="btn-nin-arson">🔥 放火工作 (金150・1労力 → 兵糧庫・城壁・兵力破壊)</button>
        <button class="btn-secondary full-w" id="btn-nin-rumor">🗣 流言飛語 (金150・1労力 → 民忠激減・一揆誘発)</button>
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
    const effRate = Math.max(0.45, s.riceRate * (1.0 - getPolicyLv(s, "rakuichi") * 0.05));
    const maxBuy = Math.floor(p.gold / effRate);

    this.openSheet(
      `⚖ 堺・博多商人取引`,
      `
      ${this.buildResourceHeroHtml(
        `取引相場：1石 = ${effRate.toFixed(2)}金`,
        this.buildResCell("💰 保有金", p.gold.toLocaleString(), "取引で増減", `茶器購入: 300金 (威信+12)`) +
          this.buildResCell("🌾 保有兵糧", p.rice.toLocaleString(), "取引で増減", `労力1消費`)
      )}
      <div class="form-block">
        <label><b>兵糧を買う</b> (最大 ${maxBuy}石)</label>
        <div class="inline-row">
          <input type="number" id="mer-buy-amt" class="form-input" min="10" max="${maxBuy}" value="${Math.min(500, maxBuy)}"/>
          <button class="btn-primary" id="btn-mer-buy" ${maxBuy < 10 ? "disabled" : ""}>購入</button>
        </div>
      </div>
      <div class="form-block">
        <label><b>兵糧を売る</b> (最大 ${p.rice}石)</label>
        <div class="inline-row">
          <input type="number" id="mer-sell-amt" class="form-input" min="10" max="${p.rice}" value="${Math.min(500, p.rice)}"/>
          <button class="btn-secondary" id="btn-mer-sell" ${p.rice < 10 ? "disabled" : ""}>売却</button>
        </div>
      </div>
      <button class="btn-primary full-w mt-6" id="btn-mer-tea" ${p.gold < 300 ? "disabled" : ""}>🍵 名物茶器の購入 (金300・1労力 → 文化+12 & 威信+12)</button>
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
      `📦 ${src.castle || src.name} - 物資輸送`,
      `
      <div id="trn-res-preview"></div>
      <div class="form-block">
        <label>輸送先の隣接自領</label>
        <select id="trn-dst" class="form-select full-w">
          ${adjOda.map((id) => `<option value="${id}">${s.provinces[id].castle || s.provinces[id].name} (${s.provinces[id].name})</option>`).join("")}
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
      <button class="btn-primary full-w" id="btn-exec-trn">輸送開始 (1労力消費)</button>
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
          this.buildResCell("🔨 消費労力", `${s.ap}`, `${s.ap - 1}`, "-1労力")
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
  // タブ3: 家臣団名鑑
  // ----------------------------------------------------------
  renderOfficersTab(container) {
    const s = this.state;
    const rows = [];
    for (const [pidStr, p] of Object.entries(s.provinces)) {
      const pid = Number(pidStr);
      for (const off of p.officers) {
        rows.push({
          name: off,
          pid,
          provName: p.castle || p.name,
          owner: p.owner,
          isLord: p.lord === off,
          status: "現役",
          stat: getOffStat(s, off),
          rank: getOfficerRank(s, off),
        });
      }
      for (const ron of p.ronin) {
        rows.push({
          name: ron,
          pid,
          provName: p.name,
          owner: p.owner,
          isLord: false,
          status: "浪人",
          stat: getOffStat(s, ron),
          rank: getOfficerRank(s, ron),
        });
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
        if (this.offSort === "merit") return (b.stat.merit ?? 0) - (a.stat.merit ?? 0);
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
          <input type="search" id="off-search-input" class="search-input" placeholder="武将名・城名で検索..." value="${this.escapeHtml(
            this.offQuery
          )}"/>
          <select id="off-sort-select" class="sort-select">
            <option value="統率" ${this.offSort === "統率" ? "selected" : ""}>統率順</option>
            <option value="武勇" ${this.offSort === "武勇" ? "selected" : ""}>武勇順</option>
            <option value="知略" ${this.offSort === "知略" ? "selected" : ""}>知略順</option>
            <option value="政道" ${this.offSort === "政道" ? "selected" : ""}>政道順</option>
            <option value="merit" ${this.offSort === "merit" ? "selected" : ""}>身分・功績順</option>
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
                  r.status === "浪人" ? "#64748b" : COLOR_MAP[r.owner] || "#ccc"
                }">${r.status === "浪人" ? "浪人" : r.owner}</span>
                <strong>${r.name}</strong>
                <span class="rank-chip">${r.rank.name}</span>
                ${r.isLord ? `<span class="badge badge-gold">城主</span>` : ""}
              </div>
              <small class="eff-buyu">功績:${r.stat.merit ?? 60} (${r.provName})</small>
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
      this.renderAll();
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
  // タブ4: 政策・威信・天下勢力番付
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
    const activePolicies = SHINSEI_POLICIES.filter((pol) => getPolicyLv(s, pol.id) > 0);

    container.innerHTML = `
      <div class="scroll-list">
        <div class="info-banner-card">
          <div><b>織田家 威信:</b> <span class="eff-buyu">${calcOdaPrestige(s)}</span> | <b>官位:</b>【${rData.title}】</div>
          <div class="small-note">発令中政策 (${activePolicies.length}件 / 維持費 -${getTotalPolicyUpkeep(s)}金/月): ${
      activePolicies.length
        ? activePolicies.map((pol) => `${pol.name}Lv${getPolicyLv(s, pol.id)}`).join("・")
        : "なし"
    }</div>
          <div class="inline-row mt-6">
            <button class="btn-primary half-col" id="btn-open-pol-from-tab">📜 政策評定</button>
            <button class="btn-secondary half-col" id="btn-open-dip-from-tab">👑 朝廷・外交</button>
          </div>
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

    document.getElementById("btn-open-pol-from-tab").addEventListener("click", () => {
      this.openPolicySheet();
    });
    document.getElementById("btn-open-dip-from-tab").addEventListener("click", () => {
      this.openDiplomacySheet();
    });
  }

  // ----------------------------------------------------------
  // タブ5: 戦況・月次進行・戦国史ログ
  // ----------------------------------------------------------
  renderTurnTab(container) {
    const s = this.state;
    const est = calcOdaMonthlyEstimates(s);

    container.innerHTML = `
      <div class="turn-panel">
        <button class="btn-next-month" id="btn-advance-month">
          ⏭ 月末まで一括進行（${s.year}年${s.month}月${s.day}日 ➔ 翌月）
          <small>進軍・野戦・包囲攻城戦・城下町の軍馬/鉄砲/大筒生産を一括処理</small>
        </button>

        <div class="ap-breakdown">
          <b>月次予測: 金${est.netGold >= 0 ? "+" : ""}${est.netGold}/月 | 🐎+${est.horsesProd} 🔫+${
      est.gunsProd
    } 💣+${est.cannonsProd}</b>
          <div class="small-note">政策維持費: -${est.policyUpkeep}金/月 | 月次兵糧消費: -${
      est.monthlyRiceEat
    }石 | 予測秋収: +${est.estAutumnHarvest.toLocaleString()}石</div>
        </div>

        <h3 class="section-heading">戦国史・合戦速報ログ</h3>
        <div class="log-list">
          ${s.logs.map((l) => `<div class="log-item">${this.escapeHtml(l)}</div>`).join("")}
        </div>
      </div>
    `;

    document.getElementById("btn-advance-month").addEventListener("click", () => {
      this.triggerFastForwardMonth();
    });
  }

  // ----------------------------------------------------------
  // システムメニュー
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
          this.state = this.migrateSaveState(loaded.state);
          this.closeSheet(true);
          this.renderAll();
          this.syncCampaignLoop();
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
            this.state = this.migrateSaveState(parsed);
            saveGameSlot("auto", this.state);
            this.closeSheet(true);
            this.renderAll();
            this.syncCampaignLoop();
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
      this.syncCampaignLoop();
      this.showToast("1551年1月より新規開始しました");
    });
  }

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
      this.showToast("今月の労力を使い果たしました！左上の「» 翌月」を押してください。", true);
      return false;
    }
    return true;
  }
}

window.addEventListener("DOMContentLoaded", () => {
  new NobunagaMobileApp();
});
