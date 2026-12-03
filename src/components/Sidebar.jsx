export default function Sidebar({shown}) {
  return (
    shown ? 
    <aside>
    </aside> :
    <div className="gradient"></div>
  )
}