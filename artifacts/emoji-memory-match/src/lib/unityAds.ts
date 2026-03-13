declare global {
  interface Window {
    unityAds?: {
      initialize: (gameId: string, testMode: boolean, callback: () => void) => void;
      showInterstitial: (placementId: string, callback?: (result: string) => void) => void;
      showRewarded: (placementId: string, callback?: (result: string) => void) => void;
      isReady: (placementId: string) => boolean;
    };
  }
}

const GAME_ID = "your_unity_game_id";
const INTERSTITIAL_PLACEMENT = "Interstitial_iOS";
const REWARDED_PLACEMENT = "Rewarded_iOS";
const TEST_MODE = true;

let initialized = false;
let sdkLoaded = false;

export function loadUnityAdsSdk(): Promise<void> {
  return new Promise((resolve) => {
    if (sdkLoaded) { resolve(); return; }
    const script = document.createElement("script");
    script.src = "https://game-cdn.pangle.io/unity-ads-webplayer-v2/unity-ads.js";
    script.onload = () => {
      sdkLoaded = true;
      resolve();
    };
    script.onerror = () => {
      console.warn("Unity Ads SDK failed to load — running in demo mode");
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
    if (window.unityAds) {
      window.unityAds.initialize(GAME_ID, TEST_MODE, () => {
        initialized = true;
        resolve();
      });
    } else {
      initialized = true;
      resolve();
    }
  });
}

export function showInterstitialAd(onClose?: () => void): void {
  if (window.unityAds && window.unityAds.isReady(INTERSTITIAL_PLACEMENT)) {
    window.unityAds.showInterstitial(INTERSTITIAL_PLACEMENT, (result) => {
      console.log("Interstitial ad result:", result);
      onClose?.();
    });
  } else {
    simulateAdOverlay("interstitial", onClose);
  }
}

export function showRewardedAd(onRewarded: () => void, onClose?: () => void): void {
  if (window.unityAds && window.unityAds.isReady(REWARDED_PLACEMENT)) {
    window.unityAds.showRewarded(REWARDED_PLACEMENT, (result) => {
      if (result === "Completed") {
        onRewarded();
      }
      onClose?.();
    });
  } else {
    simulateAdOverlay("rewarded", () => {
      onRewarded();
      onClose?.();
    });
  }
}

function simulateAdOverlay(type: "interstitial" | "rewarded", onDone?: () => void): void {
  const overlay = document.createElement("div");
  overlay.id = "unity-ad-overlay";
  overlay.style.cssText = `
    position:fixed;inset:0;background:rgba(0,0,0,0.92);z-index:99999;
    display:flex;flex-direction:column;align-items:center;justify-content:center;
    font-family:sans-serif;color:white;
  `;
  const duration = type === "rewarded" ? 5 : 3;
  overlay.innerHTML = `
    <div style="background:#1a1a2e;border-radius:16px;padding:40px;text-align:center;max-width:340px;width:90%;border:1px solid #444;">
      <div style="font-size:48px;margin-bottom:16px">${type === "rewarded" ? "🎁" : "📺"}</div>
      <div style="font-size:22px;font-weight:bold;margin-bottom:8px">
        ${type === "rewarded" ? "Reward Ad" : "Advertisement"}
      </div>
      <div style="font-size:14px;color:#aaa;margin-bottom:24px">Unity Ads Demo</div>
      <div id="ad-timer" style="font-size:48px;font-weight:bold;color:#7c3aed">${duration}</div>
      <div style="font-size:13px;color:#888;margin-top:8px">Ad closes automatically</div>
    </div>
  `;
  document.body.appendChild(overlay);
  let remaining = duration;
  const timer = setInterval(() => {
    remaining--;
    const el = document.getElementById("ad-timer");
    if (el) el.textContent = String(remaining);
    if (remaining <= 0) {
      clearInterval(timer);
      overlay.remove();
      onDone?.();
    }
  }, 1000);
}
