import type { ClientGameView } from '../types/online'

interface OnlineRoundEndProps {
  view: ClientGameView
  onNextRound: () => void
  onLeave: () => void
}

export function OnlineRoundEndScreen({ view, onNextRound, onLeave }: OnlineRoundEndProps) {
  const winner = view.players.find((p) => p.id === view.roundWinnerId)

  return (
    <section className="panel end-panel">
      <h2>Runda slut</h2>
      <p>{winner?.name ?? 'En spelare'} gick ut!</p>
      <p className="room-code-small">Rum {view.roomCode}</p>

      <table className="score-table">
        <thead>
          <tr>
            <th>Spelare</th>
            <th>Kort kvar</th>
            <th>Totalt</th>
          </tr>
        </thead>
        <tbody>
          {view.players.map((player) => (
            <tr key={player.id} className={player.id === view.roundWinnerId ? 'winner-row' : ''}>
              <td>{player.name}{player.isYou ? ' (du)' : ''}</td>
              <td>{player.handCount}</td>
              <td>{player.score}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="form-actions">
        <button type="button" className="btn ghost" onClick={onLeave}>
          Lämna rum
        </button>
        {view.isHost ? (
          <button type="button" className="btn primary" onClick={onNextRound}>
            Nästa runda
          </button>
        ) : (
          <p className="waiting-message">Väntar på att värden startar nästa runda…</p>
        )}
      </div>
    </section>
  )
}
