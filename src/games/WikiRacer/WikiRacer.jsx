import { useOutletContext, useSearchParams } from "react-router"
import { useEffect, useState, useRef, useTransition } from "react"
import { fetchPair, fetchArticleHTML } from "./vvw-script"
import { GAMESTATES, encodeString, decodeString } from "../../../utils/utils.js"
import placeholder from "../../assets/puzzle-piece.webp"

export default function WikiRacer() {
  const { setHud } = useOutletContext()
  const panelRef = useRef()
  const [error, setError] = useState(null)
  const [pair, setPair] = useState(null)
  const [content, setContent] = useState(null)
  const [gameState, setGameState] = useState({
    status: GAMESTATES.idle,
    history: [],
    mode: "clicks"
  })
  const [isPending, startTransition] = useTransition()
  const [searchParams, setSearchParams] = useSearchParams()

  useEffect(() => {
    setHud({ stats: [{ label: "Start", value: "" }, { label: "Target", value: "" }] })
    try {
      const decoded = decodeString(searchParams.get("pair"))
      if (decoded && decoded.length < 2) throw new Error('Invalid query string')
      setPair({
        start: {title: decoded[0]},
        end: {title: decoded[1]}
      })
      return
    } catch (err) {
      console.log(err)
    }

    const controller = new AbortController()
    fetchPair({ signal: controller.signal })
      .then((res) => {
        setPair(res)
        console.log(res)
        const encoded = encodeString(res)
        console.log(`encoded: ${encoded}`)
        console.log(`decoded: ${decodeString(encoded)}`)
      })
      .catch(err => { if (err.name !== 'AbortError') setError(err); console.log(err) })

    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (gameState.status !== GAMESTATES.running) return
    setHud({
      stats: [
        { label: "Start", value: pair?.start.title },
        { label: "Target", value: pair?.end.title },
        (gameState.mode === "clicks") ? { label: "Clicks", value: Math.max(gameState.history.length - 1, 0) } : { label: "Time", value: 0 }
      ]
    })
  }, [gameState.history.length, gameState.status, pair?.start.title, pair?.end.title])

  const getNewPair = () => {
    setError(null);
    startTransition(async () => {
      try {
        const next = await fetchPair()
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
          panelRef.current.scrollTop = 0
          setGameState(prev => ({ ...prev, history: [...prev.history, next.title], status: (next.title === pair.end.title) ? GAMESTATES.complete : GAMESTATES.running }))
        })
      } catch (err) {
        console.log(err)
        setError(err)
      }
    })
  }

  const startGame = () => {
    setError(null)
    setGameState(prev => ({ ...prev, history: [], status: GAMESTATES.running }))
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
            <h3><span>{pair?.start.title}</span></h3>
            <div data-str={pair && !pair.start.thumb ? pair.start.title[0] : undefined}>
              <img alt="" src={pair?.start.thumb || placeholder} />
            </div>
          </article>
          <article>
            <p>End</p>
            <h3><span>{pair?.end.title}</span></h3>
            <div data-str={pair && !pair.end.thumb ? pair.end.title[0] : undefined}>
              <img alt="" src={pair?.end.thumb || placeholder} />
            </div>
          </article>
          <div className="btn-row">
            <button className="tile" onClick={() => startGame()} disabled={isPending}>Play Now</button>
            <button className="tile" onClick={() => getNewPair()} disabled={isPending}>Another Pair</button>
          </div>
        </div>
      }
      {gameState.status === GAMESTATES.complete &&
        <div className="modal">
          <div className="modal-body">
            <p>{gameState.history.at(-1) === pair.end.title ? `Congratulations, you got there in ${gameState.history.length - 1} steps.` : "Unfortunately, you didn't make it to the finish line."}</p>
            <div className="btn-row">
              <button className="tile" onClick={() => startGame()} disabled={isPending}>Retry Current Pair</button>
              <button className="tile" onClick={() => getNewPair()} disabled={isPending}>Play Another</button>
            </div>
          </div>
        </div>
      }
    </>
  )
}