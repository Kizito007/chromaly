import { useEffect, useMemo, useRef, useState } from "react";
import "./visual-puzzle.css";
import children from "/children.mp3";
import correctAnswer from "/correct_answer.mp3";
import wrong from "/wrong.mp3";
import Trophy from "/images/Trophy.png";

const TOTAL_ROUNDS = 5;
const ROUND_TIME = 10;

/* ---------- Color Utilities ---------- */
function randomHsl() {
  const h = Math.floor(Math.random() * 360);
  const s = 45 + Math.random() * 20;
  const l = 40 + Math.random() * 20;
  return `hsl(${h}, ${s}%, ${l}%)`;
}

function parseHsl(hsl) {
  const nums = hsl.match(/(\d+(\.\d+)?)/g).map(Number);
  return { h: nums[0], s: nums[1], l: nums[2] };
}

function toHslString({ h, s, l }) {
  const hh = ((h % 360) + 360) % 360;
  const ss = Math.max(0, Math.min(100, Math.round(s)));
  const ll = Math.max(0, Math.min(100, Math.round(l)));
  return `hsl(${hh}, ${ss}%, ${ll}%)`;
}

// simple perceptual-ish distance for HSL
function hslDistance(a, b) {
  const A = parseHsl(a);
  const B = parseHsl(b);
  let dh = Math.abs(A.h - B.h);
  if (dh > 180) dh = 360 - dh; // shortest hue distance
  // scale hue to roughly same range as s/l (0-100)
  dh = (dh / 180) * 100;
  const ds = A.s - B.s;
  const dl = A.l - B.l;
  return Math.sqrt(dh * dh + ds * ds + dl * dl);
}

// make distractors more noticeably different by increasing variance
// and ensure a minimum HSL distance from the target
function similarHsl(base, variance = { h: 28, s: 20, l: 20 }) {
  const { h, s, l } = parseHsl(base);
  const nh = h + (Math.random() * 2 - 1) * variance.h;
  const ns = s + (Math.random() * 2 - 1) * variance.s;
  const nl = l + (Math.random() * 2 - 1) * variance.l;
  return toHslString({ h: nh, s: ns, l: nl });
}

function launchConfetti(canvas) {
  const ctx = canvas.getContext("2d");

  const pieces = Array.from({ length: 120 }).map(() => ({
    x: Math.random() * window.innerWidth,
    y: -20,
    r: Math.random() * 6 + 4,
    d: Math.random() * 6 + 4,
    color: randomHsl(),
  }));

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
      p.y += p.d;
    });
    requestAnimationFrame(draw);
  }

  draw();
}

export default function VisualPuzzleGame() {
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_TIME);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [targetColor, setTargetColor] = useState(randomHsl());

  const confettiRef = useRef(null);
  const successSound = useRef(null);
  const correctAnswerSound = useRef(null);
  const wrongSound = useRef(null);

  const options = useMemo(() => {
  const correctIndex = Math.floor(Math.random() * 4);
  const set = new Set();
  const out = [];
  const MIN_DISTANCE = 14; // increase to make options easier to distinguish

  for (let i = 0; i < 4; i++) {
    if (i === correctIndex) {
      out.push(targetColor);
      set.add(targetColor);
      continue;
    }
    // generate distractors that are close but with a guaranteed minimum distance
    let attempt = 0;
    let candidate;
    do {
      candidate = similarHsl(targetColor);
      attempt++;
    } while (
      (set.has(candidate) || candidate === targetColor || hslDistance(candidate, targetColor) < MIN_DISTANCE) &&
      attempt < 20
    );
    out.push(candidate);
    set.add(candidate);
  }
  return out;
}, [targetColor]);

  useEffect(() => {
    if (gameOver) return;

    if (timeLeft === 0) nextRound();

    const timer = setInterval(() => {
      setTimeLeft((t) => Math.max(t - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, gameOver]);

  useEffect(() => {
    if (gameOver && won && confettiRef.current) {
      confettiRef.current.width = window.innerWidth;
      confettiRef.current.height = window.innerHeight;
      launchConfetti(confettiRef.current);
      playSound(successSound);
    }
  }, [gameOver, won]);

  useEffect(() => {
    successSound.current = new Audio(children);
    successSound.current.preload = "auto";
    successSound.current.volume = 0.6;

    correctAnswerSound.current = new Audio(correctAnswer);
    correctAnswerSound.current.preload = "auto";
    correctAnswerSound.current.volume = 0.8;

    wrongSound.current = new Audio(wrong);
    wrongSound.current.preload = "auto";
    wrongSound.current.volume = 0.8;
  }, []);

  const playSound = (ref) => {
    if (!ref || !ref.current) return;
    try {
      ref.current.pause();
      ref.current.currentTime = 0;
      ref.current.play().catch(() => {});
    } catch (e) {
      // ignore play errors (autoplay policy, etc.)
    }
  };

  function nextRound() {
    if (round === TOTAL_ROUNDS) {
      setGameOver(true);
      setWon(score >= Math.ceil(TOTAL_ROUNDS * 0.7));
      return;
    }
    setRound((r) => r + 1);
    setTargetColor(randomHsl());
    setTimeLeft(ROUND_TIME);
  }

  function selectColor(color) {
    if (navigator.vibrate) navigator.vibrate(30);
    if (color === targetColor) {
      setScore((s) => s + 1);
      playSound(correctAnswerSound);
    } else {
      playSound(wrongSound);
    }

    nextRound();
  }

  function resetGame() {
    setScore(0);
    setRound(1);
    setTargetColor(randomHsl());
    setTimeLeft(ROUND_TIME);
    setGameOver(false);
    setWon(false);
  }

  /* ---------- END GAME SCREEN ---------- */
  if (gameOver) {
    return (
      <div className="image-processor">
        <div className="reverse-tabs">
          <p className="visual-p">Visual Puzzle</p>
        </div>
        {won && <canvas ref={confettiRef} className="confetti" />}
        <div className="end-game-stats">
          <h1>{won ? "🎉 You Win🎉 " : "Game Over"}</h1>
          <img src={Trophy} alt="Trophy" />

          <h2>
            Your Score: {score} / {TOTAL_ROUNDS}
          </h2>
          <button
            onClick={resetGame}
            className="generate-button"
            style={{ display: "inline" }}
          >
            Play Again
          </button>
        </div>
      </div>
    );
  }

  /* ---------- GAME UI ---------- */
  return (
    <div className="image-processor">
      <div className="reverse-tabs">
        <p className="visual-p">Visual Puzzle</p>
      </div>
      <h2 style={{ textAlign: "center" }}>Which color matches this?</h2>
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          width: "100%",
          marginBottom: "1rem",
        }}
      >
        <span>Score: {score}</span>
        <span>
          Round {round}/{TOTAL_ROUNDS}
        </span>
      </header>
      <div
        className="target-color"
        style={{ background: targetColor, width: "50%" }}
      />

      <div className="options">
        {options.map((color, i) => (
          <button
            key={i}
            className="color-card"
            style={{ background: color }}
            onClick={() => selectColor(color)}
          />
        ))}
      </div>

      <div className="timer">
        <div className="time-left">
          <p>Time Remaining:</p>
          <p>{timeLeft}s</p>
        </div>
        <div className="bar">
          <div
            className="fill"
            style={{ width: `${(timeLeft / ROUND_TIME) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
