export interface LevelConfig {
  level: number;
  cols: number;
  rows: number;
  totalCards: number;
  pairs: number;
  timeLimit: number;
  flipBackDelay: number;
  label: string;
}

export const LEVELS: LevelConfig[] = [
  { level: 1,  cols: 2,  rows: 2,  totalCards: 4,  pairs: 2,  timeLimit: 60,  flipBackDelay: 1000, label: "Starter" },
  { level: 2,  cols: 4,  rows: 2,  totalCards: 8,  pairs: 4,  timeLimit: 90,  flipBackDelay: 1000, label: "Easy" },
  { level: 3,  cols: 4,  rows: 3,  totalCards: 12, pairs: 6,  timeLimit: 120, flipBackDelay: 900,  label: "Easy" },
  { level: 4,  cols: 4,  rows: 4,  totalCards: 16, pairs: 8,  timeLimit: 150, flipBackDelay: 900,  label: "Normal" },
  { level: 5,  cols: 4,  rows: 5,  totalCards: 20, pairs: 10, timeLimit: 180, flipBackDelay: 800,  label: "Normal" },
  { level: 6,  cols: 4,  rows: 6,  totalCards: 24, pairs: 12, timeLimit: 200, flipBackDelay: 800,  label: "Normal" },
  { level: 7,  cols: 4,  rows: 7,  totalCards: 28, pairs: 14, timeLimit: 220, flipBackDelay: 750,  label: "Medium" },
  { level: 8,  cols: 4,  rows: 8,  totalCards: 32, pairs: 16, timeLimit: 240, flipBackDelay: 750,  label: "Medium" },
  { level: 9,  cols: 6,  rows: 5,  totalCards: 30, pairs: 15, timeLimit: 240, flipBackDelay: 700,  label: "Medium" },
  { level: 10, cols: 6,  rows: 6,  totalCards: 36, pairs: 18, timeLimit: 270, flipBackDelay: 700,  label: "Hard" },
  { level: 11, cols: 6,  rows: 7,  totalCards: 42, pairs: 21, timeLimit: 300, flipBackDelay: 650,  label: "Hard" },
  { level: 12, cols: 6,  rows: 8,  totalCards: 48, pairs: 24, timeLimit: 330, flipBackDelay: 650,  label: "Hard" },
  { level: 13, cols: 7,  rows: 6,  totalCards: 42, pairs: 21, timeLimit: 300, flipBackDelay: 600,  label: "Expert" },
  { level: 14, cols: 7,  rows: 8,  totalCards: 56, pairs: 28, timeLimit: 360, flipBackDelay: 600,  label: "Expert" },
  { level: 15, cols: 8,  rows: 6,  totalCards: 48, pairs: 24, timeLimit: 320, flipBackDelay: 550,  label: "Expert" },
  { level: 16, cols: 8,  rows: 7,  totalCards: 56, pairs: 28, timeLimit: 360, flipBackDelay: 550,  label: "Master" },
  { level: 17, cols: 8,  rows: 8,  totalCards: 64, pairs: 32, timeLimit: 420, flipBackDelay: 500,  label: "Master" },
  { level: 18, cols: 8,  rows: 8,  totalCards: 64, pairs: 32, timeLimit: 380, flipBackDelay: 500,  label: "Master" },
  { level: 19, cols: 10, rows: 6,  totalCards: 60, pairs: 30, timeLimit: 360, flipBackDelay: 450,  label: "Legend" },
  { level: 20, cols: 10, rows: 6,  totalCards: 60, pairs: 30, timeLimit: 300, flipBackDelay: 400,  label: "Legend" },
];

export const EMOJIS: string[] = [
  "🐶","🐱","🐭","🐹","🐰","🦊","🐻","🐼","🐨","🐯","🦁","🐮","🐷","🐸","🐵",
  "🐔","🐧","🐦","🦆","🦅","🦉","🦇","🐝","🐛","🦋","🐌","🐞","🐜","🦟","🦎",
  "🐍","🐢","🦖","🦕","🐙","🦑","🦐","🦀","🐡","🐠","🐟","🐬","🐳","🦈","🐊",
  "🐅","🐆","🦓","🦍","🦧","🦣","🐘","🦛","🦏","🐪","🦒","🦘","🦬","🐃","🐂",
  "🐄","🐎","🐖","🐏","🐑","🦙","🐐","🦌","🐕","🐩","🦮","🐕‍🦺","🐈","🐈‍⬛","🐓",
  "🦃","🦤","🦚","🦜","🦢","🦩","🕊️","🐇","🦝","🦨","🦡","🦫","🦦","🦥","🐁",
  "🐀","🐿️","🦔","🌵","🌲","🌳","🌴","🌱","🌿","☘️","🍀","🎋","🎍","🍄","🌾",
  "💐","🌷","🌹","🥀","🌺","🌸","🌼","🌻","🍎","🍊","🍋","🍇","🍓","🍒","🍑",
  "🥝","🍍","🥭","🍅","🫐","🥑","🍆","🥦","🥕","🌽","🍕","🍔","🌮","🍜","🍣",
  "🍦","🎂","🍩","🍪","☕","🎸","🎹","🎺","🎷","🎻","🎮","🎲","🧩","🎯","⚽",
];

export function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface CardData {
  id: number;
  emoji: string;
  pairId: number;
  isFlipped: boolean;
  isMatched: boolean;
}

export function generateCards(level: LevelConfig): CardData[] {
  const { pairs } = level;
  const selectedEmojis = shuffleArray(EMOJIS).slice(0, pairs);
  const doubled = [...selectedEmojis, ...selectedEmojis];
  const shuffled = shuffleArray(doubled);
  return shuffled.map((emoji, index) => ({
    id: index,
    emoji,
    pairId: selectedEmojis.indexOf(emoji),
    isFlipped: false,
    isMatched: false,
  }));
}
