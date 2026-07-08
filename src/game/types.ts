export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades'

export type Rank =
  | 'A'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '10'
  | 'J'
  | 'Q'
  | 'K'

export interface Card {
  id: string
  suit: Suit
  rank: Rank
  deckIndex: 0 | 1
}

export type Difficulty = 'easy' | 'medium' | 'hard'

export const DIFFICULTY_SECONDS: Record<Difficulty, number> = {
  easy: 5,
  medium: 3,
  hard: 2,
}

export const SPECIAL_RANKS: Rank[] = ['K', '8', '2', '3']

export interface PenaltyEvent {
  playerId: number
  count: number
  seq: number
}

export interface Player {
  id: number
  name: string
  hand: Card[]
  score: number
}

export type GamePhase = 'setup' | 'playing' | 'roundEnd' | 'gameOver'

export interface GameState {
  phase: GamePhase
  players: Player[]
  currentPlayerIndex: number
  direction: 1 | -1
  drawPile: Card[]
  discardPile: Card[]
  activeSuit: Suit | null
  drawStack: number
  lastPlayWasEight: boolean
  drewSinceLastEight: boolean
  difficulty: Difficulty
  turnStartedAt: number
  roundWinnerId: number | null
  loserId: number | null
  message: string
  pendingSuitChoice: boolean
  pendingCardId: string | null
  penaltyEvent: PenaltyEvent | null
  gameAborted: boolean
}

export type GameAction =
  | { type: 'START_GAME'; playerCount: number; difficulty: Difficulty; names: string[] }
  | { type: 'SELECT_SUIT'; suit: Suit }
  | { type: 'CANCEL_SUIT_CHOICE' }
  | { type: 'PLAY_CARD'; cardId: string; playerId: number }
  | { type: 'DRAW_CARD'; playerId: number }
  | { type: 'GABOND'; playerId: number }
  | { type: 'NEXT_ROUND' }
  | { type: 'NEW_GAME' }
  | { type: 'TICK' }

export interface PenaltyReason {
  code:
    | 'wrong_card'
    | 'out_of_turn'
    | 'timeout'
    | 'eight_no_suit'
    | 'special_finish'
  message: string
}

export const SUIT_LABELS: Record<Suit, string> = {
  hearts: 'Hjärter',
  diamonds: 'Ruter',
  clubs: 'Klöver',
  spades: 'Spader',
}

export const SUIT_SYMBOLS: Record<Suit, string> = {
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
  spades: '♠',
}

export const WINNING_SCORE = 500
export const CARDS_PER_PLAYER = 5
