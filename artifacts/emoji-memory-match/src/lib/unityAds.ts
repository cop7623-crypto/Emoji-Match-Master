declare global {
  interface Window {
    UnityAds?: {
      initialize: (gameId: string, testMode: boolean, initListener: object) => void;
      show: (placementId: string, listener: object) => void;
      isReady: (placementId: string) => boolean;
      load: (placementId: string) => void;
    };
  }
}

export const GAME_ID = "6064942";
export const INTERSTITIAL_PLACEMENT_ANDROID = "Interstitial_Android";
export const INTERSTITIAL_PLACEMENT_IOS = "Interstitial_iOS";
export const REWARDED_PLACEMENT_ANDROID = "Rewarded_Android";
export const REWARDED_PLACEMENT_IOS = "Rewarded_iOS";
export const TEST_MODE = true;

let initialized = false;
let sdkLoaded = false;

const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
const INTERSTITIAL_PLACEMENT = isIOS ? INTERSTITIAL_PLACEMENT_IOS : INTERSTITIAL_PLACEMENT_ANDROID;
const REWARDED_PLACEMENT = isIOS ? REWARDED_PLACEMENT_IOS : REWARDED_PLACEMENT_ANDROID;

export function loadUnityAdsSdk(): Promise<void> {
  return new Promise((resolve) => {
    if (sdkLoaded) { resolve(); return; }

    const script = document.createElement("script");
    script.src = "https://sdk.unityads.unity3d.com/WebPlayer/3.7.5/package/webGLAdSDK.js";
    script.async = true;

    script.onload = () => {
      sdkLoaded = true;
      console.log("[UnityAds] SDK loaded successfully");
      resolve();
    };
    script.onerror = () => {
      console.warn("[UnityAds] SDK failed to load — running in demo mode");
      sdkLoaded = true;
      resolve();
    };
    document.head.appendChild(script);
  });
}

export async function initUnityAds(): Promise<void> {
  if (initialized) return;
  await loadUnityAdsSdk();

  return new Promise((resolve) => {
    if (window.UnityAds) {
      window.UnityAds.initialize(GAME_ID, TEST_MODE, {
        onInitializationComplete: () => {
          initialized = true;
          console.log(`[UnityAds] Initialized — Game ID: ${GAME_ID}, Test Mode: ${TEST_MODE}`);
          window.UnityAds?.load(INTERSTITIAL_PLACEMENT);
          window.UnityAds?.load(REWARDED_PLACEMENT);
          resolve();
        },
        onInitializationFailed: (error: unknown) => {
          console.warn("[UnityAds] Init failed:", error);
          initialized = true;
          resolve();
        },
      });
    } else {
      console.info(`[UnityAds] Demo mode — Game ID would be: ${GAME_ID}`);
      initialized = true;
      resolve();
    }
  });
}

export function showInterstitialAd(onClose?: () => void): void {
  if (window.UnityAds && window.UnityAds.isReady(INTERSTITIAL_PLACEMENT)) {
    window.UnityAds.show(INTERSTITIAL_PLACEMENT, {
      onUnityAdsShowComplete: (placementId: string, showCompletionState: string) => {
        console.log("[UnityAds] Interstitial complete:", placementId, showCompletionState);
        window.UnityAds?.load(INTERSTITIAL_PLACEMENT);
        onClose?.();
      },
      onUnityAdsShowFailure: (placementId: string, error: unknown) => {
        console.warn("[UnityAds] Interstitial failed:", placementId, error);
        onClose?.();
      },
      onUnityAdsShowStart: () => {},
      onUnityAdsShowClick: () => {},
    });
  } else {
    simulateAdOverlay("interstitial", onClose);
  }
}

export function showRewardedAd(onRewarded: () => void, onClose?: () => void): void {
  if (window.UnityAds && window.UnityAds.isReady(REWARDED_PLACEMENT)) {
    window.UnityAds.show(REWARDED_PLACEMENT, {
      onUnityAdsShowComplete: (placementId: string, showCompletionState: string) => {
        console.log("[UnityAds] Rewarded complete:", placementId, showCompletionState);
        if (showCompletionState === "COMPLETED") {
          onRewarded();
        }
        window.UnityAds?.load(REWARDED_PLACEMENT);
        onClose?.();
      },
      onUnityAdsShowFailure: (placementId: string, error: unknown) => {
        console.warn("[UnityAds] Rewarded failed:", placementId, error);
        onClose?.();
      },
      onUnityAdsShowStart: () => {},
      onUnityAdsShowClick: () => {},
    });
  } else {
    simulateAdOverlay("rewarded", () => {
      onRewarded();
      onClose?.();
    });
  }
}

function simulateAdOverlay(type: "interstitial" | "rewarded", onDone?: () => void): void {
  if (document.getElementById("unity-ad-overlay")) return;

  const overlay = document.createElement("div");
  overlay.id = "unity-ad-overlay";
  overlay.style.cssText = `
    position:fixed;inset:0;background:rgba(0,0,0,0.93);z-index:99999;
    display:flex;flex-direction:column;align-items:center;justify-content:center;
    font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:white;
  `;

  const duration = type === "rewarded" ? 5 : 3;

  overlay.innerHTML = `
    <div style="
      background:linear-gradient(135deg,#1a1a2e 0%,#16213e 100%);
      border-radius:20px;padding:36px 32px;text-align:center;
      max-width:340px;width:90%;
      border:1px solid rgba(255,255,255,0.12);
      box-shadow:0 24px 80px rgba(0,0,0,0.6);
    ">
      <div style="
        display:inline-flex;align-items:center;gap:8px;
        background:rgba(255,255,255,0.07);border-radius:100px;
        padding:6px 14px;margin-bottom:20px;
      ">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" fill="#0d72ea"/>
          <path d="M8 12l3 3 5-6" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span style="font-size:11px;color:#aaa;letter-spacing:0.06em;text-transform:uppercase">Unity Ads · Game ID ${GAME_ID}</span>
      </div>

      <div style="font-size:52px;margin-bottom:12px;line-height:1">
        ${type === "rewarded" ? "🎁" : "📺"}
      </div>
      <div style="font-size:20px;font-weight:700;margin-bottom:6px">
        ${type === "rewarded" ? "Watch & Earn Reward" : "Advertisement"}
      </div>
      <div style="font-size:13px;color:rgba(255,255,255,0.45);margin-bottom:28px">
        ${type === "rewarded" ? "Watch the full ad to unlock your reward" : "Short ad — thanks for your support!"}
      </div>

      <div style="
        width:72px;height:72px;border-radius:50%;
        background:linear-gradient(135deg,#7c3aed,#a855f7);
        display:flex;align-items:center;justify-content:center;
        margin:0 auto 16px;
        box-shadow:0 0 32px rgba(124,58,237,0.5);
      ">
        <span id="ad-timer" style="font-size:28px;font-weight:800;color:white">${duration}</span>
      </div>

      <div style="font-size:12px;color:rgba(255,255,255,0.3)">Ad closes automatically</div>

      <div style="
        margin-top:20px;height:3px;border-radius:99px;
        background:rgba(255,255,255,0.08);overflow:hidden;
      ">
        <div id="ad-progress" style="
          height:100%;border-radius:99px;width:0%;
          background:linear-gradient(90deg,#7c3aed,#a855f7);
          transition:width 1s linear;
        "></div>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  let remaining = duration;
  const progressEl = overlay.querySelector("#ad-progress") as HTMLElement | null;

  setTimeout(() => {
    if (progressEl) progressEl.style.width = "100%";
    progressEl!.style.transitionDuration = `${duration}s`;
  }, 50);

  const timer = setInterval(() => {
    remaining--;
    const timerEl = document.getElementById("ad-timer");
    if (timerEl) timerEl.textContent = String(remaining);
    if (remaining <= 0) {
      clearInterval(timer);
      overlay.style.opacity = "0";
      overlay.style.transition = "opacity 0.3s";
      setTimeout(() => {
        overlay.remove();
        onDone?.();
      }, 300);
    }
  }, 1000);
}
