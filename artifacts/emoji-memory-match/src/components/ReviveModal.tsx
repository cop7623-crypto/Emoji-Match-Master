import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { showRewardedAd } from "@/lib/unityAds";

interface ReviveModalProps {
  isOpen: boolean;
  onRevive: () => void;
  onDecline: () => void;
}

export default function ReviveModal({ isOpen, onRevive, onDecline }: ReviveModalProps) {
  const [loading, setLoading] = useState(false);

  const handleWatchAd = () => {
    setLoading(true);
    showRewardedAd(
      () => {
        setLoading(false);
        onRevive();
      },
      () => setLoading(false)
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10 rounded-3xl p-8 w-full max-w-xs text-center shadow-2xl"
            initial={{ scale: 0.65, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.65, opacity: 0 }}
            transition={{ type: "spring", duration: 0.45, bounce: 0.35 }}
          >
            {/* Pulsing hourglass */}
            <motion.div
              className="text-6xl mb-3"
              animate={{ scale: [1, 1.15, 1], rotate: [0, -8, 8, 0] }}
              transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 0.5 }}
            >
              ⏳
            </motion.div>

            <h2 className="text-2xl font-extrabold text-white mb-1">Time's Up!</h2>
            <p className="text-slate-400 text-sm mb-2">Want to keep playing?</p>

            {/* Reward badge */}
            <div className="inline-flex items-center gap-2 bg-emerald-500/15 border border-emerald-500/30 rounded-full px-4 py-1.5 mb-6">
              <span className="text-lg">🎁</span>
              <span className="text-emerald-400 font-semibold text-sm">Watch an ad → +30 seconds</span>
            </div>

            <div className="flex flex-col gap-3">
              <motion.button
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-green-500 text-white font-bold text-base shadow-lg shadow-emerald-500/30 flex items-center justify-center gap-2 disabled:opacity-60"
                whileHover={{ scale: loading ? 1 : 1.02 }}
                whileTap={{ scale: loading ? 1 : 0.97 }}
                onClick={handleWatchAd}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <motion.span
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="inline-block"
                    >
                      ⏳
                    </motion.span>
                    Loading Ad...
                  </>
                ) : (
                  <>📺 Watch Ad & Continue</>
                )}
              </motion.button>

              <button
                className="text-sm text-slate-500 hover:text-slate-300 transition-colors py-1"
                onClick={onDecline}
                disabled={loading}
              >
                No thanks — end game
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
