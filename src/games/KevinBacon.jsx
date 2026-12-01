import { useEffect, useState } from "react"
import { useOutletContext } from "react-router"

export default function KevinBacon() {
  const { setHud } = useOutletContext()
  const [gameState, setGameState] = useState()

  useEffect(() => {
    setHud(gameState)
  }, [])

  return (
    <>Kevin Bacon</>
  )
}