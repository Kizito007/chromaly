import { Route, Routes } from "react-router-dom"
import { Home } from "./pages/Home"
import { ColorSpotter } from "./pages/ColorSpotter"
import { Extractor } from "./pages/Extractor"
import { Game } from "./pages/Game"
import "./App.css"

function App() {

  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/color-spotter" element={<ColorSpotter />} />
        <Route path="/extractor" element={<Extractor />} />
        <Route path="/game" element={<Game />} />
      </Routes>
    </>
  )
}

export default App
