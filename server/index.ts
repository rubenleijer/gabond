import express from 'express'
import { createServer } from 'http'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { Server } from 'socket.io'
import type { Difficulty, Suit } from '../src/game/types.js'
import {
  createRoom,
  dispatchGameAction,
  ensureTick,
  getRoomBySocket,
  joinRoom,
  leaveRoom,
  startGame,
  viewsForRoom,
} from './rooms.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.PORT) || 3001
const isProd = process.env.NODE_ENV === 'production'

const app = express()
const httpServer = createServer(app)

const io = new Server(httpServer, {
  cors: isProd
    ? undefined
    : {
        origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
        methods: ['GET', 'POST'],
      },
})

function broadcastRoom(room: ReturnType<typeof getRoomBySocket>) {
  if (!room) return
  const views = viewsForRoom(room)
  for (const [socketId, view] of views) {
    io.to(socketId).emit('state', view)
  }
}

if (isProd) {
  const distPath = join(__dirname, '..', 'dist')
  app.use(express.static(distPath))
  app.use((_req, res) => {
    res.sendFile(join(distPath, 'index.html'))
  })
}

io.on('connection', (socket) => {
  socket.emit('connected')

  socket.on('create_room', (data: { name: string; maxPlayers: number; difficulty: Difficulty }) => {
    const room = createRoom(socket.id, data.name, data.maxPlayers, data.difficulty)
    socket.join(room.code)
    broadcastRoom(room)
  })

  socket.on('join_room', (data: { code: string; name: string }) => {
    const result = joinRoom(socket.id, data.code, data.name)
    if ('error' in result) {
      socket.emit('error', { message: result.error })
      return
    }
    socket.join(result.code)
    broadcastRoom(result)
  })

  socket.on('start_game', () => {
    const room = getRoomBySocket(socket.id)
    if (!room) {
      socket.emit('error', { message: 'Du är inte i ett rum.' })
      return
    }
    const result = startGame(room, socket.id)
    if (result.error) {
      socket.emit('error', { message: result.error })
      return
    }
    ensureTick(room, broadcastRoom)
    broadcastRoom(room)
  })

  socket.on(
    'game_action',
    (action: {
      type: string
      cardId?: string
      suit?: Suit
    }) => {
      const room = getRoomBySocket(socket.id)
      if (!room) {
        socket.emit('error', { message: 'Du är inte i ett rum.' })
        return
      }
      const result = dispatchGameAction(room, socket.id, action)
      if (result.error) {
        socket.emit('error', { message: result.error })
        return
      }
      ensureTick(room, broadcastRoom)
      broadcastRoom(room)
    },
  )

  socket.on('leave_room', () => {
    const room = getRoomBySocket(socket.id)
    const result = leaveRoom(socket.id)
    const roomToBroadcast = result.room ?? room
    if (roomToBroadcast) broadcastRoom(roomToBroadcast)
    socket.emit('state', null)
  })

  socket.on('disconnect', () => {
    const room = getRoomBySocket(socket.id)
    const result = leaveRoom(socket.id)
    const roomToBroadcast = result.room ?? room
    if (roomToBroadcast) broadcastRoom(roomToBroadcast)
  })
})

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`Gabond server listening on port ${PORT}`)
})
