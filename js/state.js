// ===== Game State =====
const STATE = {
  // Setup
  players: [],
  mode: 'both',          // 'existing' | 'custom' | 'both'
  
  // Custom words pool (accumulated across all players)
  customWords: [],
  
  // Current round
  currentWord: null,     // string
  impostorIndices: [],   // array of numbers (player indices)
  
  // Flow tracking
  currentPhase: 'setup', // 'setup' | 'custom-input' | 'role-reveal' | 'post-reveal' | 'gameplay'
  revealPlayerIndex: 0,  // which player is currently revealing
  customInputPlayerIndex: 0, // whose turn to input custom words
};

// ===== Setup =====
function initGame(players, mode) {
  STATE.players = players;
  STATE.mode = mode;
  STATE.customWords = [];
  STATE.currentWord = null;
  STATE.impostorIndices = [];
  STATE.customInputPlayerIndex = 0;

  // Determine next phase: if mode involves custom words, go to input. Otherwise start round.
  if (mode === 'custom' || mode === 'both') {
    STATE.currentPhase = 'custom-input';
  } else {
    startNewRound();
  }
}

function resetGame() {
  STATE.players = [];
  STATE.mode = 'both';
  STATE.customWords = [];
  STATE.currentWord = null;
  STATE.impostorIndices = [];
  STATE.currentPhase = 'setup';
  STATE.revealPlayerIndex = 0;
  STATE.customInputPlayerIndex = 0;
}

// ===== Custom Words =====
function addCustomWords(wordsArray) {
  // wordsArray is an array of trimmed strings (can be empty)
  STATE.customWords = STATE.customWords.concat(wordsArray.filter(w => w.length > 0));
}

// ===== Round Management =====
function startNewRound() {
  // Pick word from appropriate pool(s)
  const customPool = STATE.customWords;
  const existingPool = EXISTING_WORDS.map(w => w.word);
  
  let pool;
  
  if (STATE.mode === 'custom') {
    if (customPool.length === 0) {
      // Fallback to existing if custom pool empty (shouldn't normally happen but safe)
      pool = existingPool;
    } else {
      pool = customPool;
    }
  } else if (STATE.mode === 'existing') {
    pool = existingPool;
  } else { // 'both'
    const customAvailable = customPool.length > 0;
    const existingAvailable = existingPool.length > 0;
    
    if (customAvailable && existingAvailable) {
      // 50% coin flip
      pool = Math.random() < 0.5 ? customPool : existingPool;
    } else if (customAvailable) {
      pool = customPool;
    } else {
      pool = existingPool;
    }
  }
  
  if (pool.length === 0) {
    // Should never happen (existing pool always has words) but fatal safety:
    pool = EXISTING_WORDS.map(w => w.word);
  }
  
  STATE.currentWord = pool[Math.floor(Math.random() * pool.length)];
  
  // Assign impostor(s)
  assignImpostors();
  
  // Move to role reveal
  STATE.revealPlayerIndex = 0;
  STATE.currentPhase = 'role-reveal';
}

function assignImpostors() {
  const count = CONFIG.IMPOSTOR_COUNT;
  const playerCount = STATE.players.length;
  
  if (playerCount <= count) {
    // All impostors? Edge case: minimum 3 players, 1 impostor. But if count == playerCount, everyone is impostor.
    STATE.impostorIndices = Array.from({ length: playerCount }, (_, i) => i);
    return;
  }
  
  // Randomly select unique impostor indices
  const shuffled = [...Array(playerCount).keys()].sort(() => Math.random() - 0.5);
  STATE.impostorIndices = shuffled.slice(0, count);
}

// ===== Player Role Helpers =====
function isImpostor(playerIndex) {
  return STATE.impostorIndices.includes(playerIndex);
}

function getImpostorHint() {
  // Find the existing word object to get hints
  const wordObj = EXISTING_WORDS.find(w => w.word === STATE.currentWord);
  
  if (!wordObj || wordObj.hints.length === 0) return null;
  
  // Return one random hint
  return wordObj.hints[Math.floor(Math.random() * wordObj.hints.length)];
}

// ===== Custom Words Input Navigation =====
function moveToNextCustomPlayer() {
  STATE.customInputPlayerIndex++;
  
  if (STATE.customInputPlayerIndex >= STATE.players.length) {
    // All players have given their custom words, start round
    startNewRound();
    return true; // indicate we've moved to round
  }
  return false; // still in custom input phase
}