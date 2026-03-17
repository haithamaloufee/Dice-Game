import {useEffect, useRef, useState} from "react"
import Die from "./Die"
import { nanoid } from 'nanoid';
import Confetti from 'react-confetti'
export default function App() {
  
  const [die , setDie] = useState(()=>generateNewDice())

  const [musicOn, setMusicOn] = useState(false)

  const diceComponent = die.map(die => (
  <Die 
    key={die.id}
    id ={die.id}
    value={die.value}
    isHeld = {die.isHeld}
    toggleHeld = {toggleHeld}
  />
))

  const gameWon =
    die.every(d => d.isHeld) && die.every(d => d.value === die[0].value)

  const btnRef = useRef(null)

  const musicRef = useRef(null)

  useEffect(()=>{
    if(gameWon){
      btnRef.current.focus()
    }
  },[gameWon])

  useEffect(() => {
    if (!musicRef.current) return

    if (musicOn) {
      musicRef.current.volume = 0.25 
      musicRef.current.play().catch(() => {
      })
    } else {
      musicRef.current.pause()
    }
  }, [musicOn])



  function generateNewDice() {
  return new Array(10)
    .fill(0)
    .map(() => ({
      value: Math.ceil(Math.random() * 6),
      id: nanoid(),
      isHeld: false
    }))
  }
  
  function rollDice(){
    if(!gameWon){
      setDie(old=>old.map(die=> die.isHeld?die : {...die , value:Math.ceil(Math.random()*6)}))
    } else{
      setDie(generateNewDice())
    }

  }

  function toggleHeld(id){
    setDie((old)=>old.map(die=>die.id === id ? {...die , isHeld:!die.isHeld }: die))
  }
  

  return (
    <>
    <main>
      <audio ref={musicRef} src="/music.mp3" loop />
      {gameWon && <Confetti />}
      <div className="title"> 
        <div className="title-header">
            <img src="/logo.png" style={{width: "45px"}} alt="logo" />
            <h1 className="title">Tenzies</h1>
          </div> 
            <p className="instructions">Roll until all dice are the same. Click each die to freeze it at its current value between rolls.</p>
      </div>
      
      <div className="dice-container">
        {diceComponent}

      </div>
      <button ref={btnRef} className="roll" onClick={rollDice}>{gameWon? "New Game" : "Roll"}</button>
    </main>
    <button
        className="roll"
        onClick={() => setMusicOn(on => !on)}
        style={{ marginBottom: "12px" }}
      >
        {musicOn ? "ðŸ”Š Music On" : "ðŸ”‡ Music Off"}
      </button>
      </>
    
  )
}
