import { setTimeout as sleep } from 'node:timers/promises'

export const safeFetch = async (url, params={}, in_app=true, max_retries=3) => {
  const searchParams = new URLSearchParams(params)
  const uaHd = in_app ? 'API-User-Agent' : 'User-Agent'
  
  for (let i=1; i<=3; i++) {
    const res = await fetch(`${url}?${searchParams}`, {
      headers: {
        [uaHd]: 'WikiDataRetriever/1.0 (cxf26@proton.me)'
      }
    })

    if (res.status === 429) {
      const wait = Number(await res.headers.get('retry-after')) || 3 * i
      if (i === 3 || wait > 120) throw new Error(`HTTP ${res.status}: ${await res.text()}`)
      await sleep(wait * 1000)
      continue
    }

    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        message: await res.text()
      }
    }

    return res
  }
}