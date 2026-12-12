import { safeFetch } from "../../../utils/utils"

const baseUrl = "https://api.themoviedb.org/3"
const token = import.meta.env.VITE_TMDB_RAT
const header = {
  'Authorization': `Bearer ${token}`
}

const fetchMvData = async (actor) => {
  const url = `${baseUrl}/person/${actor}/movie_credits?language=en-US`
  const params = {}
  let filmography = []

  const res = await safeFetch(url, params, { headers: header })

  if (!res.ok) {
    return res
  }

  const data = res.data?.cast || []
  for (let i=0; i<data.length; i++) {
    filmography.push({
      title: data[i].title,
      id: data[i].id,
      img: data[i].poster_path
    })
  }

  return filmography
}

const fetchActorData = async (movie) => {
  const url = `${baseUrl}/movie/${movie}/credits?language=en-US`
  const params = {}
  const cast = []

  const res = await safeFetch(url, params, { headers: header })

  if (!res.ok) {
    return res
  }

  const data = res.data?.cast || []
  for (let i=0; i<data.length; i++) {
    if (data[i].known_for_department === "Acting") {
      cast.push({
        name: data[i].name,
        id: data[i].id,
        img: data[i].profile_path
      })
    }
  }

  return cast
}