import { createInitialState, gameReducer } from '../src/game/engine.js'
import type { Difficulty, GameAction, GameState } from '../src/game/types.js'
import { buildClientView, type ClientGameView } from './clientView.js'

interface RoomPlayer {
  socketId: string
  name: string
  playerIndex: number
  connected: boolean
}

export interface Room {
  code: string
  hostSocketId: string
  maxPlayers: number
  difficulty: Difficulty
  players: RoomPlayer[]
  gameState: GameState | null
  tickInterval: ReturnType<typeof setInterval> | null
}

const rooms = new Map<string, Room>()
const socketToRoom = new Map<string, string>()

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function generateCode(): string {
  let code = ''
  for (let i = 0; i < 5; i += 1) {
    code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]
  }
  return rooms.has(code) ? generateCode() : code
}

function lobbyStatusFromPhase(phase: GameState['phase']): ClientGameView['lobbyStatus'] {
  if (phase === 'roundEnd') return 'roundEnd'
  if (phase === 'gameOver') return 'gameOver'
  return 'playing'
}

function stopTick(room: Room) {
  if (room.tickInterval) {
    clearInterval(room.tickInterval)
    room.tickInterval = null
  }
}

function startTick(room: Room, onUpdate: (room: Room) => void) {
  stopTick(room)
  room.tickInterval = setInterval(() => {
    if (!room.gameState || room.gameState.phase !== 'playing') return
    const next = gameReducer(room.gameState, { type: 'TICK' })
    if (next !== room.gameState) {
      room.gameState = next
      onUpdate(room)
    }
  }, 200)
}

export function getRoomBySocket(socketId: string): Room | undefined {
  const code = socketToRoom.get(socketId)
  return code ? rooms.get(code) : undefined
}

export function createRoom(
  socketId: string,
  name: string,
  maxPlayers: number,
  difficulty: Difficulty,
): Room {
  leaveRoom(socketId)

  const code = generateCode()
  const room: Room = {
    code,
    hostSocketId: socketId,
    maxPlayers: Math.min(8, Math.max(3, maxPlayers)),
    difficulty,
    players: [{ socketId, name: name.trim() || 'Spelare', playerIndex: 0, connected: true }],
    gameState: null,
    tickInterval: null,
  }

  rooms.set(code, room)
  socketToRoom.set(socketId, code)
  return room
}

export function joinRoom(socketId: string, code: string, name: string): Room | { error: string } {
  leaveRoom(socketId)

  const room = rooms.get(code.toUpperCase())
  if (!room) return { error: 'Rummet hittades inte.' }
  if (room.gameState !== null) {
    return { error: 'Spelet har redan startat.' }
  }
  if (room.players.length >= room.maxPlayers) return { error: 'Rummet är fullt.' }

  const playerIndex = room.players.length
  room.players.push({
    socketId,
    name: name.trim() || `Spelare ${playerIndex + 1}`,
    playerIndex,
    connected: true,
  })

  socketToRoom.set(socketId, room.code)
  return room
}

export function leaveRoom(socketId: string): { aborted?: boolean; room?: Room } {
  const code = socketToRoom.get(socketId)
  if (!code) return {}

  const room = rooms.get(code)
  if (!room) {
    socketToRoom.delete(socketId)
    return {}
  }

  const player = room.players.find((p) => p.socketId === socketId)
  const playerName = player?.name ?? 'En spelare'
  const wasInActiveGame =
    room.gameState !== null &&
    (room.gameState.phase === 'playing' || room.gameState.phase === 'roundEnd')

  if (player) player.connected = false

  if (room.hostSocketId === socketId) {
    const nextHost = room.players.find((p) => p.connected && p.socketId !== socketId)
    if (nextHost) room.hostSocketId = nextHost.socketId
  }

  if (wasInActiveGame && room.gameState) {
    stopTick(room)
    room.gameState = {
      ...room.gameState,
      phase: 'gameOver',
      message: `${playerName} lämnade spelet. Matchen avslutades.`,
      loserId: null,
      roundWinnerId: null,
      gameAborted: true,
    }
    socketToRoom.delete(socketId)
    return { aborted: true, room }
  }

  const activeCount = room.players.filter((p) => p.connected).length
  if (activeCount === 0) {
    stopTick(room)
    rooms.delete(code)
  }

  socketToRoom.delete(socketId)
  return { room }
}

export function startGame(room: Room, socketId: string): { error?: string } {
  if (room.hostSocketId !== socketId) return { error: 'Bara värden kan starta spelet.' }
  if (room.players.filter((p) => p.connected).length < 3) {
    return { error: 'Minst 3 spelare krävs.' }
  }
  if (room.gameState && room.gameState.phase === 'playing') {
    return { error: 'Spelet pågår redan.' }
  }

  const names = room.players.filter((p) => p.connected).map((p) => p.name)
  const existingScores = room.gameState?.players.map((p) => p.score) ?? names.map(() => 0)

  let state = createInitialState()
  state = gameReducer(state, {
    type: 'START_GAME',
    playerCount: names.length,
    difficulty: room.difficulty,
    names,
  })

  if (existingScores.some((s) => s > 0)) {
    state = {
      ...state,
      players: state.players.map((p, i) => ({ ...p, score: existingScores[i] ?? 0 })),
    }
  }

  room.gameState = state
  return {}
}

export function dispatchGameAction(
  room: Room,
  socketId: string,
  action: Omit<GameAction, 'playerId'> & { type: string },
): { error?: string } {
  if (!room.gameState) return { error: 'Spelet har inte startat.' }

  const player = room.players.find((p) => p.socketId === socketId)
  if (!player) return { error: 'Du är inte med i spelet.' }

  const playerId = player.playerIndex
  let fullAction: GameAction

  switch (action.type) {
    case 'PLAY_CARD':
      fullAction = { type: 'PLAY_CARD', cardId: (action as { cardId: string }).cardId, playerId }
      break
    case 'DRAW_CARD':
      fullAction = { type: 'DRAW_CARD', playerId }
      break
    case 'GABOND':
      fullAction = { type: 'GABOND', playerId }
      break
    case 'SELECT_SUIT':
      fullAction = { type: 'SELECT_SUIT', suit: (action as { suit: import('../src/game/types.js').Suit }).suit }
      break
    case 'CANCEL_SUIT_CHOICE':
      fullAction = { type: 'CANCEL_SUIT_CHOICE' }
      break
    case 'NEXT_ROUND':
      if (room.hostSocketId !== socketId) return { error: 'Bara värden kan starta nästa runda.' }
      fullAction = { type: 'NEXT_ROUND' }
      break
    case 'NEW_GAME':
      if (room.hostSocketId !== socketId) return { error: 'Bara värden kan starta om.' }
      stopTick(room)
      room.gameState = null
      return {}
    default:
      return { error: 'Okänd handling.' }
  }

  room.gameState = gameReducer(room.gameState, fullAction)
  return {}
}

export function ensureTick(room: Room, onUpdate: (room: Room) => void) {
  if (room.gameState?.phase === 'playing') {
    startTick(room, onUpdate)
  } else {
    stopTick(room)
  }
}

export function viewsForRoom(room: Room): Map<string, ClientGameView> {
  const status = room.gameState
    ? lobbyStatusFromPhase(room.gameState.phase)
    : 'lobby'

  const result = new Map<string, ClientGameView>()
  for (const player of room.players) {
    if (!player.connected) continue
    result.set(
      player.socketId,
      buildClientView(
        room.code,
        status,
        room.maxPlayers,
        room.difficulty,
        room.hostSocketId,
        room.players,
        room.gameState,
        player.socketId,
      ),
    )
  }
  return result
}
