import type { Card, Rank, Suit } from '../game/types'
import { SUIT_SYMBOLS } from '../game/types'

/** Normaliserade [x, y] positioner (0–1) för pipor på kortet */
const PIP_POSITIONS: Record<number, Array<[number, number]>> = {
  1: [[0.5, 0.5]],
  2: [[0.5, 0.22], [0.5, 0.78]],
  3: [[0.5, 0.18], [0.5, 0.5], [0.5, 0.82]],
  4: [[0.28, 0.22], [0.72, 0.22], [0.28, 0.78], [0.72, 0.78]],
  5: [[0.28, 0.22], [0.72, 0.22], [0.5, 0.5], [0.28, 0.78], [0.72, 0.78]],
  6: [[0.28, 0.2], [0.72, 0.2], [0.28, 0.5], [0.72, 0.5], [0.28, 0.8], [0.72, 0.8]],
  7: [[0.28, 0.18], [0.72, 0.18], [0.5, 0.34], [0.28, 0.5], [0.72, 0.5], [0.28, 0.82], [0.72, 0.82]],
  8: [[0.28, 0.16], [0.72, 0.16], [0.28, 0.38], [0.72, 0.38], [0.28, 0.62], [0.72, 0.62], [0.28, 0.84], [0.72, 0.84]],
  9: [[0.28, 0.15], [0.72, 0.15], [0.28, 0.35], [0.72, 0.35], [0.5, 0.5], [0.28, 0.65], [0.72, 0.65], [0.28, 0.85], [0.72, 0.85]],
  10: [[0.28, 0.14], [0.72, 0.14], [0.5, 0.27], [0.28, 0.4], [0.72, 0.4], [0.28, 0.6], [0.72, 0.6], [0.5, 0.73], [0.28, 0.86], [0.72, 0.86]],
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

function FaceFigure({ rank, suit }: { rank: 'J' | 'Q' | 'K'; suit: Suit }) {
  const red = suit === 'hearts' || suit === 'diamonds'
  const color = red ? '#c0392b' : '#1a1a1a'

  return (
    <svg viewBox="0 0 100 140" className="face-figure" aria-hidden>
      <ellipse cx="50" cy="28" rx="22" ry="24" fill={color} opacity="0.15" />
      <circle cx="50" cy="26" r="16" fill={color} />
      {rank === 'K' && (
        <>
          <path d="M34 48 L50 38 L66 48 L62 120 L38 120 Z" fill={color} />
          <polygon points="50,8 56,22 42,22" fill="#e8c872" />
        </>
      )}
      {rank === 'Q' && (
        <>
          <path d="M36 50 Q50 42 64 50 L60 118 Q50 125 40 118 Z" fill={color} />
          <ellipse cx="38" cy="22" rx="8" ry="12" fill={color} transform="rotate(-20 38 22)" />
          <ellipse cx="62" cy="22" rx="8" ry="12" fill={color} transform="rotate(20 62 22)" />
        </>
      )}
      {rank === 'J' && (
        <>
          <path d="M38 48 L50 40 L62 48 L58 115 L42 115 Z" fill={color} />
          <circle cx="62" cy="55" r="6" fill="none" stroke={color} strokeWidth="2" />
          <line x1="62" y1="55" x2="72" y2="45" stroke={color} strokeWidth="2" />
        </>
      )}
      <text x="50" y="132" textAnchor="middle" fontSize="11" fill={color} fontWeight="700">
        {SUIT_SYMBOLS[suit]}
      </text>
    </svg>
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

  return (
    <div className={`card-face ${red ? 'red' : 'black'}`}>
      <div className="card-corner top">
        <span className="corner-rank">{rank}</span>
        <span className="corner-suit">{SUIT_SYMBOLS[suit]}</span>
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
              >
                {SUIT_SYMBOLS[suit]}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="card-corner bottom">
        <span className="corner-rank">{rank}</span>
        <span className="corner-suit">{SUIT_SYMBOLS[suit]}</span>
      </div>

      <span className="sr-only">{rankLabel(rank)} {suit}</span>
    </div>
  )
}
