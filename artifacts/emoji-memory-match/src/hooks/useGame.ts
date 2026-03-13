import { useState, useCallback, useEffect, useRef } from "react";
import { CardData, LevelConfig, generateCards } from "@/lib/gameData";

export type GameStatus = "idle" | "playing" | "paused" | "won" | "lost";

export interface GameState {
  cards: CardData[];
  flippedIds: number[];
  moves: number;
  matchedPairs: number;
  status: GameStatus;
  timeLeft: number;
}

export function useGame(level: LevelConfig | null) {
  const [cards, setCards] = useState<CardData[]>([]);
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [status, setStatus] = useState<GameStatus>("idle");
  const [timeLeft, setTimeLeft] = useState(0);
  const [isHinting, setIsHinting] = useState(false);
  const isCheckingRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hintTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startGame = useCallback((lvl: LevelConfig) => {
    const newCards = generateCards(lvl);
    setCards(newCards);
    setFlippedIds([]);
    setMoves(0);
    setMatchedPairs(0);
    setStatus("playing");
    setTimeLeft(lvl.timeLimit);
    setIsHinting(false);
    isCheckingRef.current = false;
  }, []);

  useEffect(() => {
    if (level) startGame(level);
  }, [level, startGame]);

  // ── Timer (unchanged logic) ──────────────────────────────
  useEffect(() => {
    if (status !== "playing") {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          setStatus("lost");
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [status]);

  // ── Card flip (unchanged logic) ──────────────────────────
  const flipCard = useCallback(
    (cardId: number) => {
      if (status !== "playing") return;
      if (isCheckingRef.current) return;
      if (isHinting) return;

      setCards((prev) => {
        const card = prev.find((c) => c.id === cardId);
        if (!card || card.isFlipped || card.isMatched) return prev;
        return prev;
      });

      setFlippedIds((prev) => {
        const card = cards.find((c) => c.id === cardId);
        if (!card || card.isFlipped || card.isMatched) return prev;
        if (prev.includes(cardId)) return prev;
        if (prev.length >= 2) return prev;

        const next = [...prev, cardId];

        if (next.length === 2) {
          isCheckingRef.current = true;
          const [firstId, secondId] = next;
          const first = cards.find((c) => c.id === firstId)!;
          const second = cards.find((c) => c.id === secondId)!;

          setMoves((m) => m + 1);

          if (first.emoji === second.emoji) {
            setCards((c) =>
              c.map((card) =>
                card.id === firstId || card.id === secondId
                  ? { ...card, isFlipped: true, isMatched: true }
                  : card
              )
            );
            setMatchedPairs((mp) => {
              const newMp = mp + 1;
              if (level && newMp === level.pairs) {
                setTimeout(() => setStatus("won"), 600);
              }
              return newMp;
            });
            setTimeout(() => {
              setFlippedIds([]);
              isCheckingRef.current = false;
            }, 400);
          } else {
            setCards((c) =>
              c.map((card) =>
                card.id === firstId || card.id === secondId
                  ? { ...card, isFlipped: true }
                  : card
              )
            );
            const delay = level?.flipBackDelay ?? 1000;
            setTimeout(() => {
              setCards((c) =>
                c.map((card) =>
                  card.id === firstId || card.id === secondId
                    ? { ...card, isFlipped: false }
                    : card
                )
              );
              setFlippedIds([]);
              isCheckingRef.current = false;
            }, delay);
          }

          return [];
        }

        setCards((c) =>
          c.map((card) =>
            card.id === cardId ? { ...card, isFlipped: true } : card
          )
        );

        return next;
      });
    },
    [cards, status, level, isHinting]
  );

  // ── HINT: reveal all unmatched cards for 3 s ─────────────
  const useHint = useCallback(() => {
    if (isHinting || status !== "playing") return;
    if (hintTimerRef.current) clearTimeout(hintTimerRef.current);

    setIsHinting(true);
    isCheckingRef.current = true;

    setCards((prev) =>
      prev.map((c) => (c.isMatched ? c : { ...c, isFlipped: true }))
    );
    setFlippedIds([]);

    hintTimerRef.current = setTimeout(() => {
      setCards((prev) =>
        prev.map((c) => (c.isMatched ? c : { ...c, isFlipped: false }))
      );
      setFlippedIds([]);
      isCheckingRef.current = false;
      setIsHinting(false);
    }, 3000);
  }, [isHinting, status]);

  // ── REVIVE: add extra time and resume ────────────────────
  const addTime = useCallback((seconds: number) => {
    setTimeLeft((t) => t + seconds);
    setStatus("playing");
  }, []);

  return {
    cards,
    flippedIds,
    moves,
    matchedPairs,
    status,
    timeLeft,
    isHinting,
    flipCard,
    startGame,
    setStatus,
    useHint,
    addTime,
  };
}
