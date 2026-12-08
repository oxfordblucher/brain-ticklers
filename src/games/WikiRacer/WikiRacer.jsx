import { useOutletContext } from "react-router"
import { useEffect, useState, useReducer, useTransition } from "react"
import { fetchArticles, fetchArticleHTML } from "./vvw-script"

export default function WikiRacer() {
  const { setHud } = useOutletContext()
  const [error, setError] = useState(null)
  const [pair, setPair] = useState({
    start: { title: "", thumb: "" },
    end: { title: "", thumb: "" }
  })
  const [content, setContent] = useState()
  const [gameState, setGameState] = useState({
    active: false,
    history: [],
    target: "",
    mode: "clicks"
  })
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    setHud({ game: "Veni Vidi Wiki" })
    const controller = new AbortController()
    fetchArticles({ signal: controller.signal })
      .then(setPair)
      .catch(err => { if (err.name !== 'AbortError') setError(err) })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    setHud({ game: "Veni Vidi Wiki", status: gameState.active ? "playing" : "inactive", stats: [
      { label: "Target", value: pair.end.title },
      { label: "Clicks", value: Math.max(gameState.history.length - 1, 0) }
    ] })
  }, [gameState.active, gameState.history.length, pair.end.title])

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
    setGameState(prev => ({ ...prev, active: true }))
    getNext(pair.start.title)
  }

  const handleClick = (e) => {
    const link = e.target.closest("a[data-title]")
    if (!link || isPending) return
    if (link?.dataset.title === pair.end.title) 
    getNext(link.dataset.title)
  }

  return (
    <>
      {gameState.active ?
        <div className="reading-panel" dangerouslySetInnerHTML={{ __html: content }} onClick={(e) => handleClick(e)} /> :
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
            <button onClick={() => startGame()} disabled={isPending}>Play Now</button>
            <button onClick={() => getNewPair()} disabled={isPending}>Another Pair</button>
          </div>
        </div>
      }
    </>
  )
}