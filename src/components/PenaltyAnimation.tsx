import { useEffect, useState } from 'react'
import { CardView } from './CardView'

interface PenaltyAnimationProps {
  show: boolean
  playerName: string
  count: number
  onDone: () => void
}

export function PenaltyAnimation({ show, playerName, count, onDone }: PenaltyAnimationProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!show) return
    setVisible(true)
    const timer = setTimeout(() => {
      setVisible(false)
      onDone()
    }, 1400)
    return () => clearTimeout(timer)
  }, [show, onDone])

  if (!visible) return null

  return (
    <div className="penalty-overlay" role="alert" aria-live="assertive">
      <div className="penalty-card-fly">
        <CardView
          card={{ id: 'penalty', suit: 'spades', rank: 'A', deckIndex: 0 }}
          faceDown
        />
        <span className="penalty-badge">+{count}</span>
      </div>
      <p className="penalty-text">Straffkort!</p>
      <p className="penalty-sub">{playerName}</p>
    </div>
  )
}
