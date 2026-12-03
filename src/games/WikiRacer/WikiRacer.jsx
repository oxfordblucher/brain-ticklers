import { useOutletContext } from "react-router"
import { useEffect, useState, useCallback, useTransition } from "react"
import { fetchArticles } from "./vvw-script"

export default function WikiRacer() {
  const { setHud } = useOutletContext()
  const [error, setError] = useState(null)
  const [pair, setPair] = useState({
    start: {title: "", thumb: ""},
    end: {title: "", thumb: ""}
  })
  const [gameState, setGameState] = useState({
    active: false,
    history: [],
    target: "",
    mode: "clicks"
  })
  const startGame = () => {
    
  }
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    const controller = new AbortController()
    fetchArticles({ signal: controller.signal })
      .then(setPair)
      .catch(err => {if (err.name !== 'AbortError') setError(err)})
    return () => controller.abort()
  }, [])

  const getNewPair = () => {
    setError(null);
    startTransition(async () => {
      try {
        const next = await fetchArticles();
        startTransition(() => setPair(next))
      } catch(err) {
        setError(err)
      }
    })
  }

  return (
    <>
      {gameState.active ? 
        <div></div> : 
        <div className="vvw-start">
          <article>
            <p>Start</p>
            <h2>{pair.start.title}</h2>
            {pair.start.thumb && <img src={pair.start.thumb} />}
          </article>
          <article>
            <p>End</p>
            <h2>{pair.end.title}</h2>
            {pair.end.thumb && <img src={pair.end.thumb} />}
          </article>
          <div className="vvw-start-btns">
            <button onClick={startGame} disabled={isPending}>Play Now</button>
            <button onClick={() => getNewPair()} disabled={isPending}>Another Pair</button>
          </div>
        </div>
      }
    </>
  )
}