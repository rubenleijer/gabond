import { useRef, type CSSProperties } from 'react'
import type { Card } from '../game/types'
import { CardView } from './CardView'

interface CardHandProps {
  cards: Card[]
  onPlay: (cardId: string) => void
  disabled?: boolean
  drawStack?: number
}

export function CardHand({ cards, onPlay, disabled, drawStack = 0 }: CardHandProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const mustPlayTwo = drawStack > 0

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
            const rotate = offset * Math.min(3, 22 / Math.max(cards.length, 1))
            const translateX = offset * Math.min(24, 200 / Math.max(cards.length, 1))
            const cardDisabled = disabled || (mustPlayTwo && card.rank !== '2')

            return (
              <div
                key={card.id}
                className="fan-slot"
                style={{ transform: `translateX(${translateX}px) rotate(${rotate}deg)` }}
              >
                <CardView
                  card={card}
                  disabled={cardDisabled}
                  onClick={() => onPlay(card.id)}
                />
              </div>
            )
          })}
        </div>
      </div>
      {cards.length > 8 && (
        <p className="hand-hint">Scrolla sidledes för att se alla kort</p>
      )}
    </div>
  )
}
