import type { Card, Rank, Suit } from '../game/types'
import { SUIT_SYMBOLS } from '../game/types'

const PIP_POSITIONS: Record<number, Array<[number, number]>> = {
  1: [[0.5, 0.52]],
  2: [[0.5, 0.24], [0.5, 0.76]],
  3: [[0.5, 0.2], [0.5, 0.5], [0.5, 0.8]],
  4: [[0.32, 0.24], [0.68, 0.24], [0.32, 0.76], [0.68, 0.76]],
  5: [[0.32, 0.24], [0.68, 0.24], [0.5, 0.5], [0.32, 0.76], [0.68, 0.76]],
  6: [[0.32, 0.22], [0.68, 0.22], [0.32, 0.5], [0.68, 0.5], [0.32, 0.78], [0.68, 0.78]],
  7: [[0.32, 0.18], [0.68, 0.18], [0.5, 0.34], [0.32, 0.5], [0.68, 0.5], [0.32, 0.82], [0.68, 0.82]],
  8: [[0.32, 0.16], [0.68, 0.16], [0.32, 0.38], [0.68, 0.38], [0.32, 0.62], [0.68, 0.62], [0.32, 0.84], [0.68, 0.84]],
  9: [[0.32, 0.15], [0.68, 0.15], [0.32, 0.35], [0.68, 0.35], [0.5, 0.5], [0.32, 0.65], [0.68, 0.65], [0.32, 0.85], [0.68, 0.85]],
  10: [[0.32, 0.14], [0.68, 0.14], [0.5, 0.28], [0.32, 0.42], [0.68, 0.42], [0.32, 0.58], [0.68, 0.58], [0.5, 0.72], [0.32, 0.86], [0.68, 0.86]],
}

function pipCount(rank: Rank): number {
  if (rank === 'A') return 1
  if (rank === 'J' || rank === 'Q' || rank === 'K') return 0
  return Number(rank)
}

function rankLabel(rank: Rank): string {
  if (rank === 'J') return 'Knekt'
  if (rank === 'Q') return 'Dam'
  if (rank === 'K') return 'Kung'
  return rank
}

function faceTitle(rank: 'J' | 'Q' | 'K'): string {
  if (rank === 'J') return 'KNEKT'
  if (rank === 'Q') return 'DAM'
  return 'KUNG'
}

function FaceFigure({ rank, suit }: { rank: 'J' | 'Q' | 'K'; suit: Suit }) {
  const red = suit === 'hearts' || suit === 'diamonds'

  return (
    <div className={`face-card-inner ${red ? 'red' : 'black'}`}>
      <div className="face-title">{faceTitle(rank)}</div>
      <div className="face-suit-large">{SUIT_SYMBOLS[suit]}</div>
      <svg viewBox="0 0 100 120" className="face-figure" aria-hidden>
        {rank === 'K' && (
          <>
            <circle cx="50" cy="32" r="18" fill="currentColor" />
            <path d="M32 52 L50 42 L68 52 L64 108 L36 108 Z" fill="currentColor" />
            <polygon points="50,10 58,26 42,26" fill="#d4af37" />
          </>
        )}
        {rank === 'Q' && (
          <>
            <circle cx="50" cy="32" r="18" fill="currentColor" />
            <path d="M34 54 Q50 46 66 54 L62 106 Q50 114 38 106 Z" fill="currentColor" />
            <ellipse cx="36" cy="24" rx="10" ry="14" fill="currentColor" />
            <ellipse cx="64" cy="24" rx="10" ry="14" fill="currentColor" />
          </>
        )}
        {rank === 'J' && (
          <>
            <circle cx="50" cy="32" r="18" fill="currentColor" />
            <path d="M36 54 L50 46 L64 54 L60 104 L40 104 Z" fill="currentColor" />
            <line x1="66" y1="58" x2="78" y2="46" stroke="currentColor" strokeWidth="3" />
            <circle cx="66" cy="58" r="7" fill="none" stroke="currentColor" strokeWidth="2.5" />
          </>
        )}
      </svg>
    </div>
  )
}

interface CardFaceProps {
  card: Card
}

export function CardFace({ card }: CardFaceProps) {
  const { rank, suit } = card
  const red = suit === 'hearts' || suit === 'diamonds'
  const count = pipCount(rank)
  const isFace = rank === 'J' || rank === 'Q' || rank === 'K'
  const positions = PIP_POSITIONS[count] ?? []
  const displayRank = rank === '10' ? '10' : rank

  return (
    <div className={`card-face ${red ? 'red' : 'black'}`}>
      <div className="card-corner top">
        <span className="corner-rank">{displayRank}</span>
        <span className="corner-suit" aria-hidden>{SUIT_SYMBOLS[suit]}</span>
      </div>

      <div className="card-body">
        {isFace ? (
          <FaceFigure rank={rank} suit={suit} />
        ) : (
          <div className="pip-field">
            {positions.map(([x, y], i) => (
              <span
                key={i}
                className="pip"
                style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
                aria-hidden
              >
                {SUIT_SYMBOLS[suit]}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="card-corner bottom">
        <span className="corner-rank">{displayRank}</span>
        <span className="corner-suit" aria-hidden>{SUIT_SYMBOLS[suit]}</span>
      </div>

      <span className="sr-only">{rankLabel(rank)} {suit}</span>
    </div>
  )
}
