import { Link } from 'react-router-dom'
import hash from "/images/hashtag.png"
import back from "/images/back.png"

import './ColorSpotter.css'
import { ImageProcessor } from '../components/ImageProcessor'

export const ColorSpotter = () => {


  return (
    <>
    <header className="spotter-header">
        <Link to="/" className="back-button">
          <img src={back} alt="back" className='back' />
        </Link>
        <div className="header-content">
          <h1>Color Spotter</h1>
          <p>Upload an image or hex code to find the actual color name.</p>
        </div>
          <img src={hash} className='hash' alt="hashtag" />
    </header>
    <ImageProcessor />
    </>
  )
}