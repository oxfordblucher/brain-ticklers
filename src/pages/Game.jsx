import { Outlet, useMatch } from 'react-router';
import Sidebar from '../components/Sidebar';
import { useState } from 'react';

export default function Game() {
  const [hud, setHud] = useState({})
  const isGameIndex = useMatch({path: "/games", end: true}) !== null

  return (
    <div className='game-interface'>
      <Sidebar shown={!isGameIndex} hud={hud} />
      <div className="game-board">
        <Outlet context={{ setHud }} />
      </div>
    </div>
  )
}