// ===== Screen Navigation =====
function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
  document.getElementById(screenId).classList.remove('hidden');
}

// ===== Setup Screen =====
function renderSetup() {
  showScreen('setup-screen');
  const modeBtns = document.querySelectorAll('.mode-btn');
  modeBtns.forEach(btn => {
    btn.classList.toggle('selected', btn.dataset.mode === STATE.mode);
  });
  document.getElementById('player-names').value = '';
}

// ===== Custom Words Input Screen =====
function renderCustomWordsInput() {
  showScreen('custom-words-screen');
  const playerName = STATE.players[STATE.customInputPlayerIndex];
  document.getElementById('custom-words-player-label').textContent =
    `${playerName}, enter your words`;
  document.querySelectorAll('.word-input').forEach(inp => (inp.value = ''));
  const backBtn = document.getElementById('custom-words-back-btn');
  backBtn.style.display = STATE.customInputPlayerIndex > 0 ? 'block' : 'none';
}

// ===== Role Reveal Screen =====
function renderRoleReveal() {
  showScreen('role-reveal-screen');
  const playerName = STATE.players[STATE.revealPlayerIndex];
  document.getElementById('reveal-player-name').textContent =
    `Pass to ${playerName}`;
  hideRevealContent(); // reset reveal area to hidden
  const backBtn = document.getElementById('reveal-back-btn');
  backBtn.style.display = STATE.revealPlayerIndex > 0 ? 'inline-block' : 'none';
  const nextBtn = document.getElementById('reveal-next-btn');
  nextBtn.textContent =
    STATE.revealPlayerIndex === STATE.players.length - 1 ? 'Done' : 'Next Player';
}

// ===== Post‑Reveal & Gameplay =====
function renderPostReveal() {
  showScreen('post-reveal-screen');
}

function renderGameplay() {
  showScreen('gameplay-screen');
}

// ===== Reveal Content (Hold‑to‑Reveal) =====
function showRevealContent() {
  document.getElementById('reveal-instruction').classList.add('hidden');
  const contentDiv = document.getElementById('reveal-content');
  contentDiv.classList.remove('hidden');

  const rolePara = document.getElementById('reveal-role');
  const hintPara = document.getElementById('reveal-hint');

  if (isImpostor(STATE.revealPlayerIndex)) {
    rolePara.textContent = 'You are the impostor';
    // Show hint only if the current word is from the existing pool
    const wordObj = EXISTING_WORDS.find(w => w.word === STATE.currentWord);
    if (wordObj && wordObj.hints.length > 0) {
      hintPara.textContent =
        `Hint: ${wordObj.hints[Math.floor(Math.random() * wordObj.hints.length)]}`;
    } else {
      hintPara.textContent = '';
    }
  } else {
    rolePara.textContent = STATE.currentWord;
    hintPara.textContent = '';
  }

  document.getElementById('reveal-area').classList.add('holding');
}

function hideRevealContent() {
  document.getElementById('reveal-instruction').classList.remove('hidden');
  document.getElementById('reveal-content').classList.add('hidden');
  document.getElementById('reveal-area').classList.remove('holding');
}