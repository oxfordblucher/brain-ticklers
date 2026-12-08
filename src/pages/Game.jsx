import { Outlet, useMatch } from 'react-router';
import Sidebar from '../components/Sidebar';
import { useState } from 'react';

export default function Game() {
  const [hud, setHud] = useState({
    game: "",
    status: "",
    stats: []
  })
  const isGameIndex = useMatch({path: "/games", end: true}) !== null

  return (
    <>
      <Sidebar shown={!isGameIndex} hud={hud} />
      <div className="game-board">
        <Outlet context={{ setHud }} />
      </div>
    </>
  )
}