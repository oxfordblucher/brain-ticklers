import { useOutletContext } from "react-router"
import { useEffect, useState, useRef, useTransition } from "react"
import { fetchArticles, fetchArticleHTML } from "./vvw-script"
import { GAMESTATES } from "../../../utils/utils.js"
import placeholder from "../../assets/puzzle-piece.webp"

export default function WikiRacer() {
  const { setHud } = useOutletContext()
  const panelRef = useRef()
  const [error, setError] = useState(null)
  const [pair, setPair] = useState({
    start: { title: "", thumb: null },
    end: { title: "", thumb: null }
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
    setHud({ stats: [{ label: "Start", value: "" }, { label: "Target", value: "" }] })
    const controller = new AbortController()
    fetchArticles({ signal: controller.signal })
      .then(setPair)
      .catch(err => { if (err.name !== 'AbortError') setError(err) })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (gameState.status !== GAMESTATES.running) return
    setHud({
      stats: [
        { label: "Start", value: pair.start.title },
        { label: "Target", value: pair.end.title },
        (gameState.mode === "clicks") ? { label: "Clicks", value: Math.max(gameState.history.length - 1, 0) } : { label: "Time", value: 0 }
      ]
    })
  }, [gameState.history.length, gameState.status, pair.start.title, pair.end.title])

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
          setGameState(prev => ({ ...prev, history: [...prev.history, next.title], status: (next.title === pair.end.title) ? GAMESTATES.complete : GAMESTATES.running }))
        })
      } catch (err) {
        setError(err)
      }
    })
  }

  const startGame = () => {
    setError(null)
    setGameState(prev => ({ ...prev, status: GAMESTATES.running }))
    getNext(pair.start.title)
  }

  const handleClick = (e) => {
    const link = e.target.closest("a[data-title]")
    if (!link || isPending) return
    getNext(link.dataset.title)
  }

  return (
    <>
      {gameState.status !== GAMESTATES.idle ?
        <div ref={panelRef} className="reading-panel overflow-y">
          <div className="reading-panel-inner" dangerouslySetInnerHTML={{ __html: content }} onClick={(e) => handleClick(e)} />
        </div> :
        <div className="vvw-start">
          <article>
            <p>Start</p>
            <h3><span>{pair.start.title}</span></h3>
            <div data-str={!pair.start.thumb ? pair.start.title[0] : undefined}>
              <img alt=""  src={pair.start.thumb ?? placeholder} />
            </div>
          </article>
          <article>
            <p>End</p>
            <h3><span>{pair.end.title}</span></h3>
            <div data-str={!pair.end.thumb ? pair.end.title[0] : undefined}>
              <img alt=""  src={pair.end.thumb ?? placeholder} />
            </div>
          </article>
          <div className="btn-row">
            <button onClick={() => startGame()} disabled={isPending}>Play Now</button>
            <button onClick={() => getNewPair()} disabled={isPending}>Another Pair</button>
          </div>
        </div>
      }
      {gameState.status === GAMESTATES.complete &&
        <div className="modal">
          <div className="modal-body">
            <p>{gameState.history.at(-1) === pair.end.title ? `Congratulations, you got there in ${gameState.history.length - 1} steps.` : "Unfortunately, you didn't make it to the finish line."}</p>
            <div className="btn-row">
              <button onClick={() => startGame()} disabled={isPending}>Retry Current Pair</button>
              <button onClick={() => getNewPair()} disabled={isPending}>Play Another</button>
            </div>
          </div>
        </div>
      }
    </>
  )
}