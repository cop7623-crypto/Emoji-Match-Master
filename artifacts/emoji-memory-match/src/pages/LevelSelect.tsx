import { motion } from "framer-motion";
import { LEVELS } from "@/lib/gameData";
import { showRewardedAd } from "@/lib/unityAds";
import { playClick, resumeAudioContext } from "@/lib/sounds";
import { useSound } from "@/hooks/useSound";
import SoundToggle from "@/components/SoundToggle";

interface LevelSelectProps {
  unlockedLevel: number;
  onSelectLevel: (level: number) => void;
  onUnlock: (level: number) => void;
}

const DIFFICULTY_COLORS: Record<string, string> = {
  Starter: "from-green-500 to-emerald-600",
  Easy:    "from-teal-500 to-cyan-600",
  Normal:  "from-blue-500 to-indigo-600",
  Medium:  "from-violet-500 to-purple-600",
  Hard:    "from-orange-500 to-rose-600",
  Expert:  "from-red-500 to-pink-700",
  Master:  "from-pink-600 to-fuchsia-700",
  Legend:  "from-yellow-500 to-amber-600",
};

export default function LevelSelect({ unlockedLevel, onSelectLevel, onUnlock }: LevelSelectProps) {
  const { soundEnabled, toggleSound } = useSound();

  const handleRewardAd = () => {
    const nextLocked = unlockedLevel + 1;
    if (nextLocked > 20) return;
    resumeAudioContext();
    playClick();
    showRewardedAd(() => { onUnlock(nextLocked); });
  };

  const handleLevelClick = (level: number) => {
    resumeAudioContext();
    playClick();
    onSelectLevel(level);
  };

  const handleSoundToggle = () => {
    resumeAudioContext();
    toggleSound();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-violet-950 to-slate-900 flex flex-col items-center px-4 py-8">
      <motion.div
        className="w-full max-w-2xl"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* ── Header ── */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex-1 text-center">
            <motion.div
              className="text-6xl mb-3"
              animate={{ rotate: [0, -5, 5, -3, 3, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            >
              🧠
            </motion.div>
            <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-300 to-pink-300 mb-1">
              Emoji Memory Match
            </h1>
            <p className="text-slate-400 text-sm">Choose a level to play</p>
          </div>
          {/* Sound toggle in top-right */}
          <div className="pt-1">
            <SoundToggle enabled={soundEnabled} onToggle={handleSoundToggle} />
          </div>
        </div>

        {/* ── Rewarded ad banner ── */}
        {unlockedLevel < 20 && (
          <motion.div
            className="mb-6 bg-gradient-to-r from-amber-900/40 to-yellow-900/30 border border-amber-500/30 rounded-2xl p-4 flex items-center justify-between gap-4"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div>
              <div className="text-white font-semibold text-sm">🎁 Watch an Ad</div>
              <div className="text-amber-400/80 text-xs mt-0.5">Unlock Level {unlockedLevel + 1} instantly</div>
            </div>
            <motion.button
              className="flex-shrink-0 bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-bold text-sm px-4 py-2 rounded-xl shadow-lg shadow-amber-500/30 hover:from-amber-400 hover:to-yellow-400 transition-all"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleRewardAd}
            >
              Watch Ad 📺
            </motion.button>
          </motion.div>
        )}

        {/* ── Level grid ── */}
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
          {LEVELS.map((lvl, i) => {
            const isUnlocked = lvl.level <= unlockedLevel;
            const gradClass = DIFFICULTY_COLORS[lvl.label] ?? "from-slate-500 to-slate-700";

            return (
              <motion.button
                key={lvl.level}
                className={`relative aspect-square rounded-2xl flex flex-col items-center justify-center font-bold text-white shadow-lg transition-all ${
                  isUnlocked
                    ? `bg-gradient-to-br ${gradClass} cursor-pointer`
                    : "bg-slate-800/60 border border-white/5 cursor-not-allowed opacity-60"
                }`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.03 }}
                whileHover={isUnlocked ? { scale: 1.08 } : {}}
                whileTap={isUnlocked ? { scale: 0.95 } : {}}
                onClick={() => isUnlocked && handleLevelClick(lvl.level)}
              >
                {isUnlocked ? (
                  <>
                    <span className="text-xl font-extrabold">{lvl.level}</span>
                    <span className="text-[9px] uppercase tracking-wider opacity-80 mt-0.5">{lvl.label}</span>
                    <span className="text-[9px] opacity-60">{lvl.cols}×{lvl.rows}</span>
                  </>
                ) : (
                  <>
                    <span className="text-xl">🔒</span>
                    <span className="text-[10px] opacity-60 mt-0.5">{lvl.level}</span>
                  </>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* ── Difficulty legend ── */}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {Object.entries(DIFFICULTY_COLORS).map(([label, grad]) => (
            <div key={label} className="flex items-center gap-1.5">
              <div className={`w-3 h-3 rounded-full bg-gradient-to-br ${grad}`} />
              <span className="text-xs text-slate-400">{label}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
