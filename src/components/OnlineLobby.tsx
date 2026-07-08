import { useState } from 'react'
import type { Difficulty } from '../game/types'

interface OnlineLobbyProps {
  connected: boolean
  error: string | null
  onClearError: () => void
  onCreate: (name: string, maxPlayers: number, difficulty: Difficulty) => void
  onJoin: (code: string, name: string) => void
}

const DIFFICULTY_INFO: Record<Difficulty, { label: string; desc: string }> = {
  easy: { label: 'Enkel', desc: '5 sekunder per drag' },
  medium: { label: 'Medel', desc: '3 sekunder per drag' },
  hard: { label: 'Svår', desc: '2 sekunder per drag' },
}

export function OnlineLobby({ connected, error, onClearError, onCreate, onJoin }: OnlineLobbyProps) {
  const [mode, setMode] = useState<'choose' | 'create' | 'join'>('choose')
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [maxPlayers, setMaxPlayers] = useState(4)
  const [difficulty, setDifficulty] = useState<Difficulty>('easy')

  const trimmedName = name.trim() || 'Spelare'

  return (
    <section className="panel setup-panel online-lobby">
      <h2>Spela online</h2>
      <p className="lobby-intro">
        En spelare per enhet. Skapa ett rum och dela koden, eller gå med med en kod.
        Fungerar i webbläsaren på dator och mobil.
      </p>

      {!connected && <p className="connection-status waiting">Ansluter till server…</p>}
      {connected && <p className="connection-status ok">Ansluten</p>}

      {error && (
        <div className="error-banner" role="alert">
          {error}
          <button type="button" className="btn ghost small" onClick={onClearError}>
            Stäng
          </button>
        </div>
      )}

      {mode === 'choose' && (
        <div className="lobby-actions">
          <button type="button" className="btn primary" disabled={!connected} onClick={() => setMode('create')}>
            Skapa rum
          </button>
          <button type="button" className="btn secondary" disabled={!connected} onClick={() => setMode('join')}>
            Gå med
          </button>
        </div>
      )}

      {mode === 'create' && (
        <form
          className="lobby-form"
          onSubmit={(e) => {
            e.preventDefault()
            onCreate(trimmedName, maxPlayers, difficulty)
          }}
        >
          <label className="field">
            <span>Ditt namn</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Namn" autoComplete="nickname" />
          </label>

          <label className="field">
            <span>Max antal spelare (3–8)</span>
            <input
              type="range"
              min={3}
              max={8}
              value={maxPlayers}
              onChange={(e) => setMaxPlayers(Number(e.target.value))}
            />
            <strong>{maxPlayers} spelare</strong>
          </label>

          <fieldset className="field">
            <legend>Svårighetsgrad</legend>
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

          <div className="form-actions">
            <button type="button" className="btn ghost" onClick={() => setMode('choose')}>
              Tillbaka
            </button>
            <button type="submit" className="btn primary" disabled={!connected}>
              Skapa rum
            </button>
          </div>
        </form>
      )}

      {mode === 'join' && (
        <form
          className="lobby-form"
          onSubmit={(e) => {
            e.preventDefault()
            onJoin(code.trim(), trimmedName)
          }}
        >
          <label className="field">
            <span>Ditt namn</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Namn" autoComplete="nickname" />
          </label>

          <label className="field">
            <span>Rumkod</span>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="ABCDE"
              maxLength={5}
              className="code-input"
              autoComplete="off"
              autoCapitalize="characters"
            />
          </label>

          <div className="form-actions">
            <button type="button" className="btn ghost" onClick={() => setMode('choose')}>
              Tillbaka
            </button>
            <button type="submit" className="btn primary" disabled={!connected || code.trim().length < 4}>
              Gå med
            </button>
          </div>
        </form>
      )}
    </section>
  )
}
