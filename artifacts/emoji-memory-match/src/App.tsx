import { useState, useEffect, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import LevelSelect from "@/pages/LevelSelect";
import GamePage from "@/pages/GamePage";
import { initUnityAds, showInterstitialAd } from "@/lib/unityAds";

type Screen = "levelSelect" | "game";

const STORAGE_KEY = "emoji-match-unlocked";

function getUnlockedLevel(): number {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? parseInt(stored, 10) : 1;
  } catch {
    return 1;
  }
}

function saveUnlockedLevel(level: number): void {
  try {
    localStorage.setItem(STORAGE_KEY, String(level));
  } catch {}
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("levelSelect");
  const [currentLevel, setCurrentLevel] = useState(1);
  const [unlockedLevel, setUnlockedLevel] = useState(getUnlockedLevel);
  const [completedLevels, setCompletedLevels] = useState<Set<number>>(new Set());

  useEffect(() => {
    initUnityAds().catch(console.warn);
  }, []);

  const handleSelectLevel = (level: number) => {
    setCurrentLevel(level);
    setScreen("game");
  };

  const handleLevelComplete = useCallback((levelNum: number) => {
    setCompletedLevels((prev) => {
      const next = new Set(prev);
      next.add(levelNum);
      return next;
    });

    const nextLevel = levelNum + 1;
    if (nextLevel > unlockedLevel && nextLevel <= 20) {
      setUnlockedLevel(nextLevel);
      saveUnlockedLevel(nextLevel);
    }

    if (levelNum % 2 === 0) {
      setTimeout(() => showInterstitialAd(), 1200);
    }
  }, [unlockedLevel]);

  const handleNextLevel = useCallback((nextLevelNum: number) => {
    if (nextLevelNum <= unlockedLevel) {
      setCurrentLevel(nextLevelNum);
    } else {
      setCurrentLevel(nextLevelNum);
    }
    setScreen("game");
  }, [unlockedLevel]);

  const handleUnlock = (level: number) => {
    if (level > unlockedLevel) {
      setUnlockedLevel(level);
      saveUnlockedLevel(level);
    }
  };

  return (
    <div className="min-h-screen">
      <AnimatePresence mode="wait">
        {screen === "levelSelect" ? (
          <LevelSelect
            key="level-select"
            unlockedLevel={unlockedLevel}
            onSelectLevel={handleSelectLevel}
            onUnlock={handleUnlock}
          />
        ) : (
          <GamePage
            key={`game-${currentLevel}`}
            levelNumber={currentLevel}
            onBack={() => setScreen("levelSelect")}
            onLevelComplete={handleLevelComplete}
            onNextLevel={handleNextLevel}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
