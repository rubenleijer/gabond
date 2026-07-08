import { useEffect, useRef, useState, useCallback } from 'react'
import type { ClientGameView } from '../types/online'
import { DIFFICULTY_SECONDS, SUIT_LABELS, SUIT_SYMBOLS, WINNING_SCORE } from '../game/types'
import { vibratePenalty, vibrateTurn } from '../utils/haptics'
import { CardHand } from './CardHand'
import { CardView, SuitPicker } from './CardView'
import { PenaltyAnimation } from './PenaltyAnimation'

interface OnlineGameBoardProps {
  view: ClientGameView
  onPlayCard: (cardId: string) => void
  onDraw: () => void
  onGabond: () => void
  onSelectSuit: (suit: import('../game/types').Suit) => void
  onCancelSuit: () => void
  onLeave: () => void
}

function playerInitial(name: string): string {
  const trimmed = name.trim()
  return (trimmed[0] ?? '?').toUpperCase()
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
  const [penaltyAnim, setPenaltyAnim] = useState(false)
  const [penaltyName, setPenaltyName] = useState('')
  const [penaltyCount, setPenaltyCount] = useState(1)
  const lastPenaltySeq = useRef(0)
  const wasMyTurn = useRef(false)

  useEffect(() => {
    if (!view.isMyTurn || view.phase !== 'playing') return
    const id = setInterval(() => setNow(Date.now()), 100)
    return () => clearInterval(id)
  }, [view.isMyTurn, view.phase, view.turnStartedAt])

  useEffect(() => {
    if (view.isMyTurn && !wasMyTurn.current && view.phase === 'playing') {
      vibrateTurn()
    }
    wasMyTurn.current = view.isMyTurn
  }, [view.isMyTurn, view.phase])

  useEffect(() => {
    const pe = view.penaltyEvent
    if (!pe || pe.seq <= lastPenaltySeq.current) return
    lastPenaltySeq.current = pe.seq
    const player = view.players.find((p) => p.id === pe.playerId)
    setPenaltyName(player?.name ?? 'Spelare')
    setPenaltyCount(pe.count)
    setPenaltyAnim(true)
    if (player?.isYou) vibratePenalty()
  }, [view.penaltyEvent, view.players])

  const onPenaltyDone = useCallback(() => setPenaltyAnim(false), [])

  const elapsed = view.isMyTurn ? (now - view.turnStartedAt) / 1000 : 0
  const timeRemaining = Math.max(0, timeLimit - elapsed)
  const timerPct = view.isMyTurn ? Math.max(0, Math.min(100, (timeRemaining / timeLimit) * 100)) : 0
  const urgent = view.isMyTurn && timeRemaining <= 1
  const currentPlayer = view.players[view.currentPlayerIndex]
  const mustTakeTwo = view.drawStack > 0 && view.isMyTurn

  return (
    <section className={`game-board online-board ${view.isMyTurn ? 'my-turn-board' : ''}`}>
      {view.isMyTurn && view.phase === 'playing' && <div className="turn-glow-frame" aria-hidden />}

      <div className="online-top-bar">
        <div className="players-initials" aria-label="Spelare">
          {view.players.map((player, index) => {
            const isActive = index === view.currentPlayerIndex
            const atRisk = player.score >= WINNING_SCORE - 80
            return (
              <div
                key={player.id}
                className={`player-initial ${isActive ? 'active' : ''} ${player.isYou ? 'you' : ''} ${atRisk ? 'at-risk' : ''}`}
                title={`${player.name} · ${player.handCount} kort · ${player.score} p`}
              >
                {playerInitial(player.name)}
              </div>
            )
          })}
        </div>
        <button type="button" className="btn ghost small leave-btn" onClick={onLeave}>
          Lämna
        </button>
      </div>

      {view.isMyTurn && view.phase === 'playing' && (
        <div className="your-turn-banner">
          <span className="pulse-dot" />
          DIN TUR · {timeRemaining.toFixed(1)} s
        </div>
      )}

      <div className="board-main">
        <div className="status-bar">
          <p className="game-message">{view.message}</p>
          {view.isMyTurn && view.phase === 'playing' && (
            <div className={`timer ${urgent ? 'urgent' : ''}`}>
              <div className="timer-fill" style={{ width: `${timerPct}%` }} />
              <span>{timeRemaining.toFixed(1)} s</span>
            </div>
          )}
        </div>

        <div className="table-center">
          <div className="pile draw-pile">
            <CardView card={{ id: 'back', suit: 'spades', rank: 'A', deckIndex: 0 }} faceDown />
            <span className="pile-count">{view.drawPileCount}</span>
          </div>

          <div className="pile discard-pile">
            {top && <CardView card={top} />}
            {view.activeSuit && top?.rank === '8' && (
              <p className="active-suit">
                {SUIT_SYMBOLS[view.activeSuit]} {SUIT_LABELS[view.activeSuit]}
              </p>
            )}
            {view.drawStack > 0 && (
              <p className="draw-stack">+{view.drawStack} straffkort</p>
            )}
          </div>

          <div className="direction-indicator">
            {view.direction === 1 ? '↻' : '↺'}
          </div>
        </div>

        {view.canAct ? (
          <div className="action-bar">
            <button type="button" className="btn secondary" onClick={onDraw}>
              {mustTakeTwo ? `Plocka ${view.drawStack} straffkort` : 'Plocka kort'}
            </button>
            {!mustTakeTwo && (
              <button type="button" className="btn gabond" onClick={onGabond}>
                Gabond
              </button>
            )}
          </div>
        ) : (
          <p className="wait-turn">
            {view.phase === 'playing' && currentPlayer && !currentPlayer.isYou
              ? `${currentPlayer.name}s tur`
              : ''}
          </p>
        )}
      </div>

      <CardHand
        cards={view.myHand}
        onPlay={onPlayCard}
        disabled={!view.canAct || view.pendingSuitChoice}
        drawStack={view.drawStack}
      />

      {view.pendingSuitChoice && (
        <SuitPicker onSelect={onSelectSuit} onCancel={onCancelSuit} />
      )}

      <PenaltyAnimation
        show={penaltyAnim}
        playerName={penaltyName}
        count={penaltyCount}
        onDone={onPenaltyDone}
      />
    </section>
  )
}
