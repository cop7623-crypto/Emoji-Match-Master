/* ─────────────────────────────────────────────────────
   Central localStorage store — coins, skins, scores, etc.
   ───────────────────────────────────────────────────── */

const KEYS = {
  coins:        "emm-coins",
  unlockedSkins:"emm-skins",
  activeSkin:   "emm-active-skin",
  hintCredits:  "emm-hints",
  highScores:   "emm-highscores",
  dailyReward:  "emm-daily",
  unlockedLevel:"emoji-match-unlocked",
} as const;

/* ── Helpers ── */
function getNum(key: string, fallback = 0): number {
  try { const v = localStorage.getItem(key); return v ? parseInt(v, 10) : fallback; }
  catch { return fallback; }
}
function setNum(key: string, val: number): void {
  try { localStorage.setItem(key, String(val)); } catch {}
}
function getJson<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch { return fallback; }
}
function setJson(key: string, val: unknown): void {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
}

/* ── Coins ── */
export function getCoins(): number { return getNum(KEYS.coins, 0); }
export function addCoins(amount: number): number {
  const next = getCoins() + amount;
  setNum(KEYS.coins, next);
  return next;
}
export function spendCoins(amount: number): boolean {
  const cur = getCoins();
  if (cur < amount) return false;
  setNum(KEYS.coins, cur - amount);
  return true;
}

/* ── Hint credits ── */
export function getHintCredits(): number { return getNum(KEYS.hintCredits, 0); }
export function addHintCredits(n: number): void { setNum(KEYS.hintCredits, getHintCredits() + n); }
export function useHintCredit(): boolean {
  const cur = getHintCredits();
  if (cur <= 0) return false;
  setNum(KEYS.hintCredits, cur - 1);
  return true;
}

/* ── Skins ── */
export const DEFAULT_SKIN = "default";
export function getUnlockedSkins(): string[] {
  return getJson<string[]>(KEYS.unlockedSkins, [DEFAULT_SKIN]);
}
export function unlockSkin(id: string): void {
  const arr = getUnlockedSkins();
  if (!arr.includes(id)) { arr.push(id); setJson(KEYS.unlockedSkins, arr); }
}
export function getActiveSkin(): string {
  return localStorage.getItem(KEYS.activeSkin) ?? DEFAULT_SKIN;
}
export function setActiveSkin(id: string): void {
  try { localStorage.setItem(KEYS.activeSkin, id); } catch {}
}

/* ── High scores (per level): fewer moves = better; lower time = better ── */
export interface HighScore { moves: number; timeUsed: number; }
export function getHighScores(): Record<number, HighScore> {
  return getJson<Record<number, HighScore>>(KEYS.highScores, {});
}
export function getHighScore(level: number): HighScore | null {
  return getHighScores()[level] ?? null;
}
export function saveHighScore(level: number, moves: number, timeUsed: number): boolean {
  const all = getHighScores();
  const prev = all[level];
  const isBetter = !prev || moves < prev.moves || (moves === prev.moves && timeUsed < prev.timeUsed);
  if (isBetter) {
    all[level] = { moves, timeUsed };
    setJson(KEYS.highScores, all);
  }
  return isBetter;
}

/* ── Daily reward ── */
function todayStr(): string { return new Date().toISOString().slice(0, 10); }
export const DAILY_REWARD_COINS = 20;
export function canClaimDailyReward(): boolean {
  try { return localStorage.getItem(KEYS.dailyReward) !== todayStr(); }
  catch { return false; }
}
export function claimDailyReward(): number {
  try { localStorage.setItem(KEYS.dailyReward, todayStr()); }
  catch {}
  return addCoins(DAILY_REWARD_COINS);
}

/* ── Unlocked level ── */
export function getUnlockedLevel(): number { return getNum(KEYS.unlockedLevel, 1); }
export function saveUnlockedLevel(level: number): void { setNum(KEYS.unlockedLevel, level); }

/* ── Reset all progress ── */
export function resetAllProgress(): void {
  try {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
    const soundKey = "emoji-match-sound";
    localStorage.removeItem(soundKey);
  } catch {}
}
