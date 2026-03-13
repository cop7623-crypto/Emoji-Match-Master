import { motion } from "framer-motion";
import { CardData } from "@/lib/gameData";
import { getSkin } from "@/lib/skins";

interface GameCardProps {
  card: CardData;
  onFlip: (id: number) => void;
  isDisabled: boolean;
  size: "sm" | "md" | "lg";
  skinId?: string;
}

const sizeMap = {
  sm: "w-10 h-12 text-xl",
  md: "w-14 h-16 text-3xl",
  lg: "w-16 h-20 text-4xl",
};

export default function GameCard({ card, onFlip, isDisabled, size, skinId = "default" }: GameCardProps) {
  const skin = getSkin(skinId);

  const handleClick = () => {
    if (!isDisabled && !card.isFlipped && !card.isMatched) {
      onFlip(card.id);
    }
  };

  const sz = sizeMap[size];

  return (
    <div
      className={`relative cursor-pointer select-none ${sz}`}
      style={{ perspective: "600px" }}
      onClick={handleClick}
    >
      <motion.div
        className="absolute inset-0"
        style={{ transformStyle: "preserve-3d" }}
        animate={{ rotateY: card.isFlipped || card.isMatched ? 180 : 0 }}
        transition={{ duration: 0.35, ease: "easeInOut" }}
      >
        {/* Back face */}
        <div
          className="absolute inset-0 rounded-xl flex items-center justify-center"
          style={{ backfaceVisibility: "hidden" }}
        >
          <div className={`w-full h-full rounded-xl bg-gradient-to-br ${skin.backGradient} shadow-md flex items-center justify-center border-2 ${skin.borderColor}`}>
            <span className="text-white/70 text-2xl">{skin.symbol}</span>
          </div>
        </div>

        {/* Front face */}
        <div
          className="absolute inset-0 rounded-xl flex items-center justify-center"
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
        >
          <motion.div
            className={`w-full h-full rounded-xl flex items-center justify-center border-2 ${
              card.isMatched
                ? "bg-gradient-to-br from-emerald-400 to-green-600 border-emerald-300 shadow-emerald-400/50"
                : "bg-gradient-to-br from-amber-100 to-orange-100 border-amber-300"
            } shadow-md`}
            animate={card.isMatched ? { scale: [1, 1.12, 1], transition: { duration: 0.35 } } : {}}
          >
            <span className={`${size === "sm" ? "text-xl" : size === "md" ? "text-3xl" : "text-4xl"} drop-shadow`}>
              {card.emoji}
            </span>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
