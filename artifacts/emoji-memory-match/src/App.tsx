import { useState, useEffect, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import LevelSelect from "@/pages/LevelSelect";
import GamePage from "@/pages/GamePage";
import DailyRewardModal from "@/components/DailyRewardModal";
import { showInterstitialAd } from "@/lib/ads";
import {
  getCoins, addCoins, spendCoins,
  getHintCredits, addHintCredits, useHintCredit,
  getUnlockedSkins, unlockSkin, getActiveSkin, setActiveSkin,
  getUnlockedLevel, saveUnlockedLevel,
  canClaimDailyReward, claimDailyReward,
} from "@/lib/store";
import { getSkin } from "@/lib/skins";

type Screen = "levelSelect" | "game";

const HINT_COST      = 50;
const AD_COIN_REWARD = 50;

export default function App() {
  const [screen, setScreen]           = useState<Screen>("levelSelect");
  const [currentLevel, setCurrentLevel] = useState(1);
  const [unlockedLevel, setUnlockedLevel] = useState(getUnlockedLevel);

  const [coins, setCoins]                 = useState(getCoins);
  const [hintCredits, setHintCredits]     = useState(getHintCredits);
  const [unlockedSkins, setUnlockedSkins] = useState(getUnlockedSkins);
  const [activeSkin, setActiveSkinState]  = useState(getActiveSkin);

  const [showDailyReward, setShowDailyReward] = useState(false);
  const [dailyCoinsAfter, setDailyCoinsAfter] = useState(0);

  useEffect(() => {
    if (canClaimDailyReward()) {
      const total = claimDailyReward();
      setCoins(total);
      setDailyCoinsAfter(total);
      setTimeout(() => setShowDailyReward(true), 800);
    }
  }, []);

  /* ── Level complete — coins + interstitial after even levels ── */
  const handleLevelComplete = useCallback((levelNum: number, coinsEarned: number) => {
    const nextLevel = levelNum + 1;
    if (nextLevel > unlockedLevel && nextLevel <= 20) {
      setUnlockedLevel(nextLevel);
      saveUnlockedLevel(nextLevel);
    }
    const newTotal = addCoins(coinsEarned);
    setCoins(newTotal);

    if (levelNum % 2 === 0) {
      setTimeout(() => showInterstitialAd(), 1200);
    }
  }, [unlockedLevel]);

  const handleNextLevel = useCallback((nextLevelNum: number) => {
    setCurrentLevel(nextLevelNum);
    setScreen("game");
  }, []);

  const handleUnlock = (level: number) => {
    if (level > unlockedLevel) {
      setUnlockedLevel(level);
      saveUnlockedLevel(level);
    }
  };

  /* ── Shop ── */
  const handleBuyHint = () => {
    if (spendCoins(HINT_COST)) {
      addHintCredits(1);
      setCoins(getCoins());
      setHintCredits(getHintCredits());
    }
  };

  const handleBuySkin = (id: string) => {
    const skin = getSkin(id);
    if (spendCoins(skin.price)) {
      unlockSkin(id);
      setActiveSkin(id);
      setActiveSkinState(id);
      setCoins(getCoins());
      setUnlockedSkins(getUnlockedSkins());
    }
  };

  const handleSetSkin = (id: string) => {
    setActiveSkin(id);
    setActiveSkinState(id);
  };

  const handleWatchAdForCoins = () => {
    const newTotal = addCoins(AD_COIN_REWARD);
    setCoins(newTotal);
  };

  const handleUseHintCredit = () => {
    useHintCredit();
    setHintCredits(getHintCredits());
  };

  /* ── Reset ── */
  const handleReset = () => {
    setCoins(0);
    setHintCredits(0);
    setUnlockedSkins(["default"]);
    setActiveSkinState("default");
    setUnlockedLevel(1);
    setScreen("levelSelect");
    setCurrentLevel(1);
  };

  return (
    <div className="min-h-screen pb-16">
      <AnimatePresence mode="wait">
        {screen === "levelSelect" ? (
          <LevelSelect
            key="level-select"
            unlockedLevel={unlockedLevel}
            coins={coins}
            hintCredits={hintCredits}
            unlockedSkins={unlockedSkins}
            activeSkin={activeSkin}
            onSelectLevel={(level) => { setCurrentLevel(level); setScreen("game"); }}
            onUnlock={handleUnlock}
            onBuyHint={handleBuyHint}
            onBuySkin={handleBuySkin}
            onSetSkin={handleSetSkin}
            onWatchAdForCoins={handleWatchAdForCoins}
            onReset={handleReset}
          />
        ) : (
          <GamePage
            key={`game-${currentLevel}`}
            levelNumber={currentLevel}
            activeSkin={activeSkin}
            hintCredits={hintCredits}
            onBack={() => setScreen("levelSelect")}
            onLevelComplete={handleLevelComplete}
            onNextLevel={handleNextLevel}
            onUseHintCredit={handleUseHintCredit}
          />
        )}
      </AnimatePresence>

      <DailyRewardModal
        isOpen={showDailyReward}
        coinsAfter={dailyCoinsAfter}
        onClose={() => setShowDailyReward(false)}
      />
    </div>
  );
}
