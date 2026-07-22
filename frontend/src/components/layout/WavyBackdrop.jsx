/**
 * Subtle abstract wavy line pattern behind the whole app. Fixed and
 * pointer-events-none so it never interferes with scrolling or clicks.
 */
export default function WavyBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      <svg
        className="absolute inset-0 w-full h-full text-brand-500/[0.13] dark:text-brand-300/[0.07]"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <g stroke="currentColor" strokeWidth="1.5" fill="none">
          <path d="M-100 240 C 220 120, 460 360, 780 240 S 1340 120, 1600 260" />
          <path d="M-100 300 C 220 180, 460 420, 780 300 S 1340 180, 1600 320" />
          <path d="M-100 360 C 220 240, 460 480, 780 360 S 1340 240, 1600 380" />
          <path d="M-100 640 C 260 540, 520 780, 860 660 S 1360 560, 1600 680" />
          <path d="M-100 700 C 260 600, 520 840, 860 720 S 1360 620, 1600 740" />
        </g>
      </svg>

      {/* soft periwinkle blooms — kept very faint in dark so black reads as black */}
      <div className="absolute -top-32 -left-24 w-[28rem] h-[28rem] rounded-full bg-brand-400/20 dark:bg-brand-500/[0.05] blur-3xl" />
      <div className="absolute -bottom-40 -right-24 w-[32rem] h-[32rem] rounded-full bg-sky-300/25 dark:bg-indigo-500/[0.05] blur-3xl" />
    </div>
  );
}
