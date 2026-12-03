import { Link } from "react-router";

export default function StretchLink({ name, link, external, blurb}) {
  return (
    <div className="stretched-link">
      <dt><h3>{external ? <a href={link} target="_blank" rel="noopen noreferrer">{name}</a> : <Link to={link}>{name}</Link>}</h3></dt>
      <dd>{blurb}</dd>
    </div>
  )
}