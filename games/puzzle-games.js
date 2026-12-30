/**
 * 🧩 BRAIN & PUZZLE GAMES MODULE (Games #07 - #11)
 * 2048 Cute Merge, Word Guess, Save the Balloons, Garden Minesweeper, Sliding 15-Puzzle
 */
(() => {
  'use strict';
  window.ArcadeGames = window.ArcadeGames || {};

  // ==========================================================================
  // #07 2048 CUTE MERGE
  // ==========================================================================
  window.ArcadeGames.game2048 = {
    title: '👑 2048 Cute Merge',
    rules: [
      'Use <strong>Arrow Keys</strong>, <strong>Swipe</strong> on the grid, or tap the <strong>D-Pad buttons</strong> below.',
      'Matching baby items slide together and merge into a higher item (2 ➔ 4 ➔ 8 ... ➔ 2048 Crown!).',
      'Keep merging without filling the 4×4 board!'
    ],
    mount(stage, app) {
      const ICONS = {
        2: '🍼', 4: '🧦', 8: '🐥', 16: '🐰', 32: '🐱',
        64: '🧸', 128: '🎀', 256: '🌸', 512: '🎈', 1024: '💎', 2048: '👑'
      };
      let grid = Array.from({ length: 4 }, () => Array(4).fill(0));
      let score = 0;
      let best = Number(localStorage.getItem('arcade_2048_best') || 0);
      let won = false;
      let touchStart = null;

      stage.innerHTML = `
        <div class="dyn-card">
          <div class="dyn-stats-row cols-2">
            <div class="dyn-stat-box"><div class="dyn-stat-lbl">Score</div><div class="dyn-stat-val" id="g2-score">0</div></div>
            <div class="dyn-stat-box"><div class="dyn-stat-lbl">🏆 Best</div><div class="dyn-stat-val" id="g2-best">${best}</div></div>
          </div>
        </div>
        <div class="grid-2048" id="g2-grid"></div>
        <div class="dpad-controls">
          <div></div><button class="dpad-btn" data-dir="up">⬆️</button><div></div>
          <button class="dpad-btn" data-dir="left">⬅️</button>
          <button class="dpad-btn" data-dir="down">⬇️</button>
          <button class="dpad-btn" data-dir="right">➡️</button>
        </div>
        <div class="dyn-btn-row">
          <button class="dyn-btn primary" id="g2-restart">🔄 New Game</button>
        </div>
      `;

      const gridEl = stage.querySelector('#g2-grid');
      const scoreEl = stage.querySelector('#g2-score');
      const bestEl = stage.querySelector('#g2-best');

      const spawnTile = () => {
        const empty = [];
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (grid[r][c] === 0) empty.push([r, c]);
        if (empty.length === 0) return;
        const [r, c] = empty[Math.floor(Math.random() * empty.length)];
        grid[r][c] = Math.random() < 0.9 ? 2 : 4;
      };

      const render = () => {
        scoreEl.textContent = score;
        if (score > best) {
          best = score;
          localStorage.setItem('arcade_2048_best', String(best));
        }
        bestEl.textContent = best;
        gridEl.innerHTML = '';
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 4; c++) {
            const val = grid[r][c];
            const cell = document.createElement('div');
            cell.className = 'tile-2048' + (val ? ` v${Math.min(val, 2048)}` : '');
            if (val) {
              cell.innerHTML = `<span class="t-emoji">${ICONS[val] || '👑'}</span><span class="t-num">${val}</span>`;
            }
            gridEl.appendChild(cell);
          }
        }
      };

      const slideRowLeft = (row) => {
        const nonZero = row.filter(x => x !== 0);
        const merged = [];
        let gained = 0;
        for (let i = 0; i < nonZero.length; i++) {
          if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
            const nv = nonZero[i] * 2;
            merged.push(nv);
            gained += nv;
            if (nv === 2048 && !won) {
              won = true;
              app.sound.playWin();
              app.confetti.burst(80);
              setTimeout(() => app.openVictoryModal('👑', '2048 Crown!', 'You merged your way to the Golden Crown! 🎉', 0), 300);
            }
            i++;
          } else {
            merged.push(nonZero[i]);
          }
        }
        while (merged.length < 4) merged.push(0);
        return { merged, gained };
      };

      const canMove = () => {
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 4; c++) {
            if (grid[r][c] === 0) return true;
            if (c < 3 && grid[r][c] === grid[r][c + 1]) return true;
            if (r < 3 && grid[r][c] === grid[r + 1][c]) return true;
          }
        }
        return false;
      };

      const move = (dir) => {
        let changed = false;
        let totalGained = 0;
        const copy = grid.map(r => [...r]);

        const applyLine = (getLine, setLine) => {
          for (let i = 0; i < 4; i++) {
            const line = getLine(i);
            const { merged, gained } = slideRowLeft(line);
            totalGained += gained;
            if (merged.some((v, idx) => v !== line[idx])) changed = true;
            setLine(i, merged);
          }
        };

        if (dir === 'left') {
          applyLine(r => copy[r], (r, m) => { copy[r] = m; });
        } else if (dir === 'right') {
          applyLine(r => [...copy[r]].reverse(), (r, m) => { copy[r] = m.reverse(); });
        } else if (dir === 'up') {
          applyLine(c => [copy[0][c], copy[1][c], copy[2][c], copy[3][c]], (c, m) => { for (let r = 0; r < 4; r++) copy[r][c] = m[r]; });
        } else if (dir === 'down') {
          applyLine(c => [copy[3][c], copy[2][c], copy[1][c], copy[0][c]], (c, m) => { for (let r = 0; r < 4; r++) copy[3 - r][c] = m[r]; });
        }

        if (changed) {
          grid = copy;
          score += totalGained;
          if (totalGained > 0) app.sound.playPop(620);
          else app.sound.playClick();
          spawnTile();
          render();
          if (!canMove()) {
            app.sound.playDraw();
            setTimeout(() => app.openVictoryModal('🧸', 'No More Moves!', `Final Score: ${score}! Play again to beat your best!`, 0, reset), 300);
          }
        }
      };

      const reset = () => {
        grid = Array.from({ length: 4 }, () => Array(4).fill(0));
        score = 0;
        won = false;
        spawnTile();
        spawnTile();
        render();
      };

      const onKey = (e) => {
        const map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
        if (map[e.key]) {
          e.preventDefault();
          move(map[e.key]);
        }
      };

      const onTouchStart = (e) => {
        touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      };
      const onTouchEnd = (e) => {
        if (!touchStart) return;
        const dx = e.changedTouches[0].clientX - touchStart.x;
        const dy = e.changedTouches[0].clientY - touchStart.y;
        touchStart = null;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
        if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left');
        else move(dy > 0 ? 'down' : 'up');
      };

      window.addEventListener('keydown', onKey);
      gridEl.addEventListener('touchstart', onTouchStart, { passive: true });
      gridEl.addEventListener('touchend', onTouchEnd, { passive: true });
      stage.querySelectorAll('.dpad-btn').forEach(b => b.addEventListener('click', () => move(b.dataset.dir)));
      stage.querySelector('#g2-restart').addEventListener('click', () => { app.sound.playClick(); reset(); });

      reset();
      return () => {
        window.removeEventListener('keydown', onKey);
      };
    }
  };

  // ==========================================================================
  // #08 WORD GUESS (MINI WORDLE - 1P & 2P CUSTOM WORD)
  // ==========================================================================
  window.ArcadeGames.wordguess = {
    title: '🔤 Word Guess (Wordle)',
    rules: [
      'Guess the secret <strong>5-letter word</strong> in 6 tries!',
      '🟩 <strong>Green</strong> = Right letter in the right spot.<br>🟨 <strong>Yellow</strong> = Letter is in the word, wrong spot.<br>⬜ <strong>Gray</strong> = Letter is not in the word.',
      'Try <strong>2P Challenge</strong> to type a secret 5-letter word for a friend!'
    ],
    mount(stage, app) {
      const WORDS = [
        'APPLE','BEACH','BERRY','BLOOM','BRAIN','BREAD','BRUSH','BUNNY','CANDY','CHAIR',
        'CHEEK','CHESS','CLOUD','CLOWN','COOKIE','CORAL','CRAFT','CROWN','DANCE','DAISY',
        'DREAM','DRINK','EAGLE','EARTH','FAIRY','FEAST','FLAME','FLOAT','FLUTE','FROST',
        'FRUIT','FUNNY','GHOST','GIANT','GLIDE','GLOBE','GRAPE','GRASS','GREEN','HAPPY',
        'HEART','HONEY','HORSE','HOUSE','JELLY','JOLLY','JUICE','KITTY','KOALA','LEMON',
        'LIGHT','LILAC','LUCKY','MAGIC','MANGO','MAPLE','MELON','MERRY','MOUSE','MUSIC',
        'NURSE','OCEAN','OLIVE','OTTER','PANDA','PARTY','PEACH','PEARL','PETAL','PIANO',
        'PILOT','PIZZA','PLANT','PLUSH','PRIZE','PUPPY','QUEEN','QUIET','RADAR','RAINY',
        'RIVER','ROBIN','ROBOT','ROUND','ROYAL','SALAD','SAUCE','SCARF','SHARK','SHEEP',
        'SHELL','SHINE','SHIRT','SHOES','SKATE','SLEEP','SLIDE','SMILE','SNAIL','SNAKE',
        'SNOWY','SPARK','SPELL','SPICE','SPOON','SPORT','SQUAD','STAGE','STAMP','STARS',
        'STEAM','STONE','STORM','STORY','SUGAR','SUNNY','SUPER','SWEET','SWING','TABLE',
        'TEDDY','TIGER','TOAST','TOOTH','TOWEL','TOWER','TRAIN','TREAT','TRUCK','TULIP',
        'UNCLE','VALUE','VIDEO','VOICE','WAGON','WATCH','WATER','WHALE','WHEEL','WHITE',
        'WINGS','WORLD','YOUTH','ZEBRA'
      ].filter(w => w.length === 5);

      let mode = '1p';
      let secret = '';
      let guesses = [];
      let current = '';
      let gameOver = false;
      let keyStates = {};

      stage.innerHTML = `
        <div class="dyn-card">
          <div class="dyn-pill-tabs">
            <button class="dyn-pill-tab active" data-m="1p">🎲 1P Random Word</button>
            <button class="dyn-pill-tab" data-m="2p">👥 2P Secret Word</button>
          </div>
          <div id="wg-custom-box" class="secret-input-row" style="display:none;">
            <input type="password" maxlength="5" id="wg-secret-in" class="secret-input" placeholder="Enter 5-letter word..." />
            <button class="dyn-btn primary" id="wg-set-btn">Lock 🔒</button>
          </div>
        </div>
        <div class="turn-banner"><span class="status-avatar">🔤</span><span class="status-text" id="wg-status">Type a 5-letter word and press Enter!</span></div>
        <div class="wordle-board" id="wg-board"></div>
        <div class="qwerty-kb" id="wg-kb"></div>
        <div class="dyn-btn-row">
          <button class="dyn-btn primary" id="wg-restart">🔄 New Word</button>
        </div>
      `;

      const boardEl = stage.querySelector('#wg-board');
      const kbEl = stage.querySelector('#wg-kb');
      const statusEl = stage.querySelector('#wg-status');
      const customBox = stage.querySelector('#wg-custom-box');
      const secretIn = stage.querySelector('#wg-secret-in');

      const evaluateGuess = (guess, target) => {
        const res = Array(5).fill('absent');
        const counts = {};
        for (let i = 0; i < 5; i++) {
          if (guess[i] === target[i]) res[i] = 'correct';
          else counts[target[i]] = (counts[target[i]] || 0) + 1;
        }
        for (let i = 0; i < 5; i++) {
          if (res[i] === 'correct') continue;
          if (counts[guess[i]] > 0) {
            res[i] = 'present';
            counts[guess[i]]--;
          }
        }
        return res;
      };

      const renderBoard = () => {
        boardEl.innerHTML = '';
        for (let r = 0; r < 6; r++) {
          const rowEl = document.createElement('div');
          rowEl.className = 'wordle-row';
          const isPast = r < guesses.length;
          const isCurr = r === guesses.length;
          const word = isPast ? guesses[r].word : (isCurr ? current : '');
          const evalArr = isPast ? guesses[r].eval : [];

          for (let c = 0; c < 5; c++) {
            const cell = document.createElement('div');
            cell.className = 'wordle-cell';
            const ch = word[c] || '';
            cell.textContent = ch;
            if (ch && isCurr) cell.classList.add('filled');
            if (isPast) cell.classList.add(evalArr[c]);
            rowEl.appendChild(cell);
          }
          boardEl.appendChild(rowEl);
        }
      };

      const renderKb = () => {
        const rows = [
          ['Q','W','E','R','T','Y','U','I','O','P'],
          ['A','S','D','F','G','H','J','K','L'],
          ['ENTER','Z','X','C','V','B','N','M','⌫']
        ];
        kbEl.innerHTML = '';
        rows.forEach(r => {
          const rowDiv = document.createElement('div');
          rowDiv.className = 'kb-row';
          r.forEach(k => {
            const btn = document.createElement('button');
            btn.className = 'kb-key';
            if (k.length > 1) btn.classList.add('wide');
            if (keyStates[k]) btn.classList.add(keyStates[k]);
            btn.textContent = k;
            btn.addEventListener('click', () => handleInput(k));
            rowDiv.appendChild(btn);
          });
          kbEl.appendChild(rowDiv);
        });
      };

      const startNewWord = (custom = null) => {
        secret = custom || WORDS[Math.floor(Math.random() * WORDS.length)];
        guesses = [];
        current = '';
        gameOver = false;
        keyStates = {};
        statusEl.textContent = custom
          ? 'Secret word locked! Pass to your friend to guess!'
          : 'Guess the 5-letter word in 6 tries!';
        renderBoard();
        renderKb();
      };

      const handleInput = (key) => {
        if (gameOver) return;
        if (!secret) {
          statusEl.textContent = 'Enter a 5-letter secret word first!';
          return;
        }
        if (key === '⌫' || key === 'BACKSPACE') {
          if (current.length > 0) {
            current = current.slice(0, -1);
            app.sound.playClick();
            renderBoard();
          }
          return;
        }
        if (key === 'ENTER') {
          if (current.length < 5) {
            app.sound.playDraw();
            statusEl.textContent = 'Need 5 letters before submitting!';
            return;
          }
          const ev = evaluateGuess(current, secret);
          guesses.push({ word: current, eval: ev });

          const rank = { absent: 1, present: 2, correct: 3 };
          for (let i = 0; i < 5; i++) {
            const ch = current[i];
            if (!keyStates[ch] || rank[ev[i]] > rank[keyStates[ch]]) {
              keyStates[ch] = ev[i];
            }
          }

          const won = current === secret;
          current = '';
          renderBoard();
          renderKb();

          if (won) {
            gameOver = true;
            app.sound.playWin();
            app.confetti.burst(80);
            statusEl.textContent = `🎉 You guessed "${secret}" in ${guesses.length}/6 tries!`;
            setTimeout(() => app.openVictoryModal('🔤', 'Word Master!', `Solved "${secret}" in ${guesses.length} tries! 🎉`, 0, () => {
              if (mode === '1p') startNewWord();
            }), 400);
          } else if (guesses.length >= 6) {
            gameOver = true;
            app.sound.playDraw();
            statusEl.textContent = `😢 Out of tries! The word was ${secret}!`;
          } else {
            app.sound.playPop(540);
            statusEl.textContent = `${6 - guesses.length} tries left!`;
          }
          return;
        }
        if (/^[A-Z]$/.test(key) && current.length < 5) {
          current += key;
          app.sound.playClick();
          renderBoard();
        }
      };

      const onKey = (e) => {
        if (document.activeElement === secretIn) return;
        const k = e.key.toUpperCase();
        if (k === 'ENTER' || k === 'BACKSPACE' || /^[A-Z]$/.test(k)) {
          e.preventDefault();
          handleInput(k);
        }
      };

      stage.querySelectorAll('.dyn-pill-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          stage.querySelectorAll('.dyn-pill-tab').forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          mode = tab.dataset.m;
          app.sound.playClick();
          customBox.style.display = mode === '2p' ? 'flex' : 'none';
          if (mode === '1p') startNewWord();
          else {
            secret = '';
            guesses = [];
            current = '';
            gameOver = false;
            keyStates = {};
            statusEl.textContent = 'Player 1: Type a secret 5-letter word above & press Lock!';
            renderBoard();
            renderKb();
          }
        });
      });

      stage.querySelector('#wg-set-btn').addEventListener('click', () => {
        const val = secretIn.value.trim().toUpperCase().replace(/[^A-Z]/g, '');
        if (val.length !== 5) {
          statusEl.textContent = 'Please type exactly 5 letters (A–Z)!';
          return;
        }
        secretIn.value = '';
        app.sound.playPop(700);
        startNewWord(val);
      });

      stage.querySelector('#wg-restart').addEventListener('click', () => {
        app.sound.playClick();
        if (mode === '1p') startNewWord();
        else statusEl.textContent = 'Type a new 5-letter word above and press Lock!';
      });

      window.addEventListener('keydown', onKey);
      startNewWord();
      return () => window.removeEventListener('keydown', onKey);
    }
  };

  // ==========================================================================
  // #09 SAVE THE BALLOONS (HANGMAN - 1P & 2P)
  // ==========================================================================
  window.ArcadeGames.balloons = {
    title: '🎈 Save the Balloons',
    rules: [
      'Guess the hidden word letter-by-letter.',
      'You start with <strong>6 pastel balloons</strong> keeping Teddy floating!',
      'Every wrong letter pops 1 balloon. Guess the word before all 6 pop!'
    ],
    mount(stage, app) {
      const BANK = [
        { word: 'TEDDYBEAR', hint: '🧸 Soft plush toy' },
        { word: 'BUTTERFLY', hint: '🦋 Colorful garden wings' },
        { word: 'RAINBOW', hint: '🌈 7 colors in the sky' },
        { word: 'STRAWBERRY', hint: '🍓 Sweet red berry' },
        { word: 'CHOCOLATE', hint: '🍫 Sweet brown treat' },
        { word: 'PINEAPPLE', hint: '🍍 Spiky tropical fruit' },
        { word: 'ELEPHANT', hint: '🐘 Big animal with trunk' },
        { word: 'SUNFLOWER', hint: '🌻 Tall yellow flower' },
        { word: 'SPACESHIP', hint: '🚀 Flies to the stars' },
        { word: 'CUPCAKE', hint: '🧁 Mini frosted cake' },
        { word: 'KANGAROO', hint: '🦘 Jumps with a pouch' },
        { word: 'WATERMELON', hint: '🍉 Juicy summer slice' },
        { word: 'PENGUIN', hint: '🐧 Cute tuxedo bird' },
        { word: 'FIREWORKS', hint: '🎆 Sparkles in night sky' }
      ];

      let mode = '1p';
      let target = '';
      let hint = '';
      let guessed = new Set();
      let mistakes = 0;
      const MAX_ERR = 6;
      let gameOver = false;

      stage.innerHTML = `
        <div class="dyn-card">
          <div class="dyn-pill-tabs">
            <button class="dyn-pill-tab active" data-m="1p">🎲 1P Word</button>
            <button class="dyn-pill-tab" data-m="2p">👥 2P Secret Word</button>
          </div>
          <div id="bl-custom" class="secret-input-row" style="display:none;">
            <input type="password" id="bl-in" class="secret-input" placeholder="Enter secret word (letters only)..." maxlength="14" />
            <button class="dyn-btn primary" id="bl-lock">Lock 🔒</button>
          </div>
          <div id="bl-stage-art" style="font-size:2rem;min-height:52px;display:flex;align-items:center;gap:6px;"></div>
          <div style="font-size:0.85rem;font-weight:700;color:var(--text-muted);" id="bl-hint"></div>
        </div>
        <div class="turn-banner"><span class="status-avatar">🎈</span><span class="status-text" id="bl-status">Pick a letter below!</span></div>
        <div class="word-slots" id="bl-slots"></div>
        <div class="alpha-grid" id="bl-alpha"></div>
        <div class="dyn-btn-row">
          <button class="dyn-btn primary" id="bl-restart">🎈 New Word</button>
        </div>
      `;

      const artEl = stage.querySelector('#bl-stage-art');
      const hintEl = stage.querySelector('#bl-hint');
      const slotsEl = stage.querySelector('#bl-slots');
      const alphaEl = stage.querySelector('#bl-alpha');
      const statusEl = stage.querySelector('#bl-status');
      const customBox = stage.querySelector('#bl-custom');
      const secretIn = stage.querySelector('#bl-in');

      const render = () => {
        const left = MAX_ERR - mistakes;
        const balloons = Array.from({ length: MAX_ERR }, (_, i) => (i < left ? '🎈' : '💨')).join('');
        artEl.innerHTML = `<span>🧸</span> <span>${balloons}</span>`;
        hintEl.textContent = hint ? `Hint: ${hint}` : '';

        slotsEl.innerHTML = '';
        for (const ch of target) {
          const slot = document.createElement('div');
          slot.className = 'word-slot';
          slot.textContent = (guessed.has(ch) || gameOver) ? ch : '';
          if (gameOver && !guessed.has(ch)) slot.style.color = '#ef4444';
          slotsEl.appendChild(slot);
        }

        alphaEl.innerHTML = '';
        for (let code = 65; code <= 90; code++) {
          const ch = String.fromCharCode(code);
          const btn = document.createElement('button');
          btn.className = 'alpha-btn';
          btn.textContent = ch;
          if (guessed.has(ch)) {
            btn.disabled = true;
            btn.classList.add(target.includes(ch) ? 'hit' : 'miss');
          } else if (gameOver || !target) {
            btn.disabled = true;
          }
          btn.addEventListener('click', () => guessLetter(ch));
          alphaEl.appendChild(btn);
        }
      };

      const startRound = (customWord = null) => {
        if (customWord) {
          target = customWord;
          hint = 'Friend Secret Word!';
        } else {
          const pick = BANK[Math.floor(Math.random() * BANK.length)];
          target = pick.word;
          hint = pick.hint;
        }
        guessed = new Set();
        mistakes = 0;
        gameOver = false;
        statusEl.textContent = `Save Teddy's ${MAX_ERR} balloons! Pick a letter!`;
        render();
      };

      const guessLetter = (ch) => {
        if (gameOver || guessed.has(ch) || !target) return;
        guessed.add(ch);
        if (target.includes(ch)) {
          app.sound.playPop(680);
          const allFound = [...target].every(l => guessed.has(l));
          if (allFound) {
            gameOver = true;
            app.sound.playWin();
            app.confetti.burst(75);
            statusEl.textContent = `🎉 You saved Teddy with ${MAX_ERR - mistakes} balloons left!`;
            setTimeout(() => app.openVictoryModal('🎈', 'Balloons Saved!', `You solved "${target}"! 🎉`, 0, () => {
              if (mode === '1p') startRound();
            }), 350);
          } else {
            statusEl.textContent = `✨ Nice! "${ch}" is in the word!`;
          }
        } else {
          mistakes++;
          app.sound.playDraw();
          if (mistakes >= MAX_ERR) {
            gameOver = true;
            statusEl.textContent = `💨 All balloons popped! The word was ${target}!`;
          } else {
            statusEl.textContent = `💨 Oops, "${ch}" popped a balloon! ${MAX_ERR - mistakes} left!`;
          }
        }
        render();
      };

      const onKey = (e) => {
        if (document.activeElement === secretIn) return;
        const ch = e.key.toUpperCase();
        if (/^[A-Z]$/.test(ch)) guessLetter(ch);
      };

      stage.querySelectorAll('.dyn-pill-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          stage.querySelectorAll('.dyn-pill-tab').forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          mode = tab.dataset.m;
          app.sound.playClick();
          customBox.style.display = mode === '2p' ? 'flex' : 'none';
          if (mode === '1p') startRound();
          else {
            target = '';
            hint = '';
            guessed = new Set();
            mistakes = 0;
            gameOver = false;
            statusEl.textContent = 'Player 1: Type a secret word above and press Lock!';
            render();
          }
        });
      });

      stage.querySelector('#bl-lock').addEventListener('click', () => {
        const val = secretIn.value.trim().toUpperCase().replace(/[^A-Z]/g, '');
        if (val.length < 3) {
          statusEl.textContent = 'Enter at least 3 letters (A–Z)!';
          return;
        }
        secretIn.value = '';
        app.sound.playPop(700);
        startRound(val);
      });

      stage.querySelector('#bl-restart').addEventListener('click', () => {
        app.sound.playClick();
        if (mode === '1p') startRound();
        else statusEl.textContent = 'Type a secret word above and press Lock!';
      });

      window.addEventListener('keydown', onKey);
      startRound();
      return () => window.removeEventListener('keydown', onKey);
    }
  };

  // ==========================================================================
  // #10 GARDEN MINESWEEPER (SLEEPING BEES)
  // ==========================================================================
  window.ArcadeGames.minesweeper = {
    title: '🌷 Garden Minesweeper',
    rules: [
      'Tap green patches to plant safe flowers. Numbers show how many <strong>🐝 Sleeping Bees</strong> touch that square!',
      'Switch between <strong>🌷 Dig</strong> and <strong>🚩 Flag</strong> (or right-click on desktop) to mark hidden bees!',
      'Your very first tap is always guaranteed safe!'
    ],
    mount(stage, app) {
      let size = 8, minesCount = 9;
      let board = [];
      let firstClick = true;
      let flagMode = false;
      let gameOver = false;

      stage.innerHTML = `
        <div class="dyn-card">
          <div class="dyn-pill-tabs">
            <button class="dyn-pill-tab active" data-sz="8" data-m="9">🌸 Easy (8×8)</button>
            <button class="dyn-pill-tab" data-sz="9" data-m="14">⚡ Medium (9×9)</button>
          </div>
          <div class="dyn-stats-row cols-2">
            <div class="dyn-stat-box"><div class="dyn-stat-lbl">🐝 Bees Left</div><div class="dyn-stat-val" id="ms-left">9</div></div>
            <div class="dyn-stat-box"><div class="dyn-stat-lbl">Mode</div><div class="dyn-stat-val" id="ms-mode-lbl" style="font-size:1rem;">🌷 Dig</div></div>
          </div>
        </div>
        <div class="turn-banner"><span class="status-avatar">🌷</span><span class="status-text" id="ms-status">Tap any patch to start digging!</span></div>
        <div class="mine-grid" id="ms-grid"></div>
        <div class="dyn-btn-row">
          <button class="dyn-btn secondary" id="ms-flag-toggle">🚩 Switch to Flag Mode</button>
          <button class="dyn-btn primary" id="ms-restart">🔄 New Garden</button>
        </div>
      `;

      const gridEl = stage.querySelector('#ms-grid');
      const statusEl = stage.querySelector('#ms-status');
      const leftEl = stage.querySelector('#ms-left');
      const flagBtn = stage.querySelector('#ms-flag-toggle');
      const modeLbl = stage.querySelector('#ms-mode-lbl');

      const numColors = ['', '#2563eb', '#16a34a', '#dc2626', '#7c3aed', '#b45309', '#0891b2', '#1e293b', '#475569'];

      const initBoard = () => {
        firstClick = true;
        gameOver = false;
        board = Array.from({ length: size }, () =>
          Array.from({ length: size }, () => ({ mine: false, rev: false, flag: false, adj: 0 }))
        );
        statusEl.textContent = 'Tap any patch to start digging!';
        render();
      };

      const placeMines = (safeR, safeC) => {
        let placed = 0;
        while (placed < minesCount) {
          const r = Math.floor(Math.random() * size);
          const c = Math.floor(Math.random() * size);
          if ((Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1) || board[r][c].mine) continue;
          board[r][c].mine = true;
          placed++;
        }
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            if (board[r][c].mine) continue;
            let count = 0;
            for (let dr = -1; dr <= 1; dr++) {
              for (let dc = -1; dc <= 1; dc++) {
                const nr = r + dr, nc = c + dc;
                if (nr >= 0 && nr < size && nc >= 0 && nc < size && board[nr][nc].mine) count++;
              }
            }
            board[r][c].adj = count;
          }
        }
      };

      const revealCell = (r, c) => {
        const cell = board[r][c];
        if (cell.rev || cell.flag) return;
        cell.rev = true;
        if (cell.adj === 0 && !cell.mine) {
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr, nc = c + dc;
              if (nr >= 0 && nr < size && nc >= 0 && nc < size && !board[nr][nc].rev) {
                revealCell(nr, nc);
              }
            }
          }
        }
      };

      const checkWin = () => {
        let unrevSafe = 0;
        for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (!board[r][c].mine && !board[r][c].rev) unrevSafe++;
        return unrevSafe === 0;
      };

      const render = () => {
        let flagged = 0;
        for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (board[r][c].flag) flagged++;
        leftEl.textContent = minesCount - flagged;

        gridEl.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
        gridEl.innerHTML = '';
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            const cell = board[r][c];
            const btn = document.createElement('button');
            btn.className = 'mine-cell';
            if (cell.rev) {
              btn.classList.add('revealed');
              if (cell.mine) {
                btn.classList.add('boom');
                btn.textContent = '🐝';
              } else if (cell.adj > 0) {
                btn.textContent = cell.adj;
                btn.style.color = numColors[cell.adj];
              } else {
                btn.textContent = '🌸';
                btn.style.fontSize = '0.75rem';
              }
            } else if (cell.flag) {
              btn.textContent = '🚩';
            }

            btn.addEventListener('click', () => onTap(r, c));
            btn.addEventListener('contextmenu', (e) => {
              e.preventDefault();
              toggleFlag(r, c);
            });
            gridEl.appendChild(btn);
          }
        }
      };

      const toggleFlag = (r, c) => {
        if (gameOver || board[r][c].rev) return;
        board[r][c].flag = !board[r][c].flag;
        app.sound.playClick();
        render();
      };

      const onTap = (r, c) => {
        if (gameOver) return;
        if (flagMode) { toggleFlag(r, c); return; }
        const cell = board[r][c];
        if (cell.flag || cell.rev) return;

        if (firstClick) {
          firstClick = false;
          placeMines(r, c);
        }

        if (cell.mine) {
          gameOver = true;
          for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) if (board[i][j].mine) board[i][j].rev = true;
          app.sound.playDraw();
          statusEl.textContent = '🐝 Bzz! You woke up a sleeping bee!';
          render();
          return;
        }

        revealCell(r, c);
        app.sound.playPop(580);
        if (checkWin()) {
          gameOver = true;
          app.sound.playWin();
          app.confetti.burst(80);
          statusEl.textContent = '🌷 All flowers bloomed safely! You WON!';
          render();
          setTimeout(() => app.openVictoryModal('🌷', 'Garden Clear!', 'Every safe flower uncovered without waking a bee! 🎉', 0, initBoard), 350);
          return;
        }
        statusEl.textContent = 'Keep digging safely!';
        render();
      };

      flagBtn.addEventListener('click', () => {
        flagMode = !flagMode;
        app.sound.playClick();
        modeLbl.textContent = flagMode ? '🚩 Flag' : '🌷 Dig';
        flagBtn.textContent = flagMode ? '🌷 Switch to Dig Mode' : '🚩 Switch to Flag Mode';
      });

      stage.querySelectorAll('.dyn-pill-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          stage.querySelectorAll('.dyn-pill-tab').forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          size = Number(tab.dataset.sz);
          minesCount = Number(tab.dataset.m);
          app.sound.playClick();
          initBoard();
        });
      });

      stage.querySelector('#ms-restart').addEventListener('click', () => { app.sound.playClick(); initBoard(); });
      initBoard();
      return () => {};
    }
  };

  // ==========================================================================
  // #11 SLIDING 15-PUZZLE
  // ==========================================================================
  window.ArcadeGames.sliding15 = {
    title: '🧩 Sliding 15-Puzzle',
    rules: [
      'Tap any tile next to the empty space (or use Arrow Keys) to slide it.',
      'Arrange numbers <strong>1 to 15</strong> in order with the empty spot at the bottom-right!',
      'Every scramble is guaranteed 100% solvable!'
    ],
    mount(stage, app) {
      let tiles = [];
      let moves = 0;
      let secs = 0;
      let timer = null;
      let solved = false;

      stage.innerHTML = `
        <div class="dyn-card">
          <div class="dyn-stats-row cols-2">
            <div class="dyn-stat-box"><div class="dyn-stat-lbl">Moves</div><div class="dyn-stat-val" id="s15-moves">0</div></div>
            <div class="dyn-stat-box"><div class="dyn-stat-lbl">Time</div><div class="dyn-stat-val" id="s15-time">00:00</div></div>
          </div>
        </div>
        <div class="slide-grid" id="s15-grid"></div>
        <div class="dyn-btn-row">
          <button class="dyn-btn primary" id="s15-restart">🔀 Scramble</button>
        </div>
      `;

      const gridEl = stage.querySelector('#s15-grid');
      const movesEl = stage.querySelector('#s15-moves');
      const timeEl = stage.querySelector('#s15-time');

      const scramble = () => {
        clearInterval(timer);
        tiles = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0];
        let emptyIdx = 15;
        let prev = -1;
        // Perform 180 legal random slides so puzzle is always 100% solvable
        for (let step = 0; step < 180; step++) {
          const er = Math.floor(emptyIdx / 4), ec = emptyIdx % 4;
          const neighbors = [];
          if (er > 0) neighbors.push(emptyIdx - 4);
          if (er < 3) neighbors.push(emptyIdx + 4);
          if (ec > 0) neighbors.push(emptyIdx - 1);
          if (ec < 3) neighbors.push(emptyIdx + 1);
          const choices = neighbors.filter(n => n !== prev);
          const pick = choices[Math.floor(Math.random() * choices.length)];
          [tiles[emptyIdx], tiles[pick]] = [tiles[pick], tiles[emptyIdx]];
          prev = emptyIdx;
          emptyIdx = pick;
        }
        moves = 0;
        secs = 0;
        solved = false;
        timeEl.textContent = '00:00';
        timer = setInterval(() => {
          secs++;
          const m = String(Math.floor(secs / 60)).padStart(2, '0');
          const s = String(secs % 60).padStart(2, '0');
          timeEl.textContent = `${m}:${s}`;
        }, 1000);
        render();
      };

      const isSolved = () => tiles.slice(0, 15).every((v, i) => v === i + 1);

      const slideIndex = (idx) => {
        if (solved) return;
        const emptyIdx = tiles.indexOf(0);
        const r1 = Math.floor(idx / 4), c1 = idx % 4;
        const r2 = Math.floor(emptyIdx / 4), c2 = emptyIdx % 4;
        if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;

        [tiles[idx], tiles[emptyIdx]] = [tiles[emptyIdx], tiles[idx]];
        moves++;
        app.sound.playPop(540);
        render();

        if (isSolved()) {
          solved = true;
          clearInterval(timer);
          app.sound.playWin();
          app.confetti.burst(80);
          setTimeout(() => app.openVictoryModal('🧩', 'Puzzle Solved!', `Completed in ${moves} moves (${timeEl.textContent})! 🎉`, 0, scramble), 300);
        }
      };

      const render = () => {
        movesEl.textContent = moves;
        gridEl.innerHTML = '';
        tiles.forEach((val, idx) => {
          const btn = document.createElement('button');
          if (val === 0) {
            btn.className = 'slide-tile empty';
            btn.disabled = true;
          } else {
            btn.className = 'slide-tile' + (val === idx + 1 ? ' correct-pos' : '');
            btn.textContent = val;
            btn.addEventListener('click', () => slideIndex(idx));
          }
          gridEl.appendChild(btn);
        });
      };

      const onKey = (e) => {
        const emptyIdx = tiles.indexOf(0);
        const er = Math.floor(emptyIdx / 4), ec = emptyIdx % 4;
        if (e.key === 'ArrowUp' && er < 3) { e.preventDefault(); slideIndex(emptyIdx + 4); }
        else if (e.key === 'ArrowDown' && er > 0) { e.preventDefault(); slideIndex(emptyIdx - 4); }
        else if (e.key === 'ArrowLeft' && ec < 3) { e.preventDefault(); slideIndex(emptyIdx + 1); }
        else if (e.key === 'ArrowRight' && ec > 0) { e.preventDefault(); slideIndex(emptyIdx - 1); }
      };

      window.addEventListener('keydown', onKey);
      stage.querySelector('#s15-restart').addEventListener('click', () => { app.sound.playClick(); scramble(); });
      scramble();
      return () => {
        clearInterval(timer);
        window.removeEventListener('keydown', onKey);
      };
    }
  };
})();
