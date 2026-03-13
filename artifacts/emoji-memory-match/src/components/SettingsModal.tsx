import { motion, AnimatePresence } from "framer-motion";
import { isSoundEnabled, setSoundEnabled, resumeAudioContext } from "@/lib/sounds";
import { resetAllProgress } from "@/lib/store";
import { playClick } from "@/lib/sounds";
import { useState } from "react";

interface SettingsModalProps {
  isOpen: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onClose: () => void;
  onReset: () => void;
}

export default function SettingsModal({ isOpen, soundEnabled, onToggleSound, onClose, onReset }: SettingsModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const click = () => { resumeAudioContext(); playClick(); };

  const handleClose = () => { click(); setConfirmReset(false); onClose(); };
  const handleToggleSound = () => { click(); onToggleSound(); };

  const handleReset = () => {
    if (!confirmReset) { setConfirmReset(true); return; }
    click();
    resetAllProgress();
    onReset();
  };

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
            className="bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10 rounded-3xl p-6 w-full max-w-xs shadow-2xl"
            initial={{ scale: 0.7, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.7, opacity: 0 }}
            transition={{ type: "spring", duration: 0.45, bounce: 0.3 }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-extrabold text-white">⚙️ Settings</h2>
              <button onClick={handleClose} className="text-slate-400 hover:text-white text-xl leading-none">✕</button>
            </div>

            {/* Sound toggle */}
            <div className="flex items-center justify-between bg-white/5 border border-white/10 rounded-2xl p-4 mb-4">
              <div>
                <div className="font-semibold text-white">Sound Effects</div>
                <div className="text-xs text-slate-400 mt-0.5">Matches, flips, and music</div>
              </div>
              <motion.button
                className={`relative w-14 h-8 rounded-full transition-colors ${soundEnabled ? "bg-violet-500" : "bg-slate-600"}`}
                onClick={handleToggleSound}
                whileTap={{ scale: 0.93 }}
              >
                <motion.div
                  className="absolute top-1 w-6 h-6 bg-white rounded-full shadow-md"
                  animate={{ left: soundEnabled ? "calc(100% - 28px)" : "4px" }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              </motion.button>
            </div>

            {/* Reset progress */}
            <div className="bg-red-500/10 border border-red-500/25 rounded-2xl p-4">
              <div className="font-semibold text-white mb-0.5">Reset All Progress</div>
              <div className="text-xs text-slate-400 mb-3">Clears coins, skins, levels, and scores</div>
              {confirmReset ? (
                <div className="flex gap-2">
                  <motion.button
                    className="flex-1 py-2 rounded-xl bg-red-600 text-white font-bold text-sm"
                    whileTap={{ scale: 0.95 }}
                    onClick={handleReset}
                  >
                    Yes, Reset
                  </motion.button>
                  <motion.button
                    className="flex-1 py-2 rounded-xl bg-white/10 text-white font-semibold text-sm"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setConfirmReset(false)}
                  >
                    Cancel
                  </motion.button>
                </div>
              ) : (
                <motion.button
                  className="w-full py-2 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 font-semibold text-sm"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={handleReset}
                >
                  🗑️ Reset Progress
                </motion.button>
              )}
            </div>

            <button
              className="w-full mt-4 py-3 rounded-2xl bg-white/5 text-slate-400 hover:text-white font-semibold text-sm transition-colors"
              onClick={handleClose}
            >
              Close
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
