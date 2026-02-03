import { Link } from 'react-router-dom'
import back from "/images/back.png"
import { ExtractorProcessor } from '../components/ExtractorProcessor'
import blueTriangle from "/images/blueTriangle.png"
import vsquiggly from "/images/vsquiggly.png"
import blueX from "/images/blueX.png"
import "./Game.css"
import VisualPuzzleGame from './VisualPuzzleGame'

export const Game = () => {
  return (
    <>
    <header className="spotter-header blue">
      <div>
        <Link to="/" className="back-button">
          <img src={back} alt="back" className='back' />
        </Link>
        {/* <img src={blueTriangle} className='green-hsquiggly' /> */}
      </div>
        <div className="header-content">
          <h1>Matching Game</h1>
          <p>Test your color perception skills.</p>
        </div>
          <div style={{ height: "80px" }}>
          {/* <img src={vsquiggly} className='green-vsquiggly' />
          <img src={blueX} className='green-brush' /> */}

          </div>
    </header>
    <VisualPuzzleGame />
    </>
  )
}
