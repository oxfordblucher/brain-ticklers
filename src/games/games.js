import WikiRacer from "./WikiRacer/WikiRacer"
import KevinBacon from "./KevinBacon/KevinBacon"
import kb_thumb from "./KevinBacon/bacon.webp"
import vvw_thumb from "./WikiRacer/vvw.webp"
import { CameraVideoIcon, GlobalEducationIcon } from "@hugeicons/core-free-icons"

export const gamesList = {
  "veni-vidi-wiki": {
    "name": "Veni Vidi Wiki",
    "description": "Otherwise known as the 'Wikipedia Game', this is a race to get from one article to another whilst only clicking links within the article content. Fastest time or fewest clicks wins, you decide!",
    "genre": "Logic",
    "thumbnail": vvw_thumb,
    "icon": GlobalEducationIcon,
    "component": WikiRacer
  },
  "bacons-law": {
    "name": "Bacon's Law",
    "description": "The aim is to reach Kevin Bacon from the starting point within 6 degrees of separation. Actors must be linked to one another via a movie they both worked on. For example, Elizabeth Taylor is 2 degrees of separation from Kevin Bacon because the shortest possible path is Elizabeth Taylor -> (The Flintstones with Elizabeth Perkins) -> (He Said, She Said with Kevin Bacon). It's golf rules: the lower the better but par is 6!",
    "genre": "Trivia",
    "thumbnail": kb_thumb,
    "icon": CameraVideoIcon,
    "component": KevinBacon
  }
}