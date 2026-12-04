import { writeFile, readFile, rename } from 'node:fs/promises'
import { setTimeout as sleep } from 'node:timers/promises'
import { safeFetch } from '../../../utils/utils.js'
import { fileURLToPath } from 'node:url'

const BLOCKED = new Set(['main_page', 'sex', '.xxx', 'rule_34', 'sexual_intercourse', 'human_penis', '.xyz'])
const NAMESPACES = new Set(['talk', 'user', 'user_talk', 'project', 'wikipedia', 'project_talk', 'wikipedia_talk', 'file', 'file_talk', 'mediawiki', 'mediawiki_talk', 'template', 'template_talk', 'help', 'help_talk', 'category', 'category_talk', 'portal', 'portal_talk', 'draft', 'draft_talk', 'mos_talk', 'timedtext', 'timedtext_talk', 'module', 'module_talk', 'event', 'event_talk', 'media', 'special', 'wp', 'wt', 'image', 'image_talk', 'tm'])
const TITLE_STARTS = new Set(['list', 'lists'])
const ACTION_PARAMS = {
  action: 'query',
  format: 'json',
  formatversion: '2',
}
const ilPath = new URL("../../../public/initialList.json", import.meta.url)
const flPath = new URL("../../../public/filteredList.json", import.meta.url)
const endPath = new URL("../../../public/targetArticles.json", import.meta.url)

const keep = (title) => {
  if (BLOCKED.has(title.toLowerCase())) return false
  if (title.indexOf(":") !== -1 && NAMESPACES.has(title.split(":")[0].toLowerCase())) return false
  if (TITLE_STARTS.has(title.split("_")[0].toLowerCase())) return false
  return true
}

const chunk = (arr, size) => {
  const chunk = []
  for (let i = 0; i < arr.length; i += size) {
    chunk.push(arr.slice(i, i + size))
  }
  return chunk
}

const fetchPopularList = async () => {
  const today = new Date()
  let month = today.getMonth() || 12
  let year = (today.getMonth()) ? today.getFullYear() : today.getFullYear() - 1

  while (true) {
    const url = `https://wikimedia.org/api/rest_v1/metrics/pageviews/top/en.wikipedia.org/desktop/${year}/${String(month).padStart(2, 0)}/all-days`
    const res = await safeFetch(url, null, false)
    if (res.ok) {
      const data = await res.json()
      const rawList = data.items[0].articles
      return rawList.filter((x) => keep(x.article)).map((x) => x.article)
    } else {
      if (res.status === 404) {
        if (month > 1) {
          month--
        } else {
          year--
          month = 12
        }
        continue
      } else {
        throw new Error(`HTTP ${res.status}: ${res.message}`)
      }
    }
  }
}

const filterList = async (titles) => {
  const finalList = []
  const url = "https://en.wikipedia.org/w/api.php"
  const params = {
    ...ACTION_PARAMS,
    prop: "linkshere",
    lhprop: "pageid",
    lhlimit: "99",
    lhshow: "!redirect"
  }

  for (const title of titles) {
    const searchParams = new URLSearchParams({...params, titles: title})
    const res = await safeFetch(url, searchParams, false)
    const data = await res.json()
    console.log(data)
    if (data.continue) {
      finalList.push(data.query.pages[0].title)
    }
    await sleep(500)
  }

  return finalList
}

const fetchThumbnails = async (titles) => {
  const finalList = new Map()
  const url = "https://en.wikipedia.org/w/api.php"
  const params = {
    ...ACTION_PARAMS,
    redirects: '1',
    prop: "pageimages",
    piprop: "thumbnail",
    pilimit: "max",
    pithumbsize: "330"
  }

  for (const batch of chunk(titles, 50)) {
    const searchParams = new URLSearchParams({ ...params, titles: batch.join("|") })
    const res = await safeFetch(url, searchParams, false)
    const data = await res.json()

    for (const page of data.query?.pages || []) {
      finalList.set(page.title, {
        thumbnail: page.thumbnail?.source || '',
        type: page.pageprops?.wikibase_item
      })
      await sleep(500)
    }
  }

  return Array.from(finalList)
}

const cached = async (filepath, compute) => {
  try {
    return JSON.parse(await readFile(filepath, 'utf8'))
  } catch (err) {
    const res = await compute()
    await writeFile(`${filepath}.tmp`, JSON.stringify(res, null, 2))
    await rename(`${filepath}.tmp`, filepath)
    return res
  }
}

const top1000 = await cached(fileURLToPath(ilPath), () => fetchPopularList())
const filtered = await cached(fileURLToPath(flPath), () => filterList(top1000))
// await cached(endPath, () => fetchThumbnails())