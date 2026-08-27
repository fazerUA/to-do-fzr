import { forwardRef, ReactNode } from 'react'

interface StickyNoteProps {
  children: ReactNode
}

function PaperclipIcon(): React.JSX.Element {
  const clipPath =
    'M18 4C18 1.79 16.21 0 14 0C11.79 0 10 1.79 10 4V34C10 37.31 12.69 40 16 40C19.31 40 22 37.31 22 34V12C22 10.9 21.1 10 20 10C18.9 10 18 10.9 18 12V32C18 33.1 17.1 34 16 34C14.9 34 14 33.1 14 32V8C14 6.9 13.1 6 12 6C10.9 6 10 6.9 10 8V32C10 36.42 13.58 40 18 40'

  return (
    <svg
      aria-hidden
      viewBox="0 0 32 56"
      className="sticky-note__clip-icon"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="clip-platinum-main" x1="6" y1="2" x2="26" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="20%" stopColor="#E8EEF4" />
          <stop offset="48%" stopColor="#B8C4D0" />
          <stop offset="74%" stopColor="#8B99A8" />
          <stop offset="100%" stopColor="#5C6773" />
        </linearGradient>
        <linearGradient id="clip-platinum-shine" x1="8" y1="0" x2="20" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
          <stop offset="55%" stopColor="#DCE6F0" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="clip-platinum-edge" x1="22" y1="8" x2="10" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#334155" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#334155" stopOpacity="0" />
        </linearGradient>
        <filter id="clip-soft-glow" x="-30%" y="-20%" width="160%" height="160%">
          <feDropShadow dx="0" dy="1.2" stdDeviation="0.6" floodColor="#1E293B" floodOpacity="0.32" />
          <feDropShadow dx="0" dy="3" stdDeviation="1.4" floodColor="#000000" floodOpacity="0.16" />
        </filter>
      </defs>

      <g filter="url(#clip-soft-glow)">
        <path
          d={clipPath}
          stroke="#334155"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.4"
        />
        <path
          d={clipPath}
          stroke="url(#clip-platinum-main)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={clipPath}
          stroke="url(#clip-platinum-edge)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M18 4C18 1.79 16.21 0 14 0C11.79 0 10 1.79 10 4V34C10 37.31 12.69 40 16 40C19.31 40 22 37.31 22 34V12"
          stroke="url(#clip-platinum-shine)"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <ellipse cx="13.5" cy="7.5" rx="2.1" ry="1.1" fill="#FFFFFF" opacity="0.78" />
        <ellipse cx="19" cy="13" rx="1.2" ry="0.65" fill="#EEF2F7" opacity="0.55" />
      </g>
    </svg>
  )
}

const StickyNote = forwardRef<HTMLDivElement, StickyNoteProps>(function StickyNote(
  { children },
  ref
): React.JSX.Element {
  return (
    <div ref={ref} className="app-shell w-full px-2 pb-2 pt-[1.35rem]">
      <article
        className="sticky-note sticky-surface paper-texture relative flex w-full flex-col"
        style={{ transform: 'rotate(-1.25deg)' }}
      >
        <div aria-hidden className="sticky-note__clip">
          <PaperclipIcon />
        </div>
        <div aria-hidden className="sticky-note__fold" />
        {children}
      </article>
    </div>
  )
})

export default StickyNote
