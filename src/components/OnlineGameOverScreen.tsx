import type { ClientGameView } from '../types/online'

interface OnlineGameOverProps {
  view: ClientGameView
  onNewGame: () => void
  onLeave: () => void
}

export function OnlineGameOverScreen({ view, onNewGame, onLeave }: OnlineGameOverProps) {
  const loser = view.players.find((p) => p.id === view.loserId)
  const sorted = [...view.players].sort((a, b) => a.score - b.score)

  return (
    <section className="panel end-panel game-over">
      <h2>{view.gameAborted ? 'Matchen avslutades' : 'Spelet är slut'}</h2>
      <p className="loser-text">
        {view.gameAborted
          ? view.message
          : `${loser?.name ?? 'Någon'} nådde 500 poäng och förlorade.`}
      </p>

      {!view.gameAborted && (
        <ol className="final-standings">
          {sorted.map((player, index) => (
            <li key={player.id} className={player.id === view.loserId ? 'loser' : ''}>
              <span>#{index + 1} {player.name}{player.isYou ? ' (du)' : ''}</span>
              <strong>{player.score} poäng</strong>
            </li>
          ))}
        </ol>
      )}

      <div className="form-actions">
        <button type="button" className="btn ghost" onClick={onLeave}>
          Lämna rum
        </button>
        {view.isHost && !view.gameAborted && (
          <button type="button" className="btn primary" onClick={onNewGame}>
            Nytt spel (samma rum)
          </button>
        )}
      </div>
    </section>
  )
}
