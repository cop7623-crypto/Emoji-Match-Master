import { motion, AnimatePresence } from "framer-motion";
import { DAILY_REWARD_COINS } from "@/lib/store";
import { playWin, resumeAudioContext } from "@/lib/sounds";

interface DailyRewardModalProps {
  isOpen: boolean;
  coinsAfter: number;
  onClose: () => void;
}

export default function DailyRewardModal({ isOpen, coinsAfter, onClose }: DailyRewardModalProps) {
  const handleClose = () => {
    resumeAudioContext();
    playWin();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 backdrop-blur-sm px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10 rounded-3xl p-8 w-full max-w-xs text-center shadow-2xl"
            initial={{ scale: 0.6, opacity: 0, y: 60 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={{ type: "spring", duration: 0.5, bounce: 0.35 }}
          >
            <motion.div
              className="text-6xl mb-3"
              animate={{ rotate: [0, -10, 10, -5, 5, 0], scale: [1, 1.15, 1] }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              🎁
            </motion.div>

            <h2 className="text-2xl font-extrabold text-white mb-1">Daily Bonus!</h2>
            <p className="text-slate-400 text-sm mb-5">Come back every day for free coins</p>

            <motion.div
              className="bg-amber-500/15 border border-amber-400/30 rounded-2xl py-4 px-6 mb-6 flex flex-col items-center gap-1"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.25 }}
            >
              <div className="text-4xl font-extrabold text-amber-300 flex items-center gap-2">
                +{DAILY_REWARD_COINS} <span>🪙</span>
              </div>
              <div className="text-xs text-amber-400/70">Total: {coinsAfter} coins</div>
            </motion.div>

            <motion.button
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-bold text-base shadow-lg shadow-amber-500/30"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={handleClose}
            >
              Claim & Play! 🎮
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
