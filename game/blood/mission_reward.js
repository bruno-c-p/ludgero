export const REWARD_KEYS = ['gtasl_missao_cuca', 'gtasl_missao_mimosa'];

export function openMissionReward(storage, KEY = REWARD_KEYS[0]) {
  let claimed = false, written = false;
  const saved = () => { try { return storage().getItem(KEY) !== null; } catch { return false; } };
  const save = () => { if (!claimed || written) return; try { storage().setItem(KEY, '1'); written = true; } catch { } };
  return { KEY, saved, save, claim() { claimed = true; save(); } };
}
