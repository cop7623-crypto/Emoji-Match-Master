/* ─────────────────────────────────────────────────────────────────
   Ad system — Adsterra Smartlink + in-game overlays.

   Auto-ad flow (every 2nd level):
     1. 3-second "preparing" overlay appears so the player knows
        an ad is coming (not a jarring surprise).
     2. After the countdown the Smartlink opens in a new tab.
     3. The overlay removes itself — the Level Complete modal is
        already visible underneath so the player is never lost.

   Manual "Watch Ad" flow (Hint / Coins / Revive / Unlock):
     1. Smartlink opens in a new tab immediately on click.
     2. A 5-second countdown overlay blocks the screen (game is
        already paused / in a modal).
     3. Reward callback fires when the timer ends.
   ───────────────────────────────────────────────────────────────── */

const SMARTLINK = "https://www.effectivegatecpm.com/nvksmihkcu?key=f66c4c2710d33aac4168aea6558dfa5c";

/* ── Open Smartlink in a new tab ───────────────────────────────── */
export function openSmartlink(): void {
  window.open(SMARTLINK, "_blank", "noopener,noreferrer");
}

/* ── Auto-ad: 3-second "preparing" countdown → open Smartlink ──── */
export function openSmartlinkWithCountdown(): void {
  const PREP_SECS = 3;
  const OVERLAY_ID = "ad-prep-overlay";

  if (document.getElementById(OVERLAY_ID)) return;

  const overlay = document.createElement("div");
  overlay.id = OVERLAY_ID;
  overlay.style.cssText = [
    "position:fixed;inset:0;z-index:99998;",
    "display:flex;align-items:center;justify-content:center;",
    "background:rgba(0,0,0,0.60);backdrop-filter:blur(4px);",
    "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;",
  ].join("");

  overlay.innerHTML = `
    <div style="
      background:linear-gradient(160deg,#0d0d1f,#1e1050);
      border:1px solid rgba(255,255,255,0.12);
      border-radius:20px;padding:28px 32px;text-align:center;
      max-width:280px;width:88%;color:#fff;
      box-shadow:0 20px 60px rgba(0,0,0,0.7);
    ">
      <div style="font-size:36px;margin-bottom:10px">📢</div>

      <div style="font-size:15px;font-weight:700;margin-bottom:4px">
        Reward Unlocking…
      </div>
      <div style="font-size:11px;color:rgba(255,255,255,0.40);margin-bottom:18px">
        An ad will open in a new tab
      </div>

      <div style="
        width:56px;height:56px;border-radius:50%;margin:0 auto 14px;
        background:linear-gradient(135deg,#6d28d9,#a855f7);
        display:flex;align-items:center;justify-content:center;
        box-shadow:0 0 28px rgba(124,58,237,0.55);
      ">
        <span id="ad-prep-timer" style="font-size:22px;font-weight:900">${PREP_SECS}</span>
      </div>

      <div style="height:3px;border-radius:99px;background:rgba(255,255,255,0.10);overflow:hidden">
        <div id="ad-prep-bar" style="
          height:100%;width:0%;border-radius:99px;
          background:linear-gradient(90deg,#6d28d9,#a855f7);
          transition:width ${PREP_SECS}s linear;
        "></div>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  requestAnimationFrame(() => {
    const bar = document.getElementById("ad-prep-bar");
    if (bar) bar.style.width = "100%";
  });

  let remaining = PREP_SECS;
  const ticker = setInterval(() => {
    remaining--;
    const el = document.getElementById("ad-prep-timer");
    if (el) el.textContent = String(remaining);

    if (remaining <= 0) {
      clearInterval(ticker);
      overlay.style.transition = "opacity 0.25s";
      overlay.style.opacity = "0";
      setTimeout(() => {
        overlay.remove();
        openSmartlink();
      }, 260);
    }
  }, 1000);
}

/* ── Interstitial — opens Smartlink + 3-second overlay ─────────── */
export function showInterstitialAd(onClose?: () => void): void {
  openSmartlink();
  showAdOverlay("interstitial", () => onClose?.());
}

/* ── Rewarded — opens Smartlink + 5-second overlay then rewards ── */
export function showRewardedAd(onRewarded: () => void, onClose?: () => void): void {
  openSmartlink();
  showAdOverlay("rewarded", () => {
    onRewarded();
    onClose?.();
  });
}

/* ── Full-screen ad overlay used by manual "Watch Ad" buttons ───── */
function showAdOverlay(type: "interstitial" | "rewarded", onDone?: () => void): void {
  if (document.getElementById("ad-overlay")) return;

  const duration   = type === "rewarded" ? 5 : 3;
  const isRewarded = type === "rewarded";

  const overlay = document.createElement("div");
  overlay.id = "ad-overlay";
  overlay.style.cssText = [
    "position:fixed;inset:0;background:rgba(0,0,0,0.92);z-index:99999;",
    "display:flex;align-items:center;justify-content:center;",
    "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;",
  ].join("");

  overlay.innerHTML = `
    <div style="
      background:linear-gradient(160deg,#0d0d1f 0%,#1a1040 100%);
      border-radius:24px;padding:40px 32px;text-align:center;
      max-width:320px;width:90%;color:#fff;
      border:1px solid rgba(255,255,255,0.09);
      box-shadow:0 32px 80px rgba(0,0,0,0.7);
    ">
      <div style="
        font-size:10px;letter-spacing:.1em;text-transform:uppercase;
        color:rgba(255,255,255,0.3);margin-bottom:20px;
      ">Advertisement</div>

      <div style="font-size:52px;margin-bottom:16px">${isRewarded ? "🎁" : "📺"}</div>

      <div style="font-size:20px;font-weight:700;margin-bottom:8px">
        ${isRewarded ? "Watch & Earn Your Reward" : "A short break…"}
      </div>
      <div style="font-size:12px;color:rgba(255,255,255,0.38);margin-bottom:28px">
        ${isRewarded ? "Ad opened in a new tab — reward unlocks when timer ends" : "Thanks for your support!"}
      </div>

      <div style="
        width:72px;height:72px;border-radius:50%;margin:0 auto 18px;
        background:linear-gradient(135deg,#6d28d9,#a855f7);
        display:flex;align-items:center;justify-content:center;
        box-shadow:0 0 36px rgba(124,58,237,0.5);
      ">
        <span id="ad-timer" style="font-size:28px;font-weight:900">${duration}</span>
      </div>

      <div style="font-size:11px;color:rgba(255,255,255,0.22);margin-bottom:18px">
        Closes automatically
      </div>

      <div style="height:4px;border-radius:99px;background:rgba(255,255,255,0.08);overflow:hidden">
        <div id="ad-progress" style="
          height:100%;width:0%;border-radius:99px;
          background:linear-gradient(90deg,#6d28d9,#a855f7);
          transition:width ${duration}s linear;
        "></div>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  requestAnimationFrame(() => {
    const prog = document.getElementById("ad-progress");
    if (prog) prog.style.width = "100%";
  });

  let remaining = duration;
  const ticker = setInterval(() => {
    remaining--;
    const el = document.getElementById("ad-timer");
    if (el) el.textContent = String(remaining);
    if (remaining <= 0) {
      clearInterval(ticker);
      overlay.style.transition = "opacity 0.3s";
      overlay.style.opacity = "0";
      setTimeout(() => { overlay.remove(); onDone?.(); }, 320);
    }
  }, 1000);
}
