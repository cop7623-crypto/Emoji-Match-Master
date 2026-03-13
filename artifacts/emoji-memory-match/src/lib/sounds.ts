/* ─────────────────────────────────────────────────────────────
   Web Audio Sound Engine — all sounds synthesized, no files.
   Uses localStorage to persist the mute preference.
   ───────────────────────────────────────────────────────────── */

const STORAGE_KEY = "emoji-match-sound";

let ctx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  return ctx;
}

/* ── Mute state ───────────────────────────────────────────── */
export function isSoundEnabled(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSoundEnabled(on: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  } catch {}
}

function canPlay(): boolean {
  return isSoundEnabled();
}

/* ── Low-level helpers ────────────────────────────────────── */
function tone(
  freq: number,
  type: OscillatorType,
  gainPeak: number,
  startAt: number,
  duration: number,
  fadeOut = true,
  ac?: AudioContext
): void {
  const a = ac ?? getCtx();
  const osc = a.createOscillator();
  const gain = a.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, startAt);

  gain.gain.setValueAtTime(0, startAt);
  gain.gain.linearRampToValueAtTime(gainPeak, startAt + 0.01);
  if (fadeOut) {
    gain.gain.exponentialRampToValueAtTime(0.001, startAt + duration);
  }

  osc.connect(gain);
  gain.connect(a.destination);

  osc.start(startAt);
  osc.stop(startAt + duration + 0.02);
}

/* ── 1. Match — bright ascending chime ─────────────────────── */
export function playMatch(): void {
  if (!canPlay()) return;
  const a = getCtx();
  const now = a.currentTime;
  tone(880, "triangle", 0.35, now,        0.18);
  tone(1108, "triangle", 0.28, now + 0.1,  0.22);
  tone(1320, "triangle", 0.20, now + 0.22, 0.30);
}

/* ── 2. Mismatch — dull descending buzz ────────────────────── */
export function playMismatch(): void {
  if (!canPlay()) return;
  const a = getCtx();
  const now = a.currentTime;
  const osc = a.createOscillator();
  const gain = a.createGain();

  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(220, now);
  osc.frequency.exponentialRampToValueAtTime(110, now + 0.25);

  gain.gain.setValueAtTime(0.22, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

  osc.connect(gain);
  gain.connect(a.destination);
  osc.start(now);
  osc.stop(now + 0.30);
}

/* ── 3. Click — crisp short tick ─────────────────────────── */
export function playClick(): void {
  if (!canPlay()) return;
  const a = getCtx();
  const now = a.currentTime;
  tone(1200, "sine", 0.18, now, 0.07);
}

/* ── 4. Hint reveal — sparkle sweep ─────────────────────── */
export function playHint(): void {
  if (!canPlay()) return;
  const a = getCtx();
  const now = a.currentTime;
  [700, 900, 1100, 1400, 1700].forEach((f, i) => {
    tone(f, "triangle", 0.15, now + i * 0.06, 0.18);
  });
}

/* ── 5. Win — celebratory ascending arpeggio ──────────────── */
export function playWin(): void {
  if (!canPlay()) return;
  const a = getCtx();
  const now = a.currentTime;
  const notes = [523, 659, 784, 1047, 1319];   // C5 E5 G5 C6 E6
  notes.forEach((freq, i) => {
    tone(freq, "triangle", 0.28, now + i * 0.1, 0.35);
  });

  // Extra shimmer
  tone(2093, "sine", 0.12, now + 0.55, 0.45);
}

/* ── 6. Lose — sad descending droop ──────────────────────── */
export function playLose(): void {
  if (!canPlay()) return;
  const a = getCtx();
  const now = a.currentTime;
  const notes = [523, 466, 415, 349];            // C5 Bb4 Ab4 F4
  notes.forEach((freq, i) => {
    tone(freq, "sine", 0.30, now + i * 0.18, 0.30);
  });
}

/* ── 7. Revive granted — hopeful two-note lift ───────────── */
export function playRevive(): void {
  if (!canPlay()) return;
  const a = getCtx();
  const now = a.currentTime;
  tone(440, "triangle", 0.22, now,       0.20);
  tone(660, "triangle", 0.22, now + 0.18, 0.28);
}

/* ── Resume AudioContext after user gesture (iOS / Chrome) ── */
export function resumeAudioContext(): void {
  if (ctx && ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
}
