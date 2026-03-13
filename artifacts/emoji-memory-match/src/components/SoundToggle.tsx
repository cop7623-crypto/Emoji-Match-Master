import { motion } from "framer-motion";

interface SoundToggleProps {
  enabled: boolean;
  onToggle: () => void;
  className?: string;
}

export default function SoundToggle({ enabled, onToggle, className = "" }: SoundToggleProps) {
  return (
    <motion.button
      onClick={onToggle}
      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all ${
        enabled
          ? "bg-violet-500/20 border border-violet-400/40 text-violet-300 hover:bg-violet-500/30"
          : "bg-white/5 border border-white/10 text-white/30 hover:bg-white/10 hover:text-white/50"
      } ${className}`}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.92 }}
      title={enabled ? "Sound ON — click to mute" : "Sound OFF — click to unmute"}
    >
      <span className="text-base leading-none">{enabled ? "🔊" : "🔇"}</span>
      <span className="text-xs hidden sm:inline">{enabled ? "Sound" : "Muted"}</span>
    </motion.button>
  );
}
