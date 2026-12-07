import { useState } from 'react'
import './App.css'
import { Routes, Route, Navigate } from 'react-router'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import About from './pages/About'
import Header from './components/Header'
import Footer from './components/Footer'
import Game from './pages/Game'
import Picker from './games/Picker'
import { gamesList } from './games/games.js'

function App() {
  const hasHistory = Boolean(localStorage.getItem('vvw-venit'))

  return (
    <>
      <Header hasHistory={hasHistory} />
      <main>
        <Routes>
          <Route path='/' element={hasHistory ? <Navigate to="/dashboard" replace /> : <Home />} />
          <Route path='/dashboard' element={<Dashboard />} />
          <Route path='/games' element={<Game />} >
            <Route index element={<Picker />} />
            {Object.entries(gamesList).map(([slug, {component: Component}]) => (
              <Route key={slug} path={slug} element={<Component />} />
            ))}
          </Route>
          <Route path='/about' element={<About />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}

export default App
