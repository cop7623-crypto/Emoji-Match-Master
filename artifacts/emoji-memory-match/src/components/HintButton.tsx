import { useState } from "react";
import { motion } from "framer-motion";
import { showRewardedAd } from "@/lib/unityAds";

interface HintButtonProps {
  onHint: () => void;
  disabled: boolean;
  isHinting: boolean;
}

export default function HintButton({ onHint, disabled, isHinting }: HintButtonProps) {
  const [cooldown, setCooldown] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleClick = () => {
    if (disabled || cooldown || isHinting || loading) return;

    setLoading(true);
    showRewardedAd(
      () => {
        setLoading(false);
        setCooldown(true);
        onHint();
        setTimeout(() => setCooldown(false), 15000);
      },
      () => setLoading(false)
    );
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
        isHinting
          ? "Cards are revealed!"
          : cooldown
          ? "Hint cooling down (15s)"
          : "Watch an ad for a 3-second hint"
      }
    >
      {loading ? (
        <>
          <motion.span
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="inline-block text-base"
          >
            ⏳
          </motion.span>
          <span>Loading…</span>
        </>
      ) : isHinting ? (
        <>
          <motion.span
            className="text-base"
            animate={{ scale: [1, 1.3, 1] }}
            transition={{ duration: 0.5, repeat: Infinity }}
          >
            👁️
          </motion.span>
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
          <span className="text-[10px] opacity-60 ml-0.5">📺</span>
        </>
      )}
    </motion.button>
  );
}
