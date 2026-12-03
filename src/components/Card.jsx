import { Link } from "react-router";

export default function Card({head, image, title, children}) {
  return (
    <article className="card">
      <div className="card-header"><p>{head}</p></div>
      <div className="card-body">
        {image && <img className="thumb" src={image} alt="" />}
        {title && <h2>{title}</h2>}
        {children}
      </div>
    </article>
  )
}