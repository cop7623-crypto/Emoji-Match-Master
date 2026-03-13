import { CardData, LevelConfig } from "@/lib/gameData";
import GameCard from "./GameCard";

interface GameBoardProps {
  cards: CardData[];
  level: LevelConfig;
  onFlip: (id: number) => void;
  isDisabled: boolean;
  skinId?: string;
}

function getCardSize(cols: number): "sm" | "md" | "lg" {
  if (cols >= 8) return "sm";
  if (cols >= 5) return "md";
  return "lg";
}

export default function GameBoard({ cards, level, onFlip, isDisabled, skinId = "default" }: GameBoardProps) {
  const { cols } = level;
  const cardSize = getCardSize(cols);

  return (
    <div
      className="grid gap-2 mx-auto"
      style={{
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        maxWidth: cols <= 4 ? "360px" : cols <= 6 ? "480px" : cols <= 8 ? "600px" : "700px",
      }}
    >
      {cards.map((card) => (
        <div key={card.id} className="flex items-center justify-center">
          <GameCard
            card={card}
            onFlip={onFlip}
            isDisabled={isDisabled}
            size={cardSize}
            skinId={skinId}
          />
        </div>
      ))}
    </div>
  );
}
