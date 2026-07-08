import type { GameState, Player, Suit } from '../game/types'
import { SUIT_LABELS, SUIT_SYMBOLS, WINNING_SCORE } from '../game/types'
import { getTopDisplayCard } from '../game/engine'
import { CardHand } from './CardHand'
import { CardView, SuitPicker } from './CardView'

interface GameBoardProps {
  state: GameState
  currentPlayer: Player
  timeRemaining: number
  timeLimit: number
  handTotal: number
  topValue: number | null
  onPlayCard: (cardId: string) => void
  onDraw: () => void
  onGabond: () => void
  onSelectSuit: (suit: Suit) => void
  onCancelSuit: () => void
}

export function GameBoard({
  state,
  currentPlayer,
  timeRemaining,
  timeLimit,
  handTotal,
  topValue,
  onPlayCard,
  onDraw,
  onGabond,
  onSelectSuit,
  onCancelSuit,
}: GameBoardProps) {
  const top = getTopDisplayCard(state)
  const timerPct = Math.max(0, Math.min(100, (timeRemaining / timeLimit) * 100))
  const urgent = timeRemaining <= 1

  return (
    <section className="game-board">
      <div className="status-bar">
        <p className="game-message">{state.message}</p>
        <div className={`timer ${urgent ? 'urgent' : ''}`}>
          <div className="timer-fill" style={{ width: `${timerPct}%` }} />
          <span>{timeRemaining.toFixed(1)} s</span>
        </div>
      </div>

      <div className="players-ring">
        {state.players.map((player, index) => {
          const isActive = index === state.currentPlayerIndex
          const atRisk = player.score >= WINNING_SCORE - 80
          return (
            <div
              key={player.id}
              className={`player-chip ${isActive ? 'active' : ''} ${atRisk ? 'at-risk' : ''}`}
            >
              <span className="player-name">{player.name}</span>
              <span className="player-meta">{player.hand.length} kort</span>
              <span className="player-score">{player.score} p</span>
              {isActive && <span className="turn-badge">Tur</span>}
            </div>
          )
        })}
      </div>

      <div className="table-center">
        <div className="pile draw-pile">
          <CardView
            card={{ id: 'back', suit: 'spades', rank: 'A', deckIndex: 0 }}
            faceDown
          />
          <span className="pile-count">{state.drawPile.length}</span>
        </div>

        <div className="pile discard-pile">
          {top && <CardView card={top} />}
          {state.activeSuit && (
            <p className="active-suit">
              Aktiv färg: {SUIT_SYMBOLS[state.activeSuit]} {SUIT_LABELS[state.activeSuit]}
            </p>
          )}
          {state.drawStack > 0 && (
            <p className="draw-stack">+{state.drawStack} att plocka</p>
          )}
          {topValue !== null && (
            <p className="top-value">Högsta kort: {topValue} · Din summa: {handTotal}</p>
          )}
        </div>

        <div className="direction-indicator">
          {state.direction === 1 ? '↻ Medurs' : '↺ Moturs'}
        </div>
      </div>

      <div className="action-bar">
        <button type="button" className="btn secondary" onClick={onDraw}>
          {state.drawStack > 0 ? `Plocka ${state.drawStack}` : 'Plocka kort'}
        </button>
        <button type="button" className="btn gabond" onClick={onGabond}>
          Gabond
        </button>
      </div>

      <CardHand
        cards={currentPlayer.hand}
        onPlay={onPlayCard}
        disabled={state.pendingSuitChoice}
      />

      {state.pendingSuitChoice && (
        <SuitPicker onSelect={onSelectSuit} onCancel={onCancelSuit} />
      )}

      <p className="turn-banner">
        {currentPlayer.name}s tur — lägg inom {timeLimit} sekunder
      </p>
    </section>
  )
}
