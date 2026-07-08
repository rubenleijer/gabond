import type { Card, Difficulty, GameState, Suit } from '../game/types'

export interface PublicPlayer {
  id: number
  name: string
  handCount: number
  score: number
  isYou: boolean
  isConnected: boolean
}

export interface ClientGameView {
  roomCode: string
  lobbyStatus: 'lobby' | 'playing' | 'roundEnd' | 'gameOver'
  phase: GameState['phase'] | 'lobby'
  players: PublicPlayer[]
  myHand: Card[]
  myPlayerId: number | null
  isMyTurn: boolean
  canAct: boolean
  isHost: boolean
  maxPlayers: number
  difficulty: Difficulty
  currentPlayerIndex: number
  direction: 1 | -1
  discardPile: Card[]
  drawPileCount: number
  activeSuit: Suit | null
  drawStack: number
  turnStartedAt: number
  roundWinnerId: number | null
  loserId: number | null
  message: string
  pendingSuitChoice: boolean
  penaltyEvent: { playerId: number; count: number; seq: number } | null
  gameAborted: boolean
}
