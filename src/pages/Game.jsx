import { Outlet, useMatch } from 'react-router';
import Sidebar from '../components/Sidebar';
import { useState } from 'react';

export default function Game() {
  const [hud, setHud] = useState(null)
  const [controls, setControls] = useState({
    show: false,
    reset: null,
    resign: null
  })
  const isGameIndex = useMatch({path: "/games", end: true}) !== null

  return (
    <>
      <Sidebar shown={!isGameIndex} hud={hud} controls={controls} />
      <div className="game-board">
        <Outlet context={{ setHud, setControls }} />
      </div>
    </>
  )
}