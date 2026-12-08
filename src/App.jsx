import { useState } from 'react'
import './App.css'
import { Routes, Route, Navigate } from 'react-router'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import About from './pages/About'
import Header from './components/Header'
import Game from './pages/Game'
import Picker from './games/Picker'
import { gamesList } from './games/games.js'
import PageLayout from './layouts/PageLayout.jsx'
import AppLayout from './layouts/AppLayout.jsx'

function App() {
  const hasHistory = Boolean(localStorage.getItem('vvw-venit'))

  return (
    <>
      <Header hasHistory={hasHistory} />
      <Routes>
        <Route element={<PageLayout />}>
          <Route path='/' element={hasHistory ? <Navigate to="/dashboard" replace /> : <Home />} />
          <Route path='/about' element={<About />} />
        </Route>
        <Route element={<AppLayout />}>
          <Route path='/dashboard' element={<Dashboard />} />
          <Route path='/games' element={<Game />} >
            <Route index element={<Picker />} />
            {Object.entries(gamesList).map(([slug, { component: Component }]) => (
              <Route key={slug} path={slug} element={<Component />} />
            ))}
          </Route>
        </Route>
      </Routes>
    </>
  )
}

export default App
