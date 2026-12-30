/**
 * 🔥 5 CRAZY UNIQUE GAMES MODULE (Games #16 - #20)
 * Quantum Zero Kata, Mind-Reader Bluff, Stroop Chaos, Mirror Maze Escape, Crash Multiplier
 */
(() => {
  'use strict';
  window.ArcadeGames = window.ArcadeGames || {};

  // ==========================================================================
  // #16 QUANTUM ZERO KATA (3-PIECE VANISHING TIC-TAC-TOE — ZERO DRAWS!)
  // ==========================================================================
  window.ArcadeGames.quantumzk = {
    title: '🌀 Quantum Zero Kata',
    rules: [
      'Like Zero Kata, get <strong>3 in a row</strong> to win — <strong>but draws are IMPOSSIBLE!</strong>',
      'Each player can only keep <strong>3 pieces</strong> on the board at once.',
      'Before your 4th move, your <strong>oldest piece pulses gold (⚠️)</strong> — placing a new piece vanishes it!'
    ],
    mount(stage, app) {
      const WINS = [
        [0,1,2],[3,4,5],[6,7,8],
        [0,3,6],[1,4,7],[2,5,8],
        [0,4,8],[2,4,6]
      ];
      let mode = 'pve';
      let board = Array(9).fill(0);
      let queues = { 1: [], 2: [] };
      let turn = 1;
      let gameOver = false;
      let scores = { 1: 0, 2: 0 };
      let botTimer = null;

      stage.innerHTML = `
        <div class="dyn-card">
          <div class="dyn-pill-tabs">
            <button class="dyn-pill-tab active" data-m="pve">🤖 vs Quantum AI</button>
            <button class="dyn-pill-tab" data-m="pvp">👥 2 Players</button>
          </div>
          <div class="dyn-stats-row cols-2">
            <div class="dyn-stat-box active-turn" id="qz-c1"><div class="dyn-stat-lbl">✖️ Kata (P1)</div><div class="dyn-stat-val" id="qz-s1">0</div></div>
            <div class="dyn-stat-box" id="qz-c2"><div class="dyn-stat-lbl" id="qz-l2">⭕ AI Bot</div><div class="dyn-stat-val" id="qz-s2">0</div></div>
          </div>
        </div>
        <div class="turn-banner"><span class="status-avatar">🌀</span><span class="status-text" id="qz-status">Max 3 pieces per player! Make your move!</span></div>
        <div class="board" id="qz-board" style="max-width:340px;"></div>
        <div class="dyn-btn-row">
          <button class="dyn-btn primary" id="qz-restart">⚡ New Duel</button>
          <button class="dyn-btn secondary" id="qz-reset">🧹 Reset Score</button>
        </div>
      `;

      const boardEl = stage.querySelector('#qz-board');
      const statusEl = stage.querySelector('#qz-status');

      const checkWin = (b) => {
        for (const [a, c, d] of WINS) {
          if (b[a] && b[a] === b[c] && b[a] === b[d]) return [a, c, d];
        }
        return null;
      };

      const render = () => {
        stage.querySelector('#qz-s1').textContent = scores[1];
        stage.querySelector('#qz-s2').textContent = scores[2];
        stage.querySelector('#qz-l2').textContent = mode === 'pve' ? '⭕ AI Bot' : '⭕ Zero (P2)';
        stage.querySelector('#qz-c1').classList.toggle('active-turn', !gameOver && turn === 1);
        stage.querySelector('#qz-c2').classList.toggle('active-turn', !gameOver && turn === 2);

        const winLine = checkWin(board) || [];
        const fadingIdx = !gameOver && queues[turn].length === 3 ? queues[turn][0] : -1;

        boardEl.innerHTML = '';
        for (let i = 0; i < 9; i++) {
          const btn = document.createElement('button');
          btn.className = 'cell';
          if (board[i]) btn.classList.add('taken');
          if (winLine.includes(i)) btn.classList.add('win-cell');
          if (i === fadingIdx) btn.classList.add('qzk-fading');
          if (board[i] === 1) {
            btn.innerHTML = `<span style="font-size:2.6rem;font-weight:900;color:#ff2e93;text-shadow:0 0 12px rgba(255,46,147,0.6);">✕</span>`;
          } else if (board[i] === 2) {
            btn.innerHTML = `<span style="font-size:2.6rem;font-weight:900;color:#00f5d4;text-shadow:0 0 12px rgba(0,245,212,0.6);">◯</span>`;
          }
          btn.addEventListener('click', () => playMove(i));
          boardEl.appendChild(btn);
        }
      };

      const simulateNext = (b, q, player, idx) => {
        const nb = [...b];
        const nq = [...q[player]];
        if (nq.length === 3) {
          const rm = nq.shift();
          nb[rm] = 0;
        }
        nb[idx] = player;
        return nb;
      };

      const botMove = () => {
        if (gameOver) return;
        const empty = board.map((v, i) => v === 0 ? i : -1).filter(i => i !== -1);
        if (!empty.length) return;

        // 1. Immediate win
        for (const i of empty) {
          if (checkWin(simulateNext(board, queues, 2, i))) { playMove(i, true); return; }
        }
        // 2. Block player's immediate win
        for (const i of empty) {
          if (checkWin(simulateNext(board, queues, 1, i))) { playMove(i, true); return; }
        }
        // 3. Prefer center or corners
        const pref = empty.includes(4) ? 4 : empty[Math.floor(Math.random() * empty.length)];
        playMove(pref, true);
      };

      const playMove = (idx, isBot = false) => {
        if (gameOver || board[idx] !== 0) return;
        if (mode === 'pve' && turn === 2 && !isBot) return;

        if (queues[turn].length === 3) {
          const oldest = queues[turn].shift();
          board[oldest] = 0;
        }
        board[idx] = turn;
        queues[turn].push(idx);
        app.sound.playPop(turn === 1 ? 560 : 720);

        const w = checkWin(board);
        if (w) {
          gameOver = true;
          scores[turn]++;
          render();
          app.sound.playWin();
          app.confetti.burst(80);
          const name = turn === 1 ? 'Kata (P1)' : (mode === 'pve' ? 'Quantum AI' : 'Zero (P2)');
          statusEl.textContent = `🔥 ${name} collapsed the Quantum Grid & WON!`;
          setTimeout(() => app.openVictoryModal('🌀', `${name} Wins!`, 'Mastered vanishing 3-piece Zero Kata!', 0, resetRound), 350);
          return;
        }

        turn = turn === 1 ? 2 : 1;
        render();
        if (mode === 'pve' && turn === 2) {
          statusEl.textContent = '🤖 Quantum AI calculating vanishing move...';
          botTimer = setTimeout(botMove, 430);
        } else {
          const warn = queues[turn].length === 3 ? ' (⚠️ glowing piece vanishes next!)' : '';
          statusEl.textContent = `Player ${turn}'s turn${warn}`;
        }
      };

      const resetRound = () => {
        clearTimeout(botTimer);
        board = Array(9).fill(0);
        queues = { 1: [], 2: [] };
        turn = 1;
        gameOver = false;
        statusEl.textContent = 'Max 3 pieces per player! Make your move!';
        render();
      };

      stage.querySelectorAll('.dyn-pill-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          stage.querySelectorAll('.dyn-pill-tab').forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          mode = tab.dataset.m;
          app.sound.playClick();
          resetRound();
        });
      });

      stage.querySelector('#qz-restart').addEventListener('click', () => { app.sound.playClick(); resetRound(); });
      stage.querySelector('#qz-reset').addEventListener('click', () => {
        scores = { 1: 0, 2: 0 };
        app.sound.playClick();
        resetRound();
      });

      resetRound();
      return () => clearTimeout(botTimer);
    }
  };

  // ==========================================================================
  // #17 MIND-READER BLUFF (1P, 2P & 3P GAME THEORY BETRAYAL)
  // ==========================================================================
  window.ArcadeGames.mindbluff = {
    title: '💣 Mind-Reader Bluff',
    rules: [
      'Each round reveals a <strong>Pot</strong> (<code>+4</code>, <code>+6</code>, or <code>💣 -3 Trap!</code>).',
      '<strong>💰 GREED:</strong> Win the whole pot ONLY if nobody else chooses Greed or Sabotage! (If 2+ are greedy, both get 0!)',
      '<strong>🛡️ SPLIT:</strong> Safely get +2 pts (unless someone Sabotages you, or it\'s a Trap!).',
      '<strong>⚡ SABOTAGE:</strong> Steal +3 pts from Greedy players AND dodge Traps — but lose -1 pt if nobody chose Greed!'
    ],
    mount(stage, app) {
      let mode = '1p'; // '1p' (1H+2B), '2p' (2H), '3p' (3H)
      let round = 1;
      const MAX_ROUNDS = 6;
      let pot = 6;
      let isTrap = false;
      let picks = [];
      let waitTurn = 0;
      let scores = [0, 0, 0];
      let gameOver = false;

      stage.innerHTML = `
        <div class="dyn-card">
          <div class="dyn-pill-tabs">
            <button class="dyn-pill-tab active" data-m="1p">🤖 vs 2 Bots</button>
            <button class="dyn-pill-tab" data-m="2p">👥 2 Players</button>
            <button class="dyn-pill-tab" data-m="3p">🌟 3 Players</button>
          </div>
          <div class="dyn-stats-row" id="mb-stats"></div>
        </div>
        <div class="bluff-pot-card">
          <div style="font-size:0.75rem;font-weight:800;color:var(--neon-gold);" id="mb-round">ROUND 1 / 6</div>
          <div style="font-size:1.55rem;font-weight:900;" id="mb-pot">💎 POT: +6 PTS</div>
          <div style="font-size:0.8rem;color:var(--text-muted);" id="mb-hint">Choose secretly!</div>
        </div>
        <div class="turn-banner"><span class="status-avatar">💣</span><span class="status-text" id="mb-status">Player 1: Lock in your strategy!</span></div>
        <div class="bluff-moves-grid" id="mb-moves">
          <button class="bluff-btn" data-mv="greed"><span style="font-size:1.7rem">💰</span><strong>GREED</strong><small style="color:var(--text-muted)">Solo Pot</small></button>
          <button class="bluff-btn" data-mv="split"><span style="font-size:1.7rem">🛡️</span><strong>SPLIT</strong><small style="color:var(--text-muted)">Safe +2</small></button>
          <button class="bluff-btn" data-mv="sabotage"><span style="font-size:1.7rem">⚡</span><strong>SABOTAGE</strong><small style="color:var(--text-muted)">Trap Greed</small></button>
        </div>
        <div class="dyn-card" id="mb-log" style="font-size:0.82rem;color:var(--text-muted);text-align:center;">Waiting for picks...</div>
        <div class="dyn-btn-row">
          <button class="dyn-btn primary" id="mb-next" style="display:none;">⚡ Next Round</button>
          <button class="dyn-btn secondary" id="mb-restart">🔄 New Match</button>
        </div>
      `;

      const statsEl = stage.querySelector('#mb-stats');
      const roundEl = stage.querySelector('#mb-round');
      const potEl = stage.querySelector('#mb-pot');
      const statusEl = stage.querySelector('#mb-status');
      const logEl = stage.querySelector('#mb-log');
      const nextBtn = stage.querySelector('#mb-next');
      const moveBtns = stage.querySelectorAll('.bluff-btn');

      const pCount = () => (mode === '2p' ? 2 : 3);
      const pNames = () => (mode === '1p' ? ['You', 'Bot Vex', 'Bot Nova'] : (mode === '2p' ? ['Player 1', 'Player 2'] : ['Player 1', 'Player 2', 'Player 3']));

      const renderScores = () => {
        const n = pCount();
        const names = pNames();
        statsEl.className = `dyn-stats-row cols-${n}`;
        statsEl.innerHTML = Array.from({ length: n }, (_, i) => `
          <div class="dyn-stat-box"><div class="dyn-stat-lbl">${names[i]}</div><div class="dyn-stat-val">${scores[i]}</div></div>
        `).join('');
      };

      const rollPot = () => {
        roundEl.textContent = `ROUND ${round} / ${MAX_ROUNDS}`;
        isTrap = Math.random() < 0.22;
        if (isTrap) {
          pot = -3;
          potEl.textContent = '💣 TRAP ROUND (-3 PTS!)';
        } else {
          pot = [4, 6, 8][Math.floor(Math.random() * 3)];
          potEl.textContent = `💎 POT: +${pot} PTS`;
        }
      };

      const startRound = () => {
        picks = [];
        waitTurn = 0;
        nextBtn.style.display = 'none';
        moveBtns.forEach(b => b.disabled = false);
        rollPot();
        logEl.textContent = 'Read the room and lock your move!';
        statusEl.textContent = mode === '1p' ? 'Pick Greed, Split, or Sabotage!' : 'Player 1: Pick secretly!';
      };

      const resolveRound = () => {
        moveBtns.forEach(b => b.disabled = true);
        const n = pCount();
        const names = pNames();
        const greeds = picks.filter(x => x === 'greed').length;
        const deltas = Array(n).fill(0);

        for (let i = 0; i < n; i++) {
          const mv = picks[i];
          if (isTrap) {
            deltas[i] = mv === 'sabotage' ? 2 : -3;
          } else {
            if (mv === 'greed') {
              deltas[i] = (greeds === 1 && !picks.includes('sabotage')) ? pot : 0;
            } else if (mv === 'split') {
              deltas[i] = picks.includes('sabotage') ? 1 : 2;
            } else if (mv === 'sabotage') {
              deltas[i] = greeds >= 1 ? 3 : -1;
            }
          }
          scores[i] += deltas[i];
        }

        const icons = { greed: '💰', split: '🛡️', sabotage: '⚡' };
        logEl.innerHTML = picks.map((mv, i) => `<strong>${names[i]}</strong>: ${icons[mv]} ${mv.toUpperCase()} (${deltas[i] >= 0 ? '+' : ''}${deltas[i]})`).join(' • ');
        renderScores();
        app.sound.playPop(700);

        if (round >= MAX_ROUNDS) {
          gameOver = true;
          const activeScores = scores.slice(0, n);
          const maxS = Math.max(...activeScores);
          const winIdx = activeScores.indexOf(maxS);
          app.sound.playWin();
          app.confetti.burst(80);
          statusEl.textContent = `🏆 ${names[winIdx]} dominates with ${maxS} pts!`;
          setTimeout(() => app.openVictoryModal('💣', `${names[winIdx]} Wins!`, `Outsmarted the lobby with ${maxS} pts!`, 0, resetMatch), 400);
        } else {
          round++;
          nextBtn.style.display = 'inline-flex';
          statusEl.textContent = 'Round resolved! Tap Next Round!';
        }
      };

      const resetMatch = () => {
        round = 1;
        scores = [0, 0, 0];
        gameOver = false;
        renderScores();
        startRound();
      };

      moveBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          if (gameOver) return;
          const mv = btn.dataset.mv;
          app.sound.playClick();
          if (mode === '1p') {
            const opts = ['greed', 'split', 'sabotage'];
            picks = [
              mv,
              opts[Math.floor(Math.random() * opts.length)],
              opts[Math.floor(Math.random() * opts.length)]
            ];
            resolveRound();
          } else {
            picks.push(mv);
            waitTurn++;
            if (waitTurn < pCount()) {
              statusEl.textContent = `Player ${waitTurn} locked! Now Player ${waitTurn + 1} pick secretly!`;
            } else {
              resolveRound();
            }
          }
        });
      });

      stage.querySelectorAll('.dyn-pill-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          stage.querySelectorAll('.dyn-pill-tab').forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          mode = tab.dataset.m;
          app.sound.playClick();
          resetMatch();
        });
      });

      nextBtn.addEventListener('click', () => { app.sound.playClick(); startRound(); });
      stage.querySelector('#mb-restart').addEventListener('click', () => { app.sound.playClick(); resetMatch(); });

      resetMatch();
      return () => {};
    }
  };

  // ==========================================================================
  // #18 STROOP CHAOS (COLOR VS WORD BRAIN GLITCH)
  // ==========================================================================
  window.ArcadeGames.stroop = {
    title: '🧠 Stroop Chaos',
    rules: [
      'A color word flashes in a <strong>different neon ink color</strong>!',
      'Check the top rule pill carefully: either <strong>TAP INK COLOR</strong> or <strong>TAP WRITTEN WORD</strong>!',
      'Answer fast before the shrinking laser bar hits 0 — speed increases every streak!'
    ],
    mount(stage, app) {
      const COLORS = [
        { name: 'RED', hex: '#ff2e93' },
        { name: 'CYAN', hex: '#00f5d4' },
        { name: 'GOLD', hex: '#ffd60a' },
        { name: 'LIME', hex: '#80ff72' }
      ];
      let score = 0;
      let best = Number(localStorage.getItem('arcade_stroop_best') || 0);
      let running = false;
      let rule = 'ink';
      let expected = '';
      let timeLeftMs = 3000;
      let maxTimeMs = 3000;
      let tickTimer = null;

      stage.innerHTML = `
        <div class="dyn-card">
          <div class="dyn-stats-row cols-2">
            <div class="dyn-stat-box"><div class="dyn-stat-lbl">🔥 Streak</div><div class="dyn-stat-val" id="st-score">0</div></div>
            <div class="dyn-stat-box"><div class="dyn-stat-lbl">🏆 Best</div><div class="dyn-stat-val" id="st-best">${best}</div></div>
          </div>
        </div>
        <div class="stroop-stage">
          <div class="stroop-rule-pill ink" id="st-rule">READY?</div>
          <div class="stroop-word" id="st-word" style="color:#00f5d4;">START</div>
          <div class="stroop-bar-bg"><div class="stroop-bar-fill" id="st-bar" style="width:100%;"></div></div>
          <div class="stroop-opts" id="st-opts">
            ${COLORS.map(c => `<button class="stroop-opt-btn" data-name="${c.name}" style="border-color:${c.hex};color:${c.hex};">${c.name}</button>`).join('')}
          </div>
        </div>
        <div class="dyn-btn-row">
          <button class="dyn-btn primary" id="st-start">⚡ Start Brain Glitch</button>
        </div>
      `;

      const scoreEl = stage.querySelector('#st-score');
      const bestEl = stage.querySelector('#st-best');
      const ruleEl = stage.querySelector('#st-rule');
      const wordEl = stage.querySelector('#st-word');
      const barEl = stage.querySelector('#st-bar');
      const startBtn = stage.querySelector('#st-start');
      const optBtns = stage.querySelectorAll('.stroop-opt-btn');

      const nextQuestion = () => {
        const wordObj = COLORS[Math.floor(Math.random() * COLORS.length)];
        let inkObj = COLORS[Math.floor(Math.random() * COLORS.length)];
        if (Math.random() < 0.8) {
          const diff = COLORS.filter(c => c.name !== wordObj.name);
          inkObj = diff[Math.floor(Math.random() * diff.length)];
        }
        rule = Math.random() < 0.5 ? 'ink' : 'word';
        expected = rule === 'ink' ? inkObj.name : wordObj.name;

        ruleEl.className = `stroop-rule-pill ${rule}`;
        ruleEl.textContent = rule === 'ink' ? '🎨 TAP THE INK COLOR!' : '🔤 TAP THE WRITTEN WORD!';
        wordEl.textContent = wordObj.name;
        wordEl.style.color = inkObj.hex;

        maxTimeMs = Math.max(1150, 3200 - score * 75);
        timeLeftMs = maxTimeMs;
        barEl.style.width = '100%';
      };

      const endRun = (reason) => {
        running = false;
        clearInterval(tickTimer);
        startBtn.disabled = false;
        ruleEl.className = 'stroop-rule-pill ink';
        ruleEl.textContent = reason;
        app.sound.playDraw();
      };

      const startRun = () => {
        clearInterval(tickTimer);
        score = 0;
        running = true;
        startBtn.disabled = true;
        scoreEl.textContent = '0';
        nextQuestion();
        tickTimer = setInterval(() => {
          timeLeftMs -= 50;
          barEl.style.width = `${Math.max(0, (timeLeftMs / maxTimeMs) * 100)}%`;
          if (timeLeftMs <= 0) endRun('⏱️ TIME UP!');
        }, 50);
      };

      optBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          if (!running) return;
          if (btn.dataset.name === expected) {
            score++;
            scoreEl.textContent = score;
            if (score > best) {
              best = score;
              localStorage.setItem('arcade_stroop_best', String(best));
              bestEl.textContent = best;
            }
            app.sound.playPop(540 + Math.min(400, score * 18));
            nextQuestion();
          } else {
            endRun(`💥 GLITCHED! Final Streak: ${score}`);
          }
        });
      });

      startBtn.addEventListener('click', startRun);
      return () => clearInterval(tickTimer);
    }
  };

  // ==========================================================================
  // #19 MIRROR MAZE ESCAPE (DUAL INVERTED BOT PUZZLE)
  // ==========================================================================
  window.ArcadeGames.mirrormaze = {
    title: '🪞 Mirror Maze Escape',
    rules: [
      'You control <strong>BOTH bots at the same time</strong>: 🟦 Cyan Bot & 🟪 Magenta Ghost!',
      '<strong>THE TWIST:</strong> Cyan moves normally, while Magenta moves in the <strong>EXACT OPPOSITE direction</strong> (Left ↔ Right, Up ↔ Down)!',
      'Land both bots on their dashed portals at the exact same turn to clear all 5 levels!'
    ],
    mount(stage, app) {
      // 6x6 levels: '#' wall, '.' floor
      const LEVELS = [
        {
          grid: ['......','..##..','......','......','..##..','......'],
          a: [0, 0], b: [5, 5], ga: [0, 5], gb: [5, 0]
        },
        {
          grid: ['..#...','..#.#.','....#.','.#....','.#.#..','...#..'],
          a: [0, 0], b: [5, 5], ga: [2, 2], gb: [3, 3]
        },
        {
          grid: ['...#..','.#.#..','.#....','....#.','..#.#.','..#...'],
          a: [0, 0], b: [5, 5], ga: [4, 1], gb: [1, 4]
        },
        {
          grid: ['.#....','.#.##.','......','......','.##.#.','....#.'],
          a: [0, 0], b: [5, 5], ga: [5, 2], gb: [0, 3]
        },
        {
          grid: ['..#...','#...#.','..#...','...#..','.#...#','...#..'],
          a: [0, 1], b: [5, 4], ga: [3, 5], gb: [2, 0]
        }
      ];

      let lvl = 0;
      let moves = 0;
      let posA, posB;

      stage.innerHTML = `
        <div class="dyn-card">
          <div class="dyn-stats-row cols-2">
            <div class="dyn-stat-box"><div class="dyn-stat-lbl">Level</div><div class="dyn-stat-val" id="mm-lvl">1 / 5</div></div>
            <div class="dyn-stat-box"><div class="dyn-stat-lbl">Moves</div><div class="dyn-stat-val" id="mm-moves">0</div></div>
          </div>
        </div>
        <div class="turn-banner"><span class="status-avatar">🪞</span><span class="status-text" id="mm-status">Move 🟦 to 💠 while 🟪 mirrors to 🌸!</span></div>
        <div class="mirror-grid" id="mm-grid"></div>
        <div class="dpad-controls">
          <div></div><button class="dpad-btn" data-d="up">⬆️</button><div></div>
          <button class="dpad-btn" data-d="left">⬅️</button>
          <button class="dpad-btn" data-d="down">⬇️</button>
          <button class="dpad-btn" data-d="right">➡️</button>
        </div>
        <div class="dyn-btn-row">
          <button class="dyn-btn secondary" id="mm-reset">🔄 Reset Level</button>
        </div>
      `;

      const gridEl = stage.querySelector('#mm-grid');
      const lvlEl = stage.querySelector('#mm-lvl');
      const movesEl = stage.querySelector('#mm-moves');
      const statusEl = stage.querySelector('#mm-status');

      const loadLevel = (idx) => {
        lvl = idx;
        moves = 0;
        posA = [...LEVELS[lvl].a];
        posB = [...LEVELS[lvl].b];
        lvlEl.textContent = `${lvl + 1} / ${LEVELS.length}`;
        movesEl.textContent = '0';
        statusEl.textContent = `Level ${lvl + 1}: Land 🟦 on 💠 & 🟪 on 🌸 simultaneously!`;
        render();
      };

      const render = () => {
        const L = LEVELS[lvl];
        gridEl.style.gridTemplateColumns = 'repeat(6, 1fr)';
        gridEl.innerHTML = '';
        for (let r = 0; r < 6; r++) {
          for (let c = 0; c < 6; c++) {
            const cell = document.createElement('div');
            cell.className = 'mirror-cell';
            if (L.grid[r][c] === '#') cell.classList.add('wall');
            if (r === L.ga[0] && c === L.ga[1]) { cell.classList.add('goal-a'); cell.textContent = '💠'; }
            if (r === L.gb[0] && c === L.gb[1]) { cell.classList.add('goal-b'); cell.textContent = '🌸'; }
            const isA = r === posA[0] && c === posA[1];
            const isB = r === posB[0] && c === posB[1];
            if (isA && isB) cell.textContent = '⚡';
            else if (isA) cell.textContent = '🟦';
            else if (isB) cell.textContent = '🟪';
            gridEl.appendChild(cell);
          }
        }
      };

      const step = (dir) => {
        const vec = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] }[dir];
        if (!vec) return;
        const L = LEVELS[lvl];
        const can = (r, c) => r >= 0 && r < 6 && c >= 0 && c < 6 && L.grid[r][c] !== '#';

        const na = [posA[0] + vec[0], posA[1] + vec[1]];
        const nb = [posB[0] - vec[0], posB[1] - vec[1]]; // INVERTED!
        if (can(na[0], na[1])) posA = na;
        if (can(nb[0], nb[1])) posB = nb;

        moves++;
        movesEl.textContent = moves;
        app.sound.playClick();
        render();

        if (posA[0] === L.ga[0] && posA[1] === L.ga[1] && posB[0] === L.gb[0] && posB[1] === L.gb[1]) {
          app.sound.playWin();
          app.confetti.burst(65);
          if (lvl + 1 < LEVELS.length) {
            statusEl.textContent = `🎉 Level ${lvl + 1} escaped in ${moves} moves!`;
            setTimeout(() => loadLevel(lvl + 1), 850);
          } else {
            statusEl.textContent = '👑 ALL 5 MIRROR MAZES CLEARED!';
            setTimeout(() => app.openVictoryModal('🪞', 'Mirror Genius!', 'Escaped all 5 inverted-control mazes!', 0, () => loadLevel(0)), 350);
          }
        }
      };

      const onKey = (e) => {
        const map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
        if (map[e.key]) { e.preventDefault(); step(map[e.key]); }
      };

      window.addEventListener('keydown', onKey);
      stage.querySelectorAll('.dpad-btn').forEach(b => b.addEventListener('click', () => step(b.dataset.d)));
      stage.querySelector('#mm-reset').addEventListener('click', () => { app.sound.playClick(); loadLevel(lvl); });
      loadLevel(0);
      return () => window.removeEventListener('keydown', onKey);
    }
  };

  // ==========================================================================
  // #20 CRASH MULTIPLIER (1P, 2P & 3P REAL-TIME RISK & CASH-OUT)
  // ==========================================================================
  window.ArcadeGames.crashmult = {
    title: '📈 Crash Multiplier',
    rules: [
      'Launch the rocket and watch the multiplier climb live (<code>1.00x → 2.50x → 8.00x...</code>)!',
      'Tap your <strong>💸 CASH OUT</strong> button (or hotkeys <strong>A</strong> / <strong>SPACE</strong> / <strong>L</strong>) BEFORE it randomly <strong>CRASHES</strong>!',
      'Cash out late for huge points — get greedy and crash = 0 points for that round! Highest total after 5 rounds wins!'
    ],
    mount(stage, app) {
      let players = 2;
      let round = 1;
      const MAX_ROUNDS = 5;
      let mult = 1.0;
      let crashAt = 2.0;
      let state = 'idle'; // 'idle', 'flying', 'crashed'
      let raf = null;
      let startMs = 0;
      let cashed = [null, null, null];
      let scores = [0, 0, 0];
      const HOTKEYS = ['A', 'SPACE', 'L'];

      stage.innerHTML = `
        <div class="dyn-card">
          <div class="dyn-pill-tabs">
            <button class="dyn-pill-tab" data-p="1">🚀 1 Player</button>
            <button class="dyn-pill-tab active" data-p="2">👥 2 Players</button>
            <button class="dyn-pill-tab" data-p="3">🌟 3 Players</button>
          </div>
          <div class="dyn-stats-row" id="cm-scores"></div>
        </div>
        <div class="crash-screen">
          <div style="font-size:0.78rem;font-weight:800;color:var(--neon-cyan);" id="cm-round">ROUND 1 / 5</div>
          <div style="font-size:2.2rem;" id="cm-rocket">🚀</div>
          <div class="crash-mult" id="cm-mult">1.00x</div>
          <div style="font-size:0.8rem;color:var(--text-muted);" id="cm-sub">Hit Launch Rocket — then cash out before 💥 CRASH!</div>
        </div>
        <div class="crash-players-grid" id="cm-btns"></div>
        <div class="dyn-btn-row">
          <button class="dyn-btn primary" id="cm-launch">🚀 Launch Round</button>
          <button class="dyn-btn secondary" id="cm-reset">🧹 Reset Match</button>
        </div>
      `;

      const scoresEl = stage.querySelector('#cm-scores');
      const roundEl = stage.querySelector('#cm-round');
      const rocketEl = stage.querySelector('#cm-rocket');
      const multEl = stage.querySelector('#cm-mult');
      const subEl = stage.querySelector('#cm-sub');
      const btnsEl = stage.querySelector('#cm-btns');
      const launchBtn = stage.querySelector('#cm-launch');

      const renderScores = () => {
        scoresEl.className = `dyn-stats-row cols-${players}`;
        scoresEl.innerHTML = Array.from({ length: players }, (_, i) => `
          <div class="dyn-stat-box"><div class="dyn-stat-lbl">Player ${i + 1}</div><div class="dyn-stat-val">${scores[i]}</div></div>
        `).join('');
      };

      const renderCashBtns = () => {
        btnsEl.style.gridTemplateColumns = `repeat(${players}, 1fr)`;
        btnsEl.innerHTML = '';
        for (let i = 0; i < players; i++) {
          const btn = document.createElement('button');
          btn.className = 'crash-cash-btn';
          if (cashed[i] !== null) {
            btn.classList.add('cashed');
            btn.disabled = true;
            btn.innerHTML = `✅ P${i + 1}: ${cashed[i].toFixed(2)}x<br><small>+${Math.round(cashed[i] * 10)} pts</small>`;
          } else if (state === 'crashed') {
            btn.classList.add('busted');
            btn.disabled = true;
            btn.innerHTML = `💥 P${i + 1} BUSTED<br><small>+0 pts</small>`;
          } else {
            btn.disabled = state !== 'flying';
            btn.innerHTML = `💸 P${i + 1} CASH OUT<br><small>[Key: ${HOTKEYS[i]}]</small>`;
          }
          btn.addEventListener('pointerdown', () => cashOut(i));
          btnsEl.appendChild(btn);
        }
      };

      const cashOut = (idx) => {
        if (state !== 'flying' || cashed[idx] !== null || idx >= players) return;
        cashed[idx] = mult;
        scores[idx] += Math.round(mult * 10);
        app.sound.playPop(780);
        renderScores();
        renderCashBtns();
        if (cashed.slice(0, players).every(v => v !== null)) {
          finishRound(false);
        }
      };

      const finishRound = (didCrash) => {
        cancelAnimationFrame(raf);
        state = 'crashed';
        if (didCrash) {
          rocketEl.textContent = '💥';
          multEl.classList.add('crashed');
          multEl.textContent = `CRASH @ ${crashAt.toFixed(2)}x`;
          subEl.textContent = '💥 SYSTEM CRASHED!';
          app.sound.playDraw();
        } else {
          subEl.textContent = `All players cashed out cleanly! (Would have crashed @ ${crashAt.toFixed(2)}x)`;
        }
        renderCashBtns();

        if (round >= MAX_ROUNDS) {
          launchBtn.disabled = false;
          launchBtn.textContent = '🏆 Match Complete (Reset)';
          const active = scores.slice(0, players);
          const best = Math.max(...active);
          const winIdx = active.indexOf(best);
          app.sound.playWin();
          app.confetti.burst(80);
          setTimeout(() => app.openVictoryModal('📈', `Player ${winIdx + 1} Wins!`, `Nerves of steel: ${best} total pts!`, 0, resetMatch), 350);
        } else {
          round++;
          launchBtn.disabled = false;
          launchBtn.textContent = `🚀 Launch Round ${round}/${MAX_ROUNDS}`;
        }
      };

      const launch = () => {
        if (round > MAX_ROUNDS || launchBtn.textContent.includes('Complete')) {
          resetMatch();
          return;
        }
        cancelAnimationFrame(raf);
        state = 'flying';
        mult = 1.0;
        // Fair heavy-tail crash generator (usually 1.15x - 6.00x, occasional moon!)
        const r = Math.random();
        crashAt = Math.min(12.0, Math.max(1.08, 0.96 / (1 - r)));
        cashed = [null, null, null];
        startMs = performance.now();
        launchBtn.disabled = true;
        roundEl.textContent = `ROUND ${round} / ${MAX_ROUNDS}`;
        rocketEl.textContent = '🚀';
        multEl.classList.remove('crashed');
        subEl.textContent = 'Climbing... CASH OUT before the crash!';
        app.sound.playShoot();
        renderCashBtns();

        const tick = (now) => {
          if (state !== 'flying') return;
          const elapsed = (now - startMs) / 1000;
          mult = Math.exp(0.32 * elapsed);
          if (mult >= crashAt) {
            finishRound(true);
            return;
          }
          multEl.textContent = `${mult.toFixed(2)}x`;
          raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      };

      const resetMatch = () => {
        cancelAnimationFrame(raf);
        round = 1;
        mult = 1.0;
        state = 'idle';
        cashed = [null, null, null];
        scores = [0, 0, 0];
        roundEl.textContent = 'ROUND 1 / 5';
        rocketEl.textContent = '🚀';
        multEl.classList.remove('crashed');
        multEl.textContent = '1.00x';
        subEl.textContent = 'Hit Launch Round — then cash out before 💥 CRASH!';
        launchBtn.disabled = false;
        launchBtn.textContent = '🚀 Launch Round';
        renderScores();
        renderCashBtns();
      };

      const onKey = (e) => {
        if (state !== 'flying') return;
        const k = e.key.toUpperCase();
        if (k === 'A') cashOut(0);
        else if (e.code === 'Space') { e.preventDefault(); cashOut(players === 1 ? 0 : 1); }
        else if (k === 'L') cashOut(2);
      };

      stage.querySelectorAll('.dyn-pill-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          stage.querySelectorAll('.dyn-pill-tab').forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          players = Number(tab.dataset.p);
          app.sound.playClick();
          resetMatch();
        });
      });

      window.addEventListener('keydown', onKey);
      launchBtn.addEventListener('click', launch);
      stage.querySelector('#cm-reset').addEventListener('click', () => { app.sound.playClick(); resetMatch(); });

      resetMatch();
      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener('keydown', onKey);
      };
    }
  };
})();
