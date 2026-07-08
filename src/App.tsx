import { useOnlineGame } from './hooks/useOnlineGame'
import { OnlineLobby } from './components/OnlineLobby'
import { WaitingRoom } from './components/WaitingRoom'
import { OnlineGameBoard } from './components/OnlineGameBoard'
import { OnlineRoundEndScreen } from './components/OnlineRoundEndScreen'
import { OnlineGameOverScreen } from './components/OnlineGameOverScreen'
import './App.css'

export default function App() {
  const {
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
  } = useOnlineGame()

  return (
    <div className={`app ${view?.lobbyStatus === 'playing' && view.isMyTurn ? 'app-my-turn' : ''}`}>
      <header className="app-header">
        <h1>Gabond</h1>
        <p className="tagline">104 kort · online · en spelare per enhet</p>
      </header>

      {!view && (
        <OnlineLobby
          connected={connected}
          error={error}
          onClearError={clearError}
          onCreate={createRoom}
          onJoin={joinRoom}
        />
      )}

      {view?.lobbyStatus === 'lobby' && (
        <WaitingRoom view={view} onStart={startGame} onLeave={leaveRoom} />
      )}

      {view?.lobbyStatus === 'playing' && (
        <OnlineGameBoard
          view={view}
          onPlayCard={playCard}
          onDraw={drawCard}
          onGabond={gabond}
          onSelectSuit={selectSuit}
          onCancelSuit={cancelSuit}
          onLeave={leaveRoom}
        />
      )}

      {view?.lobbyStatus === 'roundEnd' && (
        <OnlineRoundEndScreen view={view} onNextRound={nextRound} onLeave={leaveRoom} />
      )}

      {view?.lobbyStatus === 'gameOver' && (
        <OnlineGameOverScreen view={view} onNewGame={newGame} onLeave={leaveRoom} />
      )}
    </div>
  )
}
