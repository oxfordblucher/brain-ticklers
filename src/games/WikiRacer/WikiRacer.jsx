import { useOutletContext, useSearchParams } from "react-router"
import { useEffect, useState, useRef, useTransition } from "react"
import { fetchPair, fetchArticleHTML } from "./vvw-script"
import { GAMESTATES, encodeUrl, decodeUrl } from "../../../utils/utils.js"
import placeholder from "../../assets/puzzle-piece.webp"

export default function WikiRacer() {
  // Base game state and HUD for when game hasn't begun yet.
  const baseState = {
    status: GAMESTATES.idle,
    history: [],
    mode: "clicks"
  }
  const baseHud = {
    stats: [
      { label: "Start", value: "" },
      { label: "Target", value: "" },
      { label: "Clicks", value: "" }
    ]
  }

  // React helpers for pulling data from props, query params, etc.
  const { setHud, setControls } = useOutletContext()
  const [searchParams, setSearchParams] = useSearchParams()
  const panelRef = useRef()
  const [isPending, startTransition] = useTransition()

  // This is where the default states are actually initiated
  const [error, setError] = useState(null)
  const [pair, setPair] = useState(null)
  const [content, setContent] = useState(null)
  const [gameState, setGameState] = useState(baseState)
  const [notice, setNotice] = useState(null)

  // Helper func: fetches article content and updates interface accordingly
  const getNext = (title, target = pair.end.title) => {
    startTransition(async () => {
      try {
        const next = await fetchArticleHTML(title)
        if (!next.ok) throw new Error(`${next.err}`)
        startTransition(() => {
          setContent(next.html)
          setGameState(prev => ({ ...prev, history: [...prev.history, next.title], status: (next.title === pair.end.title) ? GAMESTATES.complete : GAMESTATES.running }))
        })
      } catch (err) {
        console.log(err)
        setError(err)
      }
    })
  }

  // Helper func: resets game state and interface to base
  const resetState = (full = false) => {
    setHud(baseHud)
    setContent(null)
    setError(null)
    if (full) setGameState(baseState)
  }

  // Intercepts clicks within the game interface
  const handlePanelClick = (e) => {
    const link = e.target.closest("a[data-title]")
    if (!link || isPending) return
    getNext(link.dataset.title)
  }

  const getNewPair = () => {
    resetState(true)
    startTransition(async () => {
      try {
        const next = await fetchPair()
        startTransition(() => setPair(next))
      } catch (err) {
        setError(err)
      }
    })
  }

  const startGame = async (newPair = false) => {
    resetState()
    let current = pair
    if (newPair) {
      try {
        current = await fetchPair()
        setPair(current)
      } catch (err) {
        setError(err)
        return
      }
    }
    setGameState(prev => ({ ...prev, history: [], status: GAMESTATES.running }))
    getNext(current.start.title, current.end.title)
  }

  // Populates game parameters on mount.
  useEffect(() => {
    let titles = null
    setHud(baseHud)

    // Attempts to fetch article titles from query string
    const pairQuery = searchParams.get("pair")
    if (pairQuery) {
      try {
        const decoded = decodeUrl(pairQuery)
        console.log(decoded)
        if (!Array.isArray(decoded) || decoded.length < 2) throw new Error()
        titles = decoded.slice(0, 2)
      } catch (err) {
        setNotice("That URL unfortunately didn't work so we fetched another pair.")
      }
    }

    // Fetches the metadata for the titles provided or falls back to a randomly generated pair
    const controller = new AbortController()
    fetchPair(titles, { signal: controller.signal })
      .then((res) => {
        setPair(res)
        const encoded = encodeUrl([res.start?.title, res.end?.title])
        console.log("res", res)
        console.log("encoded", encoded)
        console.log("decoded", decodeUrl(encoded))
      })
      .catch(err => { if (err.name !== 'AbortError') setError(err) })

    return () => {
      controller.abort()
      setControls({})
    }
  }, [])

  // While game loop is active, the HUD tracks relevant game data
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

  useEffect(() => {
    panelRef.current?.scrollTo(0, 0)
  }, [content])

  useEffect(() => {
    console.log(pair, gameState)
    setControls({
      show: gameState.status === GAMESTATES.running,
      reset: pair && (!isPending) && gameState.status === GAMESTATES.running ? () => startGame() : null,
      resign: gameState.status === GAMESTATES.running && !isPending ? () => resetState(true) : null
    })
  }, [pair, gameState.status, isPending])

  return (
    <>
      {gameState.status !== GAMESTATES.idle ?
        <div ref={panelRef} className="reading-panel overflow-y">
          <div className="reading-panel-inner">
            <h1 className="my-0">{gameState.history.at(-1)}</h1>
            <div dangerouslySetInnerHTML={{ __html: content }} onClick={(e) => handlePanelClick(e)} />
          </div>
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
            <button className="tile" onClick={() => startGame()} disabled={isPending || !pair}>Play Now</button>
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
              <button className="tile" onClick={() => startGame(true)} disabled={isPending}>Play Another</button>
            </div>
          </div>
        </div>
      }
    </>
  )
}