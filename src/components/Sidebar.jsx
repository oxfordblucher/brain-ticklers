export default function Sidebar({shown, hud}) {
  return (
    shown ? 
    <aside>
      <p>Game: { hud.game }</p>
      <p>Status: { hud.status }</p>
      {hud.stats.map((stat, i) => (
        <p key={i}>{ stat.label }: { stat.value }</p>
      ))}
    </aside> :
    <div className="gradient"></div>
  )
}