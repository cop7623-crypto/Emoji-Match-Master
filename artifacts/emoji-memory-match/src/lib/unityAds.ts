declare global {
  interface Window {
    UnityAds?: {
      initialize: (gameId: string, testMode: boolean, initListener: object) => void;
      show: (placementId: string, listener: object) => void;
      isReady: (placementId: string) => boolean;
      load: (placementId: string) => void;
      loadBanner: (options: { placementId: string; size: { width: number; height: number } }) => void;
      showBanner: (placementId: string) => void;
      hideBanner: () => void;
    };
  }
}

/* ─── Hardcoded Unity Ad Settings ─────────────────────────── */
export const GAME_ID             = "6064942";
export const INTERSTITIAL_ID     = "Interstitial_Android";
export const REWARDED_ID         = "Rewarded_Android";
export const BANNER_ID           = "Banner_Android";
export const TEST_MODE           = true;

let initialized  = false;
let sdkLoaded    = false;
let bannerShown  = false;

/* ─── SDK Loader ───────────────────────────────────────────── */
export function loadUnityAdsSdk(): Promise<void> {
  return new Promise((resolve) => {
    if (sdkLoaded) { resolve(); return; }

    const script = document.createElement("script");
    script.src   = "https://sdk.unityads.unity3d.com/WebPlayer/3.7.5/package/webGLAdSDK.js";
    script.async = true;

    script.onload = () => {
      sdkLoaded = true;
      console.log(`[UnityAds] SDK loaded. Game ID: ${GAME_ID}`);
      resolve();
    };
    script.onerror = () => {
      console.warn("[UnityAds] SDK unavailable — demo mode active");
      sdkLoaded = true;
      resolve();
    };
    document.head.appendChild(script);
  });
}

/* ─── Initialize ───────────────────────────────────────────── */
export async function initUnityAds(): Promise<void> {
  if (initialized) return;
  await loadUnityAdsSdk();

  return new Promise((resolve) => {
    if (window.UnityAds) {
      window.UnityAds.initialize(GAME_ID, TEST_MODE, {
        onInitializationComplete: () => {
          initialized = true;
          console.log(`[UnityAds] Ready ✓ — Game ID: ${GAME_ID} | Test: ${TEST_MODE}`);
          console.log(`[UnityAds] Placements — Interstitial: ${INTERSTITIAL_ID} | Rewarded: ${REWARDED_ID} | Banner: ${BANNER_ID}`);
          window.UnityAds?.load(INTERSTITIAL_ID);
          window.UnityAds?.load(REWARDED_ID);
          window.UnityAds?.loadBanner({ placementId: BANNER_ID, size: { width: 320, height: 50 } });
          resolve();
        },
        onInitializationFailed: (error: unknown) => {
          console.warn("[UnityAds] Init failed:", error);
          initialized = true;
          resolve();
        },
      });
    } else {
      console.info(`[UnityAds] Demo mode — Game ID: ${GAME_ID}`);
      console.info(`[UnityAds] Placements — Interstitial: ${INTERSTITIAL_ID} | Rewarded: ${REWARDED_ID} | Banner: ${BANNER_ID}`);
      initialized = true;
      resolve();
    }
  });
}

/* ─── Interstitial Ad ─────────────────────────────────────── */
export function showInterstitialAd(onClose?: () => void): void {
  console.log(`[UnityAds] Showing Interstitial — placement: ${INTERSTITIAL_ID}`);

  if (window.UnityAds && window.UnityAds.isReady(INTERSTITIAL_ID)) {
    window.UnityAds.show(INTERSTITIAL_ID, {
      onUnityAdsShowComplete: (_id: string, state: string) => {
        console.log(`[UnityAds] Interstitial complete (${state})`);
        window.UnityAds?.load(INTERSTITIAL_ID);
        onClose?.();
      },
      onUnityAdsShowFailure: (_id: string, err: unknown) => {
        console.warn("[UnityAds] Interstitial show failed:", err);
        onClose?.();
      },
      onUnityAdsShowStart: () => console.log("[UnityAds] Interstitial started"),
      onUnityAdsShowClick: () => console.log("[UnityAds] Interstitial clicked"),
    });
  } else {
    simulateAdOverlay("interstitial", onClose);
  }
}

/* ─── Rewarded Ad ─────────────────────────────────────────── */
export function showRewardedAd(onRewarded: () => void, onClose?: () => void): void {
  console.log(`[UnityAds] Showing Rewarded — placement: ${REWARDED_ID}`);

  if (window.UnityAds && window.UnityAds.isReady(REWARDED_ID)) {
    window.UnityAds.show(REWARDED_ID, {
      onUnityAdsShowComplete: (_id: string, state: string) => {
        console.log(`[UnityAds] Rewarded complete (${state})`);
        if (state === "COMPLETED") onRewarded();
        window.UnityAds?.load(REWARDED_ID);
        onClose?.();
      },
      onUnityAdsShowFailure: (_id: string, err: unknown) => {
        console.warn("[UnityAds] Rewarded show failed:", err);
        onClose?.();
      },
      onUnityAdsShowStart: () => console.log("[UnityAds] Rewarded started"),
      onUnityAdsShowClick: () => console.log("[UnityAds] Rewarded clicked"),
    });
  } else {
    simulateAdOverlay("rewarded", () => {
      onRewarded();
      onClose?.();
    });
  }
}

/* ─── Banner Ad ───────────────────────────────────────────── */
export function showBannerAd(containerId: string): void {
  console.log(`[UnityAds] Showing Banner — placement: ${BANNER_ID} | container: #${containerId}`);

  if (window.UnityAds && !bannerShown) {
    window.UnityAds.showBanner(BANNER_ID);
    bannerShown = true;
  } else {
    renderSimulatedBanner(containerId);
  }
}

export function hideBannerAd(): void {
  if (window.UnityAds && bannerShown) {
    window.UnityAds.hideBanner();
    bannerShown = false;
  }
  const el = document.getElementById("unity-banner-sim");
  if (el) el.style.display = "none";
}

function renderSimulatedBanner(containerId: string): void {
  const container = document.getElementById(containerId);
  if (!container) return;

  const existing = document.getElementById("unity-banner-sim");
  if (existing) { existing.style.display = "flex"; return; }

  const banner = document.createElement("div");
  banner.id = "unity-banner-sim";
  banner.style.cssText = `
    width:100%;max-width:320px;height:50px;margin:0 auto;
    display:flex;align-items:center;justify-content:space-between;
    background:linear-gradient(90deg,#0f0f1a,#1a1a2e);
    border:1px solid rgba(255,255,255,0.08);border-radius:8px;
    padding:0 12px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
    box-shadow:0 -4px 20px rgba(0,0,0,0.4);overflow:hidden;position:relative;
  `;
  banner.innerHTML = `
    <div style="display:flex;align-items:center;gap:10px;z-index:1">
      <div style="
        width:32px;height:32px;border-radius:6px;
        background:linear-gradient(135deg,#7c3aed,#a855f7);
        display:flex;align-items:center;justify-content:center;
        font-size:16px;flex-shrink:0;
      ">🎮</div>
      <div>
        <div style="font-size:11px;font-weight:600;color:white;line-height:1.2">Play More Games!</div>
        <div style="font-size:9px;color:rgba(255,255,255,0.4)">Unity Ads · ${BANNER_ID}</div>
      </div>
    </div>
    <button style="
      background:linear-gradient(135deg,#7c3aed,#a855f7);
      border:none;border-radius:6px;padding:5px 12px;
      color:white;font-size:10px;font-weight:700;
      cursor:pointer;letter-spacing:0.04em;
    ">PLAY FREE</button>
  `;
  container.appendChild(banner);
}

/* ─── Fullscreen Ad Overlay (demo fallback) ───────────────── */
function simulateAdOverlay(type: "interstitial" | "rewarded", onDone?: () => void): void {
  if (document.getElementById("unity-ad-overlay")) return;

  const overlay = document.createElement("div");
  overlay.id = "unity-ad-overlay";
  overlay.style.cssText = `
    position:fixed;inset:0;background:rgba(0,0,0,0.94);z-index:99999;
    display:flex;align-items:center;justify-content:center;
    font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
  `;

  const duration = type === "rewarded" ? 5 : 3;

  overlay.innerHTML = `
    <div style="
      background:linear-gradient(160deg,#0d0d1f 0%,#1a1040 100%);
      border-radius:24px;padding:36px 32px;text-align:center;
      max-width:340px;width:90%;color:white;
      border:1px solid rgba(255,255,255,0.10);
      box-shadow:0 32px 80px rgba(0,0,0,0.7);
    ">
      <div style="
        display:inline-flex;align-items:center;gap:8px;
        background:rgba(255,255,255,0.06);border-radius:99px;
        padding:5px 14px;margin-bottom:22px;
      ">
        <svg width="14" height="14" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#0d72ea"/><path d="M8 12l3 3 5-6" stroke="white" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <span style="font-size:10px;color:#999;letter-spacing:.08em;text-transform:uppercase">
          Unity Ads · Game&nbsp;${GAME_ID}
        </span>
      </div>

      <div style="font-size:56px;margin-bottom:14px;line-height:1">
        ${type === "rewarded" ? "🎁" : "📺"}
      </div>
      <div style="font-size:21px;font-weight:700;margin-bottom:6px">
        ${type === "rewarded" ? "Watch & Earn Reward" : "Advertisement"}
      </div>
      <div style="font-size:12px;color:rgba(255,255,255,0.38);margin-bottom:10px">
        Placement: ${type === "rewarded" ? REWARDED_ID : INTERSTITIAL_ID}
      </div>
      <div style="font-size:12px;color:rgba(255,255,255,0.42);margin-bottom:28px">
        ${type === "rewarded" ? "Watch the full ad to unlock your reward" : "Short ad — thanks for your support!"}
      </div>

      <div style="
        width:76px;height:76px;border-radius:50%;margin:0 auto 18px;
        background:linear-gradient(135deg,#6d28d9,#a855f7);
        display:flex;align-items:center;justify-content:center;
        box-shadow:0 0 40px rgba(124,58,237,0.55);
      ">
        <span id="ad-timer" style="font-size:30px;font-weight:900;color:#fff">${duration}</span>
      </div>

      <div style="font-size:11px;color:rgba(255,255,255,0.25);margin-bottom:18px">Ad closes automatically</div>

      <div style="height:4px;border-radius:99px;background:rgba(255,255,255,0.07);overflow:hidden">
        <div id="ad-progress" style="
          height:100%;width:0%;border-radius:99px;
          background:linear-gradient(90deg,#6d28d9,#a855f7);
          transition:width ${duration}s linear;
        "></div>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  setTimeout(() => {
    const prog = document.getElementById("ad-progress");
    if (prog) prog.style.width = "100%";
  }, 50);

  let remaining = duration;
  const ticker = setInterval(() => {
    remaining--;
    const el = document.getElementById("ad-timer");
    if (el) el.textContent = String(remaining);
    if (remaining <= 0) {
      clearInterval(ticker);
      overlay.style.transition = "opacity .3s";
      overlay.style.opacity = "0";
      setTimeout(() => { overlay.remove(); onDone?.(); }, 320);
    }
  }, 1000);
}
