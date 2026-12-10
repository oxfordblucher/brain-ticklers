// import targetArticles from "./targetArticles.json"
import { safeFetch, NAMESPACES } from "../../../utils/utils.js"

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
    grnminsize: "20000",
    prop: "pageimages|pageprops",
    piprop: "thumbnail",
    pithumbsize: "250",
    ppprop: "wikibase_item"
  }

  try {
    const res = await safeFetch(url, params)
    if (!res.ok) {
      return res
    }
    if (res.data.error) {
      return { ok: false, status: res.status ?? null, message: res.data.error.info }
    }
    const start = res.data.query?.pages?.[0]
    if (!start) return { ok: false, status: null, message: "No page in response" }
    return { ok: true, data: start }
  } catch (err) {
    return { success: false, error: err }
  }
}

export const fetchTarget = async () => {
  // if (targetArticles && targetArticles?.length) {
  //   const rand = Math.floor(Math.random() * targetArticles.length)
  //   return { ok: true, data: targetArticles[rand] }
  // }
  return fetchStart()
}

export const fetchArticles = async () => {
  try {
    const start = await fetchStart()
    const end = await fetchTarget()

    console.log(start)
    console.log(end)

    const toCard = p => ({ title: p.title, thumb: p.thumbnail?.source ?? null })

    return {
      start: toCard(start.data),
      end: toCard(end.data)
    }
  } catch (err) {
    return {
      success: false,
      error: err
    }
  }
}

export const fetchArticleHTML = async (title) => {
  const JUNK = new Set(["References", "Notes", "Citations", "Footnotes", "Sources", "Bibliography", "Further_reading", "External_links"])

  let url = `https://en.wikipedia.org/w/rest.php/v1/page/${encodeURIComponent(title)}/html`
  try {
    const res = await safeFetch(url, null, { parse: "text" })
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
        wrapper.className = "table-wrapper"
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