import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LEVELS, LevelConfig } from "@/lib/gameData";
import { useGame } from "@/hooks/useGame";
import GameBoard from "@/components/GameBoard";
import GameHeader from "@/components/GameHeader";
import LevelCompleteModal from "@/components/LevelCompleteModal";

interface GamePageProps {
  levelNumber: number;
  onBack: () => void;
  onLevelComplete: (levelNum: number) => void;
  onNextLevel: (nextLevelNum: number) => void;
}

export default function GamePage({ levelNumber, onBack, onLevelComplete, onNextLevel }: GamePageProps) {
  const level: LevelConfig | undefined = LEVELS.find((l) => l.level === levelNumber);
  const [activeLevelConfig, setActiveLevelConfig] = useState<LevelConfig | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [levelStartTime, setLevelStartTime] = useState<number>(Date.now());

  const { cards, moves, matchedPairs, status, timeLeft, flipCard, startGame, setStatus } = useGame(activeLevelConfig);

  useEffect(() => {
    if (level) {
      setActiveLevelConfig(level);
      setLevelStartTime(Date.now());
      setShowModal(false);
    }
  }, [levelNumber, level]);

  useEffect(() => {
    if (status === "won" || status === "lost") {
      if (status === "won") {
        onLevelComplete(levelNumber);
      }
      const timer = setTimeout(() => setShowModal(true), 600);
      return () => clearTimeout(timer);
    }
  }, [status, levelNumber, onLevelComplete]);

  const handleReplay = () => {
    setShowModal(false);
    if (activeLevelConfig) {
      startGame(activeLevelConfig);
    }
  };

  const handleNext = () => {
    setShowModal(false);
    const nextNum = levelNumber + 1;
    if (nextNum <= 20) {
      onNextLevel(nextNum);
    } else {
      onBack();
    }
  };

  if (!level || !activeLevelConfig) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <p className="text-white">Level not found</p>
      </div>
    );
  }

  const timeUsed = activeLevelConfig.timeLimit - timeLeft;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-violet-950 to-slate-900 flex flex-col items-center px-3 py-4 gap-4">
      <div className="w-full max-w-2xl">
        <GameHeader
          level={activeLevelConfig}
          moves={moves}
          timeLeft={timeLeft}
          matchedPairs={matchedPairs}
          onBack={onBack}
        />
      </div>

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
            isDisabled={status !== "playing"}
          />
        </motion.div>
      </AnimatePresence>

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
