import type { GameState } from '../game/types'

interface GameOverScreenProps {
  state: GameState
  onNewGame: () => void
}

export function GameOverScreen({ state, onNewGame }: GameOverScreenProps) {
  const loser = state.players.find((p) => p.id === state.loserId)
  const sorted = [...state.players].sort((a, b) => a.score - b.score)

  return (
    <section className="panel end-panel game-over">
      <h2>Spelet är slut</h2>
      <p className="loser-text">{loser?.name ?? 'Någon'} nådde 500 poäng och förlorade.</p>

      <ol className="final-standings">
        {sorted.map((player, index) => (
          <li key={player.id} className={player.id === state.loserId ? 'loser' : ''}>
            <span>#{index + 1} {player.name}</span>
            <strong>{player.score} poäng</strong>
          </li>
        ))}
      </ol>

      <button type="button" className="btn primary" onClick={onNewGame}>
        Nytt spel
      </button>
    </section>
  )
}
