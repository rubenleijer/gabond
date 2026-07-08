import { useEffect, useState } from 'react'
import type { ClientGameView } from '../types/online'
import { DIFFICULTY_SECONDS, SUIT_LABELS, SUIT_SYMBOLS, WINNING_SCORE } from '../game/types'
import { handSum } from '../game/cardValues'
import { gabondTargetValue } from '../game/rules'
import { CardHand } from './CardHand'
import { CardView, SuitPicker } from './CardView'

interface OnlineGameBoardProps {
  view: ClientGameView
  onPlayCard: (cardId: string) => void
  onDraw: () => void
  onGabond: () => void
  onSelectSuit: (suit: import('../game/types').Suit) => void
  onCancelSuit: () => void
  onLeave: () => void
}

export function OnlineGameBoard({
  view,
  onPlayCard,
  onDraw,
  onGabond,
  onSelectSuit,
  onCancelSuit,
  onLeave,
}: OnlineGameBoardProps) {
  const top = view.discardPile.length > 0 ? view.discardPile[view.discardPile.length - 1] : null
  const timeLimit = DIFFICULTY_SECONDS[view.difficulty]
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    if (!view.isMyTurn || view.phase !== 'playing') return
    const id = setInterval(() => setNow(Date.now()), 100)
    return () => clearInterval(id)
  }, [view.isMyTurn, view.phase, view.turnStartedAt])

  const elapsed = view.isMyTurn ? (now - view.turnStartedAt) / 1000 : 0
  const timeRemaining = Math.max(0, timeLimit - elapsed)
  const timerPct = view.isMyTurn ? Math.max(0, Math.min(100, (timeRemaining / timeLimit) * 100)) : 0
  const urgent = view.isMyTurn && timeRemaining <= 1
  const topValue = gabondTargetValue(view.discardPile, view.activeSuit)
  const handTotal = handSum(view.myHand)
  const me = view.players.find((p) => p.isYou)

  return (
    <section className="game-board online-board">
      <div className="online-top-bar">
        <span className="room-code-small">Rum {view.roomCode}</span>
        <button type="button" className="btn ghost small" onClick={onLeave}>
          Lämna
        </button>
      </div>

      <div className="status-bar">
        <p className="game-message">{view.message}</p>
        {view.isMyTurn && view.phase === 'playing' && (
          <div className={`timer ${urgent ? 'urgent' : ''}`}>
            <div className="timer-fill" style={{ width: `${timerPct}%` }} />
            <span>{timeRemaining.toFixed(1)} s</span>
          </div>
        )}
      </div>

      <div className="players-ring">
        {view.players.map((player, index) => {
          const isActive = index === view.currentPlayerIndex
          const atRisk = player.score >= WINNING_SCORE - 80
          return (
            <div
              key={player.id}
              className={`player-chip ${isActive ? 'active' : ''} ${atRisk ? 'at-risk' : ''} ${player.isYou ? 'you' : ''}`}
            >
              <span className="player-name">{player.name}{player.isYou ? ' · du' : ''}</span>
              <span className="player-meta">{player.handCount} kort</span>
              <span className="player-score">{player.score} p</span>
              {isActive && <span className="turn-badge">Tur</span>}
            </div>
          )
        })}
      </div>

      <div className="table-center">
        <div className="pile draw-pile">
          <CardView card={{ id: 'back', suit: 'spades', rank: 'A', deckIndex: 0 }} faceDown />
          <span className="pile-count">{view.drawPileCount}</span>
        </div>

        <div className="pile discard-pile">
          {top && <CardView card={top} />}
          {view.activeSuit && (
            <p className="active-suit">
              Aktiv färg: {SUIT_SYMBOLS[view.activeSuit]} {SUIT_LABELS[view.activeSuit]}
            </p>
          )}
          {view.drawStack > 0 && <p className="draw-stack">+{view.drawStack} att plocka</p>}
          {topValue !== null && me && (
            <p className="top-value">Högsta kort: {topValue} · Din summa: {handTotal}</p>
          )}
        </div>

        <div className="direction-indicator">
          {view.direction === 1 ? '↻ Medurs' : '↺ Moturs'}
        </div>
      </div>

      {view.canAct ? (
        <div className="action-bar">
          <button type="button" className="btn secondary" onClick={onDraw}>
            {view.drawStack > 0 ? `Plocka ${view.drawStack}` : 'Plocka kort'}
          </button>
          <button type="button" className="btn gabond" onClick={onGabond}>
            Gabond
          </button>
        </div>
      ) : (
        <p className="wait-turn">
          {view.phase === 'playing'
            ? `Väntar på ${view.players[view.currentPlayerIndex]?.name ?? 'nästa spelare'}…`
            : ''}
        </p>
      )}

      <CardHand
        cards={view.myHand}
        onPlay={onPlayCard}
        disabled={!view.canAct || view.pendingSuitChoice}
      />

      {view.pendingSuitChoice && (
        <SuitPicker onSelect={onSelectSuit} onCancel={onCancelSuit} />
      )}

      {view.isMyTurn && view.phase === 'playing' && (
        <p className="turn-banner">Din tur — lägg inom {timeLimit} sekunder</p>
      )}
    </section>
  )
}
