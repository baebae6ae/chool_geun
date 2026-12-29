import type { GoalIcon } from '../domain/types';

const L = '#5f3f31';
const s = { stroke: L, strokeWidth: 2.4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

/** 갖고 싶은 것 그림 (48칸) */
export function GoalIconArt({ id }: { id: GoalIcon }) {
  return (
    <svg viewBox="0 0 48 48" className="goal-art" aria-hidden>
      {ART[id] ?? ART.gift}
    </svg>
  );
}

const ART: Record<GoalIcon, React.ReactNode> = {
  gift: (
    <g {...s}>
      <rect x="9" y="21" width="30" height="20" rx="3" fill="#ff9d7a" />
      <rect x="6" y="14" width="36" height="9" rx="3" fill="#ffb898" />
      <path d="M21 14h6v27h-6z" fill="#ffe08a" />
      <path d="M24 14c-4-9-13-8-11-2 1 2 6 2 11 2zM24 14c4-9 13-8 11-2-1 2-6 2-11 2z" fill="#ffe08a" />
    </g>
  ),
  earbuds: (
    <g {...s}>
      <path d="M4 16a8.5 8.5 0 0 1 17 0v23a3.5 3.5 0 0 1-7 0V24.5a8.5 8.5 0 0 1-10-8.5z" fill="#fffaf2" />
      <path d="M44 16a8.5 8.5 0 0 0-17 0v23a3.5 3.5 0 0 0 7 0V24.5a8.5 8.5 0 0 0 10-8.5z" fill="#fffaf2" />
      <ellipse cx="9.5" cy="16" rx="2.2" ry="3.6" fill="#8a7a86" stroke="none" />
      <ellipse cx="38.5" cy="16" rx="2.2" ry="3.6" fill="#8a7a86" stroke="none" />
      <path d="M14 34h7M27 34h7" fill="none" stroke="#cdbfb2" strokeWidth="1.8" />
    </g>
  ),
  phone: (
    <g {...s}>
      <rect x="13" y="5" width="22" height="38" rx="5" fill="#4a3a48" />
      <rect x="16" y="9" width="16" height="27" rx="2" fill="#a9d6f5" />
      <path d="M16 28l6-6 4 4 6-7v15a2 2 0 0 1-2 2H18a2 2 0 0 1-2-2z" fill="#ffc98f" stroke="none" />
      <path d="M22 39.6h4" stroke="#fffaf2" strokeWidth="1.8" />
    </g>
  ),
  shoes: (
    <g {...s}>
      <path d="M7 17c4 3 9 2 12-2 3 7 8 9 16 11 5 1 7 4 7 9H7z" fill="#8cc6f0" />
      <path d="M5 34h38v4a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill="#fffaf2" />
      <path d="M20 22l4-3M24 25l4-3M28 27.5l3.5-2.5" fill="none" stroke="#fffaf2" />
    </g>
  ),
  bag: (
    <g {...s}>
      <path d="M16 20v-6a8 8 0 0 1 16 0v6" fill="none" />
      <path d="M9 18h30l3 21a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" fill="#e8a5bd" />
      <path d="M8 26c9 5 23 5 32 0" fill="none" />
      <rect x="21" y="26" width="6" height="6" rx="1.5" fill="#ffe08a" />
    </g>
  ),
  plane: (
    <g {...s}>
      <path d="M6 25l36-16-10 33-9-11z" fill="#fffaf2" />
      <path d="M42 9L23 31v10l5-6" fill="#cfe3f3" />
    </g>
  ),
  game: (
    <g {...s}>
      <path d="M14 15h20c6 0 9 7 9 15 0 6-6 8-9 3l-2-3H16l-2 3c-3 5-9 3-9-3 0-8 3-15 9-15z" fill="#b9a3e3" />
      <path d="M16 19v7M12.5 22.5h7" fill="none" stroke="#fffaf2" strokeWidth="3" />
      <circle cx="30" cy="24.5" r="2" fill="#ffe08a" />
      <circle cx="35" cy="20.5" r="2" fill="#ff9d7a" />
    </g>
  ),
  food: (
    <g {...s}>
      <path d="M31 28l6 7a3.5 3.5 0 1 1-3 4 3.5 3.5 0 1 1-4-4l-5-5z" fill="#fffaf2" />
      <path d="M8 18C9 8 21 4 29 10c8 6 7 18-1 22-9 4-21-2-20-14z" fill="#e09a4f" />
      <path d="M14 17c1-4 5-6 9-5M17 24c1 1 2 1.5 3 1.7" fill="none" stroke="#ffd9a3" />
    </g>
  ),
};
