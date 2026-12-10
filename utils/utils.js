const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export const NAMESPACES = new Set(['talk', 'user', 'user_talk', 'project', 'wikipedia', 'project_talk', 'wikipedia_talk', 'file', 'file_talk', 'mediawiki', 'mediawiki_talk', 'template', 'template_talk', 'help', 'help_talk', 'category', 'category_talk', 'portal', 'portal_talk', 'draft', 'draft_talk', 'mos_talk', 'timedtext', 'timedtext_talk', 'module', 'module_talk', 'event', 'event_talk', 'media', 'special', 'wp', 'wt', 'image', 'image_talk', 'tm'])

export const safeFetch = async (url, params = {}, { 
  in_app = true, 
  max_retries = 3, 
  timeout = 5000,
  parse = 'json' 
} = {}) => {
  const searchParams = new URLSearchParams(params)
  const uaHd = in_app ? 'API-User-Agent' : 'User-Agent'
  let lastErr
  let wait = 0

  for (let i = 0; i < max_retries; i++) {
    if (wait) await sleep(wait * 1000)
    let res
    try {
      res = await fetch(`${url}?${searchParams}`, {
        headers: {
          [uaHd]: 'APIDataRetriever/1.0 (cxf26@proton.me)'
        },
        signal: AbortSignal.timeout(timeout)
      })
    } catch (err) {
      lastErr = { ok: false, status: null, message: err.message, cause: err }
      wait = 2 * (i + 1)
      continue
    }

    if (!res.ok) {
      lastErr = { ok: false, status: res.status, message: await res.text().catch(() => res.statusText) }
      if (res.status !== 429 && res.status < 500) return lastErr
      wait = Number(res.headers.get('retry-after')) || 2 * (i + 1)
      if (wait > 120) return lastErr
      continue
    }

    try {
      return {
        ok: true,
        data: await res[parse]()
      }
    } catch (err) {
      return { ok: false, status: res.status, message: "Invalid JSON", cause: err }
    }
  }

  return lastErr
}

export const GAMESTATES = Object.freeze({
  idle: 'idle',
  running: 'running',
  complete: 'complete'
})

const utf8decoder = new TextDecoder()
const utf8encoder = new TextEncoder()

export const decodeString = (str) => {
  const decoded = Uint8Array.fromBase64(str, { alphabet: "base64url" })
  return JSON.parse(utf8decoder.decode(decoded))
}

export const encodeString = (str) => {
  const encoded = utf8encoder.encode(JSON.stringify(str))
  return encoded.toBase64({ alphabet: "base64url" })
}