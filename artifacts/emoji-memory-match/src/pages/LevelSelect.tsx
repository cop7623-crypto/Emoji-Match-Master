import { useState } from "react";
import { motion } from "framer-motion";
import { LEVELS } from "@/lib/gameData";
import { showRewardedAd } from "@/lib/unityAds";
import { playClick, resumeAudioContext } from "@/lib/sounds";
import { getHighScore } from "@/lib/store";
import { useSound } from "@/hooks/useSound";
import ShopModal from "@/components/ShopModal";
import SettingsModal from "@/components/SettingsModal";

interface LevelSelectProps {
  unlockedLevel: number;
  coins: number;
  hintCredits: number;
  unlockedSkins: string[];
  activeSkin: string;
  onSelectLevel: (level: number) => void;
  onUnlock: (level: number) => void;
  onBuyHint: () => void;
  onBuySkin: (id: string) => void;
  onSetSkin: (id: string) => void;
  onWatchAdForCoins: () => void;
  onReset: () => void;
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

export default function LevelSelect({
  unlockedLevel, coins, hintCredits, unlockedSkins, activeSkin,
  onSelectLevel, onUnlock, onBuyHint, onBuySkin, onSetSkin, onWatchAdForCoins, onReset,
}: LevelSelectProps) {
  const [showShop, setShowShop] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const { soundEnabled, toggleSound } = useSound();

  const click = () => { resumeAudioContext(); playClick(); };

  const handleRewardAd = () => {
    const nextLocked = unlockedLevel + 1;
    if (nextLocked > 20) return;
    click();
    showRewardedAd(() => { onUnlock(nextLocked); });
  };

  const handleLevelClick = (level: number) => {
    click();
    onSelectLevel(level);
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
        <div className="text-center mb-4">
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

        {/* ── Action bar: coins + shop + settings ── */}
        <div className="flex items-center justify-between mb-5 gap-3">
          {/* Coin counter */}
          <div className="flex items-center gap-2 bg-amber-500/15 border border-amber-400/30 rounded-full px-4 py-2">
            <span className="text-xl">🪙</span>
            <span className="font-bold text-amber-300 text-lg">{coins}</span>
            <span className="text-amber-400/60 text-xs">coins</span>
          </div>

          <div className="flex items-center gap-2">
            {/* Shop */}
            <motion.button
              className="flex items-center gap-2 bg-violet-500/20 border border-violet-400/40 text-violet-300 font-bold text-sm px-4 py-2 rounded-xl hover:bg-violet-500/30 transition-all"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => { click(); setShowShop(true); }}
            >
              🛒 Shop
            </motion.button>

            {/* Settings */}
            <motion.button
              className="flex items-center justify-center w-10 h-10 bg-white/5 border border-white/10 text-slate-300 rounded-xl hover:bg-white/10 transition-all text-lg"
              whileHover={{ scale: 1.08, rotate: 30 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => { click(); setShowSettings(true); }}
              title="Settings"
            >
              ⚙️
            </motion.button>
          </div>
        </div>

        {/* ── Rewarded ad banner for level unlock ── */}
        {unlockedLevel < 20 && (
          <motion.div
            className="mb-5 bg-gradient-to-r from-amber-900/40 to-yellow-900/30 border border-amber-500/30 rounded-2xl p-4 flex items-center justify-between gap-4"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div>
              <div className="text-white font-semibold text-sm">🎁 Watch an Ad</div>
              <div className="text-amber-400/80 text-xs mt-0.5">Unlock Level {unlockedLevel + 1} instantly</div>
            </div>
            <motion.button
              className="flex-shrink-0 bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-bold text-sm px-4 py-2 rounded-xl shadow-lg shadow-amber-500/30"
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
            const hs = isUnlocked ? getHighScore(lvl.level) : null;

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
                transition={{ delay: i * 0.025 }}
                whileHover={isUnlocked ? { scale: 1.08 } : {}}
                whileTap={isUnlocked ? { scale: 0.95 } : {}}
                onClick={() => isUnlocked && handleLevelClick(lvl.level)}
              >
                {isUnlocked ? (
                  <>
                    <span className="text-xl font-extrabold">{lvl.level}</span>
                    <span className="text-[9px] uppercase tracking-wider opacity-80 mt-0.5">{lvl.label}</span>
                    <span className="text-[9px] opacity-60">{lvl.cols}×{lvl.rows}</span>
                    {hs && (
                      <span className="absolute top-1 right-1 text-[9px] text-amber-300 opacity-80">⭐</span>
                    )}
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

      {/* ── Modals ── */}
      <ShopModal
        isOpen={showShop}
        coins={coins}
        hintCredits={hintCredits}
        unlockedSkins={unlockedSkins}
        activeSkin={activeSkin}
        onClose={() => setShowShop(false)}
        onBuyHint={onBuyHint}
        onBuySkin={onBuySkin}
        onSetSkin={onSetSkin}
        onWatchAdForCoins={onWatchAdForCoins}
      />

      <SettingsModal
        isOpen={showSettings}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        onClose={() => setShowSettings(false)}
        onReset={() => { setShowSettings(false); onReset(); }}
      />
    </div>
  );
}
