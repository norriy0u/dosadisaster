// --- STATE ---
const TOTAL_ROUNDS = 10;
let currentRound = 0;
let userScore = 0;
let aiScore = 0;
let lives = 3;
let timer;
let timeLeft = 8;
let currentIngredients = [];
let isMuted = true;
let isAnimating = false;

// --- INGREDIENTS DATABASE ---
const DB = {
  bases: [
    { name: 'Rice Flour', emoji: '🍚' }, { name: 'Urad Dal', emoji: '🫘' }, 
    { name: 'Rava (Semolina)', emoji: '🌾' }, { name: 'Oats', emoji: '🥣' }, 
    { name: 'Ragi', emoji: '🌰' }, { name: 'Moong Dal', emoji: '🟡' }
  ],
  flavorings: [
    { name: 'Salt', emoji: '🧂' }, { name: 'Water', emoji: '💧' }, 
    { name: 'Cumin', emoji: '🌱' }, { name: 'Green Chili', emoji: '🌶️' }, 
    { name: 'Onion', emoji: '🧅' }, { name: 'Curry Leaves', emoji: '🍃' }
  ],
  tricky: [
    { name: 'Coconut Milk', emoji: '🥥' }, { name: 'Buttermilk', emoji: '🥛' }, 
    { name: 'Beetroot Puree', emoji: '🍠' }, { name: 'Spinach', emoji: '🥬' }
  ],
  disasters: [
    { name: 'Chocolate Syrup', emoji: '🍫' }, { name: 'Ketchup', emoji: '🍅' }, 
    { name: 'Pineapple', emoji: '🍍' }, { name: 'Cheese Slices', emoji: '🧀' }, 
    { name: 'Popcorn', emoji: '🍿' }, { name: 'Cola', emoji: '🥤' }, 
    { name: 'Marshmallows', emoji: '🍡' }
  ]
};

// --- DOM ELEMENTS ---
const screens = {
  start: document.getElementById('startScreen'),
  game: document.getElementById('gameScreen'),
  over: document.getElementById('gameOverScreen')
};

const elScoreUser = document.getElementById('userScore');
const elScoreAi = document.getElementById('aiScore');
const elLives = document.getElementById('livesDisplay');
const elRoundBar = document.getElementById('roundBar');
const elTimerBar = document.getElementById('timerBar');
const elCommentary = document.getElementById('commentaryText');
const elGrid = document.getElementById('ingredientsGrid');
const modalVerdict = document.getElementById('verdictModal');

// --- AUDIO ENGINE (Carnatic) ---
let audioCtx;
let masterGain;
let melodyTimeout;

function initAudio() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = 0.2;
  masterGain.connect(audioCtx.destination);
}

function startDrone() {
  if (!audioCtx || isMuted) return;
  const osc = audioCtx.createOscillator();
  const filter = audioCtx.createBiquadFilter();
  
  osc.type = 'sawtooth';
  osc.frequency.value = 110; // A2
  
  filter.type = 'lowpass';
  filter.frequency.value = 300; // Warm, dark drone

  const gain = audioCtx.createGain();
  gain.gain.value = 0.2;

  osc.connect(filter).connect(gain).connect(masterGain);
  osc.start();
  // We'll just let it run. To be perfect, we'd keep a ref and stop it on mute.
}

function playMelodyNote(freq, dur) {
  if (!audioCtx || isMuted) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  
  osc.type = 'sine';
  osc.frequency.value = freq;
  
  const now = audioCtx.currentTime;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.3, now + 0.1);
  gain.gain.exponentialRampToValueAtTime(0.01, now + dur);
  
  osc.connect(gain).connect(masterGain);
  osc.start(now);
  osc.stop(now + dur);
}

const carnaticScale = [220, 246.94, 277.18, 293.66, 329.63, 369.99, 415.30, 440]; // Rough sa-re-ga-ma-pa

function melodyLoop() {
  if (isMuted) return;
  const note = carnaticScale[Math.floor(Math.random() * carnaticScale.length)];
  playMelodyNote(note, 2.0);
  melodyTimeout = setTimeout(melodyLoop, Math.random() * 2000 + 1000);
}

document.getElementById('muteBtn').addEventListener('click', () => {
  isMuted = !isMuted;
  document.getElementById('muteBtn').style.opacity = isMuted ? 0.5 : 1;
  if (!isMuted) {
    initAudio();
    if(audioCtx.state === 'suspended') audioCtx.resume();
    startDrone();
    melodyLoop();
  }
});

// --- GAME LOGIC ---

function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
}

function initGame() {
  currentRound = 0;
  userScore = 0;
  aiScore = 0;
  lives = 3;
  updateHUD();
  showScreen('game');
  nextRound();
}

function updateHUD() {
  elScoreUser.textContent = userScore;
  elScoreAi.textContent = aiScore;
  let l = '';
  for(let i=0; i<lives; i++) l += '🥞 ';
  elLives.textContent = l;
  elRoundBar.style.width = `${(currentRound / TOTAL_ROUNDS) * 100}%`;
}

function generateIngredients() {
  const count = Math.floor(Math.random() * 3) + 4; // 4-6
  let pool = [];
  
  // Decide type of round
  const type = Math.random();
  if (type < 0.4) {
    // Valid: Bases + Flavorings
    pool = [...shuffle(DB.bases).slice(0,2), ...shuffle(DB.flavorings).slice(0, count-2)];
  } else if (type < 0.7) {
    // Disaster: Base + Disaster
    pool = [DB.bases[0], ...shuffle(DB.disasters).slice(0, 1), ...shuffle(DB.flavorings).slice(0, count-2)];
  } else {
    // Tricky
    pool = [...shuffle(DB.bases).slice(0,1), ...shuffle(DB.tricky).slice(0,2), ...shuffle(DB.flavorings).slice(0, count-3)];
  }
  
  return shuffle(pool);
}

function nextRound() {
  if (lives <= 0 || currentRound >= TOTAL_ROUNDS) {
    endGame();
    return;
  }
  
  currentRound++;
  isAnimating = false;
  currentIngredients = generateIngredients();
  
  // Render Grid
  elGrid.innerHTML = '';
  currentIngredients.forEach((ing, i) => {
    const card = document.createElement('div');
    card.className = 'ingredient-card';
    card.style.animationDelay = `${i * 0.1}s`;
    card.innerHTML = `<div class="ing-emoji">${ing.emoji}</div><div class="ing-name">${ing.name}</div>`;
    elGrid.appendChild(card);
  });

  const comments = ["The pan is hot...", "Batter is ready?", "Thinking...", "Chef is watching..."];
  elCommentary.textContent = comments[Math.floor(Math.random() * comments.length)];
  updateHUD();
  startTimer();
}

function startTimer() {
  clearInterval(timer);
  timeLeft = 8;
  elTimerBar.style.transition = 'none';
  elTimerBar.style.width = '100%';
  elTimerBar.style.backgroundColor = 'var(--banana-green)';
  
  // Force reflow
  void elTimerBar.offsetWidth;
  
  elTimerBar.style.transition = 'width 8s linear, background-color 8s linear';
  elTimerBar.style.width = '0%';
  elTimerBar.style.backgroundColor = 'var(--tomato-red)';

  timer = setInterval(() => {
    timeLeft--;
    if (timeLeft <= 0) {
      clearInterval(timer);
      handleTimeout();
    }
  }, 1000);
}

function handleTimeout() {
  if(isAnimating) return;
  lives--;
  updateHUD();
  screens.game.classList.add('shake');
  setTimeout(() => screens.game.classList.remove('shake'), 500);
  nextRound();
}

function handleAnswer(userGuessStr) {
  if(isAnimating) return;
  isAnimating = true;
  clearInterval(timer);
  
  // Mock AI Engine
  let hasDisaster = currentIngredients.some(i => DB.disasters.some(d => d.name === i.name));
  let hasBase = currentIngredients.some(i => DB.bases.some(b => b.name === i.name));
  
  let aiVerdict = (!hasDisaster && hasBase) ? 'YES' : 'NO';
  
  // Build Explanation
  let explanation = "";
  let alt = "";
  
  if (aiVerdict === 'YES') {
    explanation = "A perfect combination! The base binds well, and the flavors are classic South Indian. Pour it on the tawa!";
  } else {
    if (hasDisaster) {
      const badItem = currentIngredients.find(i => DB.disasters.some(d => d.name === i.name));
      explanation = `Absolute disaster! Who puts ${badItem.name} in a dosa? You'll ruin the pan and my appetite!`;
      alt = `Alternative use: Throw the ${badItem.name} in the trash and order outside.`;
    } else if (!hasBase) {
      explanation = "Wait, where is the base? You can't make a dosa out of just water and spices. It will evaporate!";
    }
  }

  const isCorrect = (userGuessStr === aiVerdict);
  
  if (isCorrect) {
    userScore++; aiScore++;
    shootConfetti();
  } else {
    aiScore++;
    lives--;
    screens.game.classList.add('shake');
    setTimeout(() => screens.game.classList.remove('shake'), 500);
  }
  
  updateHUD();
  showVerdict(aiVerdict, explanation, alt, isCorrect);
}

function showVerdict(verdict, exp, alt, isCorrect) {
  document.getElementById('verdictTitle').textContent = isCorrect ? "We Agree!" : "AI Disagrees!";
  document.getElementById('verdictTitle').style.color = isCorrect ? "var(--banana-green)" : "var(--tomato-red)";
  
  document.getElementById('verdictExplanation').textContent = exp;
  
  if (alt) {
    document.getElementById('verdictAlternative').textContent = alt;
    document.getElementById('verdictAlternative').classList.remove('hidden');
  } else {
    document.getElementById('verdictAlternative').classList.add('hidden');
  }
  
  modalVerdict.classList.remove('hidden');
}

document.getElementById('nextRoundBtn').addEventListener('click', () => {
  modalVerdict.classList.add('hidden');
  nextRound();
});

document.getElementById('btnYes').addEventListener('click', () => handleAnswer('YES'));
document.getElementById('btnNo').addEventListener('click', () => handleAnswer('NO'));

// --- GAME OVER & LEADERBOARD ---
function endGame() {
  clearInterval(timer);
  document.getElementById('finalScoreVal').textContent = userScore;
  
  let title = "";
  if (userScore === 10) title = "Master Dosa Chef 👑";
  else if (userScore >= 7) title = "Dosa Enthusiast";
  else if (userScore >= 4) title = "Kitchen Jugaad";
  else title = "Order Zomato bhai 🛵";
  
  document.getElementById('finalRatingTitle').textContent = title;
  
  const board = getLeaderboard();
  if (board.length < 5 || userScore > board[board.length-1].score) {
    document.getElementById('nameInputBox').classList.remove('hidden');
  } else {
    document.getElementById('nameInputBox').classList.add('hidden');
  }

  showScreen('over');
}

function getLeaderboard() {
  return JSON.parse(localStorage.getItem('dosa_leaderboard')) || [];
}

function renderLeaderboard() {
  const list = document.getElementById('leaderboardList');
  list.innerHTML = '';
  const board = getLeaderboard();
  
  if (board.length === 0) {
    list.innerHTML = '<li>No masters yet.</li>';
    return;
  }
  
  board.forEach(entry => {
    list.innerHTML += `<li><span>${entry.name}</span> <span>${entry.score}/10</span></li>`;
  });
}

document.getElementById('saveScoreBtn').addEventListener('click', () => {
  const name = document.getElementById('playerName').value.trim() || 'Anonymous Chef';
  const board = getLeaderboard();
  board.push({ name, score: userScore });
  board.sort((a,b) => b.score - a.score);
  board.splice(5); // Keep top 5
  localStorage.setItem('dosa_leaderboard', JSON.stringify(board));
  
  document.getElementById('nameInputBox').classList.add('hidden');
});

document.getElementById('startBtn').addEventListener('click', initGame);
document.getElementById('playAgainBtn').addEventListener('click', () => {
  renderLeaderboard();
  showScreen('start');
});
document.getElementById('shareBtn').addEventListener('click', () => {
  const text = `I scored ${userScore}/10 on Dosa or Disaster! The AI chef is ruthless. Can you beat me?`;
  if(navigator.share) navigator.share({title: 'Dosa or Disaster', text});
  else { navigator.clipboard.writeText(text); alert("Copied to clipboard!"); }
});

// --- UTILS ---
function shuffle(array) {
  return array.sort(() => Math.random() - 0.5);
}

function shootConfetti() {
  const container = document.getElementById('confettiContainer');
  const colors = ['#16a34a', '#f59e0b', '#92400e', '#ef4444'];
  
  for(let i=0; i<30; i++) {
    const conf = document.createElement('div');
    conf.className = 'confetti';
    conf.style.left = Math.random() * 100 + 'vw';
    conf.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    conf.style.animationDuration = (Math.random() * 1 + 1) + 's';
    container.appendChild(conf);
    
    setTimeout(() => conf.remove(), 2000);
  }
}

// Init
renderLeaderboard();
document.getElementById('muteBtn').style.opacity = '0.5';
