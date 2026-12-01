import { useOutletContext } from "react-router"
import { useEffect, useState } from "react"

export default function WikiRacer() {
  const { setHud } = useOutletContext()
  const [gameState, setGameState] = useState({
    history: [],
    target: "",
    mode: "clicks"
  })

  useEffect(() => {
    setHud(gameState)
  }, [])

  return (
    <>WikiRacer</>
  )
}