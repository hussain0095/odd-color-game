const gridEl = document.querySelector(".grid");

if (!gridEl) {
  throw new Error("Element .grid not found");
}

const infoBar = document.createElement("div");
infoBar.style.display = "flex";
infoBar.style.justifyContent = "center";
infoBar.style.alignItems = "center";
infoBar.style.gap = "3rem";
infoBar.style.marginTop = "10px";
infoBar.style.color = "white";
infoBar.style.fontSize = "22px";
infoBar.style.fontWeight = "600";

const levelLabel = document.createElement("div");
const timerLabel = document.createElement("div");

infoBar.appendChild(levelLabel);
infoBar.appendChild(timerLabel);
document.body.insertBefore(infoBar, gridEl);

const playAgainBtn = document.createElement("button");
playAgainBtn.textContent = "Play again";
playAgainBtn.style.marginTop = "20px";
playAgainBtn.style.padding = "10px 24px";
playAgainBtn.style.borderRadius = "999px";
playAgainBtn.style.border = "none";
playAgainBtn.style.fontSize = "18px";
playAgainBtn.style.cursor = "pointer";
playAgainBtn.style.background = "#ffffff";
playAgainBtn.style.color = "#1450aa";
playAgainBtn.style.fontWeight = "600";
playAgainBtn.style.display = "none";

document.body.insertBefore(playAgainBtn, gridEl.nextSibling);

const TIME_PER_LEVEL_SECONDS = 10;

const levels = [
  { level: 1, size: 3, diff: 26 },
  { level: 2, size: 3, diff: 20 },
  { level: 3, size: 4, diff: 18 },
  { level: 4, size: 4, diff: 14 },
  { level: 5, size: 5, diff: 12 },
  { level: 6, size: 5, diff: 10 },
  { level: 7, size: 6, diff: 9 },
  { level: 8, size: 6, diff: 8 },
  { level: 9, size: 7, diff: 7 },
  { level: 10, size: 7, diff: 6 }
];

let currentLevelIndex = 0;
let timerId = null;
let timeLeft = TIME_PER_LEVEL_SECONDS;
let locked = false;

function randomBaseColor() {
  const hue = Math.floor(Math.random() * 360);
  return { h: hue, s: 70, l: 50 };
}

function colorToHsl(c) {
  return `hsl(${c.h}deg ${c.s}% ${c.l}%)`;
}

function makeOddColor(base, diff) {
  const delta = Math.random() < 0.5 ? -diff : diff;
  let l = base.l + delta;
  if (l > 90) l = 90;
  if (l < 10) l = 10;
  return { h: base.h, s: base.s, l };
}

function showMessage(text) {
  levelLabel.textContent = text;
}

function showPlayAgain() {
  playAgainBtn.style.display = "inline-block";
}

function hidePlayAgain() {
  playAgainBtn.style.display = "none";
}

function startTimer() {
  clearInterval(timerId);
  timeLeft = TIME_PER_LEVEL_SECONDS;
  timerLabel.textContent = `Time: ${timeLeft}s`;

  timerId = setInterval(() => {
    timeLeft -= 1;
    timerLabel.textContent = `Time: ${timeLeft}s`;

    if (timeLeft <= 0) {
      clearInterval(timerId);
      locked = true;
      timerLabel.textContent = "Time: 0s";
      showMessage("Time is up! Game over.");
      showPlayAgain();
    }
  }, 1000);
}

function getSquareSize(size) {
  if (size <= 3) return 90;
  if (size === 4) return 80;
  if (size === 5) return 70;
  if (size === 6) return 60;
  return 52;
}

function setupLevel(index) {
  const level = levels[index];
  const size = level.size;
  const squareSize = getSquareSize(size);

  gridEl.innerHTML = "";
  gridEl.style.display = "grid";
  gridEl.style.gridTemplateColumns = `repeat(${size}, ${squareSize}px)`;
  gridEl.style.gridTemplateRows = `repeat(${size}, ${squareSize}px)`;
  gridEl.style.gap = size >= 6 ? "8px" : "12px";
  gridEl.style.justifyContent = "center";
  gridEl.style.margin = "30px auto 30px auto";

  const base = randomBaseColor();
  const odd = makeOddColor(base, level.diff);

  const totalSquares = size * size;
  const oddIndex = Math.floor(Math.random() * totalSquares);

  showMessage(`Level ${level.level} / ${levels.length}`);
  hidePlayAgain();
  locked = false;
  startTimer();

  for (let i = 0; i < totalSquares; i++) {
    const square = document.createElement("div");

    square.style.width = `${squareSize}px`;
    square.style.height = `${squareSize}px`;
    square.style.borderRadius = "14px";
    square.style.cursor = "pointer";
    square.style.transition = "transform 0.1s ease, box-shadow 0.1s ease";
    square.style.backgroundColor =
      i === oddIndex ? colorToHsl(odd) : colorToHsl(base);
    square.style.boxShadow = "0 6px 14px rgba(0,0,0,0.25)";

    square.addEventListener("mouseenter", () => {
      square.style.transform = "scale(1.06)";
      square.style.boxShadow = "0 10px 20px rgba(0,0,0,0.35)";
    });

    square.addEventListener("mouseleave", () => {
      square.style.transform = "scale(1)";
      square.style.boxShadow = "0 6px 14px rgba(0,0,0,0.25)";
    });

    square.addEventListener("click", () => {
      if (locked) return;

      if (i === oddIndex) {
        locked = true;
        clearInterval(timerId);

        if (currentLevelIndex === levels.length - 1) {
          showMessage("You finished all levels! Great job!");
          showPlayAgain();
        } else {
          showMessage("Correct! Next level...");
          setTimeout(() => {
            currentLevelIndex += 1;
            setupLevel(currentLevelIndex);
          }, 650);
        }
      } else {
        locked = true;
        clearInterval(timerId);
        showMessage("Wrong square! Game over.");
        showPlayAgain();
      }
    });

    gridEl.appendChild(square);
  }
}

playAgainBtn.addEventListener("click", () => {
  clearInterval(timerId);
  currentLevelIndex = 0;
  setupLevel(currentLevelIndex);
});

const startOverlay = document.getElementById("startOverlay");
const startBtn = document.getElementById("startBtn");

startBtn.addEventListener("click", () => {
  startOverlay.style.display = "none";
  currentLevelIndex = 0;
  setupLevel(currentLevelIndex);
});
