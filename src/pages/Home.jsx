import { Link } from "react-router";
import { gamesList } from "../games/games.js"
import Sidebar from "../components/Sidebar.jsx";
import Card from "../components/Card.jsx";

export default function Home() {
  const [slug, { name, description, thumbnail }] = Object.entries(gamesList).at(-1)

  return (
    <>
      <Sidebar shown={false} />
      <div className="container">
        <h1>Play a game. Stay a while.</h1>
        <p>What better way to kill a little time than playing games that exercise your brain?</p>
        <p>Check back regularly to see our newest offering because we are always adding more!</p>

        <Card
          meta="Try out"
          image={thumbnail}
          title={name}
        >
          <p>{description}</p>
          <Link to={`/games/${slug}`} className="tile btn">Play</Link>
        </Card>
      </div>
    </>
  )
}