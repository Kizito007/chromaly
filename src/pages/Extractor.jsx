import { Link } from 'react-router-dom'
import back from "/images/back.png"
import { ExtractorProcessor } from '../components/ExtractorProcessor'
import hsquiggly from "/images/hsquiggly.png"
import vsquiggly from "/images/vsquiggly.png"
import paint from "/images/paint.png"
import "./Extractor.css"

export const Extractor = () => {
  return (
    <>
    <header className="spotter-header green">
      <div>
        <Link to="/" className="back-button">
          <img src={back} alt="back" className='back' />
        </Link>
        <img src={hsquiggly} className='green-hsquiggly' />
      </div>
        <div className="header-content">
          <h1>Palette Extractor</h1>
          <p>Extract distinct color schemes from any image.</p>
        </div>
          <div className='extractor-brush'>
          <img src={vsquiggly} className='green-vsquiggly' />
          <img src={paint} className='green-brush' />

          </div>
    </header>
    <ExtractorProcessor />
    </>
  )
}
