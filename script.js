/* Preload card colors and apply dynamic theme */
function preloadCardColors() {
  const cards = document.querySelectorAll(".card");
  let cardsLoaded = 0;

  cards.forEach((card) => {
    const img = card.querySelector("img");
    if (!img) return;

    getAverageColor(img, (ar, ag, ab) => {
      card.dataset.avgR = ar;
      card.dataset.avgG = ag;
      card.dataset.avgB = ab;

      const [dr, dg, db] = shiftLightness(ar, ag, ab, -0.25);
      card.dataset.darkR = dr;
      card.dataset.darkG = dg;
      card.dataset.darkB = db;

      // Set initial card background & border color
      card.style.backgroundColor = `rgb(${ar}, ${ag}, ${ab})`;
      card.style.borderColor = `rgb(${dr}, ${dg}, ${db})`;

      cardsLoaded++;
      if (cardsLoaded === cards.length) {
        updateModalTheme();
        // Apply theme for the current active song
        const currentCard = document.getElementById(`song-${currentIndex + 1}`);
        if (currentCard) {
          applySoftTheme(currentCard);
        }
      }
    });
  });
}

/* Reload colors for a specific card when image changes */
function reloadCardColor(cardId) {
  const card = document.getElementById(cardId);
  if (!card) return;
  
  const img = card.querySelector("img");
  if (!img) return;

  getAverageColor(img, (ar, ag, ab) => {
    card.dataset.avgR = ar;
    card.dataset.avgG = ag;
    card.dataset.avgB = ab;

    const [dr, dg, db] = shiftLightness(ar, ag, ab, -0.25);
    card.dataset.darkR = dr;
    card.dataset.darkG = dg;
    card.dataset.darkB = db;

    // Update card background & border color
    card.style.backgroundColor = `rgb(${ar}, ${ag}, ${ab})`;
    card.style.borderColor = `rgb(${dr}, ${dg}, ${db})`;

    // If this is the current active song, update the theme
    const songNumber = parseInt(cardId.split('-')[1]);
    if (songNumber - 1 === currentIndex) {
      applySoftTheme(card);
    }

    // Update modal if it's the first song
    if (cardId === 'song-1') {
      updateModalTheme();
    }
  });
}// Show modal on load and preload colors
window.onload = () => {
  document.getElementById("notificationModal").style.display = "flex";
  preloadCardColors();
};

function closeModal() {
  document.getElementById("notificationModal").style.display = "none";
  // Start playing the first song when modal closes
  updateActiveSong(currentIndex);
}

document
  .getElementById("notificationModal")
  .addEventListener("click", (e) => {
    if (e.target === e.currentTarget) closeModal();
  });

/* SLIDER & PLAYER LOGIC */
const items = document.querySelectorAll('input[name="slider"]');
const songInfos = document.querySelectorAll(".song-info");
const prevButton = document.getElementById("prev");
const nextButton = document.getElementById("next");
const pauseButton = document.getElementById("pause");
const progressEls = document.querySelectorAll(".progress");
let currentIndex = 0;
let isPaused = false;

// Audio elements
const audioElements = [
  document.getElementById("audio-1"),
  document.getElementById("audio-2"),
  document.getElementById("audio-3"),
  document.getElementById("audio-4"),
  document.getElementById("audio-5")
];

// Array to store MP3 file paths - AÑADE TUS ARCHIVOS MP3 AQUÍ
const mp3Files = [
  "luna.mp3",              // Song 1: Luna - Zoé
  "chachacha.mp3",         // Song 2: Chachachá - Josean Log
  "soledad.mp3",  // Song 3: Soledad y el Mar - Natalia Lafourcade
  "yung.mp3",              // Song 4: Blue - Yung Kai
  "compartir.mp3"          // Song 5: Compartir - Carla Morrison
];

// Load MP3 files into audio elements
audioElements.forEach((audio, index) => {
  audio.src = mp3Files[index];
  
  // Event listener for when song ends
  audio.addEventListener('ended', () => {
    setTimeout(() => {
      nextButton.click();
    }, 500);
  });
  
  // Update progress bar as audio plays
  audio.addEventListener('timeupdate', () => {
    if (index === currentIndex && !isPaused) {
      const progress = (audio.currentTime / audio.duration) * 100;
      progressEls[index].style.width = progress + "%";
      updateTimeIndicator(index, progress, audio.currentTime, audio.duration);
    }
  });
  
  // Update duration when metadata loads
  audio.addEventListener('loadedmetadata', () => {
    const durationSpan = songInfos[index].querySelector('.duration');
    durationSpan.textContent = formatTime(audio.duration);
  });
});

// Helper: format seconds to mm:ss
function formatTime(seconds) {
  if (isNaN(seconds)) return "0:00";
  let m = Math.floor(seconds / 60);
  let s = Math.floor(seconds % 60);
  return m + ":" + (s < 10 ? "0" + s : s);
}

// Update time-indicator with real audio time
function updateTimeIndicator(index, progressPct, currentTime, duration) {
  const indicator = songInfos[index].querySelector(".time-indicator");
  const elapsedSpan = indicator.querySelector(".elapsed");
  const remainingSpan = indicator.querySelector(".remaining");

  if (currentTime !== undefined && duration !== undefined) {
    elapsedSpan.innerText = formatTime(currentTime);
    remainingSpan.innerText = "-" + formatTime(duration - currentTime);
  } else {
    elapsedSpan.innerText = "0:00";
    remainingSpan.innerText = "-0:00";
  }
}

function updateActiveSong(index) {
  // Stop all audio
  audioElements.forEach((audio, i) => {
    audio.pause();
    audio.currentTime = 0;
    if (i !== index) {
      progressEls[i].style.width = "0%";
      songInfos[i].classList.remove("active");
    }
  });

  // Update UI
  items.forEach((item, i) => {
    if (i === index) {
      item.checked = true;
      songInfos[i].classList.add("active");
    } else {
      songInfos[i].classList.remove("active");
    }
  });

  // Play current song
  audioElements[index].play().catch(err => {
    console.log("Error playing audio:", err);
  });

  // Apply theme based on the currently selected card
  const card = document.getElementById(`song-${index + 1}`);
  if (card) {
    applySoftTheme(card);
  }
}

prevButton.addEventListener("click", () => {
  currentIndex = (currentIndex - 1 + items.length) % items.length;
  isPaused = false;
  pauseButton.textContent = "▐▐";
  updateActiveSong(currentIndex);
});

nextButton.addEventListener("click", () => {
  currentIndex = (currentIndex + 1) % items.length;
  isPaused = false;
  pauseButton.textContent = "▐▐";
  updateActiveSong(currentIndex);
});

pauseButton.addEventListener("click", () => {
  const currentAudio = audioElements[currentIndex];
  if (!isPaused) {
    currentAudio.pause();
    isPaused = true;
    pauseButton.textContent = "►";
  } else {
    currentAudio.play().catch(err => {
      console.log("Error playing audio:", err);
    });
    isPaused = false;
    pauseButton.textContent = "▐▐";
  }
});

// Initialize first song (don't auto-play until modal is closed)
items[0].checked = true;
songInfos[0].classList.add("active");

/* Favorite Button Toggle */
document.getElementById("favorite").addEventListener("click", function () {
  this.classList.toggle("favorited");
});

/* Preload card colors and apply dynamic theme */
function preloadCardColors() {
  const cards = document.querySelectorAll(".card");
  let cardsLoaded = 0;

  cards.forEach((card) => {
    const img = card.querySelector("img");
    if (!img) return;

    getAverageColor(img, (ar, ag, ab) => {
      card.dataset.avgR = ar;
      card.dataset.avgG = ag;
      card.dataset.avgB = ab;

      const [dr, dg, db] = shiftLightness(ar, ag, ab, -0.25);
      card.dataset.darkR = dr;
      card.dataset.darkG = dg;
      card.dataset.darkB = db;

      // Set initial card background & border color
      card.style.backgroundColor = `rgb(${ar}, ${ag}, ${ab})`;
      card.style.borderColor = `rgb(${dr}, ${dg}, ${db})`;

      cardsLoaded++;
      if (cardsLoaded === cards.length) {
        updateModalTheme();
      }
    });
  });
}

/* Update modal theme to match the Season card (#song-1) */
function updateModalTheme() {
  const seasonCard = document.getElementById("song-1");
  if (seasonCard) {
    const ar = seasonCard.dataset.avgR || 200;
    const ag = seasonCard.dataset.avgG || 200;
    const ab = seasonCard.dataset.avgB || 200;
    const [lr, lg, lb] = shiftLightness(ar, ag, ab, 0.6);

    const modalContent = document.getElementById("modalContent");
    modalContent.style.background = `rgb(${lr}, ${lg}, ${lb})`;

    const dr = seasonCard.dataset.darkR || 70;
    const dg = seasonCard.dataset.darkG || 70;
    const db = seasonCard.dataset.darkB || 70;
    modalContent.style.borderColor = `rgb(${dr}, ${dg}, ${db})`;
    modalContent.style.color = `rgb(${dr}, ${dg}, ${db})`;
  }
}

/* Apply soft theme based on card color */
function applySoftTheme(card) {
  const ar = parseInt(card.dataset.avgR || 200);
  const ag = parseInt(card.dataset.avgG || 200);
  const ab = parseInt(card.dataset.avgB || 200);

  const dr = parseInt(card.dataset.darkR || 70);
  const dg = parseInt(card.dataset.darkG || 70);
  const db = parseInt(card.dataset.darkB || 70);

  const container = document.querySelector(".container");
  const body = document.querySelector("body");

  // Lighten the card's average color for background
  const [lr, lg, lb] = shiftLightness(ar, ag, ab, 0.3);
  body.style.background = `linear-gradient(135deg, rgb(${lr},${lg},${lb}) 0%, #ffffff 80%)`;

  container.style.borderColor = `rgb(${dr}, ${dg}, ${db})`;
  container.style.color = `rgb(${dr}, ${dg}, ${db})`;

  const [cr, cg, cb] = shiftLightness(ar, ag, ab, 0.6);
  container.style.backgroundColor = `rgb(${cr},${cg},${cb})`;

  const player = document.querySelector(".player");
  player.style.borderColor = `rgb(${dr}, ${dg}, ${db})`;
  player.style.color = `rgb(${dr}, ${dg}, ${db})`;

  const [pr, pg, pb] = shiftLightness(ar, ag, ab, 0.45);
  player.style.backgroundColor = `rgb(${pr}, ${pg}, ${pb})`;

  const bars = document.querySelectorAll(".progress-bar");
  bars.forEach((bar) => {
    bar.style.backgroundColor = `rgb(${ar}, ${ag}, ${ab})`;
  });

  const fills = document.querySelectorAll(".progress");
  fills.forEach((fill) => {
    fill.style.backgroundColor = `rgb(${dr}, ${dg}, ${db})`;
  });

  const leftH1 = document.querySelector(".left-side h1");
  const leftP = document.querySelector(".left-side p");
  leftH1.style.color = `rgb(${dr}, ${dg}, ${db})`;
  leftP.style.color = `rgb(${dr}, ${dg}, ${db})`;

  const controls = document.querySelectorAll(".controls button");
  controls.forEach((btn) => {
    btn.style.color = `rgb(${dr}, ${dg}, ${db})`;
  });
}

/* Helper: shift lightness */
function shiftLightness(r, g, b, factor) {
  if (factor < -1) factor = -1;
  if (factor > 1) factor = 1;

  let { h, s, l } = rgbToHsl(r, g, b);

  // Increase or decrease lightness by a percentage of itself
  l = l + factor * l;
  if (l < 0) l = 0;
  if (l > 1) l = 1;

  let { rr, gg, bb } = hslToRgb(h, s, l);
  return [Math.round(rr), Math.round(gg), Math.round(bb)];
}

/* Helper: get average color from image */
function getAverageColor(img, cb) {
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d");
  const tempImg = new Image();
  tempImg.crossOrigin = "Anonymous";
  tempImg.src = img.src;

  tempImg.onload = function () {
    c.width = tempImg.width;
    c.height = tempImg.height;
    ctx.drawImage(tempImg, 0, 0);
    try {
      const data = ctx.getImageData(0, 0, c.width, c.height).data;
      let rSum = 0,
        gSum = 0,
        bSum = 0;
      const totalPixels = data.length / 4;

      for (let i = 0; i < data.length; i += 4) {
        rSum += data[i];
        gSum += data[i + 1];
        bSum += data[i + 2];
      }

      const rAvg = Math.floor(rSum / totalPixels);
      const gAvg = Math.floor(gSum / totalPixels);
      const bAvg = Math.floor(bSum / totalPixels);

      cb(rAvg, gAvg, bAvg);
    } catch {
      // Fallback if crossOrigin/canvas is blocked
      cb(200, 200, 200);
    }
  };

  tempImg.onerror = function () {
    cb(200, 200, 200);
  };
}

// Optional: Monitor image changes and reload colors
// Uncomment the following if you want automatic detection of image URL changes
/*
const observer = new MutationObserver((mutations) => {
  mutations.forEach((mutation) => {
    if (mutation.type === 'attributes' && mutation.attributeName === 'src') {
      const img = mutation.target;
      const card = img.closest('.card');
      if (card && card.id) {
        setTimeout(() => reloadCardColor(card.id), 100);
      }
    }
  });
});

document.querySelectorAll('.card img').forEach((img) => {
  observer.observe(img, { attributes: true });
});
*/

/* RGB <-> HSL conversions */
function rgbToHsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h, s;
  let l = (max + min) / 2;

  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return { h, s, l };
}

function hslToRgb(h, s, l) {
  let r, g, b;
  if (s === 0) {
    r = g = b = l; // achromatic
  } else {
    function hue2rgb(p, q, t) {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return { rr: r * 255, gg: g * 255, bb: b * 255 };
}