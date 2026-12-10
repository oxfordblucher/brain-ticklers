import { Link } from "react-router";
import { gamesList } from "./games.js"
import Card from "../components/Card.jsx";

export default function Picker() {

  return (
    <>
    <div className="game-picker">
      <h2>Select a game</h2>
      <ul className="flex-row my-0">
      {Object.entries(gamesList).map(([slug, {name, description, genre, thumbnail}]) => (
        <li key={slug}><Card meta={genre} title={name} image={thumbnail} >
          <p>{description}</p>
          <Link to={`${slug}`} className="btn tile">Play</Link>
        </Card></li>
      ))}
      </ul>
    </div>
    </>
  )
}