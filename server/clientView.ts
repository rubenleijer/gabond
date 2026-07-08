import type { Card, Difficulty, GameState, Suit } from '../src/game/types.js'
import type { ClientGameView, PublicPlayer } from '../src/types/online.js'

export function buildClientView(
  roomCode: string,
  lobbyStatus: ClientGameView['lobbyStatus'],
  maxPlayers: number,
  difficulty: Difficulty,
  hostSocketId: string,
  roomPlayers: { socketId: string; name: string; playerIndex: number; connected: boolean }[],
  gameState: GameState | null,
  viewerSocketId: string,
): ClientGameView {
  const viewer = roomPlayers.find((p) => p.socketId === viewerSocketId)
  const myPlayerId = viewer?.playerIndex ?? null
  const isHost = viewerSocketId === hostSocketId

  if (!gameState || lobbyStatus === 'lobby') {
    const players: PublicPlayer[] = roomPlayers.map((p) => ({
      id: p.playerIndex,
      name: p.name,
      handCount: 0,
      score: 0,
      isYou: p.socketId === viewerSocketId,
      isConnected: p.connected,
    }))

    return {
      roomCode,
      lobbyStatus: 'lobby',
      phase: 'lobby',
      players,
      myHand: [],
      myPlayerId,
      isMyTurn: false,
      canAct: false,
      isHost,
      maxPlayers,
      difficulty,
      currentPlayerIndex: 0,
      direction: 1,
      discardPile: [],
      drawPileCount: 0,
      activeSuit: null,
      drawStack: 0,
      turnStartedAt: Date.now(),
      roundWinnerId: null,
      loserId: null,
      message: isHost
        ? 'Väntar på spelare — starta när alla är med.'
        : 'Väntar på att värden startar spelet.',
      pendingSuitChoice: false,
      penaltyEvent: null,
      gameAborted: false,
    }
  }

  const isMyTurn = myPlayerId === gameState.currentPlayerIndex
  const canAct =
    isMyTurn &&
    gameState.phase === 'playing' &&
    !(gameState.pendingSuitChoice && !isMyTurn)

  const players: PublicPlayer[] = gameState.players.map((p, index) => {
    const roomPlayer = roomPlayers.find((rp) => rp.playerIndex === index)
    return {
      id: p.id,
      name: p.name,
      handCount: p.hand.length,
      score: p.score,
      isYou: index === myPlayerId,
      isConnected: roomPlayer?.connected ?? false,
    }
  })

  const myHand = myPlayerId !== null ? gameState.players[myPlayerId]?.hand ?? [] : []

  return {
    roomCode,
    lobbyStatus,
    phase: gameState.phase,
    players,
    myHand,
    myPlayerId,
    isMyTurn,
    canAct: isMyTurn && gameState.phase === 'playing',
    isHost,
    maxPlayers,
    difficulty: gameState.difficulty,
    currentPlayerIndex: gameState.currentPlayerIndex,
    direction: gameState.direction,
    discardPile: gameState.discardPile,
    drawPileCount: gameState.drawPile.length,
    activeSuit: gameState.activeSuit,
    drawStack: gameState.drawStack,
    turnStartedAt: gameState.turnStartedAt,
    roundWinnerId: gameState.roundWinnerId,
    loserId: gameState.loserId,
    message: gameState.message,
    pendingSuitChoice: gameState.pendingSuitChoice && isMyTurn,
    penaltyEvent: gameState.penaltyEvent,
    gameAborted: gameState.gameAborted,
  }
}
