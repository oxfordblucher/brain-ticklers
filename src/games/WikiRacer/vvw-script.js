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