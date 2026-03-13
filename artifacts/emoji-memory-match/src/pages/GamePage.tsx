import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LEVELS, LevelConfig } from "@/lib/gameData";
import { useGame } from "@/hooks/useGame";
import { useSound } from "@/hooks/useSound";
import { playWin, playLose, playRevive, resumeAudioContext } from "@/lib/sounds";
import GameBoard from "@/components/GameBoard";
import GameHeader from "@/components/GameHeader";
import LevelCompleteModal from "@/components/LevelCompleteModal";
import ReviveModal from "@/components/ReviveModal";
import HintButton from "@/components/HintButton";
import SoundToggle from "@/components/SoundToggle";

interface GamePageProps {
  levelNumber: number;
  onBack: () => void;
  onLevelComplete: (levelNum: number) => void;
  onNextLevel: (nextLevelNum: number) => void;
}

export default function GamePage({ levelNumber, onBack, onLevelComplete, onNextLevel }: GamePageProps) {
  const level: LevelConfig | undefined = LEVELS.find((l) => l.level === levelNumber);
  const [activeLevelConfig, setActiveLevelConfig] = useState<LevelConfig | null>(null);
  const [showRevive, setShowRevive] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [reviveUsed, setReviveUsed] = useState(false);

  const { soundEnabled, toggleSound } = useSound();

  const {
    cards, moves, matchedPairs, status, timeLeft,
    isHinting, flipCard, startGame, useHint, addTime,
  } = useGame(activeLevelConfig);

  // ── Initialise level ─────────────────────────────────────
  useEffect(() => {
    if (level) {
      setActiveLevelConfig(level);
      setShowRevive(false);
      setShowModal(false);
      setReviveUsed(false);
    }
  }, [levelNumber, level]);

  // ── React to win / loss ──────────────────────────────────
  useEffect(() => {
    if (status === "won") {
      playWin();
      onLevelComplete(levelNumber);
      const t = setTimeout(() => setShowModal(true), 600);
      return () => clearTimeout(t);
    }
    if (status === "lost") {
      if (!reviveUsed) {
        playLose();
        const t = setTimeout(() => setShowRevive(true), 400);
        return () => clearTimeout(t);
      }
      playLose();
      const t = setTimeout(() => setShowModal(true), 600);
      return () => clearTimeout(t);
    }
  }, [status, levelNumber, onLevelComplete, reviveUsed]);

  // ── Revive granted ───────────────────────────────────────
  const handleRevive = () => {
    setShowRevive(false);
    setReviveUsed(true);
    playRevive();
    addTime(30);
  };

  const handleDeclineRevive = () => {
    setShowRevive(false);
    setReviveUsed(true);
    setTimeout(() => setShowModal(true), 300);
  };

  const handleReplay = () => {
    setShowModal(false);
    setReviveUsed(false);
    if (activeLevelConfig) startGame(activeLevelConfig);
  };

  const handleNext = () => {
    setShowModal(false);
    const nextNum = levelNumber + 1;
    if (nextNum <= 20) onNextLevel(nextNum);
    else onBack();
  };

  // Resume AudioContext on first interaction (required by browsers)
  const handleBoardInteraction = () => resumeAudioContext();

  if (!level || !activeLevelConfig) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <p className="text-white">Level not found</p>
      </div>
    );
  }

  const timeUsed = activeLevelConfig.timeLimit - timeLeft;

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-slate-900 via-violet-950 to-slate-900 flex flex-col items-center px-3 py-4 gap-3"
      onClick={handleBoardInteraction}
    >
      {/* ── HUD ─────────────────────────────────────────────── */}
      <div className="w-full max-w-2xl">
        <GameHeader
          level={activeLevelConfig}
          moves={moves}
          timeLeft={timeLeft}
          matchedPairs={matchedPairs}
          onBack={onBack}
        />
      </div>

      {/* ── Power-up toolbar ────────────────────────────────── */}
      <div className="w-full max-w-2xl flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <HintButton
            onHint={useHint}
            disabled={status !== "playing"}
            isHinting={isHinting}
          />
          {reviveUsed && status === "playing" && (
            <motion.div
              className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 rounded-full px-3 py-1"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <span>⏳</span>
              <span>+30s Revive active</span>
            </motion.div>
          )}
        </div>
        <SoundToggle enabled={soundEnabled} onToggle={toggleSound} />
      </div>

      {/* ── Game board ───────────────────────────────────────── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={levelNumber}
          className="flex-1 flex items-center justify-center w-full"
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.92 }}
          transition={{ duration: 0.3 }}
        >
          <GameBoard
            cards={cards}
            level={activeLevelConfig}
            onFlip={flipCard}
            isDisabled={status !== "playing" || isHinting}
          />
        </motion.div>
      </AnimatePresence>

      {/* ── Revive popup ─────────────────────────────────────── */}
      <ReviveModal
        isOpen={showRevive}
        onRevive={handleRevive}
        onDecline={handleDeclineRevive}
      />

      {/* ── Win / Loss summary ───────────────────────────────── */}
      <LevelCompleteModal
        isOpen={showModal}
        isLost={status === "lost"}
        level={levelNumber}
        moves={moves}
        timeUsed={timeUsed}
        totalTime={activeLevelConfig.timeLimit}
        onNext={handleNext}
        onReplay={handleReplay}
        onLevelSelect={() => { setShowModal(false); onBack(); }}
      />
    </div>
  );
}
