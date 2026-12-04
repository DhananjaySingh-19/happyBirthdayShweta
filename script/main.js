
"use strict";



/* =========================================
   BACKGROUND MUSIC CONTROLLER
========================================= */

function initializeBirthdayMusic() {
  const music = document.getElementById("birthdayMusic");
  const toggle = document.getElementById("musicToggle");
  const icon = document.getElementById("musicIcon");
  const label = document.getElementById("musicLabel");

  if (!music || !toggle) return;

  music.volume = 0.35;

  function updateMusicButton(isPlaying) {
    toggle.classList.toggle("playing", isPlaying);

    toggle.setAttribute("aria-pressed", String(isPlaying));
    toggle.setAttribute(
      "aria-label",
      isPlaying ? "Pause birthday music" : "Play birthday music"
    );

    icon.textContent = isPlaying ? "♫" : "♪";
    label.textContent = isPlaying ? "Pause Music" : "Play Music";
  }

  toggle.addEventListener("click", async () => {
    try {
      if (music.paused) {
        await music.play();
        updateMusicButton(true);
      } else {
        music.pause();
        updateMusicButton(false);
      }
    } catch (error) {
      console.error("Unable to play birthday music:", error);
      updateMusicButton(false);
    }
  });

  music.addEventListener("ended", () => {
    updateMusicButton(false);
  });

  music.addEventListener("pause", () => {
    updateMusicButton(false);
  });

  music.addEventListener("play", () => {
    updateMusicButton(true);
  });

  updateMusicButton(false);
}


/* =========================================
   BIRTHDAY PAGE INITIALIZATION
========================================= */

let birthdayTimeline = null;
let celebrationStarted = false;

async function fetchData() {
  try {
    const response = await fetch("./customize.json");

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const data = await response.json();

    Object.entries(data).forEach(([key, value]) => {
      if (value === "" || value === null || value === undefined) {
        return;
      }

      const element = document.querySelector(
        `[data-node-name="${key}"]`
      );

      if (!element) {
        console.warn(`Missing element: ${key}`);
        return;
      }

      if (key === "imagePath") {
        element.src = value;
        element.alt = "Birthday photo";
      } else {
        element.textContent = value;
      }
    });

    animationTimeline();

  } catch (error) {
    console.error("Birthday initialization error:", error);
    animationTimeline();
  }
}


/* =========================================
   CHARACTER ANIMATION HELPER
========================================= */

function wrapCharacters(element) {
  if (!element) return;

  const text = element.textContent;
  element.replaceChildren();

  Array.from(text).forEach(character => {
    const span = document.createElement("span");
    span.textContent = character;
    element.appendChild(span);
  });
}


/* =========================================
   FLOATING HEARTS
========================================= */

function createHeartLayer() {
  let layer = document.querySelector(".heart-layer");

  if (!layer) {
    layer = document.createElement("div");
    layer.className = "heart-layer";
    layer.setAttribute("aria-hidden", "true");
    document.body.appendChild(layer);
  }

  return layer;
}

function launchHearts() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const layer = createHeartLayer();

  // Avoid repeatedly filling the screen
  if (layer.dataset.active === "true") return;

  layer.dataset.active = "true";

  const symbols = ["♥", "♡", "❤"];

  let count = 0;

  const interval = setInterval(() => {
    if (count >= 28) {
      clearInterval(interval);
      layer.dataset.active = "false";
      return;
    }

    const heart = document.createElement("span");

    heart.className = "floating-heart";
    heart.textContent =
      symbols[Math.floor(Math.random() * symbols.length)];

    heart.style.left = `${Math.random() * 95}%`;
    heart.style.fontSize = `${16 + Math.random() * 25}px`;
    heart.style.animationDuration = `${5 + Math.random() * 5}s`;

    layer.appendChild(heart);

    heart.addEventListener("animationend", () => heart.remove());

    count++;
  }, 300);
}


/* =========================================
   CONFETTI CELEBRATION
========================================= */

function launchConfetti() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  let layer = document.querySelector(".confetti-layer");

  if (!layer) {
    layer = document.createElement("div");
    layer.className = "confetti-layer";
    layer.setAttribute("aria-hidden", "true");
    document.body.appendChild(layer);
  }

  layer.innerHTML = "";

  const colors = [
    "#e77b9e",
    "#f2b6c9",
    "#e8bd83",
    "#bd6ecf",
    "#ffffff",
    "#f5a5b9"
  ];

  for (let i = 0; i < 90; i++) {
    const piece = document.createElement("span");

    piece.className = "confetti-piece";

    piece.style.left = `${Math.random() * 100}%`;
    piece.style.backgroundColor =
      colors[Math.floor(Math.random() * colors.length)];

    piece.style.animationDuration = `${3 + Math.random() * 4}s`;
    piece.style.animationDelay = `${Math.random() * 2}s`;

    layer.appendChild(piece);

    piece.addEventListener("animationend", () => piece.remove());
  }
}


/* =========================================
   MAIN ANIMATION TIMELINE
========================================= */

function animationTimeline() {
  if (typeof TimelineMax === "undefined") {
    console.error("GSAP library is missing.");
    return;
  }

  if (birthdayTimeline) {
    birthdayTimeline.kill();
  }

  const container = document.querySelector(".container");

  if (!container) return;

  const textBox = document.querySelector(".hbd-chatbox");
  const heading = document.querySelector(".wish-hbd");

  wrapCharacters(textBox);
  wrapCharacters(heading);

  const ideaTextTrans = {
    opacity: 0,
    y: -20,
    rotationX: 5,
    skewX: "15deg"
  };

  const ideaTextTransLeave = {
    opacity: 0,
    y: 20,
    rotationY: 5,
    skewX: "-15deg"
  };

  const tl = new TimelineMax({
    paused: true
  });

  birthdayTimeline = tl;

  tl
    .to(".container", 0.1, {
      visibility: "visible"
    })

    .from(".one", 0.8, {
      opacity: 0,
      y: 25,
      ease: Power2.easeOut
    })

    .from(".two", 0.6, {
      opacity: 0,
      y: 15
    })

    .to(".one", 0.7, {
      opacity: 0,
      y: -20
    }, "+=2.5")

    .to(".two", 0.7, {
      opacity: 0,
      y: -20
    }, "-=1")

    .from(".three", 0.8, {
      opacity: 0,
      scale: 0.8,
      ease: Back.easeOut.config(1.5)
    })

    .to(".three", 0.7, {
      opacity: 0,
      y: -20
    }, "+=2")

    .from(".four", 0.8, {
      scale: 0.7,
      opacity: 0,
      ease: Back.easeOut.config(1.4)
    })

    .from(".fake-btn", 0.4, {
      scale: 0,
      opacity: 0
    })

    .staggerTo(".hbd-chatbox span", 0.35, {
      visibility: "visible"
    }, 0.04)

    .to(".fake-btn", 0.3, {
      backgroundColor: "#c84f79",
      scale: 1.05
    })

    .to(".four", 0.6, {
      scale: 0.7,
      opacity: 0,
      y: -100
    }, "+=0.8")

    .from(".idea-1", 0.7, ideaTextTrans)

    .to(".idea-1", 0.7, ideaTextTransLeave, "+=1.5")

    .from(".idea-2", 0.7, ideaTextTrans)

    .to(".idea-2", 0.7, ideaTextTransLeave, "+=1.5")

    .from(".idea-3", 0.7, ideaTextTrans)

    .to(".idea-3 strong", 0.5, {
      scale: 1.2,
      x: 8,
      backgroundColor: "#c84f79",
      color: "#fff"
    })

    .to(".idea-3", 0.7, ideaTextTransLeave, "+=1.5")

    .from(".idea-4", 0.7, ideaTextTrans)

    .to(".idea-4", 0.7, ideaTextTransLeave, "+=1.5")

    .from(".idea-5", 0.8, {
      rotationX: 15,
      rotationZ: -10,
      skewY: "-5deg",
      y: 50,
      opacity: 0
    }, "+=0.5")

    .to(".idea-5 .smiley", 0.7, {
      rotation: 90,
      x: 8
    }, "+=0.4")

    .to(".idea-5", 0.7, {
      scale: 0.2,
      opacity: 0
    }, "+=2")

    .staggerFrom(".idea-6 span", 0.8, {
      scale: 3,
      opacity: 0,
      rotation: 15,
      ease: Expo.easeOut
    }, 0.2)

    .staggerTo(".idea-6 span", 0.8, {
      scale: 3,
      opacity: 0,
      rotation: -15,
      ease: Expo.easeOut
    }, 0.2, "+=1")

    .staggerFromTo(".baloons img", 2.5, {
      opacity: 0.9,
      y: 1400
    }, {
      opacity: 1,
      y: -1000
    }, 0.2)

    .from(".lydia-dp", 0.8, {
      scale: 2.5,
      opacity: 0,
      x: 25,
      y: -25,
      rotationZ: -15,
      ease: Back.easeOut.config(1.5)
    }, "-=2")

    .from(".hat", 0.6, {
      x: -100,
      y: 350,
      rotation: -180,
      opacity: 0
    })

    .staggerFrom(".wish-hbd span", 0.7, {
      opacity: 0,
      y: -50,
      rotation: 150,
      skewX: "30deg",
      ease: Elastic.easeOut.config(1, 0.5)
    }, 0.1)

    .staggerFromTo(".wish-hbd span", 0.7, {
      scale: 1.4,
      rotationY: 150
    }, {
      scale: 1,
      rotationY: 0,
      color: "#c84f79",
      ease: Expo.easeOut
    }, 0.1, "party")

    .from(".wish h5", 0.7, {
      opacity: 0,
      y: 20,
      skewX: "-15deg"
    }, "party")

    // Birthday celebration effects
    .call(launchHearts)
    .call(launchConfetti)

    .staggerTo(".eight svg", 1.5, {
      visibility: "visible",
      opacity: 0,
      scale: 80,
      repeat: 3,
      repeatDelay: 1.4
    }, 0.3)

    .to(".six", 0.5, {
      opacity: 0,
      y: 30,
      zIndex: -1
    })

    .staggerFrom(".nine p", 1, ideaTextTrans, 1.2)

    .to(".last-smile", 0.5, {
      rotation: 90
    }, "+=1");


  // Replay animation
  tl.eventCallback("onStart", () => {
    celebrationStarted = false;
  });

  tl.eventCallback("onComplete", () => {
    celebrationStarted = true;
  });

  tl.play();

  const replayBtn = document.getElementById("replay");

  if (replayBtn && !replayBtn.dataset.listenerAttached) {
    replayBtn.addEventListener("click", () => {
      const hearts = document.querySelector(".heart-layer");
      const confetti = document.querySelector(".confetti-layer");

      if (hearts) hearts.innerHTML = "";
      if (confetti) confetti.innerHTML = "";

      tl.restart();
    });

    replayBtn.dataset.listenerAttached = "true";
  }
}


/* =========================================
   START PAGE
========================================= */

document.addEventListener("DOMContentLoaded", () => {
  initializeBirthdayMusic();
  fetchData();
});

document.addEventListener("DOMContentLoaded", () => {
  fetchData();
});
