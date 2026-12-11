export default function Sidebar({shown, hud}) {
  return (
    shown ? 
    <aside>
      <dl className="my-0">
        {hud?.stats.map((stat, i) => (
          <div key={i}>
            <dt>{ stat.label }</dt> <dd>{ stat.value }</dd>
          </div>
        ))}
      </dl>
      <div className="buttons">
        <button className="tile">Reset</button>
        <button className="tile">Resign</button>
      </div>
    </aside> :
    <div className="gradient"></div>
  )
}
