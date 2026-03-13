import { motion } from "framer-motion";
import { LevelConfig } from "@/lib/gameData";
import { HighScore } from "@/lib/store";

interface GameHeaderProps {
  level: LevelConfig;
  moves: number;
  timeLeft: number;
  matchedPairs: number;
  bestScore: HighScore | null;
  onBack: () => void;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function GameHeader({ level, moves, timeLeft, matchedPairs, bestScore, onBack }: GameHeaderProps) {
  const pct = (matchedPairs / level.pairs) * 100;
  const timeWarning = timeLeft <= 30 && timeLeft > 0;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3 px-1">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm text-violet-300 hover:text-white transition-colors font-medium"
        >
          ← Levels
        </button>
        <div className="text-center">
          <span className="text-xs text-violet-400 uppercase tracking-widest font-semibold">Level</span>
          <div className="text-white font-bold text-lg leading-tight">{level.level}</div>
        </div>
        <div className="text-right">
          <span className="text-xs text-violet-400 uppercase tracking-widest font-semibold block">{level.label}</span>
          <span className="text-white text-xs font-medium">{level.pairs} pairs</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-3">
        <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 text-center">
          <div className="text-xs text-violet-400 uppercase tracking-wider font-semibold mb-0.5">Moves</div>
          <div className="text-2xl font-bold text-white">{moves}</div>
          {bestScore && (
            <div className="text-[10px] text-amber-400 mt-0.5">Best {bestScore.moves}</div>
          )}
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 text-center">
          <div className="text-xs text-violet-400 uppercase tracking-wider font-semibold mb-0.5">Pairs</div>
          <div className="text-2xl font-bold text-white">{matchedPairs}<span className="text-sm text-white/40">/{level.pairs}</span></div>
        </div>

        <motion.div
          className={`border rounded-xl p-2.5 text-center ${
            timeWarning ? "bg-red-500/20 border-red-500/50" : "bg-white/5 border border-white/10"
          }`}
          animate={timeWarning ? { scale: [1, 1.03, 1] } : {}}
          transition={timeWarning ? { repeat: Infinity, duration: 1 } : {}}
        >
          <div className={`text-xs uppercase tracking-wider font-semibold mb-0.5 ${timeWarning ? "text-red-400" : "text-violet-400"}`}>Time</div>
          <div className={`text-2xl font-bold ${timeWarning ? "text-red-400" : "text-white"}`}>
            {formatTime(timeLeft)}
          </div>
          {bestScore && (
            <div className="text-[10px] text-amber-400 mt-0.5">Best {formatTime(bestScore.timeUsed)}</div>
          )}
        </motion.div>
      </div>

      <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-violet-500 to-emerald-400"
          animate={{ width: `${pct}%` }}
          transition={{ ease: "easeOut", duration: 0.4 }}
        />
      </div>
    </div>
  );
}
