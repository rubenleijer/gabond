import type { ClientGameView } from '../hooks/useOnlineGame'

interface WaitingRoomProps {
  view: ClientGameView
  onStart: () => void
  onLeave: () => void
}

export function WaitingRoom({ view, onStart, onLeave }: WaitingRoomProps) {
  const joined = view.players.filter((p) => p.isConnected).length
  const canStart = view.isHost && joined >= 3

  return (
    <section className="panel waiting-room">
      <div className="room-code-display">
        <span className="label">Rumkod</span>
        <strong className="room-code">{view.roomCode}</strong>
        <p className="hint">Dela koden med dina vänner så de kan gå med.</p>
      </div>

      <p className="room-meta">
        {joined} / {view.maxPlayers} spelare ·{' '}
        {view.difficulty === 'easy' ? 'Enkel' : view.difficulty === 'medium' ? 'Medel' : 'Svår'}
      </p>

      <ul className="player-list">
        {view.players.map((player) => (
          <li key={player.id} className={player.isYou ? 'you' : ''}>
            <span>{player.name}{player.isYou ? ' (du)' : ''}</span>
            {!player.isConnected && <span className="offline">Offline</span>}
          </li>
        ))}
      </ul>

      <p className="waiting-message">{view.message}</p>

      <div className="form-actions">
        <button type="button" className="btn ghost" onClick={onLeave}>
          Lämna rum
        </button>
        {view.isHost && (
          <button type="button" className="btn primary" disabled={!canStart} onClick={onStart}>
            {canStart ? 'Starta spel' : 'Väntar på minst 3 spelare…'}
          </button>
        )}
      </div>
    </section>
  )
}
