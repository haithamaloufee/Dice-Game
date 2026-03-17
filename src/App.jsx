import { useEffect, useRef, useState } from "react"
import { nanoid } from "nanoid"
import Confetti from "react-confetti"
import Die from "./Die"

const GAME_TIME = 60

function generateNewDice() {
  return new Array(10)
    .fill(0)
    .map(() => ({
      value: Math.ceil(Math.random() * 6),
      id: nanoid(),
      isHeld: false
    }))
}

function formatTime(timeLeft) {
  const minutes = String(Math.floor(timeLeft / 60)).padStart(2, "0")
  const seconds = String(timeLeft % 60).padStart(2, "0")

  return `${minutes}:${seconds}`
}

export default function App() {
  const [die, setDie] = useState(() => generateNewDice())
  const [musicOn, setMusicOn] = useState(false)
  const [timeLeft, setTimeLeft] = useState(GAME_TIME)

  const btnRef = useRef(null)
  const musicRef = useRef(null)

  const gameWon =
    die.every(d => d.isHeld) && die.every(d => d.value === die[0].value)

  const gameLost = timeLeft === 0 && !gameWon

  useEffect(() => {
    if (gameWon || gameLost) {
      btnRef.current?.focus()
    }
  }, [gameWon, gameLost])

  useEffect(() => {
    if (gameWon || gameLost) {
      return
    }

    const timerId = window.setInterval(() => {
      setTimeLeft(oldTime => (oldTime > 0 ? oldTime - 1 : 0))
    }, 1000)

    return () => window.clearInterval(timerId)
  }, [gameWon, gameLost])

  useEffect(() => {
    if (!musicRef.current) return

    if (musicOn) {
      musicRef.current.volume = 0.25
      musicRef.current.play().catch(() => {
        setMusicOn(false)
      })
    } else {
      musicRef.current.pause()
      musicRef.current.currentTime = 0
    }
  }, [musicOn])

  function startNewGame() {
    setDie(generateNewDice())
    setTimeLeft(GAME_TIME)
  }

  function rollDice() {
    if (gameWon || gameLost) {
      startNewGame()
      return
    }

    setDie(old =>
      old.map(die =>
        die.isHeld ? die : { ...die, value: Math.ceil(Math.random() * 6) }
      )
    )
  }

  function toggleHeld(id) {
    if (gameLost) {
      return
    }

    setDie(old =>
      old.map(die => (die.id === id ? { ...die, isHeld: !die.isHeld } : die))
    )
  }

  const diceComponent = die.map(die => (
    <Die
      key={die.id}
      id={die.id}
      value={die.value}
      isHeld={die.isHeld}
      toggleHeld={toggleHeld}
    />
  ))

  return (
    <>
      <main>
        <audio ref={musicRef} src="/music.mp3" loop />
        {gameWon && <Confetti />}

        <div className="title">
          <div className="title-header">
            <img src="/logo.png" style={{ width: "45px" }} alt="logo" />
            <h1 className="title">Tenzies</h1>
          </div>
          <p className="instructions">
            Roll until all dice are the same. Click each die to freeze it at
            its current value between rolls.
          </p>
          <p className={`timer ${timeLeft <= 10 && !gameWon ? "danger" : ""}`}>
            Time Left: {formatTime(timeLeft)}
          </p>
          <p className="game-status">
            {gameWon
              ? "You won the game!"
              : gameLost
                ? "Time is up! You lost the game."
                : "You have one minute to finish the game."}
          </p>
        </div>

        <div className="dice-container">{diceComponent}</div>

        <button ref={btnRef} className="roll" onClick={rollDice}>
          {gameWon || gameLost ? "New Game" : "Roll"}
        </button>
      </main>

      <button
        className="roll music-toggle"
        onClick={() => setMusicOn(on => !on)}
        style={{ marginBottom: "12px" }}
      >
        {musicOn ? "Music On" : "Music Off"}
      </button>
    </>
  )
}
