const pages = [...document.querySelectorAll('.page')];
const dots = [...document.querySelectorAll('.side-btn')];
const sideNav = document.getElementById('sideNav');
const backButton = document.getElementById('backButton');
const nextButton = document.getElementById('nextButton');
const pageLabel = document.getElementById('pageLabel');
const pageNames = ['COVER', 'THE LETTER', 'OUR MEMORIES', 'LOVE NOTES', 'ROMAN URDU', 'ALWAYS'];
let currentPage = 0;

function showPage(index) {
  currentPage = Math.max(0, Math.min(pages.length - 1, index));
  pages.forEach((page, i) => page.classList.toggle('active', i === currentPage));
  dots.forEach((dot, i) => {
    const active = i === currentPage;
    dot.classList.toggle('active', active);
    if (active) dot.setAttribute('aria-current', 'page');
    else dot.removeAttribute('aria-current');
  });
  backButton.disabled = currentPage === 0;
  nextButton.disabled = currentPage === pages.length - 1;
  pageLabel.textContent = pageNames[currentPage];
  sideNav.style.setProperty('--i', currentPage);
  window.scrollTo({ top: 0, behavior: 'smooth' });
  sprinklePetals(currentPage === 5 ? 12 : 6);
}

dots.forEach((dot) => dot.addEventListener('click', () => showPage(Number(dot.dataset.page))));
document.querySelectorAll('[data-go]').forEach((button) => {
  button.addEventListener('click', () => showPage(Number(button.dataset.go)));
});
backButton.addEventListener('click', () => showPage(currentPage - 1));
nextButton.addEventListener('click', () => showPage(currentPage + 1));

const envelope = document.getElementById('envelope');
function openEnvelope() {
  envelope.classList.add('open');
  envelope.setAttribute('aria-label', 'Envelope opened. Continue to the letter');
  window.setTimeout(() => showPage(1), 850);
}
envelope.addEventListener('click', openEnvelope);
envelope.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    openEnvelope();
  }
});

const quotes = [
  'You make the ordinary feel like my favorite place to be.',
  'If I could keep one moment, I would keep finding you in every room.',
  'Home is less a place and more the way I feel when I am with you.',
  'In every version of my favorite day, you are there.'
];
let quoteIndex = 0;
const quoteText = document.querySelector('.quote-feature blockquote');
const quoteCount = document.getElementById('quoteCount');
function changeQuote(direction) {
  quoteIndex = (quoteIndex + direction + quotes.length) % quotes.length;
  quoteText.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 360, easing: 'ease-out' });
  quoteText.textContent = quotes[quoteIndex];
  quoteCount.textContent = `${String(quoteIndex + 1).padStart(2, '0')} / ${String(quotes.length).padStart(2, '0')}`;
}
document.getElementById('prevQuote').addEventListener('click', () => changeQuote(-1));
document.getElementById('nextQuote').addEventListener('click', () => changeQuote(1));

function sprinklePetals(count) {
  const layer = document.getElementById('petals');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < count; i += 1) {
    const petal = document.createElement('span');
    petal.className = 'petal';
    petal.textContent = Math.random() > 0.5 ? '♡' : '✿';
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.setProperty('--duration', `${5 + Math.random() * 4}s`);
    petal.style.setProperty('--size', `${10 + Math.random() * 13}px`);
    petal.style.setProperty('--drift', `${-60 + Math.random() * 120}px`);
    petal.addEventListener('animationend', () => petal.remove(), { once: true });
    layer.append(petal);
  }
}

document.addEventListener('keydown', (event) => {
  if (document.body.classList.contains('locked') || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'ArrowRight') showPage(currentPage + 1);
  if (event.key === 'ArrowLeft') showPage(currentPage - 1);
});

/* ---------- Locker ---------- */
const SECRET = '170206';
let entry = '';
let unlocking = false;
let shaking = false;
const lock = document.getElementById('lock');
const lockBadge = document.getElementById('lockBadge');
const lockCharacters = document.getElementById('lockCharacters');
const lockDots = [...document.querySelectorAll('#lockDots i')];
const lockMsg = document.getElementById('lockMsg');
const keypad = document.getElementById('keypad');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

lockDots.forEach((d, i) => d.style.setProperty('--d', i));
keypad.querySelectorAll('button[data-key]').forEach((b, i) => b.style.setProperty('--k', i));

function setLockMsg(text) {
  if (lockMsg.textContent === text) return;
  lockMsg.textContent = text;
  if (!reducedMotion.matches && lockMsg.animate) {
    lockMsg.animate(
      [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 240, easing: 'ease-out' }
    );
  }
}

let nudgeTimer;
function pulseBadge() {
  if (reducedMotion.matches) return;
  window.clearTimeout(nudgeTimer);
  lockBadge.classList.remove('nudge');
  if (lockCharacters) lockCharacters.classList.remove('nudge');
  void lockBadge.offsetWidth;
  lockBadge.classList.add('nudge');
  if (lockCharacters) lockCharacters.classList.add('nudge');
  nudgeTimer = window.setTimeout(() => {
    lockBadge.classList.remove('nudge');
    if (lockCharacters) lockCharacters.classList.remove('nudge');
  }, 300);
}

function flashKey(key) {
  const btn = keypad.querySelector(`button[data-key="${key}"]`);
  if (!btn) return;
  btn.classList.add('pressed');
  window.setTimeout(() => btn.classList.remove('pressed'), 160);
}

function paintDots() {
  lockDots.forEach((d, i) => {
    d.classList.toggle('on', i < entry.length);
    d.classList.toggle('cur', !unlocking && !shaking && i === entry.length);
  });
}
paintDots();

function unlock() {
  lock.classList.add('open');
  document.body.classList.remove('locked');
  document.querySelectorAll('header[inert], main[inert]').forEach((el) => el.removeAttribute('inert'));
  sprinklePetals(14);
}

function pressKey(k) {
  if (!document.body.classList.contains('locked') || unlocking || shaking) return;
  flashKey(k);
  if (k === 'del') {
    entry = entry.slice(0, -1);
  } else if (entry.length < SECRET.length) {
    entry += k;
    pulseBadge();
  }
  setLockMsg('Enter our secret code to open');
  paintDots();
  if (entry.length === SECRET.length) {
    if (entry === SECRET) {
      unlocking = true;
      paintDots();
      setLockMsg('Welcome, my love ♡');
      lock.classList.add('unlocking');
      window.setTimeout(unlock, reducedMotion.matches ? 150 : 760);
    } else {
      shaking = true;
      paintDots();
      setLockMsg('Not quite. Try our special date');
      lock.classList.add('shake');
      window.setTimeout(() => {
        lock.classList.remove('shake');
        shaking = false;
        entry = '';
        paintDots();
      }, 520);
    }
  }
}
keypad.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-key]');
  if (b) pressKey(b.dataset.key);
});
document.addEventListener('keydown', (e) => {
  if (!document.body.classList.contains('locked')) return;
  if (/^[0-9]$/.test(e.key)) pressKey(e.key);
  else if (e.key === 'Backspace') pressKey('del');
});

/* ---------- Instagram like buttons ---------- */
document.querySelectorAll('.ig-like').forEach((b) => b.addEventListener('click', () => b.classList.toggle('liked')));

/* ---------- Photo layout tabs & animations ---------- */
document.querySelectorAll('.lay').forEach((lay) => {
  lay.querySelectorAll('.ig-post, .polaroid, .mosaic .ph, .frame, .pf-grid .ph, .sb-card, .sb-note, .h-item, .tl-item').forEach((item, i) => {
    item.style.setProperty('--gi', i);
  });
});
document.querySelectorAll('.memory-grid .memory-card').forEach((card, i) => card.style.setProperty('--gi', i));

document.querySelectorAll('.lt').forEach((tab) => tab.addEventListener('click', () => {
  document.querySelectorAll('.lt').forEach((t) => t.classList.toggle('active', t === tab));
  document.querySelectorAll('.lay').forEach((p) => p.classList.toggle('active', p.dataset.layout === tab.dataset.layout));
  tab.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
}));

const photoStack = document.getElementById('photoStack');
if (photoStack) {
  let flipping = false;
  let touchStartX = 0;
  let touchStartY = 0;
  let swiped = false;
  const flipStack = (dir = 1) => {
    const top = photoStack.firstElementChild;
    if (!top || flipping) return;
    flipping = true;
    const cls = dir < 0 ? 'leaving-left' : 'leaving';
    top.classList.add(cls);
    window.setTimeout(() => {
      top.classList.remove(cls);
      photoStack.appendChild(top);
      flipping = false;
    }, reducedMotion.matches ? 60 : 320);
  };
  photoStack.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    swiped = false;
  }, { passive: true });
  photoStack.addEventListener('touchend', (e) => {
    if (!e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
      swiped = true;
      flipStack(dx < 0 ? -1 : 1);
    }
  }, { passive: true });
  photoStack.addEventListener('click', () => {
    if (swiped) { swiped = false; return; }
    flipStack(1);
  });
  photoStack.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      flipStack(1);
    }
  });
}

/* ---------- Final Funny Photo Puzzle ---------- */
const puzzleBoard = document.getElementById('puzzleBoard');
if (puzzleBoard) {
  const puzzleQuip = document.getElementById('puzzleQuip');
  const puzzleMovesEl = document.getElementById('puzzleMoves');
  const puzzleWin = document.getElementById('puzzleWin');
  const puzzleWinSub = document.getElementById('puzzleWinSub');
  const puzzlePeekOverlay = document.getElementById('puzzlePeekOverlay');
  const puzzlePeekBtn = document.getElementById('puzzlePeekBtn');
  const puzzleResetBtn = document.getElementById('puzzleResetBtn');
  const puzzleReplayBtn = document.getElementById('puzzleReplayBtn');

  let order = [];
  let selectedIdx = null;
  let moves = 0;
  let solved = false;
  let peekTimer = null;

  const quips = [
    'Warming up those brain cells... cute! 🧠',
    'Hmm, squinting at the screen definitely helps 👀',
    'Plot twist: the corners are trickier than they look 🤭',
    'Okay, ice cream debt is officially getting serious 🍦',
    'So close! Or are you just admiring the photo? ✨'
  ];

  function shufflePuzzle() {
    order = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    do {
      for (let i = order.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
    } while (order.filter((p, idx) => p !== idx).length < 6);
  }

  function updateQuip() {
    if (solved) {
      puzzleQuip.textContent = 'Piece by piece, nailed it! ✨';
      return;
    }
    const rightCount = order.filter((p, idx) => p === idx).length;
    if (moves === 0) {
      puzzleQuip.textContent = 'Tap two pieces to swap. Over 10 swaps = you owe me ice cream 🍦';
    } else if (rightCount >= 7) {
      puzzleQuip.textContent = 'Ooh almost there! Don’t blink now! ✨';
    } else if (moves <= 2) {
      puzzleQuip.textContent = quips[0];
    } else if (moves <= 5) {
      puzzleQuip.textContent = quips[1];
    } else if (moves <= 8) {
      puzzleQuip.textContent = quips[2];
    } else if (moves <= 11) {
      puzzleQuip.textContent = quips[3];
    } else {
      puzzleQuip.textContent = quips[4];
    }
  }

  function renderPuzzle(swapped = []) {
    puzzleBoard.innerHTML = '';
    puzzleBoard.classList.toggle('solved', solved);
    order.forEach((piece, idx) => {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'puzzle-tile';
      if (idx === selectedIdx) tile.classList.add('selected');
      if (piece === idx) tile.classList.add('correct');
      if (swapped.includes(idx)) tile.classList.add('swap-pop');
      const col = piece % 3;
      const row = Math.floor(piece / 3);
      tile.style.backgroundPosition = `${col * 50}% ${row * 50}%`;
      tile.setAttribute('aria-label', `Tile ${idx + 1}`);
      tile.addEventListener('click', () => handleTileClick(idx));
      puzzleBoard.appendChild(tile);
    });
    puzzleMovesEl.textContent = String(moves);
    updateQuip();
  }

  function handleTileClick(idx) {
    if (solved) return;
    if (selectedIdx === null) {
      selectedIdx = idx;
      renderPuzzle();
      return;
    }
    if (selectedIdx === idx) {
      selectedIdx = null;
      renderPuzzle();
      return;
    }
    const a = selectedIdx;
    [order[a], order[idx]] = [order[idx], order[a]];
    selectedIdx = null;
    moves += 1;
    solved = order.every((p, pos) => p === pos);
    renderPuzzle([a, idx]);

    if (solved) {
      puzzleWin.hidden = false;
      if (moves <= 6) {
        puzzleWinSub.textContent = `Solved in just ${moves} swaps! Genius alert — okay, I owe YOU ice cream 🍦♡`;
      } else if (moves <= 10) {
        puzzleWinSub.textContent = `Solved in ${moves} swaps! Smooth moves, my favorite human ✨`;
      } else {
        puzzleWinSub.textContent = `Solved in ${moves} swaps! Over 10 swaps = ice cream date officially locked in 🍦😂`;
      }
      sprinklePetals(22);
    }
  }

  function initPuzzle() {
    window.clearTimeout(peekTimer);
    puzzlePeekOverlay.classList.remove('show');
    selectedIdx = null;
    moves = 0;
    solved = false;
    puzzleWin.hidden = true;
    shufflePuzzle();
    renderPuzzle();
  }

  puzzlePeekBtn.addEventListener('click', () => {
    if (solved) return;
    window.clearTimeout(peekTimer);
    puzzlePeekOverlay.classList.add('show');
    puzzleQuip.textContent = 'No peeking! (okay fine, just 1 second 👀)';
    peekTimer = window.setTimeout(() => {
      puzzlePeekOverlay.classList.remove('show');
      updateQuip();
    }, 1200);
  });

  puzzleResetBtn.addEventListener('click', initPuzzle);
  puzzleReplayBtn.addEventListener('click', initPuzzle);
  initPuzzle();
}
