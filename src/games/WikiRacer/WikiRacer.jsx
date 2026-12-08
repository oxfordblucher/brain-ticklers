import { useOutletContext } from "react-router"
import { useEffect, useState, useReducer, useTransition } from "react"
import { fetchArticles, fetchArticleHTML } from "./vvw-script"
import { GAMESTATES } from "../../../utils/utils.js"

export default function WikiRacer() {
  const { setHud } = useOutletContext()
  const [error, setError] = useState(null)
  const [pair, setPair] = useState({
    start: { title: "", thumb: "" },
    end: { title: "", thumb: "" }
  })
  const [content, setContent] = useState()
  const [gameState, setGameState] = useState({
    status: GAMESTATES.idle,
    history: [],
    target: "",
    mode: "clicks"
  })
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    const controller = new AbortController()
    fetchArticles({ signal: controller.signal })
      .then(setPair)
      .catch(err => { if (err.name !== 'AbortError') setError(err) })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    setHud({ stats: [
      { label: "Start", value: pair.start.title },
      { label: "Target", value: pair.end.title },
      (gameState.mode === "clicks") ? { label: "Clicks", value: Math.max(gameState.history.length - 1, 0) } : { label: "Time", value: 0 }
    ] })
  }, [gameState.history.length, pair.start.title, pair.end.title])

  const getNewPair = () => {
    setError(null);
    startTransition(async () => {
      try {
        const next = await fetchArticles()
        startTransition(() => setPair(next))
      } catch (err) {
        setError(err)
      }
    })
  }

  const getNext = (title) => {
    startTransition(async () => {
      try {
        const next = await fetchArticleHTML(title)
        if (!next.ok) throw new Error(`${next.err}`)
        startTransition(() => {
          setContent(next.html)
          setGameState(prev => ({ ...prev, history: [...prev.history, next.title] }))
        })
      } catch (err) {
        setError(err)
      }
    })
  }

  const startGame = () => {
    setGameState(prev => ({ ...prev, status: GAMESTATES.running }))
    getNext(pair.start.title)
  }

  const handleClick = (e) => {
    const link = e.target.closest("a[data-title]")
    if (!link || isPending) return
    if (link?.dataset.title === pair.end.title) {
      setGameState(prev => ({ ...prev, status: GAMESTATES.complete, history: [...prev.history, pair.end.title] }))
    }
    getNext(link.dataset.title)
  }

  return (
    <>
      {gameState.status !== GAMESTATES.idle ?
        <div className="reading-panel" dangerouslySetInnerHTML={{ __html: content }} onClick={(e) => handleClick(e)} /> :
        <div className="vvw-start">
          <article>
            <p>Start</p>
            <h3><span>{pair.start.title}</span></h3>
            {pair.start.thumb && <img src={pair.start.thumb} />}
          </article>
          <article>
            <p>End</p>
            <h3><span>{pair.end.title}</span></h3>
            {pair.end.thumb && <img src={pair.end.thumb} />}
          </article>
          <div className="vvw-start-btns">
            <button onClick={() => startGame()} disabled={isPending}>Play Now</button>
            <button onClick={() => getNewPair()} disabled={isPending}>Another Pair</button>
          </div>
        </div>
      }
      {gameState.status === GAMESTATES.complete && 
        <div className="modal">
          <div className="modal-body">
            <p>{gameState.history.at(-1) === pair.end.title ? `Congratulations, you got there in ${gameState.history.length - 1} steps.` : "Unfortunately, you didn't make it to the finish line."}</p>
            <div className="vvw-start-btns">
              <button onClick={() => startGame()} disabled={isPending}>Retry Current Pair</button>
              <button onClick={() => getNewPair()} disabled={isPending}>Play Another</button>
            </div>
          </div>
        </div>
      }
    </>
  )
}