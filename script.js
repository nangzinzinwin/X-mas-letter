// Cache DOM references once to avoid repeated lookups during animations and interactions.
const envelope = document.getElementById("envelope");
const introScreen = document.getElementById("introScreen");
const letterScreen = document.getElementById("letterScreen");
const letterPaper = document.getElementById("letterPaper");
const questionCard = document.getElementById("questionCard");
const celebrationScreen = document.getElementById("celebrationScreen");
const closeLetter = document.getElementById("closeLetter");
const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const pleaText = document.getElementById("pleaText");
const restartBtn = document.getElementById("restartBtn");
const confettiContainer = document.getElementById("confettiContainer");
const snowLayer = document.getElementById("snowLayer");
const musicToggle = document.getElementById("musicToggle");
const musicLabel = document.getElementById("musicLabel");

// Inline SVG templates used for ambient falling holiday particles without relying on emojis.
const CHRISTMAS_SVGS = [
  '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#6f9c7b" stroke-width="1.8" stroke-linecap="round"><line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="5" y1="5" x2="19" y2="19"/><line x1="19" y1="5" x2="5" y2="19"/></svg>',
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="#d9a441"><polygon points="12,2 14.8,8.8 22,9.3 16.5,14 18.2,21 12,17.3 5.8,21 7.5,14 2,9.3 9.2,8.8"/></svg>',
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none"><circle cx="12" cy="14" r="7" fill="#c94a4a" opacity="0.85"/><rect x="10" y="5" width="4" height="3" rx="1" fill="#d9a441"/></svg>',
  '<svg viewBox="0 0 24 24" width="22" height="22" fill="none"><polygon points="12,3 5,18 19,18" fill="#7aa686"/><rect x="10.5" y="18" width="3" height="3" fill="#9c6b4e"/></svg>',
];

// Spawn a single falling holiday SVG and remove it after its animation finishes to keep the DOM light.
function spawnSnowParticle() {
  const particle = document.createElement("span");
  particle.className = "snow-particle";
  particle.innerHTML =
    CHRISTMAS_SVGS[Math.floor(Math.random() * CHRISTMAS_SVGS.length)];
  particle.style.left = `${Math.random() * 100}%`;
  particle.style.animationDuration = `${6 + Math.random() * 6}s`;
  snowLayer.appendChild(particle);

  particle.addEventListener("animationend", () => particle.remove());
}

setInterval(spawnSnowParticle, 750);
for (let i = 0; i < 8; i++) {
  setTimeout(spawnSnowParticle, i * 240);
}

// Synthesize a gentle music-box "We Wish You a Merry Christmas" loop via Web Audio API so audio works offline.
const MELODY_NOTES = [
  { freq: 261.63, beats: 1 },
  { freq: 349.23, beats: 1 },
  { freq: 349.23, beats: 0.5 },
  { freq: 392.0, beats: 0.5 },
  { freq: 349.23, beats: 0.5 },
  { freq: 329.63, beats: 0.5 },
  { freq: 293.66, beats: 1 },
  { freq: 293.66, beats: 1 },
  { freq: 293.66, beats: 1 },
  { freq: 392.0, beats: 1 },
  { freq: 392.0, beats: 0.5 },
  { freq: 440.0, beats: 0.5 },
  { freq: 392.0, beats: 0.5 },
  { freq: 349.23, beats: 0.5 },
  { freq: 329.63, beats: 1 },
  { freq: 261.63, beats: 1 },
  { freq: 261.63, beats: 1 },
  { freq: 440.0, beats: 1 },
  { freq: 440.0, beats: 0.5 },
  { freq: 466.16, beats: 0.5 },
  { freq: 440.0, beats: 0.5 },
  { freq: 392.0, beats: 0.5 },
  { freq: 349.23, beats: 1 },
  { freq: 293.66, beats: 1 },
  { freq: 261.63, beats: 0.5 },
  { freq: 261.63, beats: 0.5 },
  { freq: 293.66, beats: 1 },
  { freq: 392.0, beats: 1 },
  { freq: 329.63, beats: 1 },
  { freq: 349.23, beats: 2 },
];

let audioCtx = null;
let isPlayingMusic = false;
let melodyTimer = null;
let currentNoteIndex = 0;

function playNextNote() {
  if (!isPlayingMusic || !audioCtx) return;

  const note = MELODY_NOTES[currentNoteIndex];
  const durationSec = note.beats * 0.42;
  const now = audioCtx.currentTime;

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(note.freq, now);

  // Soft attack and decay envelope mimics a music box chime.
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.12, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + durationSec);

  currentNoteIndex = (currentNoteIndex + 1) % MELODY_NOTES.length;
  melodyTimer = setTimeout(playNextNote, durationSec * 1000);
}

function toggleMusic() {
  if (!isPlayingMusic) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    isPlayingMusic = true;
    musicToggle.classList.add("playing");
    musicToggle.setAttribute("aria-pressed", "true");
    musicLabel.textContent = "Pause Music";
    playNextNote();
  } else {
    isPlayingMusic = false;
    clearTimeout(melodyTimer);
    musicToggle.classList.remove("playing");
    musicToggle.setAttribute("aria-pressed", "false");
    musicLabel.textContent = "Play Music";
  }
}

musicToggle.addEventListener("click", toggleMusic);

// Track open state to prevent double-triggering timers during the flap transition.
let letterOpened = false;

function openEnvelope() {
  if (letterOpened) return;
  letterOpened = true;

  envelope.classList.add("open");

  setTimeout(() => {
    introScreen.classList.add("hidden");
    letterScreen.classList.remove("hidden");
    letterPaper.classList.remove("hidden");

    // Give the reader a moment with the letter before revealing the playful question.
    setTimeout(() => {
      questionCard.classList.remove("hidden");
    }, 2200);
  }, 700);
}

envelope.addEventListener("click", openEnvelope);
envelope.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    openEnvelope();
  }
});

// Reset the experience cleanly when closing the letter.
function closeLetterAndReset() {
  letterOpened = false;
  questionCard.classList.add("hidden");
  letterScreen.classList.add("hidden");
  introScreen.classList.remove("hidden");
  envelope.classList.remove("open");
  resetNoButton();
  pleaText.textContent = "";
}

closeLetter.addEventListener("click", closeLetterAndReset);

// Playful Burmese teasing lines shown whenever the visitor tries to decline.
const noMessages = [
  "ဟာ... တကယ်ကြီး No နှိပ်မလို့လား?",
  "Christmas နေ့မှာ အသည်းမခွဲပါနဲ့နော်...",
  "တစ်နှစ်တောင် စောင့်ခဲ့ရတာကို ပြန်စဉ်းစားပါဦး",
  "No ခလုတ်က ထွက်ပြေးနေပြီနော်!",
  "Santa Claus တောင် Yes နှိပ်ဖို့ ပြောနေတယ်",
  "ရှက်နေတာမလား၊ Yes လေးပဲ နှိပ်လိုက်ပါတော့",
  "Yes ခလုတ်က ပိုကြီးလာပြီနော်၊ မမြင်ဘူးလား?",
  "နောက်ဆုံးအကြိမ်... Marry me ပါဆို!",
];

let noClicks = 0;
let yesScale = 1;

function resetNoButton() {
  noClicks = 0;
  yesScale = 1;
  yesBtn.style.transform = "";
  noBtn.style.position = "";
  noBtn.style.left = "";
  noBtn.style.top = "";
  noBtn.style.transform = "";
  noBtn.textContent = "No";
}

function dodgeNoButton() {
  noClicks += 1;

  pleaText.textContent =
    noMessages[Math.min(noClicks - 1, noMessages.length - 1)];

  // Grow the Yes button on each refusal to nudge the visitor playfully.
  yesScale = Math.min(yesScale + 0.2, 2.2);
  yesBtn.style.transform = `scale(${yesScale})`;

  const cardRect = questionCard.getBoundingClientRect();
  const maxX = Math.max(cardRect.width - noBtn.offsetWidth - 20, 20);
  const maxY = Math.max(cardRect.height - noBtn.offsetHeight - 20, 20);
  const x = Math.random() * maxX;
  const y = Math.random() * maxY;

  noBtn.style.position = "absolute";
  noBtn.style.left = `${x}px`;
  noBtn.style.top = `${y}px`;

  if (noClicks >= 3) {
    const scale = Math.max(1 - noClicks * 0.08, 0.5);
    noBtn.style.transform = `scale(${scale})`;
  }

  if (noClicks >= 7) {
    noBtn.textContent = "Yes ပဲ နှိပ်တော့";
  }
}

noBtn.addEventListener("click", dodgeNoButton);

// Transition to the celebration screen with soft Christmas confetti.
yesBtn.addEventListener("click", () => {
  letterScreen.classList.add("hidden");
  celebrationScreen.classList.remove("hidden");
  launchConfetti();
});

function launchConfetti() {
  const colors = [
    "#c94a4a",
    "#7aa686",
    "#d9a441",
    "#a3c4aa",
    "#9e2f2f",
    "#f3d58d",
    "#cbe0cf",
  ];

  for (let i = 0; i < 110; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.backgroundColor =
      colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDuration = `${2.5 + Math.random() * 3}s`;
    piece.style.animationDelay = `${Math.random() * 1.4}s`;
    piece.style.transform = `rotate(${Math.random() * 360}deg)`;
    confettiContainer.appendChild(piece);

    piece.addEventListener("animationend", () => piece.remove());
  }
}

restartBtn.addEventListener("click", () => {
  confettiContainer.innerHTML = "";
  celebrationScreen.classList.add("hidden");
  introScreen.classList.remove("hidden");
  letterOpened = false;
  envelope.classList.remove("open");
  resetNoButton();
  pleaText.textContent = "";
});
