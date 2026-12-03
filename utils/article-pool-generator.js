import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'

const BLOCKED = new Set(['main_page', '.xxx', 'rule_34', 'sexual_intercourse', 'human_penis'])
const NAMESPACES = new Set(['talk', 'user', 'user_talk', 'project', 'wikipedia', 'project_talk', 'wikipedia_talk', 'file', 'file_talk', 'mediawiki', 'mediawiki_talk', 'template', 'template_talk', 'help', 'help_talk', 'category', 'category_talk', 'portal', 'portal_talk', 'draft', 'draft_talk', 'mos_talk', 'timedtext', 'timedtext_talk', 'module', 'module_talk', 'event', 'event_talk', 'media', 'special', 'wp', 'wt', 'image', 'image_talk', 'tm'])

const keep = (title) => {
  if (BLOCKED.has(title.toLowerCase())) return false
  if (title.indexOf(":") !== -1 && NAMESPACES.has(title.split(":")[0].toLowerCase())) return false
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
    const res = await fetch(url)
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
        throw new Error(`HTTP ${res.status}: ${await res.text()}`)
      }
    }
  }
}

const fetchThumbnails = async (titles) => {
  const finalList = new Map()
  let url = "https://en.wikipedia.org/w/api.php"
  const params = {
    action: 'query',
    format: 'json',
    formatversion: '2',
    redirects: '1',
    prop: "pageimages",
    piprop: "thumbnail",
    pilimit: "max",
    pithumbsize: "330",
    pilicense: "any"
  }

  for (const batch of chunk(titles, 50)) {
    const cParams = new URLSearchParams({ ...params, titles: batch.join("|") })

    for (let i = 1; i <= 3; i++) {
      const res = await fetch(`${url}?${cParams}`, {
        headers: {
          'User-Agent': 'WikiThumbRetriever/1.0 (cxf26@proton.me)'
        }
      })

      if (res.status === 429) {
        const wait = Number(await res.headers.get('Retry-After')) || 5 * i
        if (i === 3 || wait > 120) throw new Error(`HTTP ${res.status}: ${await res.text()}`)
        await sleep(wait * 1000)
        continue
      }

      if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`)

      const data = await res.json()
      if (data.error) throw new Error(data.error.info)

      for (const page of data.query?.pages ?? []) {
        finalList.set(page.title, page.thumbnail?.source || "")
      }
      break
    }

    await sleep(2000)
  }

  const parentDir = path.dirname(import.meta.dirname)
  const targetPath = path.resolve(parentDir, 'public', 'topViewedPages.json')

  try {
    await writeFile(targetPath, JSON.stringify(Array.from(finalList), null, 2))
  } catch (err) {
    console.log(err)
  }

}

const titleList = await fetchPopularList()
fetchThumbnails(titleList);