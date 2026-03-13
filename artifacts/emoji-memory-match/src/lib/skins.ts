export interface Skin {
  id: string;
  name: string;
  emoji: string;
  backGradient: string;        // Tailwind gradient classes for card back
  borderColor: string;         // Tailwind border classes
  symbol: string;              // Symbol shown on back face
  price: number;               // 0 = free
}

export const SKINS: Skin[] = [
  {
    id: "default",
    name: "Classic",
    emoji: "🟣",
    backGradient: "from-violet-500 to-purple-700",
    borderColor: "border-violet-400/40",
    symbol: "❓",
    price: 0,
  },
  {
    id: "ocean",
    name: "Ocean",
    emoji: "🌊",
    backGradient: "from-cyan-500 to-blue-700",
    borderColor: "border-cyan-400/40",
    symbol: "🐚",
    price: 100,
  },
  {
    id: "sunset",
    name: "Sunset",
    emoji: "🌅",
    backGradient: "from-orange-400 to-rose-600",
    borderColor: "border-orange-400/40",
    symbol: "🌸",
    price: 100,
  },
  {
    id: "forest",
    name: "Forest",
    emoji: "🌲",
    backGradient: "from-green-500 to-emerald-700",
    borderColor: "border-green-400/40",
    symbol: "🍃",
    price: 100,
  },
  {
    id: "galaxy",
    name: "Galaxy",
    emoji: "🌌",
    backGradient: "from-indigo-600 to-slate-900",
    borderColor: "border-indigo-400/40",
    symbol: "⭐",
    price: 100,
  },
  {
    id: "gold",
    name: "Gold",
    emoji: "✨",
    backGradient: "from-yellow-400 to-amber-600",
    borderColor: "border-yellow-300/40",
    symbol: "👑",
    price: 150,
  },
];

export function getSkin(id: string): Skin {
  return SKINS.find((s) => s.id === id) ?? SKINS[0];
}
