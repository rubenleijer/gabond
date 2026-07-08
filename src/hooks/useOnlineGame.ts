import { useCallback, useEffect, useRef, useState } from 'react'
import { io, type Socket } from 'socket.io-client'
import type { Difficulty, Suit } from '../game/types'
import type { ClientGameView } from '../types/online'

const SOCKET_URL = import.meta.env.DEV ? window.location.origin : window.location.origin

export function useOnlineGame() {
  const socketRef = useRef<Socket | null>(null)
  const [connected, setConnected] = useState(false)
  const [view, setView] = useState<ClientGameView | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
    })
    socketRef.current = socket

    socket.on('connect', () => setConnected(true))
    socket.on('disconnect', () => setConnected(false))
    socket.on('state', (next: ClientGameView | null) => setView(next))
    socket.on('error', (payload: { message: string }) => setError(payload.message))

    return () => {
      socket.disconnect()
    }
  }, [])

  const createRoom = useCallback(
    (name: string, maxPlayers: number, difficulty: Difficulty) => {
      setError(null)
      socketRef.current?.emit('create_room', { name, maxPlayers, difficulty })
    },
    [],
  )

  const joinRoom = useCallback((code: string, name: string) => {
    setError(null)
    socketRef.current?.emit('join_room', { code: code.toUpperCase(), name })
  }, [])

  const startGame = useCallback(() => {
    setError(null)
    socketRef.current?.emit('start_game')
  }, [])

  const leaveRoom = useCallback(() => {
    socketRef.current?.emit('leave_room')
    setView(null)
  }, [])

  const playCard = useCallback((cardId: string) => {
    socketRef.current?.emit('game_action', { type: 'PLAY_CARD', cardId })
  }, [])

  const drawCard = useCallback(() => {
    socketRef.current?.emit('game_action', { type: 'DRAW_CARD' })
  }, [])

  const gabond = useCallback(() => {
    socketRef.current?.emit('game_action', { type: 'GABOND' })
  }, [])

  const selectSuit = useCallback((suit: Suit) => {
    socketRef.current?.emit('game_action', { type: 'SELECT_SUIT', suit })
  }, [])

  const cancelSuit = useCallback(() => {
    socketRef.current?.emit('game_action', { type: 'CANCEL_SUIT_CHOICE' })
  }, [])

  const nextRound = useCallback(() => {
    socketRef.current?.emit('game_action', { type: 'NEXT_ROUND' })
  }, [])

  const newGame = useCallback(() => {
    socketRef.current?.emit('game_action', { type: 'NEW_GAME' })
  }, [])

  const clearError = useCallback(() => setError(null), [])

  return {
    connected,
    view,
    error,
    clearError,
    createRoom,
    joinRoom,
    startGame,
    leaveRoom,
    playCard,
    drawCard,
    gabond,
    selectSuit,
    cancelSuit,
    nextRound,
    newGame,
  }
}

export type { ClientGameView } from '../types/online'
