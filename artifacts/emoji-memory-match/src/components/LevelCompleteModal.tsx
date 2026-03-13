import { motion, AnimatePresence } from "framer-motion";

interface LevelCompleteModalProps {
  isOpen: boolean;
  isLost: boolean;
  level: number;
  moves: number;
  timeUsed: number;
  totalTime: number;
  pairs: number;
  coinsEarned: number;
  isNewBest: boolean;
  onNext: () => void;
  onReplay: () => void;
  onLevelSelect: () => void;
}

function formatTime(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

function getStars(moves: number, pairs: number, timeLeft: number, timeLimit: number): number {
  const efficiency = moves > 0 ? pairs / moves : 0;
  const timeBonus = timeLeft / timeLimit;
  const score = efficiency * 0.6 + timeBonus * 0.4;
  if (score >= 0.75) return 3;
  if (score >= 0.5) return 2;
  return 1;
}

export default function LevelCompleteModal({
  isOpen, isLost, level, moves, timeUsed, totalTime, pairs, coinsEarned, isNewBest,
  onNext, onReplay, onLevelSelect,
}: LevelCompleteModalProps) {
  const stars = isLost ? 0 : getStars(moves, pairs, totalTime - timeUsed, totalTime);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10 rounded-3xl p-8 w-full max-w-sm text-center shadow-2xl"
            initial={{ scale: 0.7, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.7, opacity: 0 }}
            transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
          >
            {isLost ? (
              <>
                <motion.div
                  className="text-6xl mb-4"
                  animate={{ rotate: [0, -10, 10, -5, 5, 0] }}
                  transition={{ duration: 0.6 }}
                >
                  😢
                </motion.div>
                <h2 className="text-2xl font-bold text-white mb-1">Time's Up!</h2>
                <p className="text-slate-400 text-sm mb-4">Better luck next time</p>
              </>
            ) : (
              <>
                <motion.div
                  className="text-6xl mb-2"
                  animate={{ rotate: [0, -15, 15, -10, 10, 0], scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.7 }}
                >
                  🎉
                </motion.div>
                <h2 className="text-3xl font-bold text-white mb-1">Level {level} Complete!</h2>
                {isNewBest && (
                  <motion.div
                    className="text-xs text-amber-300 bg-amber-500/15 border border-amber-400/30 rounded-full px-3 py-0.5 inline-block mb-1"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.5, type: "spring", bounce: 0.5 }}
                  >
                    🏆 New Best!
                  </motion.div>
                )}
                <div className="flex justify-center gap-1 my-3">
                  {[1, 2, 3].map((s) => (
                    <motion.span
                      key={s}
                      className="text-3xl"
                      initial={{ scale: 0, rotate: -30 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ delay: 0.2 + s * 0.15, type: "spring", bounce: 0.5 }}
                    >
                      {s <= stars ? "⭐" : "☆"}
                    </motion.span>
                  ))}
                </div>
              </>
            )}

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-white/5 rounded-xl p-3">
                <div className="text-xs text-slate-400 uppercase tracking-wide">Moves</div>
                <div className="text-xl font-bold text-white">{moves}</div>
              </div>
              <div className="bg-white/5 rounded-xl p-3">
                <div className="text-xs text-slate-400 uppercase tracking-wide">Time Used</div>
                <div className="text-xl font-bold text-white">{formatTime(timeUsed)}</div>
              </div>
            </div>

            {/* Coins earned */}
            {!isLost && (
              <motion.div
                className="flex items-center justify-center gap-2 bg-amber-500/15 border border-amber-400/30 rounded-2xl py-3 px-4 mb-4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <span className="text-2xl">🪙</span>
                <span className="text-amber-300 font-bold text-lg">+{coinsEarned} coins earned</span>
              </motion.div>
            )}

            <div className="flex flex-col gap-3">
              {!isLost && (
                <motion.button
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 text-white font-bold text-lg shadow-lg shadow-violet-500/30 hover:from-violet-500 hover:to-purple-500 transition-all"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={onNext}
                >
                  Next Level →
                </motion.button>
              )}
              <motion.button
                className="w-full py-3 rounded-2xl bg-white/10 text-white font-semibold hover:bg-white/15 transition-all"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={onReplay}
              >
                🔄 Replay
              </motion.button>
              <button
                className="text-sm text-slate-500 hover:text-slate-300 transition-colors mt-1"
                onClick={onLevelSelect}
              >
                Level Select
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
