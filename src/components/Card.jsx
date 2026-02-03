import target from "/images/target.png"
import gameController from "/images/gameController.png"
import palette from "/images/palette.png"
import hash from "/images/hashtag.png"
import paint from "/images/paint.png"
import hsquiggly from "/images/hsquiggly.png"
import vsquiggly from "/images/vsquiggly.png"
import x from "/images/x.png"
import o from "/images/o.png"
import tri from "/images/tri.png"
import box from "/images/box.png"
import { Link } from "react-router-dom"

export const Card = () => {
  return (
    <div className="cards">
    <Link to="color-spotter">
    <div className="card">
      <div className="card-text">
        <h1>Color Spotter</h1>
        <p>Upload an image or hex code to identify color names and shades.</p>
      </div>
      <div className="card-box red-box">
        <img src={hash} className="card-hover-img brush red" />
      </div>
        <img src={target} className="card-box-img" />
    </div>
    </Link>
    <Link to="extractor">
    <div className="card">
      <div className="card-text">
        <h1>Palette Extractor</h1>
        <p>Extract distinct color schemes from any image.</p>
      </div>
      <div className="card-box green-box">
        <img src={paint} className="card-hover-img brush paint" />
        <img src={hsquiggly} className="card-hover-img brush hsquiggly" />
        <img src={vsquiggly} className="card-hover-img brush vsquiggly" />
      </div>
        <img src={palette} className="card-box-img" />
    </div>
    </Link>
    <Link to="game">
    <div className="card">
      <div className="card-text">
        <h1>Matching Game</h1>
        <p>Test your color perception skills.</p>
      </div>

      <div className="card-box blue-box">
        <img src={x} className="card-hover-img brush x" />
        <img src={o} className="card-hover-img brush o" />
        <img src={tri} className="card-hover-img brush tri" />
        <img src={box} className="card-hover-img brush box" />
      </div>
        <img className="card-box-img" src={gameController} />
    </div>
    </Link>
    </div>
  )
}
