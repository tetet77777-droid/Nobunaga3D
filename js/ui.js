// ============================================================
// 信長の野望 - 戦国群雄伝 革新再現版 UIコントローラ (Ver.10)
// ・全国1枚3Dマップ上に直接8区画の町並施設＋街道の櫓・支城砦＋軍団コマを描画
// ・ピンチ/ボタン拡大で町並がくっきり出現＆直タップで建設・増築・撤去！
// ・6系統×4段階 技術開発ツリー / 諸勢力8衆 / 適性S〜C家臣名鑑267名
// ・軍団兵種は前回設定を記憶＆未設定/装備不足時は自動で「足軽」へ切替
// ============================================================

import {
  VERSION_LABEL,
  MAP_WIDTH,
  MAP_HEIGHT,
  KAKUSHIN_FACILITIES,
  HIGHWAY_FORTS,
  KAKUSHIN_TECHS,
  TECH_BRANCHES,
  SHOSERYOKU_FACTIONS,
  UNIT_CLASSES,
  COURT_RANKS,
  COLOR_MAP,
} from "./data.js?v=10";

import {
  getEdgeKey,
  getHighwayMidpoint,
  getHighwayControlPoint,
  getSeasonInfo,
  getUnitClassMeta,
  getFacilityMeta,
  getFortMeta,
  getTechMeta,
  getOffStat,
  getOfficerRank,
  hasTech,
  getFactionInfrastructure,
  canResearchTech,
  calcTechDays,
  cmdStartTechResearch,
  cmdCancelTechResearch,
  normalizeUnitClass,
  getSavedMarchSetup,
  saveMarchSetup,
  checkEquipAvailabilityForClass,
  createInitialState,
  ensureKakushinState,
  calcTownOutput,
  calcMonthlyGoldNet,
  calcHarvest,
  calcOdaPrestige,
  getMaxCastleDef,
  getCastleTierInfo,
  cmdStartTownBuild,
  cmdDemolishTownPlot,
  cmdUpgradeKeep,
  cmdToggleAutoManage,
  cmdBuildHighwayFort,
  cmdDemolishHighwayFort,
  cmdRecruit,
  cmdBuyEquipment,
  cmdRepairCastle,
  cmdTrainProvince,
  cmdRecruitRonin,
  cmdTransferOfficer,
  cmdAppointLord,
  cmdMerchant,
  cmdAlliance,
  cmdBreakAlliance,
  cmdThreat,
  cmdNinja,
  cmdCourtDonation,
  cmdNegotiateShoseryoku,
  cmdRequestShoseryokuSupport,
  dispatchCombatArmy,
  dispatchTransportArmy,
  cmdOrderArmyRetreat,
  getArmyTotalTroops,
  getArmyMapCoords,
  stepCampaignDay,
  fastForwardToNextMonth,
} from "./engine.js?v=10";

import {
  saveGameSlot,
  loadGameSlot,
  getAllSaveSlots,
  exportSaveJson,
} from "./storage.js?v=10";

// ------------------------------------------------------------
// 23大名家 家紋SVG
// ------------------------------------------------------------
function getClanKamonSvg(owner) {
  switch (owner) {
    case "織田":
      return `
        <g fill="#fff8e1" stroke="#0b2239" stroke-width="0.7">
          <circle cx="0" cy="-6" r="3.9"/><circle cx="5.7" cy="-1.8" r="3.9"/>
          <circle cx="3.5" cy="4.8" r="3.9"/><circle cx="-3.5" cy="4.8" r="3.9"/>
          <circle cx="-5.7" cy="-1.8" r="3.9"/>
          <circle cx="0" cy="0" r="3.2" fill="#ffd54f"/>
        </g>`;
    case "武田":
    case "若狭武田":
      return `
        <g fill="#fff8e1" stroke="#5d0c0c" stroke-width="0.6">
          <polygon points="0,-8.5 4,-4.4 0,-0.4 -4,-4.4"/>
          <polygon points="0,0.4 4,4.4 0,8.5 -4,4.4"/>
          <polygon points="-4.8,-4.1 -0.8,0 -4.8,4.1 -8.8,0"/>
          <polygon points="4.8,-4.1 8.8,0 4.8,4.1 0.8,0"/>
        </g>`;
    case "長尾":
      return `<text x="0" y="5" text-anchor="middle" font-size="13" font-weight="900" fill="#fff" font-family="serif">毘</text>`;
    case "北条":
      return `
        <g fill="#1e293b" stroke="#fff8e1" stroke-width="0.6">
          <polygon points="0,-8.5 4.4,-0.8 -4.4,-0.8"/>
          <polygon points="-4.6,0 -0.2,7.5 -9,7.5"/>
          <polygon points="4.6,0 9,7.5 0.2,7.5"/>
        </g>`;
    case "今川":
    case "神保":
    case "畠山":
      return `<g fill="#fff8e1"><rect x="-7.5" y="-5" width="15" height="3" rx="1"/><rect x="-7.5" y="1.8" width="15" height="3" rx="1"/></g>`;
    case "松平":
      return `<g fill="#fff8e1" stroke="#0f3d1e" stroke-width="0.6"><circle cx="0" cy="-4.8" r="3.9"/><circle cx="-4.5" cy="3.2" r="3.9"/><circle cx="4.5" cy="3.2" r="3.9"/><circle cx="0" cy="0.4" r="1.9" fill="#1b5e20"/></g>`;
    case "本願寺":
      return `<g fill="#fff8e1"><path d="M 0,-7.5 C 4.5,-7.5 7.5,-2.8 6.5,2.8 C 4.5,6.5 1.8,7.5 0,3.8 C -1.8,7.5 -4.5,6.5 -6.5,2.8 C -7.5,-2.8 -4.5,-7.5 0,-7.5 Z" fill="none" stroke="#fff8e1" stroke-width="2"/><circle cx="0" cy="0" r="2.5" fill="#ffd54f"/></g>`;
    case "斎藤":
    case "百地":
      return `<g fill="#fff8e1"><polygon points="0,-8.5 2.2,-2.4 8.5,-2.4 3.4,1.3 5.2,7.5 0,4 -5.2,7.5 -3.4,1.3 -8.5,-2.4 -2.2,-2.4"/><circle cx="0" cy="0" r="2" fill="#3e2723"/></g>`;
    case "浅井":
      return `<g fill="none" stroke="#fff8e1" stroke-width="1.6"><polygon points="0,-8 3.2,-6 3.2,-2 0,0 -3.2,-2 -3.2,-6"/><polygon points="-3.8,0 -0.6,1.8 -0.6,5.4 -3.8,7.2 -7,5.4 -7,1.8"/><polygon points="3.8,0 7,1.8 7,5.4 3.8,7.2 0.6,5.4 0.6,1.8"/></g>`;
    case "朝倉":
    case "姉小路":
      return `<g fill="#fff8e1"><ellipse cx="0" cy="-4.6" rx="4.2" ry="3"/><ellipse cx="-4.3" cy="3.2" rx="4.2" ry="3"/><ellipse cx="4.3" cy="3.2" rx="4.2" ry="3"/></g>`;
    case "足利":
    case "里見":
      return `<g fill="none" stroke="#fff8e1" stroke-width="2"><circle cx="0" cy="0" r="7.6"/><line x1="-6.4" y1="-2.2" x2="6.4" y2="-2.2"/><line x1="-6.4" y1="2.2" x2="6.4" y2="2.2"/></g>`;
    case "北畠":
      return `<g fill="#fff8e1"><polygon points="0,-8.2 7.8,0 0,8.2 -7.8,0"/><polygon points="0,-4 3.8,0 0,4 -3.8,0" fill="#bf360c"/></g>`;
    case "商人":
      return `<g fill="#1e293b" stroke="#fff8e1" stroke-width="0.9"><path d="M -4.8,-6.5 L 4.8,-6.5 C 2.8,-2 2.8,2 4.8,6.5 L -4.8,6.5 C -2.8,2 -2.8,-2 -4.8,-6.5 Z"/></g>`;
    case "長野":
    case "佐竹":
      return `<g fill="#1e293b" stroke="#fff8e1" stroke-width="0.8"><path d="M 0,6.5 L -8,-3.8 A 10,10 0 0,1 8,-3.8 Z"/></g>`;
    case "雑賀":
      return `<text x="0" y="4.5" text-anchor="middle" font-size="12" font-weight="900" fill="#fff" font-family="serif">雑</text>`;
    case "筒井":
      return `<g fill="none" stroke="#fff8e1" stroke-width="1.9"><rect x="-6" y="-6" width="12" height="12" rx="2"/><circle cx="0" cy="0" r="2.2" fill="#fff8e1"/></g>`;
    default:
      return `<circle cx="0" cy="0" r="4.8" fill="#fff8e1"/>`;
  }
}

function getAptBadgeClass(apt) {
  return apt === "S" ? "apt-s" : apt === "A" ? "apt-a" : apt === "B" ? "apt-b" : "apt-c";
}

class KakushinApp {
  constructor() {
    const auto = loadGameSlot("auto");
    if (auto && auto.state && auto.state.provinces) {
      this.state = ensureKakushinState(auto.state);
    } else {
      this.state = createInitialState();
      saveGameSlot("auto", this.state);
    }
    this.activeTab = "map";
    this.techBranch = "gun";
    this.rosterSub = "officers"; // "officers" | "shoseryoku" | "factions"
    this.offFilter = "oda";
    this.offSort = "統率";
    this.offQuery = "";
    this.simTimer = null;

    // 初期カメラは尾張・清洲城周辺をやや寄りで表示して『革新』町並感を見せる！
    this.mapCam = {
      cx: 500,
      cy: 645,
      zoom: 1.55,
    };

    this.bindGlobalEvents();
    this.renderAll();
    this.syncSimLoop();
  }

  bindGlobalEvents() {
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.activeTab = btn.dataset.tab;
        if (this.activeTab === "build") {
          this.focusOnProvince(this.state.selectedPid, Math.max(2.3, this.mapCam.zoom));
        }
        this.renderAll();
      });
    });

    document.getElementById("btn-hdr-next-month").addEventListener("click", () => {
      this.doFastForwardMonth();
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

  syncSimLoop() {
    clearInterval(this.simTimer);
    this.simTimer = null;
    if (this.state.gameOver || this.state.simPaused) return;
    const ms = this.state.simSpeed === 4 ? 190 : this.state.simSpeed === 2 ? 360 : 720;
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
        if (res.reports?.length) this.showToast(res.reports[0]);
      }
      if (this.state.gameOver) this.showGameOver();
    }, ms);
  }

  doFastForwardMonth() {
    this.state.simPaused = true;
    this.syncSimLoop();
    const res = fastForwardToNextMonth(this.state);
    saveGameSlot("auto", this.state);
    this.renderAll();
    if (this.state.gameOver) return this.showGameOver();
    if (res.reports?.length) {
      this.showAlert(`${this.state.year}年${this.state.month}月 収支・収穫報告`, res.reports.join("\n"));
    } else {
      this.showToast(`${this.state.year}年${this.state.month}月へ進行（町並・研究・軍備を更新）`);
    }
  }

  showGameOver() {
    this.state.simPaused = true;
    this.syncSimLoop();
    const isWin = this.state.gameOver === "victory";
    this.showAlert(
      isWin ? "★★★★★ 天下統一達成 ★★★★★" : "織田家滅亡",
      isWin
        ? `日ノ本全28か国を平定しました！\n習得技術: ${(this.state.techs["織田"] || []).length}/24`
        : "すべての織田領国・軍団が失われました。",
      () => {
        this.state = createInitialState();
        saveGameSlot("auto", this.state);
        this.renderAll();
      }
    );
  }

  focusOnProvince(pid, zoom = null) {
    const p = this.state.provinces[pid];
    if (!p) return;
    this.mapCam.cx = p.center[0];
    this.mapCam.cy = p.center[1];
    if (zoom !== null) this.mapCam.zoom = Math.max(0.95, Math.min(3.8, zoom));
  }

  getViewBox() {
    const z = Math.max(0.95, Math.min(3.8, this.mapCam.zoom));
    const vw = MAP_WIDTH / z;
    const vh = MAP_HEIGHT / z;
    let vx = this.mapCam.cx - vw / 2;
    let vy = this.mapCam.cy - vh / 2;
    vx = Math.max(-40, Math.min(MAP_WIDTH - vw + 40, vx));
    vy = Math.max(-40, Math.min(MAP_HEIGHT - vh + 40, vy));
    this.mapCam.cx = vx + vw / 2;
    this.mapCam.cy = vy + vh / 2;
    return { vx, vy, vw, vh, z };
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

  esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  renderAll() {
    this.renderHeader();
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === this.activeTab));
    const main = document.getElementById("main-view");
    if (this.activeTab === "map") this.renderMapTab(main);
    else if (this.activeTab === "build") this.renderBuildTab(main);
    else if (this.activeTab === "tech") this.renderTechTab(main);
    else if (this.activeTab === "roster") this.renderRosterTab(main);
    else if (this.activeTab === "log") this.renderLogTab(main);
  }

  renderHeader() {
    const s = this.state;
    const odaLands = Object.values(s.provinces).filter((p) => p.owner === "織田");
    const gold = odaLands.reduce((a, p) => a + p.gold, 0);
    const rice = odaLands.reduce((a, p) => a + p.rice, 0);
    const netG = odaLands.reduce((a, p) => a + calcMonthlyGoldNet(s, p), 0);
    const season = getSeasonInfo(s.month);

    document.getElementById("hdr-date").textContent = `${s.year}年 ${s.month}月 ${s.day}日`;
    document.getElementById("hdr-season").textContent = `${season.icon}${season.name}・${s.weather}`;
    document.getElementById("hdr-treasury").textContent = `💰${gold.toLocaleString()}(+${netG}/月) 🌾${rice.toLocaleString()}`;
    document.getElementById("hdr-prestige").textContent = `👑威信 ${calcOdaPrestige(s)}`;
  }

  // ------------------------------------------------------------
  // 全国1枚3DマップSVG生成（町並区画8個＋街道櫓/支城＋軍団＋戦法カットイン）
  // ------------------------------------------------------------
  buildKakushinMapSvg(heightClass = "map-vp-main") {
    const s = this.state;
    const { vx, vy, vw, vh, z } = this.getViewBox();
    const season = getSeasonInfo(s.month);
    const showTownPlots = z >= 1.38 || s.mapViewMode === "town" || this.activeTab === "build";
    const showEmptyForts = z >= 1.32 || this.activeTab === "build";

    let svg = `<svg id="kakushin-svg" viewBox="${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}" class="japan-svg" xmlns="http://www.w3.org/2000/svg">`;
    svg += `
      <defs>
        <filter id="glowB" x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation="4" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id="dropS" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#000" flood-opacity="0.72"/>
        </filter>
        <radialGradient id="goldR" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#fff9c4"/><stop offset="55%" stop-color="#eab308"/><stop offset="100%" stop-color="#854d0e"/>
        </radialGradient>
      </defs>
    `;

    // ベース3D地形図 + 四季の淡いライティング
    svg += `<image href="./assets/japan_relief.jpg" x="0" y="0" width="${MAP_WIDTH}" height="${MAP_HEIGHT}" preserveAspectRatio="none"/>`;
    svg += `<rect x="0" y="0" width="${MAP_WIDTH}" height="${MAP_HEIGHT}" fill="${season.tint}" pointer-events="none"/>`;

    // 1. 領国ポリゴン（色分け＆選択枠）
    for (const [pidS, p] of Object.entries(s.provinces)) {
      const pid = Number(pidS);
      const col = COLOR_MAP[p.owner] || "#90CAF9";
      const isSel = pid === s.selectedPid;
      const pts = p.poly.map((xy) => xy.join(",")).join(" ");
      svg += `<polygon points="${pts}" fill="${col}" fill-opacity="${isSel ? 0.24 : 0.12}" stroke="${isSel ? "#fef08a" : col}" stroke-width="${isSel ? 4.4 : 2.5}" stroke-opacity="${isSel ? 0.96 : 0.78}" stroke-linejoin="round" data-pid="${pid}" class="map-poly"/>`;
    }

    // 2. 街道ネットワーク
    svg += `<g fill="none" stroke-linecap="round">`;
    for (const [pidS, p] of Object.entries(s.provinces)) {
      const pid = Number(pidS);
      const [x1, y1] = p.center;
      for (const adjId of p.adj) {
        if (adjId > pid && s.provinces[adjId]) {
          const [x2, y2] = s.provinces[adjId].center;
          const [mx, my] = getHighwayControlPoint(s, pid, adjId);
          const d = `M ${x1},${y1} Q ${mx.toFixed(1)},${my.toFixed(1)} ${x2},${y2}`;
          svg += `<path d="${d}" stroke="#1c140d" stroke-opacity="0.52" stroke-width="4.2"/>`;
          svg += `<path d="${d}" stroke="#ebd5a0" stroke-opacity="0.72" stroke-width="1.7" stroke-dasharray="6,4"/>`;
        }
      }
    }
    svg += `</g>`;

    // 3. 街道上の櫓・支城砦ノード（『革新』名物！）
    for (const [pidS, p] of Object.entries(s.provinces)) {
      const pid = Number(pidS);
      for (const adjId of p.adj) {
        if (adjId <= pid || !s.provinces[adjId]) continue;
        const ek = getEdgeKey(pid, adjId);
        const fort = s.roadForts[ek];
        const [fx, fy] = getHighwayMidpoint(s, pid, adjId);
        const adjOda = p.owner === "織田" || s.provinces[adjId].owner === "織田";

        if (fort) {
          const fm = getFortMeta(fort.type);
          const col = COLOR_MAP[fort.owner] || "#94a3b8";
          const isBuild = (fort.remDays || 0) > 0;
          svg += `<g data-fort-edge="${pid}_${adjId}" class="map-node" transform="translate(${fx}, ${fy})" filter="url(#dropS)">`;
          svg += `<rect x="-11" y="-11" width="22" height="22" rx="5" fill="${col}" stroke="${isBuild ? "#fbbf24" : "#fef08a"}" stroke-width="1.8" stroke-dasharray="${isBuild ? "4,2" : "none"}"/>`;
          svg += `<text x="0" y="4.5" text-anchor="middle" font-size="12">${fm.icon}</text>`;
          if (isBuild) {
            svg += `<rect x="-13" y="10" width="26" height="9" rx="2" fill="#090d16" fill-opacity="0.9"/><text x="0" y="17.2" text-anchor="middle" font-size="7" font-weight="800" fill="#fde047">${fort.remDays}日</text>`;
          } else {
            const hpPct = Math.max(0, Math.round((fort.hp / fort.maxHp) * 20));
            svg += `<rect x="-10" y="11" width="20" height="3" rx="1" fill="#1e293b"/><rect x="-10" y="11" width="${hpPct}" height="3" rx="1" fill="#4ade80"/>`;
          }
          svg += `</g>`;
        } else if (showEmptyForts && adjOda) {
          svg += `<g data-fort-edge="${pid}_${adjId}" class="map-node" transform="translate(${fx}, ${fy})">`;
          svg += `<polygon points="0,-7.5 7.5,0 0,7.5 -7.5,0" fill="#1e293b" fill-opacity="0.72" stroke="#eab308" stroke-width="1.1"/>`;
          svg += `<text x="0" y="3" text-anchor="middle" font-size="8.5" font-weight="900" fill="#fde047">＋</text>`;
          svg += `</g>`;
        }
      }
    }

    // 4. 『革新』町並区画（全国マップ上に直接表示！）
    if (showTownPlots) {
      for (const [pidS, p] of Object.entries(s.provinces)) {
        const pid = Number(pidS);
        const [cx, cy] = p.center;
        const tOut = calcTownOutput(s, p);
        const isSel = pid === s.selectedPid;
        const isOda = p.owner === "織田";
        // Zoom < 2.0 時は選択国と隣接国と織田領だけ大きく見せる（重なり防止）
        const detailed = z >= 2.05 || isSel || isOda;

        for (let i = 0; i < 8; i++) {
          const [px, py] = p.townPlots[i] || [cx, cy];
          const slot = tOut.slotInfo[i];
          if (!detailed && !slot) continue;

          // 城と町並を結ぶ小道
          svg += `<line x1="${cx}" y1="${cy}" x2="${px}" y2="${py}" stroke="#e6d5b8" stroke-opacity="${detailed ? 0.35 : 0.18}" stroke-width="1.2" pointer-events="none"/>`;

          if (!slot) {
            svg += `<g data-plot="${pid}_${i}" class="map-node" transform="translate(${px}, ${py})">`;
            svg += `<circle cx="0" cy="0" r="${isSel ? 8.2 : 6.4}" fill="#1b2a14" fill-opacity="0.78" stroke="${isOda ? "#84cc16" : "#64748b"}" stroke-width="1.1" stroke-dasharray="3,2"/>`;
            if (isOda) {
              svg += `<text x="0" y="3" text-anchor="middle" font-size="8.5" font-weight="900" fill="#d9f99d">＋</text>`;
            }
            svg += `</g>`;
          } else {
            const fillCol = slot.isBuilding
              ? "#451a03"
              : slot.adjCount > 0
              ? "#143523"
              : "#29221a";
            const strokeCol = slot.isBuilding
              ? "#fbbf24"
              : slot.adjCount > 0
              ? "#4ade80"
              : isOda
              ? "#eab308"
              : "#94a3b8";
            const sz = detailed ? 9.2 : 6.8;
            svg += `<g data-plot="${pid}_${i}" class="map-node" transform="translate(${px}, ${py})" filter="${detailed ? "url(#dropS)" : ""}">`;
            svg += `<rect x="${-sz}" y="${-sz}" width="${sz * 2}" height="${sz * 2}" rx="3.5" fill="${fillCol}" stroke="${strokeCol}" stroke-width="${detailed ? 1.4 : 0.9}" stroke-dasharray="${slot.isBuilding ? "3,2" : "none"}"/>`;
            svg += `<text x="0" y="${detailed ? 4 : 3}" text-anchor="middle" font-size="${detailed ? 10.5 : 7.5}">${slot.meta.icon}</text>`;
            if (detailed) {
              if (slot.isBuilding) {
                svg += `<rect x="-11" y="7" width="22" height="8" rx="2" fill="#090d16" fill-opacity="0.9"/><text x="0" y="13.5" text-anchor="middle" font-size="6.4" font-weight="900" fill="#fde047">${slot.remDays}日</text>`;
              } else {
                svg += `<circle cx="${sz - 1}" cy="${-sz + 1}" r="4.2" fill="#422006" stroke="#fde047" stroke-width="0.6"/><text x="${sz - 1}" y="${-sz + 3.4}" text-anchor="middle" font-size="5.6" font-weight="900" fill="#fef08a">${slot.lv}</text>`;
              }
            }
            svg += `</g>`;
          }
        }
      }
    }

    // 5. 28城 家紋メダル＆天守
    for (const [pidS, p] of Object.entries(s.provinces)) {
      const pid = Number(pidS);
      const [cx, cy] = p.center;
      const col = COLOR_MAP[p.owner] || "#90CAF9";
      const isSel = pid === s.selectedPid;
      const isBesieged = s.armies.some((a) => a.dstPid === pid && a.status === "besieging");
      const subTxt =
        s.mapViewMode === "economy"
          ? `金+${calcMonthlyGoldNet(s, p)}`
          : s.mapViewMode === "town"
          ? `${p.townGrid.filter((x) => x && (x.remDays || 0) <= 0).length}/8町`
          : `兵${p.ash}`;
      const subCol =
        s.mapViewMode === "economy" ? "#fde047" : s.mapViewMode === "town" ? "#86efac" : "#93c5fd";

      const pinR = z >= 2.1 ? 13.5 : 15;
      svg += `<g data-pid="${pid}" class="map-node" transform="translate(${cx}, ${cy})">`;
      if (isBesieged) {
        svg += `<circle cx="0" cy="0" r="${pinR + 10}" fill="rgba(239,68,68,0.22)" stroke="#ef4444" stroke-width="3" stroke-dasharray="5,3"/>`;
      } else if (isSel) {
        svg += `<circle cx="0" cy="0" r="${pinR + 6}" fill="none" stroke="#fef08a" stroke-width="2.5" stroke-dasharray="5,3"/>`;
      }
      if (p.defense >= 280) {
        svg += `<path d="M -7,-${pinR + 1} L 7,-${pinR + 1} L 4,-${pinR + 7} L -4,-${pinR + 7} Z" fill="#fef08a" stroke="#1e1b18" stroke-width="1"/>`;
      }
      svg += `<g filter="url(#dropS)">`;
      svg += `<circle cx="0" cy="0" r="${pinR}" fill="url(#goldR)"/>`;
      svg += `<circle cx="0" cy="0" r="${pinR - 2.6}" fill="${col}" stroke="#1a1410" stroke-width="1.2"/>`;
      svg += `<g transform="scale(${(pinR / 16).toFixed(2)})">${getClanKamonSvg(p.owner)}</g>`;
      svg += `</g>`;

      if (s.alliances.includes(p.owner)) {
        svg += `<circle cx="${pinR - 2}" cy="${-pinR + 2}" r="5.5" fill="#059669" stroke="#ecfdf5" stroke-width="1"/>`;
        svg += `<text x="${pinR - 2}" y="${-pinR + 4.8}" text-anchor="middle" font-size="7.2" font-weight="900" fill="#fff">盟</text>`;
      }
      if (p.autoManage && p.owner === "織田") {
        svg += `<circle cx="${-pinR + 2}" cy="${-pinR + 2}" r="5.2" fill="#2563eb" stroke="#dbeafe" stroke-width="1"/>`;
        svg += `<text x="${-pinR + 2}" y="${-pinR + 4.6}" text-anchor="middle" font-size="6.8" font-weight="900" fill="#fff">委</text>`;
      }

      svg += `<rect x="-30" y="${pinR + 1}" width="60" height="19" rx="3.5" fill="#0f141b" fill-opacity="0.9" stroke="${isSel ? "#fde047" : "#64748b"}" stroke-width="${isSel ? 1.5 : 0.7}"/>`;
      svg += `<text x="0" y="${pinR + 9.8}" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">${p.name}</text>`;
      svg += `<text x="0" y="${pinR + 17.8}" text-anchor="middle" font-size="8" font-weight="700" fill="${subCol}">${subTxt}</text>`;
      svg += `</g>`;
    }

    // 6. 軍団コマ（進軍・輸送・野戦・包囲）
    for (const army of s.armies) {
      const tot = getArmyTotalTroops(army);
      if (army.kind !== "transport" && tot <= 0) continue;
      const [ax, ay] = getArmyMapCoords(s, army);
      const col = army.kind === "transport" ? "#059669" : COLOR_MAP[army.owner] || "#38bdf8";
      const badge =
        army.kind === "transport"
          ? "📦輸送"
          : army.status === "fighting_field"
          ? "⚔激突"
          : army.status === "besieging"
          ? "🔥包囲"
          : army.status === "retreating"
          ? "↩帰還"
          : army.isShoseryoku
          ? `⚑${army.shName.slice(0, 2)}`
          : "🚩進軍";
      const label = army.kind === "transport" ? `${army.carTroops || 0}` : `${tot}`;

      svg += `<g data-army-id="${army.id}" class="map-node" transform="translate(${ax.toFixed(1)}, ${ay.toFixed(1)})" filter="url(#dropS)">`;
      if (army.status === "fighting_field") {
        svg += `<circle cx="0" cy="0" r="20" fill="rgba(250,204,21,0.28)" stroke="#facc15" stroke-width="2.2"/>`;
      }
      svg += `<rect x="-22" y="-14" width="44" height="24" rx="5" fill="${col}" stroke="#fef08a" stroke-width="1.6"/>`;
      svg += `<text x="0" y="-3" text-anchor="middle" font-size="8.2" font-weight="900" fill="#fff">${badge}</text>`;
      svg += `<text x="0" y="7" text-anchor="middle" font-size="9.5" font-weight="900" fill="#fef08a">${label}</text>`;
      svg += `</g>`;
    }

    // 7. ダメージ・砲撃フローティングFX
    for (const fx of s.mapFx) {
      svg += `<g transform="translate(${fx.x.toFixed(1)}, ${fx.y.toFixed(1)})" pointer-events="none">`;
      svg += `<rect x="-52" y="-12" width="104" height="19" rx="5" fill="#090d16" fill-opacity="0.92" stroke="${fx.color}" stroke-width="1.3"/>`;
      svg += `<text x="0" y="1.5" text-anchor="middle" font-size="10" font-weight="900" fill="${fx.color}">${this.esc(fx.text)}</text>`;
      svg += `</g>`;
    }

    svg += `</svg>`;

    const activeTech = s.activeResearch?.["織田"];
    const tMeta = activeTech ? getTechMeta(activeTech.techId) : null;
    const tickers = (s.tickerEvents || []).slice(0, 2);

    return `
      <div class="map-stage">
        <!-- 左上: 技術開発進行チップ -->
        <button class="tech-float-chip" id="btn-jump-tech">
          ${
            tMeta
              ? `${tMeta.icon} <b>${tMeta.name}</b> <small>あと${activeTech.remDays}日</small>`
              : `🔬 <b>技術未研究</b> <small>タップ</small>`
          }
        </button>

        <!-- 右上: リアルタイム進行・速度・モード・ズーム -->
        <div class="map-float-right">
          <div class="time-ctrl-row">
            <button class="time-btn ${s.simPaused ? "paused" : "running"}" id="btn-sim-toggle">${s.simPaused ? "▶ 進行" : "⏸ 停止"}</button>
            <button class="time-btn speed-btn" id="btn-sim-speed">${s.simSpeed}x</button>
          </div>
          <div class="seg-group glass-bar mini-seg">
            <button class="seg-btn ${s.mapViewMode === "military" ? "active" : ""}" data-mmode="military">兵</button>
            <button class="seg-btn ${s.mapViewMode === "town" ? "active" : ""}" data-mmode="town">町</button>
            <button class="seg-btn ${s.mapViewMode === "economy" ? "active" : ""}" data-mmode="economy">経</button>
          </div>
          <div class="zoom-stack">
            <button class="map-ctrl-btn" id="btn-z-in">＋</button>
            <button class="map-ctrl-btn" id="btn-z-out">－</button>
            <button class="map-ctrl-btn" id="btn-z-town" title="選択城の町並へ寄る">🏘</button>
            <button class="map-ctrl-btn" id="btn-z-all" title="全国表示">全</button>
          </div>
        </div>

        <div class="map-viewport ${heightClass}" id="map-viewport">
          ${svg}
        </div>

        ${
          s.mapCutin
            ? `<div class="map-cutin ${s.mapCutin.isCombo ? "combo" : ""}">
                 <div class="mc-title">${this.esc(s.mapCutin.title)}</div>
                 <div class="mc-sub">${this.esc(s.mapCutin.subtitle)}</div>
               </div>`
            : ""
        }

        <div class="ticker-dock">
          ${tickers.map((t) => `<div class="ticker-line"><span>${t.icon}</span> ${this.esc(t.text)}</div>`).join("")}
        </div>
      </div>
    `;
  }

  bindMapInteractions() {
    const s = this.state;
    const toggle = document.getElementById("btn-sim-toggle");
    if (toggle) toggle.addEventListener("click", () => { s.simPaused = !s.simPaused; this.renderAll(); this.syncSimLoop(); });

    const speed = document.getElementById("btn-sim-speed");
    if (speed) speed.addEventListener("click", () => {
      s.simSpeed = s.simSpeed === 1 ? 2 : s.simSpeed === 2 ? 4 : 1;
      this.renderAll();
      this.syncSimLoop();
    });

    const techChip = document.getElementById("btn-jump-tech");
    if (techChip) techChip.addEventListener("click", () => { this.activeTab = "tech"; this.renderAll(); });

    document.querySelectorAll("[data-mmode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        s.mapViewMode = btn.dataset.mmode;
        if (s.mapViewMode === "town" && this.mapCam.zoom < 1.65) {
          this.focusOnProvince(s.selectedPid, 2.2);
        }
        this.renderAll();
      });
    });

    const zIn = document.getElementById("btn-z-in");
    if (zIn) zIn.addEventListener("click", () => { this.mapCam.zoom = Math.min(3.8, this.mapCam.zoom * 1.3); this.renderAll(); });
    const zOut = document.getElementById("btn-z-out");
    if (zOut) zOut.addEventListener("click", () => { this.mapCam.zoom = Math.max(0.95, this.mapCam.zoom / 1.3); this.renderAll(); });
    const zTown = document.getElementById("btn-z-town");
    if (zTown) zTown.addEventListener("click", () => { this.focusOnProvince(s.selectedPid, 2.45); this.renderAll(); });
    const zAll = document.getElementById("btn-z-all");
    if (zAll) zAll.addEventListener("click", () => { this.mapCam = { cx: 620, cy: 520, zoom: 1.02 }; this.renderAll(); });

    // Pan / Pinch / Tap
    const vp = document.getElementById("map-viewport");
    const svg = document.getElementById("kakushin-svg");
    if (!vp || !svg) return;

    let dragging = false, moved = 0, lx = 0, ly = 0, pDist = 0, pZoom = 1;

    const onTap = (target) => {
      const armyEl = target?.closest?.("[data-army-id]");
      if (armyEl) return this.openArmySheet(Number(armyEl.dataset.armyId));

      const plotEl = target?.closest?.("[data-plot]");
      if (plotEl) {
        const [pid, idx] = plotEl.dataset.plot.split("_").map(Number);
        s.selectedPid = pid;
        this.openPlotSheet(pid, idx);
        return;
      }

      const fortEl = target?.closest?.("[data-fort-edge]");
      if (fortEl) {
        const [a, b] = fortEl.dataset.fortEdge.split("_").map(Number);
        this.openHighwayFortSheet(a, b);
        return;
      }

      const provEl = target?.closest?.("[data-pid]");
      if (provEl) {
        const pid = Number(provEl.dataset.pid);
        if (s.selectedPid === pid && this.mapCam.zoom < 2.1) {
          this.focusOnProvince(pid, 2.35);
        } else {
          s.selectedPid = pid;
        }
        this.renderAll();
      }
    };

    const applyView = () => {
      const { vx, vy, vw, vh } = this.getViewBox();
      svg.setAttribute("viewBox", `${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`);
    };

    vp.addEventListener("touchstart", (e) => {
      if (e.touches.length === 1) {
        dragging = true; moved = 0; lx = e.touches[0].clientX; ly = e.touches[0].clientY;
      } else if (e.touches.length === 2) {
        dragging = false;
        pDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        pZoom = this.mapCam.zoom;
      }
    }, { passive: true });

    vp.addEventListener("touchmove", (e) => {
      if (e.touches.length === 1 && dragging) {
        e.preventDefault();
        const cx = e.touches[0].clientX, cy = e.touches[0].clientY;
        const dx = cx - lx, dy = cy - ly;
        moved += Math.hypot(dx, dy);
        const rect = svg.getBoundingClientRect();
        const { vw, vh } = this.getViewBox();
        this.mapCam.cx -= (dx / Math.max(1, rect.width)) * vw;
        this.mapCam.cy -= (dy / Math.max(1, rect.height)) * vh;
        lx = cx; ly = cy;
        applyView();
      } else if (e.touches.length === 2 && pDist > 0) {
        e.preventDefault();
        const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        this.mapCam.zoom = Math.max(0.95, Math.min(3.8, pZoom * (dist / pDist)));
        moved = 99;
        applyView();
      }
    }, { passive: false });

    vp.addEventListener("touchend", (e) => {
      if (dragging && moved < 10 && e.changedTouches.length === 1) onTap(e.target);
      if (e.touches.length === 0) {
        if (moved >= 10) this.renderAll(); // Refresh town-plot LOD visibility after pinch/zoom!
        dragging = false; pDist = 0;
      }
    });

    vp.addEventListener("mousedown", (e) => { dragging = true; moved = 0; lx = e.clientX; ly = e.clientY; });
    vp.addEventListener("mousemove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lx, dy = e.clientY - ly;
      moved += Math.hypot(dx, dy);
      const rect = svg.getBoundingClientRect();
      const { vw, vh } = this.getViewBox();
      this.mapCam.cx -= (dx / Math.max(1, rect.width)) * vw;
      this.mapCam.cy -= (dy / Math.max(1, rect.height)) * vh;
      lx = e.clientX; ly = e.clientY;
      applyView();
    });
    vp.addEventListener("mouseup", (e) => {
      if (dragging && moved < 8) onTap(e.target);
      dragging = false;
    });
    vp.addEventListener("mouseleave", () => { dragging = false; });
    vp.addEventListener("wheel", (e) => {
      e.preventDefault();
      this.mapCam.zoom = Math.max(0.95, Math.min(3.8, this.mapCam.zoom * (e.deltaY < 0 ? 1.16 : 1 / 1.16)));
      this.renderAll();
    }, { passive: false });
  }

  // ------------------------------------------------------------
  // タブ1: 全国図（革新シームレス箱庭メイン画面）
  // ------------------------------------------------------------
  renderMapTab(container) {
    const s = this.state;
    const p = s.provinces[s.selectedPid];
    const isOda = p.owner === "織田";
    const tier = getCastleTierInfo(p.defense);
    const tOut = calcTownOutput(s, p);
    const maxDef = getMaxCastleDef(s, p);
    const maxPid = Object.keys(s.provinces).length;

    container.innerHTML = `
      ${this.buildKakushinMapSvg("map-vp-main")}

      <div class="prov-card">
        <div class="prov-head">
          <div class="prov-title-wrap">
            <span class="prov-badge" style="background:${COLOR_MAP[p.owner] || "#999"}">${p.owner}</span>
            <strong class="prov-title">${p.castle}</strong>
            <span class="prov-sub">(${p.name}・${p.specialty || "穀倉"}${p.isCoast ? "🌊" : ""})</span>
            <span class="keep-chip">${tier.name}</span>
          </div>
          <div class="inline-row">
            <button class="mini-nav-btn" id="btn-prev-p">◀</button>
            <button class="mini-nav-btn" id="btn-next-p">▶</button>
          </div>
        </div>

        <div class="mini-strip">
          <span>城主:<b>${p.lord || p.officers[0]}</b></span>
          <span>壁:<b>${p.defense}/${maxDef}</b></span>
          <span>金収:<b>+${calcMonthlyGoldNet(s, p)}</b>/月</span>
          <span>民忠:<b>${p.loyalty}</b></span>
        </div>

        <div class="stat-grid-3">
          <div class="stat-cell hl-gold"><span>💰 金 / 🌾 糧</span><b>${p.gold.toLocaleString()}</b><small>糧 ${p.rice.toLocaleString()}</small></div>
          <div class="stat-cell hl-blue"><span>⚔ 兵士 / 練度</span><b>${p.ash.toLocaleString()}</b><small>練${p.tr} / 人口${Math.floor(p.pop / 1000)}k</small></div>
          <div class="stat-cell"><span>🏘 町並 / 武将</span><b>${p.townGrid.filter((x) => x && (x.remDays || 0) <= 0).length}/8区画</b><small>家臣${p.officers.length}${p.ronin.length ? `・浪${p.ronin.length}` : ""}</small></div>
        </div>

        <div class="equip-bar">
          <span>🐎軍馬 <b>${p.horses || 0}</b><small>(+${tOut.horsesProd})</small></span>
          <span>🔫鉄砲 <b>${p.guns || 0}</b><small>(+${tOut.gunsProd})</small></span>
          <span>💣大筒 <b>${p.cannons || 0}</b><small>(+${tOut.cannonsProd})</small></span>
        </div>

        <div class="cmd-grid-4">
          <button class="cmd-btn cmd-war" id="c-march" ${!isOda ? "disabled" : ""}>⚔ 出陣</button>
          <button class="cmd-btn cmd-trn" id="c-trans" ${!isOda ? "disabled" : ""}>📦 輸送</button>
          <button class="cmd-btn cmd-mil" id="c-mil" ${!isOda ? "disabled" : ""}>🛡 募兵・装備</button>
          <button class="cmd-btn cmd-town" id="c-town">🏘 町並拡大</button>
          <button class="cmd-btn cmd-hr" id="c-hr" ${!isOda ? "disabled" : ""}>👤 人事</button>
          <button class="cmd-btn cmd-dip" id="c-dip">👑 外交・朝廷</button>
          <button class="cmd-btn cmd-nin" id="c-nin" ${isOda ? "disabled" : ""}>🥷 計略</button>
          <button class="cmd-btn cmd-mer" id="c-mer" ${!isOda || !s.merchantPresent ? "disabled" : ""}>⚖ 商人</button>
        </div>
      </div>
    `;

    this.bindMapInteractions();
    document.getElementById("btn-prev-p").addEventListener("click", () => {
      s.selectedPid = s.selectedPid <= 1 ? maxPid : s.selectedPid - 1;
      if (this.mapCam.zoom > 1.4) this.focusOnProvince(s.selectedPid);
      this.renderAll();
    });
    document.getElementById("btn-next-p").addEventListener("click", () => {
      s.selectedPid = s.selectedPid >= maxPid ? 1 : s.selectedPid + 1;
      if (this.mapCam.zoom > 1.4) this.focusOnProvince(s.selectedPid);
      this.renderAll();
    });
    document.getElementById("c-march").addEventListener("click", () => this.openMarchSheet());
    document.getElementById("c-trans").addEventListener("click", () => this.openTransportSheet());
    document.getElementById("c-mil").addEventListener("click", () => this.openMilitarySheet());
    document.getElementById("c-town").addEventListener("click", () => {
      this.activeTab = "build";
      this.focusOnProvince(s.selectedPid, 2.45);
      this.renderAll();
    });
    document.getElementById("c-hr").addEventListener("click", () => this.openHrSheet());
    document.getElementById("c-dip").addEventListener("click", () => this.openDiplomacySheet());
    document.getElementById("c-nin").addEventListener("click", () => this.openNinjaSheet());
    document.getElementById("c-mer").addEventListener("click", () => this.openMerchantSheet());
  }

  // ------------------------------------------------------------
  // タブ2: 町並・櫓（地図直結フォーカス＋8区画＆街道防衛リスト）
  // ------------------------------------------------------------
  renderBuildTab(container) {
    const s = this.state;
    const p = s.provinces[s.selectedPid];
    const isOda = p.owner === "織田";
    const tOut = calcTownOutput(s, p);
    const tier = getCastleTierInfo(p.defense);

    container.innerHTML = `
      ${this.buildKakushinMapSvg("map-vp-compact")}

      <div class="build-drawer">
        <div class="prov-head">
          <div class="prov-title-wrap">
            <span class="prov-badge" style="background:${COLOR_MAP[p.owner] || "#999"}">${p.owner}</span>
            <strong>${p.castle}</strong>
            <small class="prov-sub">金${p.gold.toLocaleString()} / ${p.isCoast ? "🌊海岸国" : "内陸国"}</small>
          </div>
          <div class="inline-row">
            <button class="btn-xs ${p.autoManage ? "btn-active" : "btn-sub"}" id="b-auto" ${!isOda ? "disabled" : ""}>${p.autoManage ? "委任ON" : "委任OFF"}</button>
            <button class="btn-xs btn-gold" id="b-keep" ${!isOda || tier.tier >= 4 || p.gold < tier.upgCost ? "disabled" : ""}>${tier.tier >= 4 ? "巨城済" : `天守(${tier.upgCost})`}</button>
          </div>
        </div>

        <div class="town-prod-strip">
          <span>💰+${tOut.goldIncome}/月</span>
          <span>🌾+${tOut.seasonRice}/秋</span>
          <span>🐎+${tOut.horsesProd}/月</span>
          <span>🔫+${tOut.gunsProd}/月</span>
          <span>💣+${tOut.cannonsProd}/月</span>
          <span>🛡+${tOut.autoRecruit}/月</span>
        </div>

        <div class="plot-grid-list">
          ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const sl = tOut.slotInfo[i];
            if (!sl) {
              return `<button class="plot-chip empty" data-bplot="${i}" ${!isOda ? "disabled" : ""}><b>＋ 区画${i + 1}</b><small>空き地</small></button>`;
            }
            return `<button class="plot-chip ${sl.isBuilding ? "building" : sl.adjCount > 0 ? "syn" : "built"}" data-bplot="${i}" ${!isOda ? "disabled" : ""}>
              <b>${sl.meta.icon} ${sl.meta.name} L${sl.lv}</b>
              <small>${sl.isBuilding ? `工事あと${sl.remDays}日` : sl.adjCount > 0 ? `✨連係+${sl.synPct}%` : "稼働中"}</small>
            </button>`;
          }).join("")}
        </div>

        <div class="sub-heading">🏹 隣接街道の防衛施設（櫓・支城砦）</div>
        <div class="fort-edge-list">
          ${p.adj.map((adjId) => {
            const np = s.provinces[adjId];
            const ek = getEdgeKey(s.selectedPid, adjId);
            const f = s.roadForts[ek];
            const fm = f ? getFortMeta(f.type) : null;
            return `<button class="fort-edge-btn" data-fedge="${s.selectedPid}_${adjId}">
              <span>${p.name}―${np.name} (${np.owner})</span>
              <b>${f ? `${fm.icon}${fm.name}${f.remDays > 0 ? `(残${f.remDays}日)` : ` HP${f.hp}`}` : "＋ 櫓/砦築造"}</b>
            </button>`;
          }).join("")}
        </div>
      </div>
    `;

    this.bindMapInteractions();
    document.getElementById("b-auto").addEventListener("click", () => {
      const r = cmdToggleAutoManage(s, s.selectedPid);
      this.showToast(r.msg, !r.ok);
      this.renderAll();
    });
    document.getElementById("b-keep").addEventListener("click", () => {
      const r = cmdUpgradeKeep(s, s.selectedPid);
      this.showToast(r.msg, !r.ok);
      this.renderAll();
    });
    container.querySelectorAll("[data-bplot]").forEach((b) => {
      b.addEventListener("click", () => this.openPlotSheet(s.selectedPid, Number(b.dataset.bplot)));
    });
    container.querySelectorAll("[data-fedge]").forEach((b) => {
      const [a, c] = b.dataset.fedge.split("_").map(Number);
      b.addEventListener("click", () => this.openHighwayFortSheet(a, c));
    });
  }

  // ------------------------------------------------------------
  // 町並区画 建設・増築・撤去ボトムシート（マップ直タップ対応）
  // ------------------------------------------------------------
  openPlotSheet(pid, idx) {
    const s = this.state;
    const p = s.provinces[pid];
    if (!p) return;
    if (p.owner !== "織田") {
      const sl = p.townGrid[idx];
      const m = sl ? getFacilityMeta(sl.type) : null;
      return this.showToast(`${p.castle}は${p.owner}領（区画${idx + 1}: ${m ? `${m.name} Lv.${sl.lv}` : "空き地"}）`);
    }
    const existing = p.townGrid[idx];
    if (existing && (existing.remDays || 0) > 0) {
      const m = getFacilityMeta(existing.type);
      return this.showToast(`${m?.name} Lv.${existing.lv} 建設中（あと${existing.remDays}日・担当:${existing.builder}）`);
    }

    if (existing) {
      const m = getFacilityMeta(existing.type);
      const maxed = existing.lv >= m.maxLv;
      const cost = Math.floor(m.costGold * (1 + existing.lv * 0.55));
      this.openSheet(
        `${m.icon} ${p.castle} 区画${idx + 1}：${m.name} Lv.${existing.lv}`,
        `
        <div class="sheet-note"><b>効果:</b> ${m.desc}</div>
        <div class="form-block">
          <label>普請担当武将（政道が高いほど工期短縮）</label>
          <select id="pl-off" class="form-select full-w">
            ${[...p.officers].sort((a, b) => getOffStat(s, b).政道 - getOffStat(s, a).政道).map((o) => `<option value="${this.esc(o)}">${o} (政${getOffStat(s, o).政道})</option>`).join("")}
          </select>
        </div>
        <button class="btn-primary full-w" id="pl-upg" ${maxed || p.gold < cost ? "disabled" : ""}>${maxed ? "最大Lv.3到達" : `⬆ Lv.${existing.lv + 1}へ増築 (金${cost})`}</button>
        <button class="btn-danger full-w mt-6" id="pl-del">🗑 撤去して更地に戻す</button>
        `
      );
      document.getElementById("pl-upg").addEventListener("click", () => {
        const res = cmdStartTownBuild(s, pid, idx, existing.type, document.getElementById("pl-off").value);
        if (!res.ok) return this.showToast(res.msg, true);
        this.closeSheet(true); this.renderAll(); this.showToast(res.msg);
      });
      document.getElementById("pl-del").addEventListener("click", () => {
        const res = cmdDemolishTownPlot(s, pid, idx);
        this.closeSheet(true); this.renderAll(); this.showToast(res.msg);
      });
      return;
    }

    const prev = p.townGrid[(idx + 7) % 8];
    const next = p.townGrid[(idx + 1) % 8];
    this.openSheet(
      `🏗 ${p.castle} 区画${idx + 1} に町並建設（金${p.gold.toLocaleString()}）`,
      `
      <div class="form-block">
        <label>普請担当武将</label>
        <select id="pl-off" class="form-select full-w">
          ${[...p.officers].sort((a, b) => getOffStat(s, b).政道 - getOffStat(s, a).政道).map((o) => `<option value="${this.esc(o)}">${o} (政${getOffStat(s, o).政道})</option>`).join("")}
        </select>
      </div>
      <div class="fac-list">
        ${KAKUSHIN_FACILITIES.map((f) => {
          const coastBlock = f.needCoast && !p.isCoast;
          const adjHit = [prev, next].filter((nb) => nb && (nb.remDays || 0) <= 0 && f.adjTarget.includes(nb.type)).length;
          return `<div class="slot-card ${coastBlock ? "dim-card" : ""}">
            <div>
              <strong>${f.icon} ${f.name}</strong> ${adjHit > 0 ? `<span class="badge badge-ally">✨連係+${Math.round(adjHit * f.adjBonus * 100)}%</span>` : ""} ${coastBlock ? `<span class="badge badge-warn">要海岸</span>` : ""}
              <div class="small-note">${f.desc} (${f.buildDays}日〜)</div>
            </div>
            <button class="btn-sm btn-save" data-pfac="${f.id}" ${coastBlock || p.gold < f.costGold ? "disabled" : ""}>金${f.costGold}</button>
          </div>`;
        }).join("")}
      </div>
      `
    );

    document.querySelectorAll("[data-pfac]").forEach((b) => {
      b.addEventListener("click", () => {
        const res = cmdStartTownBuild(s, pid, idx, b.dataset.pfac, document.getElementById("pl-off").value);
        if (!res.ok) return this.showToast(res.msg, true);
        this.closeSheet(true); this.renderAll(); this.showToast(res.msg);
      });
    });
  }

  // ------------------------------------------------------------
  // 街道防衛施設（弓櫓・鉄砲櫓・大筒櫓・支城砦）築造シート
  // ------------------------------------------------------------
  openHighwayFortSheet(a, b) {
    const s = this.state;
    const ek = getEdgeKey(a, b);
    const pa = s.provinces[a];
    const pb = s.provinces[b];
    const fort = s.roadForts[ek];

    if (fort) {
      const fm = getFortMeta(fort.type);
      this.openSheet(
        `${fm.icon} ${pa.name}―${pb.name}街道：${fm.name}`,
        `<div class="sheet-note">所有: <b>${fort.owner}家</b> / 耐久: ${fort.hp}/${fort.maxHp}<br>${fort.remDays > 0 ? `建設中（あと${fort.remDays}日）` : fm.desc}</div>
         ${fort.owner === "織田" ? `<button class="btn-danger full-w mt-6" id="f-del">🗑 この防衛施設を撤去</button>` : ""}`
      );
      const del = document.getElementById("f-del");
      if (del) del.addEventListener("click", () => {
        cmdDemolishHighwayFort(s, ek);
        this.closeSheet(true); this.renderAll(); this.showToast("防衛施設を撤去しました");
      });
      return;
    }

    this.openSheet(
      `🏰 ${pa.name}―${pb.name}街道 防衛施設を築造`,
      `<div class="sheet-note">通過する敵軍を自動で迎撃します。「支城砦」は敵の進軍を足止めできます。</div>
       <div class="fac-list">
         ${HIGHWAY_FORTS.map((f) => {
           const techLocked = f.reqTech && !hasTech(s, "織田", f.reqTech);
           const reqName = techLocked ? getTechMeta(f.reqTech)?.name : "";
           return `<div class="slot-card ${techLocked ? "dim-card" : ""}">
             <div>
               <strong>${f.icon} ${f.name}</strong> ${techLocked ? `<span class="badge badge-warn">要:${reqName}</span>` : ""}
               <div class="small-note">${f.desc}（威力${f.atk} / 耐久${f.hp} / ${f.buildDays}日）</div>
             </div>
             <button class="btn-sm btn-save" data-btype="${f.id}" ${techLocked ? "disabled" : ""}>金${f.costGold}</button>
           </div>`;
         }).join("")}
       </div>`
    );

    document.querySelectorAll("[data-btype]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const res = cmdBuildHighwayFort(s, a, b, btn.dataset.btype);
        if (!res.ok) return this.showToast(res.msg, true);
        this.closeSheet(true); this.renderAll(); this.showToast(res.msg);
      });
    });
  }

  // ------------------------------------------------------------
  // タブ3: 『革新』技術開発ツリー（6系統×4段階＝全24技術）
  // ------------------------------------------------------------
  renderTechTab(container) {
    const s = this.state;
    const odaTechs = s.techs["織田"] || [];
    const active = s.activeResearch?.["織田"];
    const activeMeta = active ? getTechMeta(active.techId) : null;
    const infra = getFactionInfrastructure(s, "織田");
    const list = KAKUSHIN_TECHS.filter((t) => t.branch === this.techBranch);

    container.innerHTML = `
      <div class="panel-scroll">
        <div class="infra-card">
          <div class="infra-top">
            <strong>🔬 織田家 技術開発 (${odaTechs.length}/24)</strong>
            <span>匠:${infra.artisan} 鍛:${infra.smith} 牧:${infra.ranch} 寺:${infra.temple} 南:${infra.nanban}</span>
          </div>
          ${
            activeMeta
              ? `<div class="research-bar-box">
                   <div><b>研究中: ${activeMeta.icon} ${activeMeta.name}</b>（担当:${active.officers.join("・")}）</div>
                   <div class="progress-track"><div class="progress-fill" style="width:${Math.round(((active.totalDays - active.remDays) / active.totalDays) * 100)}%"></div></div>
                   <div class="inline-row between"><small>残り ${active.remDays}/${active.totalDays} 日</small><button class="btn-xs btn-danger" id="t-cancel">中止</button></div>
                 </div>`
              : `<div class="small-note">現在研究中の技術はありません。各系統から研究を選択してください。</div>`
          }
        </div>

        <div class="branch-tabs">
          ${TECH_BRANCHES.map((br) => {
            const done = KAKUSHIN_TECHS.filter((t) => t.branch === br.id && odaTechs.includes(t.id)).length;
            return `<button class="br-btn ${this.techBranch === br.id ? "active" : ""}" data-br="${br.id}">${br.icon} ${br.name}<small>${done}/4</small></button>`;
          }).join("")}
        </div>

        <div class="tech-list">
          ${list.map((t) => {
            const done = odaTechs.includes(t.id);
            const isCur = active?.techId === t.id;
            const chk = canResearchTech(s, "織田", t.id);
            return `<div class="tech-card ${done ? "done" : isCur ? "running" : chk.ok ? "avail" : "locked"}">
              <div class="list-card-top">
                <strong>Tier${t.tier} ${t.icon} ${t.name}</strong>
                <span class="badge ${done ? "badge-ally" : isCur ? "badge-gold" : chk.ok ? "badge-blue" : "badge-dim"}">${done ? "習得済" : isCur ? `あと${active.remDays}日` : chk.ok ? "研究可" : "条件未達"}</span>
              </div>
              <div class="small-note">${t.desc}</div>
              <div class="tech-req-row">
                <span>費用: 金${t.costGold} / 標準${t.days}日 / 適性:${t.statKey}</span>
                <span>要匠ノ町:${t.reqArtisan}${t.reqSpecial ? `・${getFacilityMeta(t.reqSpecial)?.name}` : ""}</span>
              </div>
              ${
                !done && !isCur
                  ? `<button class="btn-sm ${chk.ok ? "btn-primary" : "btn-secondary"} full-w mt-4" data-rtech="${t.id}" ${!chk.ok ? "disabled" : ""}>${chk.ok ? `🔬 研究開始（担当武将を選択）` : chk.reason}</button>`
                  : ""
              }
            </div>`;
          }).join("")}
        </div>
      </div>
    `;

    const cBtn = document.getElementById("t-cancel");
    if (cBtn) cBtn.addEventListener("click", () => {
      cmdCancelTechResearch(s);
      this.renderAll();
      this.showToast("技術研究を中止しました");
    });

    container.querySelectorAll("[data-br]").forEach((b) => {
      b.addEventListener("click", () => { this.techBranch = b.dataset.br; this.renderAll(); });
    });
    container.querySelectorAll("[data-rtech]").forEach((b) => {
      b.addEventListener("click", () => this.openTechStartSheet(b.dataset.rtech));
    });
  }

  openTechStartSheet(techId) {
    const s = this.state;
    const t = getTechMeta(techId);
    const odaOffs = Object.values(s.provinces)
      .filter((p) => p.owner === "織田")
      .flatMap((p) => p.officers)
      .sort((a, b) => (getOffStat(s, b)[t.statKey] || 75) - (getOffStat(s, a)[t.statKey] || 75));

    this.openSheet(
      `🔬 ${t.icon} 技術【${t.name}】研究担当を選択`,
      `
      <div class="sheet-note"><b>効果:</b> ${t.desc}<br><b>費用:</b> 金${t.costGold.toLocaleString()} / <b>重視能力:</b> ${t.statKey}</div>
      <div class="form-block">
        <label>主担当武将</label>
        <select id="rt-o1" class="form-select full-w">
          ${odaOffs.map((o) => `<option value="${this.esc(o)}">${o} (${t.statKey}:${getOffStat(s, o)[t.statKey]})</option>`).join("")}
        </select>
      </div>
      <div class="form-block">
        <label>副担当武将（任意・研究加速）</label>
        <select id="rt-o2" class="form-select full-w">
          <option value="">なし</option>
          ${odaOffs.map((o, i) => `<option value="${this.esc(o)}" ${i === 1 ? "selected" : ""}>${o} (${t.statKey}:${getOffStat(s, o)[t.statKey]})</option>`).join("")}
        </select>
      </div>
      <div id="rt-est" class="sheet-note"></div>
      <button class="btn-primary full-w" id="rt-go">🔬 研究を開始する</button>
      `
    );

    const o1 = document.getElementById("rt-o1");
    const o2 = document.getElementById("rt-o2");
    const est = document.getElementById("rt-est");
    const updateEst = () => {
      const picks = [o1.value, o2.value].filter((x, idx, arr) => x && arr.indexOf(x) === idx);
      est.textContent = `予定工期: 約 ${calcTechDays(s, "織田", t, picks)} 日（時間進行で完了）`;
    };
    o1.addEventListener("change", updateEst);
    o2.addEventListener("change", updateEst);
    updateEst();

    document.getElementById("rt-go").addEventListener("click", () => {
      const picks = [o1.value, o2.value].filter((x, idx, arr) => x && arr.indexOf(x) === idx);
      const res = cmdStartTechResearch(s, techId, picks);
      if (!res.ok) return this.showToast(res.msg, true);
      this.closeSheet(true);
      this.renderAll();
      this.showToast(res.msg);
    });
  }

  // ------------------------------------------------------------
  // タブ4: 家臣団267名（適性S/A/B/C）＆諸勢力8衆＆勢力番付23家
  // ------------------------------------------------------------
  renderRosterTab(container) {
    const s = this.state;
    const header = `
      <div class="seg-group">
        <button class="seg-btn ${this.rosterSub === "officers" ? "active" : ""}" data-rsub="officers">家臣団(267)</button>
        <button class="seg-btn ${this.rosterSub === "shoseryoku" ? "active" : ""}" data-rsub="shoseryoku">諸勢力(8)</button>
        <button class="seg-btn ${this.rosterSub === "factions" ? "active" : ""}" data-rsub="factions">勢力番付(23)</button>
      </div>
    `;

    let body = "";
    if (this.rosterSub === "officers") {
      const rows = [];
      for (const [pidS, p] of Object.entries(s.provinces)) {
        const pid = Number(pidS);
        for (const o of p.officers) rows.push({ name: o, pid, castle: p.castle, owner: p.owner, isLord: p.lord === o, status: "現役", st: getOffStat(s, o), rk: getOfficerRank(s, o) });
        for (const r of p.ronin) rows.push({ name: r, pid, castle: p.name, owner: p.owner, isLord: false, status: "浪人", st: getOffStat(s, r), rk: getOfficerRank(s, r) });
      }
      const filtered = rows
        .filter((r) => {
          if (this.offFilter === "oda" && !(r.owner === "織田" && r.status === "現役")) return false;
          if (this.offFilter === "ronin" && r.status !== "浪人") return false;
          if (this.offQuery && !r.name.includes(this.offQuery) && !r.castle.includes(this.offQuery)) return false;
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
          ${filtered.map((r) => {
            const apt = r.st.apt || { 足軽: "B", 騎馬: "B", 鉄砲: "C", 兵器: "C" };
            return `<div class="list-card" data-jpid="${r.pid}">
              <div class="list-card-top">
                <div><span class="prov-badge" style="background:${r.status === "浪人" ? "#64748b" : COLOR_MAP[r.owner] || "#999"}">${r.status === "浪人" ? "浪" : r.owner}</span> <strong>${r.name}</strong> <span class="rank-chip">${r.st.art || "槍衾"}</span></div>
                <small class="eff-txt">${r.castle}</small>
              </div>
              <div class="apt-row">
                <span>統<b>${r.st.統率}</b> 武<b>${r.st.武勇}</b> 知<b>${r.st.知略}</b> 政<b>${r.st.政道}</b></span>
                <span class="apt-chips">
                  足<em class="${getAptBadgeClass(apt.足軽)}">${apt.足軽}</em>
                  騎<em class="${getAptBadgeClass(apt.騎馬)}">${apt.騎馬}</em>
                  鉄<em class="${getAptBadgeClass(apt.鉄砲)}">${apt.鉄砲}</em>
                  兵<em class="${getAptBadgeClass(apt.兵器)}">${apt.兵器}</em>
                </span>
              </div>
            </div>`;
          }).join("")}
        </div>
      `;
    } else if (this.rosterSub === "shoseryoku") {
      body = `
        <div class="sheet-note">諸勢力と「協定」を結ぶと、友好度50以上で<b>援軍出陣</b>、80以上で<b>軍備・研究支援</b>を要請できます。</div>
        <div class="scroll-list">
          ${SHOSERYOKU_FACTIONS.map((sh) => {
            const st = s.shoseryoku[sh.id] || { favor: 15, cooldown: 0 };
            const home = s.provinces[sh.pid];
            return `<div class="list-card">
              <div class="list-card-top">
                <strong>${sh.icon} ${sh.name} <small class="rank-chip">${sh.type}</small></strong>
                <b class="eff-txt">友好 ${st.favor}/100</b>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:${st.favor}%"></div></div>
              <div class="small-note">拠点:${home?.name} | 恩恵: ${sh.bonusDesc}${st.cooldown > 0 ? `（待機あと${st.cooldown}日）` : ""}</div>
              <div class="inline-row mt-4">
                <button class="btn-xs btn-save half-col" data-sh-neg="${sh.id}">協定(金350)</button>
                <button class="btn-xs btn-primary half-col" data-sh-sup="${sh.id}" data-mode="reinforce" ${st.favor < 50 || st.cooldown > 0 ? "disabled" : ""}>援軍(好50)</button>
                <button class="btn-xs btn-gold half-col" data-sh-sup="${sh.id}" data-mode="gift" ${st.favor < 80 || st.cooldown > 0 ? "disabled" : ""}>支援(好80)</button>
              </div>
            </div>`;
          }).join("")}
        </div>
      `;
    } else {
      const fMap = {};
      for (const p of Object.values(s.provinces)) {
        if (!fMap[p.owner]) fMap[p.owner] = { owner: p.owner, daimyo: p.daimyo, lands: 0, ash: 0, offs: 0, techs: (s.techs[p.owner] || []).length };
        fMap[p.owner].lands++;
        fMap[p.owner].ash += p.ash;
        fMap[p.owner].offs += p.officers.length;
      }
      const ranked = Object.values(fMap).sort((a, b) => b.ash - a.ash);
      const maxA = Math.max(1, ranked[0]?.ash || 1);
      body = `
        <div class="scroll-list">
          ${ranked.map((f, i) => `
            <div class="list-card">
              <div class="list-card-top">
                <div><span class="rank-num">${i + 1}</span> <span class="prov-badge" style="background:${COLOR_MAP[f.owner] || "#999"}">${f.owner}</span> <strong>${f.daimyo}</strong> ${s.alliances.includes(f.owner) ? `<span class="badge badge-ally">盟</span>` : ""}</div>
                <b>兵 ${f.ash.toLocaleString()}</b>
              </div>
              <div class="power-bar-bg"><div class="power-bar-fill" style="width:${Math.max(4, Math.round((f.ash / maxA) * 100))}%;background:${COLOR_MAP[f.owner] || "#999"}"></div></div>
              <div class="list-card-bot"><span>領国:${f.lands}</span><span>武将:${f.offs}名</span><span>習得技術:${f.techs}</span></div>
            </div>
          `).join("")}
        </div>
      `;
    }

    container.innerHTML = `<div class="panel-flex">${header}${body}</div>`;
    container.querySelectorAll("[data-rsub]").forEach((b) => {
      b.addEventListener("click", () => { this.rosterSub = b.dataset.rsub; this.renderAll(); });
    });
    container.querySelectorAll("[data-of]").forEach((b) => {
      b.addEventListener("click", () => { this.offFilter = b.dataset.of; this.renderAll(); });
    });
    const q = document.getElementById("off-q");
    if (q) q.addEventListener("input", (e) => {
      this.offQuery = e.target.value.trim();
      this.renderAll();
      const rq = document.getElementById("off-q");
      if (rq) { rq.focus(); rq.setSelectionRange(rq.value.length, rq.value.length); }
    });
    const so = document.getElementById("off-s");
    if (so) so.addEventListener("change", (e) => { this.offSort = e.target.value; this.renderAll(); });
    container.querySelectorAll("[data-jpid]").forEach((el) => {
      el.addEventListener("click", () => {
        s.selectedPid = Number(el.dataset.jpid);
        this.focusOnProvince(s.selectedPid, 2.2);
        this.activeTab = "map";
        this.renderAll();
      });
    });
    container.querySelectorAll("[data-sh-neg]").forEach((b) => {
      b.addEventListener("click", () => {
        const r = cmdNegotiateShoseryoku(s, b.dataset.shNeg);
        this.showToast(r.msg, !r.ok);
        this.renderAll();
      });
    });
    container.querySelectorAll("[data-sh-sup]").forEach((b) => {
      b.addEventListener("click", () => {
        const r = cmdRequestShoseryokuSupport(s, b.dataset.shSup, b.dataset.mode);
        this.showToast(r.msg, !r.ok);
        if (r.ok && b.dataset.mode === "reinforce") {
          this.activeTab = "map";
          this.syncSimLoop();
        }
        this.renderAll();
      });
    });
  }

  // ------------------------------------------------------------
  // タブ5: 記録・一括進行
  // ------------------------------------------------------------
  renderLogTab(container) {
    const s = this.state;
    const odaLands = Object.values(s.provinces).filter((p) => p.owner === "織田");
    const sumG = odaLands.reduce((a, p) => a + calcMonthlyGoldNet(s, p), 0);
    const sumH = odaLands.reduce((a, p) => a + calcTownOutput(s, p).horsesProd, 0);
    const sumGn = odaLands.reduce((a, p) => a + calcTownOutput(s, p).gunsProd, 0);
    const sumC = odaLands.reduce((a, p) => a + calcTownOutput(s, p).cannonsProd, 0);
    const builds = [];
    for (const p of odaLands) {
      p.townGrid.forEach((sl) => {
        if (sl && (sl.remDays || 0) > 0) builds.push(`${p.castle}: ${getFacilityMeta(sl.type)?.name}L${sl.lv} (あと${sl.remDays}日)`);
      });
    }

    container.innerHTML = `
      <div class="panel-flex">
        <button class="btn-next-month" id="l-next-m">
          » 翌月まで一括進行（${s.year}年${s.month}月${s.day}日 ➔ 翌月）
          <small>普請・研究・軍団進軍・戦闘・AI動作をすべて自動解決</small>
        </button>

        <div class="infra-card">
          <b>織田領 (${odaLands.length}国) 月次生産予測</b>
          <div class="small-note">💰金収: +${sumG.toLocaleString()} | 🐎軍馬+${sumH} | 🔫鉄砲+${sumGn} | 💣大筒+${sumC}</div>
          ${builds.length ? `<div class="small-note"><b>普請中 (${builds.length}):</b> ${builds.slice(0, 4).join(" / ")}</div>` : ""}
        </div>

        <div class="sub-heading">📜 戦国史・合戦速報ログ</div>
        <div class="log-list">
          ${s.logs.map((l) => `<div class="log-item">${this.esc(l)}</div>`).join("")}
        </div>
      </div>
    `;
    document.getElementById("l-next-m").addEventListener("click", () => this.doFastForwardMonth());
  }

  // ------------------------------------------------------------
  // 出陣シート（前回設定兵種を記憶＆装備不足/未設定は自動で「足軽」！）
  // ------------------------------------------------------------
  openMarchSheet() {
    const s = this.state;
    const src = s.provinces[s.selectedPid];
    const targets = src.adj.filter((id) => !s.alliances.includes(s.provinces[id].owner));
    if (!targets.length) return this.showToast("出陣可能な隣接国がありません。", true);
    if (src.officers.length <= 1) return this.showToast("留守居役を含め2名以上の武将が必要です。", true);

    const saved = getSavedMarchSetup(s, s.selectedPid);
    const totalAvail = Math.max(0, src.ash - 50);
    const autoCounts = [
      Math.floor(totalAvail * 0.35),
      Math.floor(totalAvail * 0.25),
      Math.floor(totalAvail * 0.25),
      Math.floor(totalAvail * 0.15),
      0,
    ];

    // 装備チェックして足りない兵種は自動で「足軽」へフォールバック！
    let remH = src.horses || 0, remG = src.guns || 0, remC = src.cannons || 0;
    const fallbackNote = [];
    const chosenClasses = saved.map((row, i) => {
      const cls = normalizeUnitClass(row.unitClass);
      const cnt = autoCounts[i];
      if (cnt <= 0 || cls === "足軽" || cls === "弓隊") return cls;
      const meta = getUnitClassMeta(cls);
      const needH = Math.ceil(cnt * meta.reqHorse);
      const needG = Math.ceil(cnt * meta.reqGun);
      const needC = Math.ceil(cnt * meta.reqCannon);
      if (needH <= remH && needG <= remG && needC <= remC) {
        remH -= needH; remG -= needG; remC -= needC;
        return cls;
      }
      fallbackNote.push(`第${i + 1}隊:${cls}→足軽`);
      return "足軽";
    });

    this.openSheet(
      `⚔ ${src.castle} - 出陣編成（前回兵種継承）`,
      `
      ${fallbackNote.length ? `<div class="sheet-note warn-note">※装備不足のため自動切替: ${fallbackNote.join("・")}</div>` : ""}
      <div id="m-preview"></div>
      <div class="form-block">
        <label>進軍目標（隣接城）</label>
        <select id="m-dst" class="form-select full-w">
          ${targets.map((id) => {
            const dp = s.provinces[id];
            return `<option value="${id}">${dp.castle} (${dp.name}・${dp.owner} / 兵${dp.ash} / 壁${dp.defense})</option>`;
          }).join("")}
        </select>
      </div>
      ${[0, 1, 2, 3, 4].map((i) => {
        const sLead = saved[i]?.leader;
        const dLead = sLead && src.officers.includes(sLead) ? sLead : src.officers[i % src.officers.length];
        return `<div class="unit-cfg-row">
          <span class="u-idx">${i === 0 ? "★主将" : `第${i + 1}隊`}</span>
          <select id="ml-${i}" class="form-select sm-sel">
            ${src.officers.map((o) => `<option value="${this.esc(o)}" ${o === dLead ? "selected" : ""}>${o}</option>`).join("")}
          </select>
          <select id="mc-${i}" class="form-select xs-sel">
            ${UNIT_CLASSES.map((uc) => `<option value="${uc.id}" ${uc.id === chosenClasses[i] ? "selected" : ""}>${uc.id}</option>`).join("")}
          </select>
          <input type="number" id="mn-${i}" class="form-input xs-inp" min="0" value="${autoCounts[i]}"/>
        </div>`;
      }).join("")}
      <div class="inline-row mt-6">
        <div class="half-col"><label>💰携帯金 (保${src.gold})</label><input id="m-gold" type="number" class="form-input full-w" min="0" max="${src.gold}" value="${Math.floor(src.gold * 0.3)}"/></div>
        <div class="half-col"><label>🌾携帯米 (保${src.rice})</label><input id="m-rice" type="number" class="form-input full-w" min="0" max="${src.rice}" value="${Math.floor(src.rice * 0.5)}"/></div>
      </div>
      <button class="btn-danger full-w mt-8" id="m-go">🚩 全国マップへ出陣！</button>
      `
    );

    const prev = document.getElementById("m-preview");
    const update = () => {
      let tot = 0, rH = 0, rG = 0, rC = 0;
      for (let i = 0; i < 5; i++) {
        const cls = document.getElementById(`mc-${i}`).value;
        const cnt = Math.max(0, Number(document.getElementById(`mn-${i}`).value) || 0);
        const eq = checkEquipAvailabilityForClass(src, cls, cnt);
        tot += cnt; rH += eq.reqH; rG += eq.reqG; rC += eq.reqC;
      }
      const eqWarn = rH > src.horses || rG > src.guns || rC > src.cannons || tot >= src.ash;
      prev.innerHTML = `<div class="res-hero ${eqWarn ? "warn" : ""}">
        出撃兵: <b>${tot}/${src.ash}</b> ｜ 装備要: 🐎${rH}/${src.horses} 🔫${rG}/${src.guns} 💣${rC}/${src.cannons}
      </div>`;
    };
    for (let i = 0; i < 5; i++) {
      document.getElementById(`mc-${i}`).addEventListener("change", update);
      document.getElementById(`mn-${i}`).addEventListener("input", update);
    }
    update();

    document.getElementById("m-go").addEventListener("click", () => {
      const cfgs = [0, 1, 2, 3, 4].map((i) => ({
        leader: document.getElementById(`ml-${i}`).value,
        unitClass: document.getElementById(`mc-${i}`).value,
        count: Number(document.getElementById(`mn-${i}`).value),
      }));
      const res = dispatchCombatArmy(s, s.selectedPid, Number(document.getElementById("m-dst").value), cfgs, Number(document.getElementById("m-gold").value), Number(document.getElementById("m-rice").value));
      if (!res.ok) return this.showToast(res.msg, true);
      this.closeSheet(true); this.renderAll(); this.syncSimLoop(); this.showToast(res.msg);
    });
  }

  openTransportSheet() {
    const s = this.state;
    const src = s.provinces[s.selectedPid];
    const adjs = src.adj.filter((id) => s.provinces[id].owner === "織田");
    if (!adjs.length) return this.showToast("隣接する自領がありません。", true);
    this.openSheet(
      `📦 ${src.castle} - 輸送隊派遣`,
      `
      <div class="form-block"><label>輸送先</label><select id="tr-dst" class="form-select full-w">${adjs.map((id) => `<option value="${id}">${s.provinces[id].castle} (${s.provinces[id].name})</option>`).join("")}</select></div>
      <div class="inline-row"><div class="half-col"><label>兵士(保${src.ash})</label><input id="tr-t" type="number" class="form-input full-w" min="0" value="0"/></div><div class="half-col"><label>軍馬(保${src.horses})</label><input id="tr-h" type="number" class="form-input full-w" min="0" value="0"/></div></div>
      <div class="inline-row"><div class="half-col"><label>鉄砲(保${src.guns})</label><input id="tr-g" type="number" class="form-input full-w" min="0" value="0"/></div><div class="half-col"><label>大筒(保${src.cannons})</label><input id="tr-c" type="number" class="form-input full-w" min="0" value="0"/></div></div>
      <div class="inline-row"><div class="half-col"><label>金(保${src.gold})</label><input id="tr-gold" type="number" class="form-input full-w" min="0" value="${Math.floor(src.gold / 2)}"/></div><div class="half-col"><label>兵糧(保${src.rice})</label><input id="tr-rice" type="number" class="form-input full-w" min="0" value="${Math.floor(src.rice / 2)}"/></div></div>
      <button class="btn-primary full-w mt-8" id="tr-go">📦 輸送隊を出発させる</button>
      `
    );
    document.getElementById("tr-go").addEventListener("click", () => {
      const r = dispatchTransportArmy(s, s.selectedPid, Number(document.getElementById("tr-dst").value), Number(document.getElementById("tr-t").value), Number(document.getElementById("tr-h").value), Number(document.getElementById("tr-g").value), Number(document.getElementById("tr-c").value), Number(document.getElementById("tr-gold").value), Number(document.getElementById("tr-rice").value));
      if (!r.ok) return this.showToast(r.msg, true);
      this.closeSheet(true); this.renderAll(); this.syncSimLoop(); this.showToast(r.msg);
    });
  }

  openArmySheet(armyId) {
    const s = this.state;
    const a = s.armies.find((x) => x.id === armyId);
    if (!a) return;
    const src = s.provinces[a.srcPid], dst = s.provinces[a.dstPid];
    this.openSheet(
      `${a.kind === "transport" ? "📦" : "🚩"} ${a.owner}軍団 (${src?.name}→${dst?.name})`,
      a.kind === "transport"
        ? `<div class="sheet-note">輸送中 (${Math.round(a.progress * 100)}%)<br>兵${a.carTroops}/馬${a.carHorses}/銃${a.carGuns}/筒${a.carCannons}/金${a.carGold}/糧${a.carRice}</div>`
        : `<div class="sheet-note">状態: ${a.status} / 兵糧: ${a.carRice || 0}</div>
           <div class="fac-list">${a.units.map((u) => `<div class="slot-card"><div><strong>${getUnitClassMeta(u.unitClass).icon} ${u.leader}（${u.unitClass}）</strong><div class="small-note">戦法:${u.art} / 闘志:${Math.round(u.gauge || 0)}%</div></div><span class="badge badge-blue">${u.count}名</span></div>`).join("")}</div>
           ${a.owner === "織田" && a.status !== "retreating" ? `<button class="btn-danger full-w mt-6" id="a-ret">↩ 帰還命令</button>` : ""}`
    );
    const rb = document.getElementById("a-ret");
    if (rb) rb.addEventListener("click", () => {
      cmdOrderArmyRetreat(s, a.id);
      this.closeSheet(true); this.renderAll(); this.showToast("帰還命令を発令しました");
    });
  }

  openMilitarySheet() {
    const s = this.state;
    const p = s.provinces[s.selectedPid];
    this.openSheet(
      `🛡 ${p.castle} - 募兵・装備調達・教練`,
      `
      <div class="sheet-note">兵:${p.ash} | 🐎${p.horses} | 🔫${p.guns} | 💣${p.cannons} | 練${p.tr} | 壁${p.defense}/${getMaxCastleDef(s, p)}</div>
      <div class="form-block"><label>募兵（1名: 金1・糧1）</label><div class="inline-row"><input id="ms-rec" type="number" class="form-input" value="300"/><button class="btn-primary" id="ms-rec-btn">募兵</button></div></div>
      <div class="form-block"><label>装備緊急買付</label><div class="inline-row"><select id="ms-eq" class="form-select"><option value="horses">🐎軍馬</option><option value="guns">🔫鉄砲</option><option value="cannons">💣大筒</option></select><input id="ms-qty" type="number" class="form-input" value="60"/><button class="btn-secondary" id="ms-eq-btn">調達</button></div></div>
      <div class="inline-row mt-6">
        <button class="btn-secondary half-col" id="ms-tr-btn">⚔ 教練(糧200)</button>
        <button class="btn-secondary half-col" id="ms-rep-btn">🧱 城壁修復(金200)</button>
      </div>
      `
    );
    document.getElementById("ms-rec-btn").addEventListener("click", () => {
      const r = cmdRecruit(s, s.selectedPid, Number(document.getElementById("ms-rec").value));
      this.showToast(r.msg, !r.ok); if (r.ok) { this.closeSheet(true); this.renderAll(); }
    });
    document.getElementById("ms-eq-btn").addEventListener("click", () => {
      const r = cmdBuyEquipment(s, s.selectedPid, document.getElementById("ms-eq").value, Number(document.getElementById("ms-qty").value));
      this.showToast(r.msg, !r.ok); if (r.ok) { this.closeSheet(true); this.renderAll(); }
    });
    document.getElementById("ms-tr-btn").addEventListener("click", () => {
      const r = cmdTrainProvince(s, s.selectedPid);
      this.showToast(r.msg, !r.ok); if (r.ok) { this.closeSheet(true); this.renderAll(); }
    });
    document.getElementById("ms-rep-btn").addEventListener("click", () => {
      const r = cmdRepairCastle(s, s.selectedPid);
      this.showToast(r.msg, !r.ok); if (r.ok) { this.closeSheet(true); this.renderAll(); }
    });
  }

  openHrSheet() {
    const s = this.state;
    const p = s.provinces[s.selectedPid];
    const myOthers = Object.entries(s.provinces).filter(([id, x]) => x.owner === "織田" && Number(id) !== s.selectedPid);
    this.openSheet(
      `👤 ${p.castle} - 人事（城主・登用・異動）`,
      `
      <div class="form-block"><label>城主任命（現在: ${p.lord}）</label><div class="inline-row"><select id="hr-lord" class="form-select">${p.officers.map((o) => `<option value="${this.esc(o)}" ${o === p.lord ? "selected" : ""}>${o}</option>`).join("")}</select><button class="btn-secondary" id="hr-lord-btn">任命</button></div></div>
      <div class="form-block"><label>在野浪人の登用 (金150)</label>
        ${p.ronin.length ? p.ronin.map((r) => `<div class="slot-card"><div><strong>${r}</strong> <small>統${getOffStat(s, r).統率} 武${getOffStat(s, r).武勇} 知${getOffStat(s, r).知略} 政${getOffStat(s, r).政道}</small></div><button class="btn-sm btn-save" data-hr-ron="${this.esc(r)}">登用</button></div>`).join("") : `<div class="small-note">在野浪人はいません。</div>`}
      </div>
      ${myOthers.length && p.officers.length > 1 ? `<div class="form-block"><label>他城へ異動</label><div class="inline-row"><select id="hr-mo" class="form-select">${p.officers.map((o) => `<option value="${this.esc(o)}">${o}</option>`).join("")}</select><select id="hr-md" class="form-select">${myOthers.map(([id, x]) => `<option value="${id}">${x.castle}</option>`).join("")}</select><button class="btn-primary" id="hr-mv-btn">異動</button></div></div>` : ""}
      `
    );
    document.getElementById("hr-lord-btn").addEventListener("click", () => {
      const r = cmdAppointLord(s, s.selectedPid, document.getElementById("hr-lord").value);
      this.showToast(r.msg, !r.ok); if (r.ok) { this.closeSheet(true); this.renderAll(); }
    });
    document.querySelectorAll("[data-hr-ron]").forEach((b) => {
      b.addEventListener("click", () => {
        const r = cmdRecruitRonin(s, s.selectedPid, b.dataset.hrRon);
        this.showToast(r.msg, !r.ok); if (r.ok) { this.closeSheet(true); this.renderAll(); }
      });
    });
    const mv = document.getElementById("hr-mv-btn");
    if (mv) mv.addEventListener("click", () => {
      const r = cmdTransferOfficer(s, s.selectedPid, Number(document.getElementById("hr-md").value), document.getElementById("hr-mo").value);
      this.showToast(r.msg, !r.ok); if (r.ok) { this.closeSheet(true); this.renderAll(); }
    });
  }

  openDiplomacySheet() {
    const s = this.state;
    const p = s.provinces[s.selectedPid];
    const isEn = p.owner !== "織田";
    const isAl = s.alliances.includes(p.owner);
    const rk = COURT_RANKS[s.courtRankIdx];
    this.openSheet(
      `👑 外交・朝廷（現官位: ${rk.title}）`,
      `<div class="stack-btns">
        <button class="btn-primary full-w" id="dp-court" ${s.courtRankIdx >= COURT_RANKS.length - 1 ? "disabled" : ""}>👑 朝廷献金 (金${600 + s.courtRankIdx * 350})</button>
        <button class="btn-secondary full-w" id="dp-ally" ${!isEn || isAl ? "disabled" : ""}>🤝 ${p.owner}家と同盟締結 (金550)</button>
        <button class="btn-secondary full-w" id="dp-brk" ${!isAl ? "disabled" : ""}>📜 ${p.owner}家との同盟破棄</button>
        <button class="btn-danger full-w" id="dp-thr" ${!isEn ? "disabled" : ""}>🏳 ${p.owner}家へ降伏勧告</button>
      </div>`
    );
    document.getElementById("dp-court").addEventListener("click", () => { const r = cmdCourtDonation(s); this.showToast(r.msg, !r.ok); this.closeSheet(true); this.renderAll(); });
    document.getElementById("dp-ally").addEventListener("click", () => { const r = cmdAlliance(s, s.selectedPid); this.showToast(r.msg, !r.ok); this.closeSheet(true); this.renderAll(); });
    document.getElementById("dp-brk").addEventListener("click", () => { const r = cmdBreakAlliance(s, p.owner); this.showToast(r.msg, !r.ok); this.closeSheet(true); this.renderAll(); });
    document.getElementById("dp-thr").addEventListener("click", () => { const r = cmdThreat(s, s.selectedPid); this.showToast(r.msg, !r.ok); this.closeSheet(true); this.renderAll(); });
  }

  openNinjaSheet() {
    const s = this.state;
    const p = s.provinces[s.selectedPid];
    this.openSheet(
      `🥷 ${p.castle} への計略工作 (金180)`,
      `<div class="stack-btns">
        <button class="btn-danger full-w" id="nj-ar">🔥 焼討（兵糧・城壁破壊）</button>
        <button class="btn-primary full-w" id="nj-pu">🕵 引き抜き工作（配下武将を寝返らせる）</button>
        <button class="btn-secondary full-w" id="nj-ru">🗣 流言飛語（民忠低下）</button>
      </div>`
    );
    document.getElementById("nj-ar").addEventListener("click", () => { const r = cmdNinja(s, s.selectedPid, "arson"); this.closeSheet(true); this.renderAll(); this.showToast(r.msg, !r.ok); });
    document.getElementById("nj-pu").addEventListener("click", () => { const r = cmdNinja(s, s.selectedPid, "pull"); this.closeSheet(true); this.renderAll(); this.showToast(r.msg, !r.ok); });
    document.getElementById("nj-ru").addEventListener("click", () => { const r = cmdNinja(s, s.selectedPid, "rumor"); this.closeSheet(true); this.renderAll(); this.showToast(r.msg, !r.ok); });
  }

  openMerchantSheet() {
    const s = this.state;
    const p = s.provinces[s.selectedPid];
    const rate = Math.max(0.45, s.riceRate * (hasTech(s, "織田", "rakuichi") ? 0.85 : 1.0));
    this.openSheet(
      `⚖ 商人取引（米相場: 1石 = 金${rate.toFixed(2)}）`,
      `<div class="form-block"><label>兵糧を買う</label><div class="inline-row"><input id="mr-b" type="number" class="form-input" value="500"/><button class="btn-primary" id="mr-bb">購入</button></div></div>
       <div class="form-block"><label>兵糧を売る</label><div class="inline-row"><input id="mr-s" type="number" class="form-input" value="500"/><button class="btn-secondary" id="mr-sb">売却</button></div></div>
       <button class="btn-primary full-w mt-6" id="mr-tea">🍵 名物茶器を購入 (金300 / 文化+12・威信+15)</button>`
    );
    document.getElementById("mr-bb").addEventListener("click", () => { const r = cmdMerchant(s, s.selectedPid, "buy_rice", Number(document.getElementById("mr-b").value)); this.showToast(r.msg, !r.ok); if (r.ok) { this.closeSheet(true); this.renderAll(); } });
    document.getElementById("mr-sb").addEventListener("click", () => { const r = cmdMerchant(s, s.selectedPid, "sell_rice", Number(document.getElementById("mr-s").value)); this.showToast(r.msg, !r.ok); if (r.ok) { this.closeSheet(true); this.renderAll(); } });
    document.getElementById("mr-tea").addEventListener("click", () => { const r = cmdMerchant(s, s.selectedPid, "buy_tea"); this.showToast(r.msg, !r.ok); if (r.ok) { this.closeSheet(true); this.renderAll(); } });
  }

  openSystemSheet() {
    const slots = getAllSaveSlots();
    this.openSheet(
      `⚙ 設定・セーブ (${VERSION_LABEL})`,
      `<div class="slot-list">${slots.map((sl) => `
        <div class="slot-card">
          <div><strong>${sl.label}</strong><div class="small-note">${sl.meta ? `${sl.meta.year}年${sl.meta.month}月${sl.meta.day || 1}日 | ${sl.meta.landsCount}国・技術${sl.meta.techCount || 0}` : "データなし"}</div></div>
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
    document.querySelectorAll("[data-ld]").forEach((b) => b.addEventListener("click", () => { const l = loadGameSlot(b.dataset.ld); if (l?.state) { this.state = ensureKakushinState(l.state); this.closeSheet(true); this.renderAll(); this.syncSimLoop(); this.showToast("読み込みました"); } }));
    document.getElementById("sys-exp").addEventListener("click", () => exportSaveJson(this.state));
    document.getElementById("sys-imp").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (parsed && parsed.provinces && parsed.officers) {
            this.state = ensureKakushinState(parsed);
            saveGameSlot("auto", this.state);
            this.closeSheet(true); this.renderAll(); this.syncSimLoop();
            this.showToast("JSONデータを復元しました");
          } else {
            this.showToast("無効なセーブ形式です", true);
          }
        } catch {
          this.showToast("JSONの読み込みに失敗しました", true);
        }
      };
      reader.readAsText(file);
    });
    document.getElementById("sys-new").addEventListener("click", () => { this.state = createInitialState(); saveGameSlot("auto", this.state); this.closeSheet(true); this.renderAll(); this.syncSimLoop(); this.showToast("新規開始しました"); });
  }
}

window.addEventListener("DOMContentLoaded", () => { new KakushinApp(); });
