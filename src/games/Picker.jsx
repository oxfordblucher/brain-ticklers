import { Link } from "react-router";
import { gamesList } from "./games.js"
import Card from "../components/Card.jsx";

export default function Picker() {

  return (
    <>
    <div className="game-picker">
      <h2>Select a game</h2>
      <dl className="my-0">
      {Object.entries(gamesList).map(([slug, {name, description, genre, thumbnail}]) => (
        <Card key={slug} head={genre} title={name} image={thumbnail} >
          <p>{description}</p>
          <Link to={`${slug}`} className="btn">Play</Link>
        </Card>
      ))}
      </dl>
    </div>
    </>
  )
}