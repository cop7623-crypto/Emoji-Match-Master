import { motion, AnimatePresence } from "framer-motion";
import { SKINS, getSkin } from "@/lib/skins";
import { showRewardedAd } from "@/lib/unityAds";
import { playClick, resumeAudioContext } from "@/lib/sounds";

interface ShopModalProps {
  isOpen: boolean;
  coins: number;
  hintCredits: number;
  unlockedSkins: string[];
  activeSkin: string;
  onClose: () => void;
  onBuyHint: () => void;        // deducts 50 coins, adds 1 hint credit
  onBuySkin: (id: string) => void; // deducts cost, unlocks skin
  onSetSkin: (id: string) => void; // equip unlocked skin
  onWatchAdForCoins: () => void;   // rewarded ad → +50 coins
}

const HINT_COST = 50;

export default function ShopModal({
  isOpen, coins, hintCredits, unlockedSkins, activeSkin,
  onClose, onBuyHint, onBuySkin, onSetSkin, onWatchAdForCoins,
}: ShopModalProps) {
  const click = () => { resumeAudioContext(); playClick(); };

  const handleBuyHint = () => {
    click();
    if (coins < HINT_COST) return;
    onBuyHint();
  };

  const handleBuySkin = (id: string, price: number) => {
    click();
    if (coins < price) return;
    onBuySkin(id);
  };

  const handleEquip = (id: string) => {
    click();
    onSetSkin(id);
  };

  const handleWatchAd = () => {
    click();
    showRewardedAd(() => onWatchAdForCoins(), () => {});
  };

  const handleClose = () => { click(); onClose(); };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 backdrop-blur-sm px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
        >
          <motion.div
            className="bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10 rounded-3xl p-6 w-full max-w-sm shadow-2xl overflow-y-auto max-h-[90vh]"
            initial={{ scale: 0.7, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.7, opacity: 0 }}
            transition={{ type: "spring", duration: 0.45, bounce: 0.3 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-2xl font-extrabold text-white">🛒 Shop</h2>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 bg-amber-500/15 border border-amber-400/30 rounded-full px-3 py-1">
                  <span>🪙</span>
                  <span className="font-bold text-amber-300">{coins}</span>
                </div>
                <button onClick={handleClose} className="text-slate-400 hover:text-white text-xl leading-none">✕</button>
              </div>
            </div>

            {/* Watch Ad for coins */}
            <div className="bg-violet-500/10 border border-violet-400/25 rounded-2xl p-4 mb-5 flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-white text-sm">Free Coins</div>
                <div className="text-violet-300 text-xs mt-0.5">Watch an ad → +50 🪙</div>
              </div>
              <motion.button
                className="flex-shrink-0 bg-gradient-to-r from-violet-500 to-purple-600 text-white font-bold text-sm px-4 py-2 rounded-xl shadow-lg"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleWatchAd}
              >
                📺 Watch Ad
              </motion.button>
            </div>

            {/* Hint credit */}
            <div className="mb-5">
              <h3 className="text-xs uppercase tracking-widest text-slate-400 font-semibold mb-3">Power-ups</h3>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-white flex items-center gap-2">
                    <span>💡</span> Hint Credit
                  </div>
                  <div className="text-slate-400 text-xs mt-0.5">Skip the ad next hint use • You have <span className="text-amber-300 font-semibold">{hintCredits}</span></div>
                </div>
                <motion.button
                  className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-sm ${
                    coins >= HINT_COST
                      ? "bg-amber-500/20 border border-amber-400/40 text-amber-300 hover:bg-amber-500/30"
                      : "bg-white/5 border border-white/10 text-white/30 cursor-not-allowed"
                  }`}
                  whileHover={coins >= HINT_COST ? { scale: 1.05 } : {}}
                  whileTap={coins >= HINT_COST ? { scale: 0.95 } : {}}
                  onClick={handleBuyHint}
                  disabled={coins < HINT_COST}
                >
                  <span>🪙</span> {HINT_COST}
                </motion.button>
              </div>
            </div>

            {/* Card skins */}
            <div>
              <h3 className="text-xs uppercase tracking-widest text-slate-400 font-semibold mb-3">Card Back Skins</h3>
              <div className="grid grid-cols-1 gap-3">
                {SKINS.map((skin) => {
                  const owned = unlockedSkins.includes(skin.id);
                  const active = activeSkin === skin.id;
                  const canAfford = coins >= skin.price;
                  return (
                    <div
                      key={skin.id}
                      className={`flex items-center gap-4 rounded-2xl p-3 border ${
                        active ? "border-violet-400/60 bg-violet-500/10" : "border-white/10 bg-white/5"
                      }`}
                    >
                      {/* Preview */}
                      <div className={`w-10 h-12 rounded-xl bg-gradient-to-br ${skin.backGradient} border-2 ${skin.borderColor} flex items-center justify-center text-lg flex-shrink-0`}>
                        {skin.symbol}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-white flex items-center gap-1.5">
                          <span>{skin.emoji}</span> {skin.name}
                          {active && <span className="text-[10px] text-violet-400 bg-violet-500/20 rounded-full px-2 py-0.5">Active</span>}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          {skin.price === 0 ? "Free" : `${skin.price} 🪙`}
                        </div>
                      </div>
                      <div className="flex-shrink-0">
                        {owned ? (
                          active ? (
                            <span className="text-violet-400 text-xs font-semibold">✓ Equipped</span>
                          ) : (
                            <motion.button
                              className="bg-violet-500/20 border border-violet-400/40 text-violet-300 text-xs font-bold px-3 py-1.5 rounded-xl"
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleEquip(skin.id)}
                            >
                              Equip
                            </motion.button>
                          )
                        ) : (
                          <motion.button
                            className={`text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 ${
                              canAfford
                                ? "bg-amber-500/20 border border-amber-400/40 text-amber-300 hover:bg-amber-500/30"
                                : "bg-white/5 border border-white/10 text-white/30 cursor-not-allowed"
                            }`}
                            whileHover={canAfford ? { scale: 1.05 } : {}}
                            whileTap={canAfford ? { scale: 0.95 } : {}}
                            onClick={() => handleBuySkin(skin.id, skin.price)}
                            disabled={!canAfford || skin.price === 0}
                          >
                            Buy
                          </motion.button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
