import { Outlet } from 'react-router';
import Sidebar from '../components/Sidebar';
import { useState } from 'react';

export default function Game() {
  const [hud, setHud] = useState({})

  return (
    <>
      <Sidebar shown={true} hud={hud} />
      <div className='game-interface'>
        <Outlet context={{setHud}} />
      </div>
    </>
  )
}