/* ─────────────────────────────────────────────────────────────────
   Lightweight Ad Placeholder — no external SDK, no Unity.
   Drop in any real ad network (AdSense, AdMob web, etc.) here.
   All callbacks work exactly as before so game logic is untouched.
   ───────────────────────────────────────────────────────────────── */

/* ── Interstitial ──────────────────────────────────────────────── */
export function showInterstitialAd(onClose?: () => void): void {
  showAdOverlay("interstitial", () => onClose?.());
}

/* ── Rewarded ──────────────────────────────────────────────────── */
export function showRewardedAd(onRewarded: () => void, onClose?: () => void): void {
  showAdOverlay("rewarded", () => {
    onRewarded();
    onClose?.();
  });
}

/* ── Generic ad overlay (pure DOM, no external dependencies) ───── */
function showAdOverlay(type: "interstitial" | "rewarded", onDone?: () => void): void {
  if (document.getElementById("ad-overlay")) return;

  const duration = type === "rewarded" ? 5 : 3;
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
        ${isRewarded ? "Stay until the end to claim your reward" : "Thanks for your support!"}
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
