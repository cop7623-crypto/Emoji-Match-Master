import { useEffect, useRef } from "react";
import { showBannerAd, hideBannerAd, BANNER_ID, GAME_ID } from "@/lib/unityAds";

interface UnityBannerProps {
  visible?: boolean;
}

export default function UnityBanner({ visible = true }: UnityBannerProps) {
  const containerId = "unity-banner-container";
  const mounted = useRef(false);

  useEffect(() => {
    if (!visible) { hideBannerAd(); return; }
    if (!mounted.current) {
      mounted.current = true;
      setTimeout(() => showBannerAd(containerId), 300);
    }
    return () => { hideBannerAd(); };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-40 flex justify-center items-end pb-safe"
      style={{ background: "linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 100%)" }}
    >
      <div
        id={containerId}
        className="w-full max-w-xs"
        style={{ minHeight: "50px" }}
        data-unity-placement={BANNER_ID}
        data-unity-game-id={GAME_ID}
      />
    </div>
  );
}
