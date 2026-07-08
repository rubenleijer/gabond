import type { Card, Suit } from '../game/types'
import { SUIT_SYMBOLS } from '../game/types'

interface CardViewProps {
  card: Card
  faceDown?: boolean
  selected?: boolean
  disabled?: boolean
  onClick?: () => void
  compact?: boolean
}

export function CardView({ card, faceDown = false, selected, disabled, onClick, compact }: CardViewProps) {
  const red = card.suit === 'hearts' || card.suit === 'diamonds'

  if (faceDown) {
    return <div className={`card card-back ${compact ? 'compact' : ''}`} aria-hidden />
  }

  return (
    <button
      type="button"
      className={`card ${red ? 'red' : 'black'} ${selected ? 'selected' : ''} ${compact ? 'compact' : ''}`}
      disabled={disabled}
      onClick={onClick}
      aria-label={`${card.rank} ${card.suit}`}
    >
      <span className="card-rank">{card.rank}</span>
      <span className="card-suit">{SUIT_SYMBOLS[card.suit]}</span>
    </button>
  )
}

interface SuitPickerProps {
  onSelect: (suit: Suit) => void
  onCancel: () => void
}

export function SuitPicker({ onSelect, onCancel }: SuitPickerProps) {
  const suits: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades']

  return (
    <div className="suit-picker-overlay" role="dialog" aria-modal="true" aria-label="Välj färg">
      <div className="suit-picker">
        <h3>Välj färg för 8:an</h3>
        <p>Du måste meddela färgen innan kortet läggs.</p>
        <div className="suit-options">
          {suits.map((suit) => (
            <button
              key={suit}
              type="button"
              className={`suit-btn ${suit}`}
              onClick={() => onSelect(suit)}
            >
              {SUIT_SYMBOLS[suit]}
            </button>
          ))}
        </div>
        <button type="button" className="btn ghost" onClick={onCancel}>
          Avbryt
        </button>
      </div>
    </div>
  )
}
