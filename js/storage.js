// ============================================================
// セーブ・ロード・JSONバックアップ管理 (烈風伝版専用スロット)
// ============================================================

const STORAGE_PREFIX = "nobunaga_reppuden_v12_slot_";

export function saveGameSlot(slotId, state) {
  const payload = {
    version: "reppuden-v12",
    savedAt: new Date().toLocaleString("ja-JP"),
    year: state.year,
    month: state.month,
    castlesCount: Object.values(state.castles).filter((c) => c.owner === "織田").length,
    prestige: state.prestige?.["織田"] || 0,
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
  a.download = `nobunaga_reppuden_${state.year}_${state.month}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
