import { Cloud } from 'lucide-react';
import { motion } from 'framer-motion';
import { useThemeStore } from '../../store/themeStore';

/**
 * The CloudVault logo tile — a cloud glyph on the app's brand (periwinkle)
 * gradient. It's theme-aware: the gradient and glow shift between light and
 * dark, and re-keying on the effective theme replays a subtle pop whenever
 * the user toggles modes. Used everywhere (sidebar, mobile nav, auth pages)
 * so the mark stays identical across the app.
 */
export function LogoMark({ className = 'w-9 h-9', icon = 'w-5 h-5' }) {
  const effective = useThemeStore((s) => s.effective);
  return (
    <motion.div
      key={effective}
      initial={{ scale: 0.8, rotate: -10, opacity: 0.5 }}
      animate={{ scale: 1, rotate: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 320, damping: 18 }}
      className={`${className} rounded-xl grid place-items-center text-white
        bg-gradient-to-br from-brand-500 to-brand-700
        dark:from-brand-400 dark:to-brand-600
        shadow-lg shadow-brand-500/30 dark:shadow-brand-400/20`}
    >
      <Cloud className={icon} />
    </motion.div>
  );
}

export default LogoMark;
