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
    setPenaltyAnim(true)
    if (player?.isYou) vibratePenalty()
  }, [view.penaltyEvent, view.players])

  const onPenaltyDone = useCallback(() => setPenaltyAnim(false), [])

  const elapsed = view.isMyTurn ? (now - view.turnStartedAt) / 1000 : 0
  const timeRemaining = Math.max(0, timeLimit - elapsed)
  const timerPct = view.isMyTurn ? Math.max(0, Math.min(100, (timeRemaining / timeLimit) * 100)) : 0
  const urgent = view.isMyTurn && timeRemaining <= 1
  const currentPlayer = view.players[view.currentPlayerIndex]

  return (
    <section className={`game-board online-board ${view.isMyTurn ? 'my-turn-board' : ''}`}>
      {view.isMyTurn && view.phase === 'playing' && <div className="turn-glow-frame" aria-hidden />}

      <div className="online-top-bar">
        <span className="room-code-small">Rum {view.roomCode}</span>
        <button type="button" className="btn ghost small" onClick={onLeave}>
          Lämna
        </button>
      </div>

      {view.isMyTurn && view.phase === 'playing' && (
        <div className="your-turn-banner">
          <span className="pulse-dot" />
          DIN TUR — lägg inom {timeLimit} s
        </div>
      )}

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
              className={`player-chip ${isActive ? 'active turn-active' : ''} ${atRisk ? 'at-risk' : ''} ${player.isYou ? 'you' : ''}`}
            >
              {isActive && <span className="turn-arrow" aria-hidden>▼</span>}
              <span className="player-name">{player.name}{player.isYou ? ' · du' : ''}</span>
              <span className="player-meta">{player.handCount} kort</span>
              <span className="player-score">{player.score} p</span>
              {isActive && <span className="turn-badge">Spelar nu</span>}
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
          {view.phase === 'playing' && currentPlayer
            ? `${currentPlayer.isYou ? 'Du' : currentPlayer.name} — det är ${currentPlayer.isYou ? 'din' : 'hennes/hans'} tur…`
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

      <PenaltyAnimation
        show={penaltyAnim}
        playerName={penaltyName}
        count={view.penaltyEvent?.count ?? 1}
        onDone={onPenaltyDone}
      />
    </section>
  )
}
