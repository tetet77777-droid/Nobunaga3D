// ============================================================
// セーブ・ロード・JSONバックアップ管理 (革新版専用スロット)
// ============================================================

const STORAGE_PREFIX = "nobunaga_kakushin_slot_";

export function saveGameSlot(slotId, state) {
  const payload = {
    version: "kakushin-v10",
    savedAt: new Date().toLocaleString("ja-JP"),
    year: state.year,
    month: state.month,
    day: state.day || 1,
    landsCount: Object.values(state.provinces).filter((p) => p.owner === "織田").length,
    techCount: (state.techs?.["織田"] || []).length,
    state,
  };
  try {
    localStorage.setItem(STORAGE_PREFIX + slotId, JSON.stringify(payload));
  } catch (e) {
    console.warn("Save failed:", e);
  }
  return payload;
}

export function loadGameSlot(slotId) {
  const raw = localStorage.getItem(STORAGE_PREFIX + slotId);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function getAllSaveSlots() {
  return ["auto", "1", "2", "3"].map((id) => ({
    id,
    label: id === "auto" ? "オートセーブ" : `セーブデータ ${id}`,
    meta: loadGameSlot(id),
  }));
}

export function exportSaveJson(state) {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `nobunaga_kakushin_${state.year}_${state.month}_${state.day || 1}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
