import { useMemo, useState } from 'react'
import type { Difficulty } from '../game/types'

interface SetupScreenProps {
  onStart: (config: { playerCount: number; difficulty: Difficulty; names: string[] }) => void
}

const DIFFICULTY_INFO: Record<Difficulty, { label: string; seconds: number; desc: string }> = {
  easy: { label: 'Enkel', seconds: 4, desc: '4 sekunder per drag' },
  medium: { label: 'Medel', seconds: 3, desc: '3 sekunder per drag' },
  hard: { label: 'Svår', seconds: 2, desc: '2 sekunder per drag' },
}

export function SetupScreen({ onStart }: SetupScreenProps) {
  const [playerCount, setPlayerCount] = useState(4)
  const [difficulty, setDifficulty] = useState<Difficulty>('easy')
  const [names, setNames] = useState<string[]>(Array.from({ length: 8 }, (_, i) => `Spelare ${i + 1}`))

  const activeNames = useMemo(() => names.slice(0, playerCount), [names, playerCount])

  return (
    <section className="panel setup-panel">
      <h2>Nytt spel</h2>

      <label className="field">
        <span>Antal spelare (3–8)</span>
        <input
          type="range"
          min={3}
          max={8}
          value={playerCount}
          onChange={(e) => setPlayerCount(Number(e.target.value))}
        />
        <strong>{playerCount} spelare</strong>
      </label>

      <fieldset className="field">
        <legend>Svårighetsgrad (straffkort vid misstag)</legend>
        {(Object.keys(DIFFICULTY_INFO) as Difficulty[]).map((level) => (
          <label key={level} className="radio-row">
            <input
              type="radio"
              name="difficulty"
              checked={difficulty === level}
              onChange={() => setDifficulty(level)}
            />
            <span>
              <strong>{DIFFICULTY_INFO[level].label}</strong> — {DIFFICULTY_INFO[level].desc}
            </span>
          </label>
        ))}
      </fieldset>

      <div className="names-grid">
        {activeNames.map((name, index) => (
          <label key={index} className="field compact">
            <span>Namn {index + 1}</span>
            <input
              value={name}
              onChange={(e) => {
                const next = [...names]
                next[index] = e.target.value
                setNames(next)
              }}
            />
          </label>
        ))}
      </div>

      <button
        className="btn primary"
        onClick={() => onStart({ playerCount, difficulty, names: activeNames })}
      >
        Starta spel
      </button>

      <details className="rules-summary">
        <summary>Regler (kortfattat)</summary>
        <ul>
          <li><strong>Kung</strong> — byter håll på spelet</li>
          <li><strong>3</strong> — hoppar över nästa spelare</li>
          <li><strong>8</strong> — byter färg (välj innan du lägger). Inte direkt efter en annan 8:a.</li>
          <li><strong>2</strong> — nästa spelare plockar 2, eller lägger 2 (staplas: +4, +6 …)</li>
          <li>Varje runda börjar med 5 kort per spelare.</li>
          <li>Matcha färg eller valör. Kan inte gå ut på specialkort.</li>
          <li><strong>Gabond</strong> — summan på handen = översta kortets värde → lägg alla kort.</li>
          <li>Misstag = 1 straffkort. Först till 500 poäng förlorar.</li>
        </ul>
      </details>
    </section>
  )
}
