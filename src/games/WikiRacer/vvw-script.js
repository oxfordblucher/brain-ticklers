import targetArticles from "./filteredList.json"
import { safeFetch, NAMESPACES } from "../../../utils/utils.js"

const header = {
  "API-User-Agent": "APIDataRetriever/1.0 (cxf26@proton.me)"
}
export const fetchArticleMeta = async (titles, limit = 1) => {
  const url = "https://en.wikipedia.org/w/api.php"
  const params = {
    origin: "*",
    action: "query",
    format: "json",
    formatversion: "2",
    prop: "pageimages",
    piprop: "thumbnail",
    pithumbsize: "250"
  }

  if (titles) {
    params.titles = Array.isArray(titles) ? titles.join("|") : titles
  } else {
    params.generator = "random"
    params.grnnamespace = "0"
    params.grnlimit = limit
    params.grnfilterredir = "nonredirects"
    params.grnminsize = 20000
  }

  const res = await safeFetch(url, params, { headers: header })
  if (!res.ok) {
    return res
  }
  if (res.data.error) throw new Error(`Wikimedia Action API error: ${res.data.error}`)
  const pages = res.data.query?.pages || []

  if (!pages.length) throw new Error('No articles found')
  return pages
}

export const fetchPair = async (titles = null, challenge = false) => {
  let res

  if (titles && titles.length >= 2) {
    res = await fetchArticleMeta([titles[0], titles[1]])
  } else {
    if (!challenge && targetArticles?.length) {
      res = await fetchArticleMeta(null)
    } else {
      res = await fetchArticleMeta(null, 2)
    }
  }

  const toCard = p => ({ title: p.title, thumb: p.thumbnail?.source ?? null })

  return {
    start: toCard(res[0]),
    end: res[1] ? toCard(res[1]) : {title: targetArticles[Math.floor(Math.random() * targetArticles.length)]}
  }
}

export const fetchArticleHTML = async (title, challenge = false) => {
  const JUNK = new Set(["References", "Notes", "Citations", "Footnotes", "Sources", "Bibliography", "Further_reading", "External_links"])

  let url = `https://en.wikipedia.org/w/rest.php/v1/page/${encodeURIComponent(title)}/html`
  try {
    const res = await safeFetch(url, null, { parse: "text", headers: header })
    if (!res.ok) return res
    const html = new DOMParser().parseFromString(res.data, 'text/html')

    html.querySelectorAll("sup.mw-ref, .mw-references-wrap, .mw-empty-elt, .navbox, .metadata, style, link").forEach((el) => el.remove())
    html.querySelectorAll("h2[id]").forEach(h => {
      if (JUNK.has(h.id)) h.closest("section")?.remove()
    })
    html.querySelectorAll("[style]").forEach(el => {
      if (el.style.display === "none") {
        el.remove()
      } else {
        if (!el.style.width) el.removeAttribute('style')
      }
    })
    html.querySelectorAll("table").forEach(t => {
      if (!t.classList.contains("floatright") && !t.classList.contains("infobox") && !t.classList.contains("sidebar")) {
        const wrapper = html.createElement("div")
        wrapper.className = "overflow-x"
        t.before(wrapper)
        wrapper.append(t)
      }
    })
    html.querySelectorAll("a").forEach(a => {
      const href = a.getAttribute("href") ?? ""
      const aTitle = a.getAttribute("title") ?? null
      const prefix = (aTitle?.includes(":")) ? aTitle.split(":")[0].replaceAll(" ", "_").toLowerCase() : ""
      const isArticle = aTitle && a.getAttribute("rel") === "mw:WikiLink" && href.startsWith("./") && !a.classList.contains("new") && !NAMESPACES.has(prefix)

      if (isArticle) {
        a.dataset.title = aTitle
      } else {
        a.setAttribute("aria-disabled", true)
      }
      a.removeAttribute("href")
    })

    return { ok: true, title: html.title, html: html.body.innerHTML }
  } catch (err) {
    return { ok: false, err: err }
  }
}