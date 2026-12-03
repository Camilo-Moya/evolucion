const experience = document.querySelector(".experience");
const gift = document.querySelector(".gift");
const openButton = document.querySelector(".open-button");
const surprise = document.querySelector("#surprise");
const replayButton = document.querySelector(".replay-button");
const surpriseTitle = document.querySelector("#surprise-title");
const snow = document.querySelector(".snow");
const confetti = document.querySelector(".confetti");
const teammates = document.querySelectorAll(".teammate");
const teamGrid = document.querySelector(".team-grid");
const countdown = document.querySelector(".countdown");
const countdownNumber = document.querySelector(".countdown-number");
const countdownUnit = document.querySelector(".countdown-unit");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let isOpen = false;
let openingTimer;
let flightAnimations = [];
let countdownTimer;
let navigationTimer;
let countdownDeadline = null;
const settledTeammates = new Set();

function startCountdown() {
  if (!isOpen || countdownDeadline !== null) return;
  countdownDeadline = performance.now() + 5000;
  countdown.hidden = false;
  replayButton.hidden = true;
  countdownNumber.textContent = "5";
  countdownUnit.textContent = "segundos";

  function tick() {
    const remaining = Math.max(0, countdownDeadline - performance.now());
    const seconds = Math.ceil(remaining / 1000);
    if (countdownNumber.textContent !== String(seconds)) {
      countdownNumber.textContent = String(seconds);
      countdownUnit.textContent = seconds === 1 ? "segundo" : "segundos";
      if (!reducedMotion.matches) {
        countdownNumber.animate(
          [{ transform: "scale(.8)", opacity: .5 }, { transform: "scale(1)", opacity: 1 }],
          { duration: 250, easing: "ease-out" },
        );
      }
    }
    if (remaining > 0) {
      countdownTimer = window.setTimeout(tick, Math.min(1000, remaining));
    } else {
      document.body.classList.add("is-leaving");
      navigationTimer = window.setTimeout(() => {
        window.location.assign("regalo.html");
      }, reducedMotion.matches ? 0 : 650);
    }
  }

  countdownTimer = window.setTimeout(tick, 1000);
}

function finishReveal() {
  flightAnimations.forEach((animation) => animation.cancel());
  flightAnimations = [];
  document.body.classList.remove("is-flying");
  surprise.setAttribute("aria-busy", "false");
  replayButton.disabled = false;
  teammates.forEach((teammate) => teammate.classList.add("is-celebrating"));
  surpriseTitle.focus({ preventScroll: true });
  if (reducedMotion.matches) startCountdown();
}

function launchTeam(origin) {
  const width = document.documentElement.clientWidth;
  const height = document.documentElement.clientHeight;
  let landed = 0;

  teammates.forEach((teammate, index) => {
    const target = teammate.getBoundingClientRect();
    const minX = 20;
    const minY = 24;
    const maxX = width - target.width - 20;
    const maxY = height - target.height - 24;
    let x = Math.max(minX, Math.min(maxX, origin.x - target.width / 2));
    let y = Math.max(minY, Math.min(maxY, origin.y - target.height / 2));
    const angle = -Math.PI + .2 + index * (Math.PI - .4) / (teammates.length - 1);
    let velocityX = Math.cos(angle) * width * .85;
    let velocityY = Math.sin(angle) * height * 1.15;
    const frames = [];
    const transform = (left, top, scale = 1, rotation = 0) =>
      `translate(${left - target.left}px, ${top - target.top}px) rotate(${rotation}deg) scale(${scale})`;

    frames.push({ offset: 0, transform: transform(x, y, .25), opacity: 0 });

    // Sample the wall collisions before animating, then guide each ornament into its card.
    for (let step = 1; step <= 144; step++) {
      velocityY += height * .9 / 60;
      x += velocityX / 60;
      y += velocityY / 60;
      if (x < minX || x > maxX) {
        x = Math.max(minX, Math.min(maxX, x));
        velocityX *= -.9;
      }
      if (y < minY || y > maxY) {
        y = Math.max(minY, Math.min(maxY, y));
        velocityY *= -.82;
      }
      frames.push({
        offset: step / 144 * .74,
        transform: transform(x, y, 1, Math.sin(step / 12 + index) * 6),
        opacity: Math.min(1, step / 5),
      });
    }

    frames.push(
      {
        offset: .88,
        transform: transform(
          (x + target.left) / 2,
          Math.max(minY, Math.min(y, target.top) - 30),
          1.04,
        ),
        opacity: 1,
        easing: "ease-out",
      },
      { offset: .97, transform: "translate(0, 4px) rotate(0deg) scale(1.02, .98)", opacity: 1 },
      { offset: 1, transform: "translate(0, 0) rotate(0deg) scale(1)", opacity: 1 },
    );

    const animation = teammate.animate(frames, {
      duration: 3200,
      delay: index * 30,
      easing: "linear",
      fill: "both",
    });
    animation.onfinish = () => {
      landed++;
      if (landed === teammates.length) finishReveal();
    };
    flightAnimations.push(animation);
  });
}

function revealTeam(origin) {
  experience.hidden = true;
  surprise.hidden = false;
  document.body.classList.add("is-revealed");
  if (reducedMotion.matches) {
    finishReveal();
  } else {
    document.body.classList.add("is-flying");
    launchTeam(origin);
  }
}

function openGift() {
  if (isOpen) return;
  isOpen = true;
  const box = gift.getBoundingClientRect();
  const origin = { x: box.left + box.width / 2, y: box.top + box.height * .4 };
  gift.setAttribute("aria-expanded", "true");
  gift.setAttribute("aria-label", "Regalo de Navidad abierto");
  experience.inert = true;
  surprise.setAttribute("aria-busy", "true");
  replayButton.disabled = true;
  document.body.classList.add("is-open");
  openingTimer = window.setTimeout(() => revealTeam(origin), reducedMotion.matches ? 0 : 450);
}

function closeGift() {
  window.clearTimeout(openingTimer);
  window.clearTimeout(countdownTimer);
  window.clearTimeout(navigationTimer);
  countdownDeadline = null;
  settledTeammates.clear();
  countdown.hidden = true;
  replayButton.hidden = false;
  flightAnimations.forEach((animation) => animation.cancel());
  flightAnimations = [];
  isOpen = false;
  experience.hidden = false;
  experience.inert = false;
  document.body.classList.remove("is-open", "is-revealed", "is-flying", "is-leaving");
  teammates.forEach((teammate) => teammate.classList.remove("is-celebrating"));
  surprise.hidden = true;
  gift.setAttribute("aria-expanded", "false");
  gift.setAttribute("aria-label", "Abrir el regalo de Navidad");
  gift.focus({ preventScroll: true });
}

teamGrid.addEventListener("animationend", (event) => {
  if (event.animationName !== "team-bounce" || !isOpen) return;
  settledTeammates.add(event.target.closest(".teammate"));
  if (settledTeammates.size === teammates.length) startCountdown();
});
window.addEventListener("pageshow", (event) => {
  if (event.persisted) closeGift();
});

window.addEventListener("resize", () => {
  if (flightAnimations.length) finishReveal();
});
reducedMotion.addEventListener("change", () => {
  if (reducedMotion.matches && isOpen) {
    window.clearTimeout(openingTimer);
    experience.hidden = true;
    surprise.hidden = false;
    document.body.classList.add("is-revealed");
    finishReveal();
  }
});

gift.addEventListener("click", openGift);
openButton.addEventListener("click", openGift);
replayButton.addEventListener("click", closeGift);
document.addEventListener("click", (event) => {
  if (!event.target.closest("a, button")) openGift();
});

if (!reducedMotion.matches) {
  for (let i = 0; i < 30; i++) {
    const flake = document.createElement("span");
    flake.className = "snowflake";
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.animationDuration = `${10 + Math.random() * 15}s`;
    flake.style.animationDelay = `${-Math.random() * 25}s`;
    snow.append(flake);
  }

  const colors = ["#dfbe7c", "#e7d9b9", "#bd4d43", "#8ba88b"];
  for (let i = 0; i < 26; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.setProperty("--piece-color", colors[i % colors.length]);
    piece.style.setProperty("--x", `${(Math.random() - .5) * 450}px`);
    piece.style.setProperty("--y", `${-60 - Math.random() * 200}px`);
    piece.style.setProperty("--rotation", `${Math.random() * 720}deg`);
    piece.style.setProperty("--delay", `${Math.random() * .2}s`);
    confetti.append(piece);
  }
}
