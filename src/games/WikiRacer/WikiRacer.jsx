import { useOutletContext } from "react-router"
import { useEffect, useState } from "react"

export default function WikiRacer() {
  const { setHud } = useOutletContext()
  const [pair, setPair] = useState({
    start: "",
    end: ""
  })
  const [gameState, setGameState] = useState({
    active: false,
    history: [],
    target: "",
    mode: "clicks"
  })

  const fetchArticles = async () => {
    let url = "https://en.wikipedia.org/w/api.php"
    const params = {
      action: "query",
      format: "json",
      formatversion: "2",
      generator: "random",
      grnnamespace: "0",
      grnlimit: "2",
      grnfilterredir: "nonredirects",
      grnminsize: "15000",
      prop: "pageimages",
      piprop: "thumbnail",
      pilimit: "max",
      pithumbsize: "330"
    }
    url = url + "?origin=*"

    Object.keys(params).forEach((key) => {
      url += `&${key}=${params[key]}`
    })

    try {
      const res = await fetch(url)
      if (!res.ok) {
        throw new Error(`HTTP error: ${res.status}`)
      }
      const data = await res.json()
      const articles = data['query']['pages'] || []
      
      setPair({
        start: {title: articles[0].title, thumbnail: articles[0].thumbnail.source ?? ''},
        end: {title: articles[1].title, thumbnail: articles[1].thumbnail.source ?? ''}
      })
    } catch (err) {

    }
  }

  useEffect(() => {
    fetchArticles()
  }, [])

  return (
    <>
      {gameState.active ? 
        <div></div> : 
        <div className="vvw-start">
          <article>
            <p>Start</p>
            <h2>{pair.start.title}</h2>
            {pair.start.thumbnail && <img src={pair.start.thumbnail} />}
          </article>
          <article>
            <p>End</p>
            <h2>{pair.end.title}</h2>
            {pair.end.thumbnail && <img src={pair.end.thumbnail} />}
          </article>
          <div className="vvw-start-btns">
            <button>Play Now</button>
            <button>Another Pair</button>
          </div>
        </div>
      }
    </>
  )
}