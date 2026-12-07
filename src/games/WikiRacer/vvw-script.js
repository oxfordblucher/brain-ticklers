// import targetArticles from "./targetArticles.json" 

export const fetchStart = async () => {
  const url = "https://en.wikipedia.org/w/api.php"
  const params = {
    origin: "*",
    action: "query",
    format: "json",
    formatversion: "2",
    generator: "random",
    grnnamespace: "0",
    grnlimit: "1",
    grnfilterredir: "nonredirects",
    grnminsize: "15000",
    prop: "pageimages|categories",
    piprop: "thumbnail",
    pithumbsize: "330",
    clshow: "!hidden"
  }

  try {
    const searchParams = new URLSearchParams(params)
    const res = await fetch(`${url}?${searchParams}`)
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${await res.text()}`)
    }
    const data = await res.json()
    if (data.error) {
      throw new Error(data.error.info)
    }
    return {success: true, data: data}
  } catch (err) {
    return {success: false, error: err}
  }
}

export const fetchTarget = () => {
  const max = targetArticles.length
  const rand = Math.floor(Math.random() * max)
  return targetArticles[rand]
}

export const fetchArticles = async () => {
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
    pithumbsize: "330",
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
    if (data.error) {
      throw new Error(data.error.info)
    }
    const articles = data['query']['pages'] || []
    
    const toCard = p => ({ title: p.title, thumb: p.thumbnail?.source ?? null})

    return {
      start: toCard(articles[0]),
      end: toCard(articles[1])
    }
  } catch (err) {
    return {
      success: false,
      error: err
    }
  }
}

export const fetchArticleHTML = async (title) => {
  let url = `https://wikipedia.org/w/rest.php/v1/page/${encodeURIComponent(title)}/html`
  const res = await fetch(url, {
    headers: {
      "Api-User-Agent": "Veni Vidi Wiki/1.0 (https://oxfordblucher.github.io)"
    }
  })
  const html = await res.text()
  return html
}