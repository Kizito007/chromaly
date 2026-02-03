import chromaly from "../assets/chromaly.svg"

export const Header = () => {
  return (
    <div className="header">
        <img 
          src= {chromaly}
          alt="Chromaly Logo" 
          style={{ height: "60px" }} 
        />
        <p style={{"fontSize": "18px"}}>
            Identify mysterious hues, turn any image into a creative color palette, 
            and sharpen your color intuition.</p>
    </div>
  )
}
