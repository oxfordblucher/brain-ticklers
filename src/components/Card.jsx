export default function Card({meta, image, title, children}) {
  return (
    <article className="card">
      <div className="card-meta"><p>{meta}</p></div>
      <div className="card-content overflow-y">
        {image && <img className="thumb" src={image} alt="" />}
        {title && <h2 className="card-title">{title}</h2>}
        <div className="card-body">
          {children}
        </div>
      </div>
    </article>
  )
}