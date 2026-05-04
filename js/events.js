// ===== Event Setup =====
function setupEventListeners() {
  // -- Setup screen --
  document.getElementById('start-btn').addEventListener('click', handleStartGame);

  document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', handleModeSelect);
  });

  // -- Custom words input --
  document.getElementById('custom-words-next-btn').addEventListener('click', handleCustomWordsNext);
  document.getElementById('custom-words-back-btn').addEventListener('click', handleCustomWordsBack);

  // -- Role reveal: hold-to-reveal --
  const revealArea = document.getElementById('reveal-area');
  revealArea.addEventListener('touchstart', onRevealTouchStart, { passive: false });
  revealArea.addEventListener('touchend', onRevealTouchEnd);
  revealArea.addEventListener('touchcancel', onRevealTouchEnd);
  revealArea.addEventListener('contextmenu', e => e.preventDefault()); // suppress long-press menu

  // -- Role reveal navigation --
  document.getElementById('reveal-next-btn').addEventListener('click', handleRevealNext);
  document.getElementById('reveal-back-btn').addEventListener('click', handleRevealBack);

  // -- Post-reveal --
  document.getElementById('start-game-btn').addEventListener('click', () => {
    STATE.currentPhase = 'gameplay';
    renderGameplay();
  });

  // -- Gameplay --
  document.getElementById('next-round-btn').addEventListener('click', () => {
    startNewRound();
    renderRoleReveal();
  });
  document.getElementById('restart-btn').addEventListener('click', () => {
    resetGame();
    renderSetup();
  });
}

// ===== Setup Handlers =====
function handleStartGame() {
  const namesInput = document.getElementById('player-names').value.trim();
  if (!namesInput) return;

  const names = namesInput.split(',').map(n => n.trim()).filter(n => n.length > 0);

  if (names.length < CONFIG.MIN_PLAYERS) {
    alert(`Enter at least ${CONFIG.MIN_PLAYERS} players.`);
    return;
  }

  initGame(names, STATE.mode);

  // After init, STATE.currentPhase determines next screen
  if (STATE.currentPhase === 'custom-input') {
    renderCustomWordsInput();
  } else {
    renderRoleReveal();
  }
}

function handleModeSelect(e) {
  const btn = e.currentTarget;
  const mode = btn.dataset.mode;
  STATE.mode = mode;
  document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
}

// ===== Custom Words Handlers =====
function handleCustomWordsNext() {
  const inputs = document.querySelectorAll('.word-input');
  const words = [];
  inputs.forEach(inp => {
    const val = inp.value.trim();
    if (val) words.push(val);
  });
  addCustomWords(words);

  const finished = moveToNextCustomPlayer();
  if (finished) {
    // All custom words done, now start round
    renderRoleReveal();
  } else {
    renderCustomWordsInput();
  }
}

function handleCustomWordsBack() {
  // Just go back to previous player, without saving current (allow re-do)
  if (STATE.customInputPlayerIndex > 0) {
    STATE.customInputPlayerIndex--;
    renderCustomWordsInput();
  }
}

// ===== Role Reveal Handlers (Hold-to-Reveal) =====
function onRevealTouchStart(e) {
  e.preventDefault();  // prevent any default long-press / selection
  showRevealContent();
}

function onRevealTouchEnd(e) {
  hideRevealContent();
}

function handleRevealNext() {
  // Move to next player, or to post-reveal if last
  const isLast = STATE.revealPlayerIndex === STATE.players.length - 1;

  if (isLast) {
    STATE.currentPhase = 'post-reveal';
    renderPostReveal();
  } else {
    STATE.revealPlayerIndex++;
    renderRoleReveal();
  }
}

function handleRevealBack() {
  // Go back one player, pre‑reveal screen (content hidden)
  if (STATE.revealPlayerIndex > 0) {
    STATE.revealPlayerIndex--;
    renderRoleReveal();
  }
}