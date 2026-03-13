import { useState } from "react";
import { motion } from "framer-motion";
import { showRewardedAd } from "@/lib/unityAds";
import { playClick, playHint, resumeAudioContext } from "@/lib/sounds";

interface HintButtonProps {
  onHint: () => void;
  disabled: boolean;
  isHinting: boolean;
  hintCredits: number;
  onUseHintCredit: () => void;
}

export default function HintButton({ onHint, disabled, isHinting, hintCredits, onUseHintCredit }: HintButtonProps) {
  const [cooldown, setCooldown] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleClick = () => {
    if (disabled || cooldown || isHinting || loading) return;
    resumeAudioContext();
    playClick();

    const activate = () => {
      setCooldown(true);
      playHint();
      onHint();
      setTimeout(() => setCooldown(false), 15000);
    };

    if (hintCredits > 0) {
      onUseHintCredit();
      activate();
    } else {
      setLoading(true);
      showRewardedAd(
        () => { setLoading(false); activate(); },
        () => setLoading(false)
      );
    }
  };

  const isBlocked = disabled || cooldown || isHinting || loading;

  return (
    <motion.button
      onClick={handleClick}
      disabled={isBlocked}
      className={`relative flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm transition-all ${
        isBlocked
          ? "bg-white/5 text-white/30 cursor-not-allowed"
          : "bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border border-amber-400/40 text-amber-300 hover:from-amber-500/30 hover:to-yellow-500/30 cursor-pointer"
      }`}
      whileHover={isBlocked ? {} : { scale: 1.05 }}
      whileTap={isBlocked ? {} : { scale: 0.95 }}
      title={
        isHinting ? "Cards are revealed!" :
        cooldown   ? "Hint cooling down (15s)" :
        hintCredits > 0 ? `Use hint credit (${hintCredits} remaining)` :
                     "Watch an ad for a 3-second hint"
      }
    >
      {loading ? (
        <>
          <motion.span animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} className="inline-block text-base">⏳</motion.span>
          <span>Loading…</span>
        </>
      ) : isHinting ? (
        <>
          <motion.span className="text-base" animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 0.5, repeat: Infinity }}>👁️</motion.span>
          <span>Revealing…</span>
        </>
      ) : cooldown ? (
        <>
          <span className="text-base">💡</span>
          <span>Cooldown…</span>
        </>
      ) : (
        <>
          <span className="text-base">💡</span>
          <span>Hint</span>
          {hintCredits > 0 ? (
            <span className="text-[10px] bg-amber-400/30 text-amber-300 rounded-full px-1.5 py-0.5 font-bold">{hintCredits}</span>
          ) : (
            <span className="text-[10px] opacity-60 ml-0.5">📺</span>
          )}
        </>
      )}
    </motion.button>
  );
}
