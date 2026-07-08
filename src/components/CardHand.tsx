import { useRef, type CSSProperties } from 'react'
import type { Card } from '../game/types'
import { CardView } from './CardView'

interface CardHandProps {
  cards: Card[]
  onPlay: (cardId: string) => void
  disabled?: boolean
}

export function CardHand({ cards, onPlay, disabled }: CardHandProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  return (
    <div className="hand-area">
      <div className="hand-label">
        <span>Din hand</span>
        <span className="hand-count">{cards.length} kort</span>
      </div>
      <div className="hand-scroll" ref={scrollRef}>
        <div className="hand-fan" style={{ '--card-count': cards.length } as CSSProperties}>
          {cards.map((card, index) => {
            const offset = index - (cards.length - 1) / 2
            const rotate = offset * Math.min(4, 28 / Math.max(cards.length, 1))
            const translateX = offset * Math.min(28, 220 / Math.max(cards.length, 1))

            return (
              <div
                key={card.id}
                className="fan-slot"
                style={{ transform: `translateX(${translateX}px) rotate(${rotate}deg)` }}
              >
                <CardView
                  card={card}
                  disabled={disabled}
                  onClick={() => onPlay(card.id)}
                />
              </div>
            )
          })}
        </div>
      </div>
      {cards.length > 10 && (
        <p className="hand-hint">Scrolla sidledes i solfjädern för att se alla kort</p>
      )}
    </div>
  )
}
