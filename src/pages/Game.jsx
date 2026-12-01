import { Outlet } from 'react-router';
import Sidebar from '../components/Sidebar';
import { useState } from 'react';

export default function Game() {
  const [hud, setHud] = useState({})

  return (
    <div className='game-interface'>
      <Sidebar shown={true} hud={hud} />
      <div className="game-board">
        <Outlet context={{ setHud }} />
      </div>
    </div>
  )
}