import { HugeiconsIcon } from "@hugeicons/react"
import { Refresh01Icon, Flag02Icon } from "@hugeicons/core-free-icons"

export default function Sidebar({ shown, hud, controls }) {
  return (
    shown ?
      <aside>
        <dl className="my-0">
          {hud?.stats.map((stat, i) => (
            <div key={i}>
              <dt>{stat.label}</dt> <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
        {controls?.show &&
          <div className="buttons">
            <button disabled={!controls.reset} onClick={controls?.reset} className="tile"><span>Reset</span><HugeiconsIcon icon={ Refresh01Icon } /></button>
            <button disabled={!controls.resign} onClick={controls?.resign} className="tile"><span>Resign</span><HugeiconsIcon icon={ Flag02Icon } /></button>
          </div>}
      </aside> :
      <div className="gradient"></div>
  )
}
