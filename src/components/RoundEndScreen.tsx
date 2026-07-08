import type { GameState } from '../game/types'
import { scoreHand } from '../game/cardValues'

interface RoundEndScreenProps {
  state: GameState
  onNextRound: () => void
}

export function RoundEndScreen({ state, onNextRound }: RoundEndScreenProps) {
  const winner = state.players.find((p) => p.id === state.roundWinnerId)

  return (
    <section className="panel end-panel">
      <h2>Runda slut</h2>
      <p>{winner?.name ?? 'En spelare'} gick ut och vann rundan!</p>

      <table className="score-table">
        <thead>
          <tr>
            <th>Spelare</th>
            <th>Kort kvar</th>
            <th>Poäng runda</th>
            <th>Totalt</th>
          </tr>
        </thead>
        <tbody>
          {state.players.map((player) => (
            <tr key={player.id} className={player.id === state.roundWinnerId ? 'winner-row' : ''}>
              <td>{player.name}</td>
              <td>{player.id === state.roundWinnerId ? 0 : player.hand.length}</td>
              <td>{player.id === state.roundWinnerId ? 0 : scoreHand(player.hand)}</td>
              <td>{player.score}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <button type="button" className="btn primary" onClick={onNextRound}>
        Nästa runda
      </button>
    </section>
  )
}
