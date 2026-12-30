/**
 * 🎲 BOARD & PARTY GAMES MODULE (Games #02 - #06)
 * Connect 4, Dots & Boxes, Snakes & Ladders, Hand Cricket, Fastest Tap Duel
 */
(() => {
  'use strict';
  window.ArcadeGames = window.ArcadeGames || {};

  // ==========================================================================
  // #02 CONNECT 4 DROP (1P vs Smart Bot & 2P)
  // ==========================================================================
  window.ArcadeGames.connect4 = {
    title: '🔴 Connect 4 Drop',
    rules: [
      'Choose <strong>vs Smart Bot</strong> or <strong>2 Players</strong>.',
      'Tap any column to drop your pastel token to the lowest empty space.',
      'First player to connect <strong>4 tokens in a row</strong> (horizontal, vertical, or diagonal) wins!'
    ],
    mount(stage, app) {
      const ROWS = 6, COLS = 7;
      let mode = 'pve';
      let board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
      let turn = 1;
      let gameOver = false;
      let aiTimer = null;
      let scores = { p1: 0, p2: 0, draw: 0 };
      let winCells = [];

      stage.innerHTML = `
        <div class="dyn-card">
          <div class="dyn-pill-tabs">
            <button class="dyn-pill-tab active" data-m="pve">🤖 vs Smart Bot</button>
            <button class="dyn-pill-tab" data-m="pvp">👥 2 Players</button>
          </div>
          <div class="dyn-stats-row">
            <div class="dyn-stat-box active-turn" id="c4-s1"><div class="dyn-stat-lbl">🔴 Crimson</div><div class="dyn-stat-val" id="c4-v1">0</div></div>
            <div class="dyn-stat-box"><div class="dyn-stat-lbl">🤝 Ties</div><div class="dyn-stat-val" id="c4-vd">0</div></div>
            <div class="dyn-stat-box" id="c4-s2"><div class="dyn-stat-lbl" id="c4-l2">🩵 Cyber Bot</div><div class="dyn-stat-val" id="c4-v2">0</div></div>
          </div>
        </div>
        <div class="turn-banner" id="c4-banner"><span class="status-avatar">🔴</span><span class="status-text" id="c4-status">Pink's turn! Tap any column~</span></div>
        <div class="c4-board" id="c4-board"></div>
        <div class="dyn-btn-row">
          <button class="dyn-btn primary" id="c4-restart">🌸 New Round</button>
          <button class="dyn-btn secondary" id="c4-reset">🧹 Reset Score</button>
        </div>
      `;

      const boardEl = stage.querySelector('#c4-board');
      const statusEl = stage.querySelector('#c4-status');
      const s1Box = stage.querySelector('#c4-s1');
      const s2Box = stage.querySelector('#c4-s2');

      const updateScores = () => {
        stage.querySelector('#c4-v1').textContent = scores.p1;
        stage.querySelector('#c4-v2').textContent = scores.p2;
        stage.querySelector('#c4-vd').textContent = scores.draw;
        stage.querySelector('#c4-l2').textContent = mode === 'pve' ? '🩵 Cyber Bot' : '🩵 Cyan';
      };

      const getOpenRow = (b, col) => {
        for (let r = ROWS - 1; r >= 0; r--) {
          if (b[r][col] === 0) return r;
        }
        return -1;
      };

      const findWin = (b, player) => {
        const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            if (b[r][c] !== player) continue;
            for (const [dr, dc] of dirs) {
              const cells = [[r, c]];
              for (let k = 1; k < 4; k++) {
                const nr = r + dr * k, nc = c + dc * k;
                if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && b[nr][nc] === player) {
                  cells.push([nr, nc]);
                } else break;
              }
              if (cells.length === 4) return cells;
            }
          }
        }
        return null;
      };

      const render = () => {
        boardEl.innerHTML = '';
        const winSet = new Set(winCells.map(([r, c]) => `${r},${c}`));
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            const btn = document.createElement('button');
            btn.className = 'c4-cell';
            if (board[r][c] === 1) btn.classList.add('p1');
            if (board[r][c] === 2) btn.classList.add('p2');
            if (winSet.has(`${r},${c}`)) btn.classList.add('win-tok');
            btn.ariaLabel = `Row ${r + 1} Column ${c + 1}`;
            btn.addEventListener('click', () => handleDrop(c));
            boardEl.appendChild(btn);
          }
        }
        s1Box.classList.toggle('active-turn', !gameOver && turn === 1);
        s2Box.classList.toggle('active-turn', !gameOver && turn === 2);
      };

      const resetRound = () => {
        clearTimeout(aiTimer);
        board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
        turn = 1;
        gameOver = false;
        winCells = [];
        statusEl.textContent = "Crimson's turn! Drop a disc~";
        render();
      };

      const chooseBotCol = () => {
        const validCols = [];
        for (let c = 0; c < COLS; c++) if (getOpenRow(board, c) !== -1) validCols.push(c);
        if (validCols.length === 0) return -1;

        // 1. Win immediately if possible
        for (const c of validCols) {
          const r = getOpenRow(board, c);
          board[r][c] = 2;
          const w = findWin(board, 2);
          board[r][c] = 0;
          if (w) return c;
        }
        // 2. Block player win
        for (const c of validCols) {
          const r = getOpenRow(board, c);
          board[r][c] = 1;
          const w = findWin(board, 1);
          board[r][c] = 0;
          if (w) return c;
        }
        // 3. Prefer center-ish columns while avoiding setting up opponent win directly above
        const safeCols = validCols.filter(c => {
          const r = getOpenRow(board, c);
          if (r <= 0) return true;
          board[r][c] = 2;
          board[r - 1][c] = 1;
          const givesWin = !!findWin(board, 1);
          board[r - 1][c] = 0;
          board[r][c] = 0;
          return !givesWin;
        });
        const pool = safeCols.length > 0 ? safeCols : validCols;
        pool.sort((a, b) => Math.abs(3 - a) - Math.abs(3 - b));
        return Math.random() < 0.72 ? pool[0] : pool[Math.floor(Math.random() * pool.length)];
      };

      const handleDrop = (col, isBot = false) => {
        if (gameOver) return;
        if (mode === 'pve' && turn === 2 && !isBot) return;
        const row = getOpenRow(board, col);
        if (row === -1) return;

        board[row][col] = turn;
        app.sound.playPop(turn === 1 ? 520 : 660);

        const win = findWin(board, turn);
        if (win) {
          gameOver = true;
          winCells = win;
          if (turn === 1) scores.p1++; else scores.p2++;
          updateScores();
          render();
          app.sound.playWin();
          app.confetti.burst(70);
          const name = turn === 1 ? 'Crimson' : (mode === 'pve' ? 'Cyber Bot' : 'Cyan');
          statusEl.textContent = `🔥 ${name} connected 4 and WON!`;
          setTimeout(() => {
            app.openVictoryModal(turn === 1 ? '🔴' : '🩵', `${name} Wins!`, '4 discs lined up in a row! 🔥', 0, resetRound);
          }, 450);
          return;
        }

        if (board[0].every(v => v !== 0)) {
          gameOver = true;
          scores.draw++;
          updateScores();
          render();
          app.sound.playDraw();
          statusEl.textContent = "🤝 Grid locked! Draw!";
          return;
        }

        turn = turn === 1 ? 2 : 1;
        render();
        if (mode === 'pve' && turn === 2) {
          statusEl.textContent = '🤖 Cyber Bot is calculating...';
          aiTimer = setTimeout(() => handleDrop(chooseBotCol(), true), 420);
        } else {
          statusEl.textContent = turn === 1 ? "🔴 Crimson's turn!" : "🩵 Cyan's turn!";
        }
      };

      stage.querySelectorAll('.dyn-pill-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          stage.querySelectorAll('.dyn-pill-tab').forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          mode = tab.dataset.m;
          app.sound.playClick();
          updateScores();
          resetRound();
        });
      });

      stage.querySelector('#c4-restart').addEventListener('click', () => { app.sound.playClick(); resetRound(); });
      stage.querySelector('#c4-reset').addEventListener('click', () => {
        app.sound.playClick();
        scores = { p1: 0, p2: 0, draw: 0 };
        updateScores();
        resetRound();
      });

      updateScores();
      resetRound();
      return () => clearTimeout(aiTimer);
    }
  };

  // ==========================================================================
  // #03 DOTS & BOXES (1P vs Bot, 2P & 3P)
  // ==========================================================================
  window.ArcadeGames.dots = {
    title: '⭐ Dots & Boxes',
    rules: [
      'Choose <strong>1P vs Bot</strong>, <strong>2 Players</strong>, or <strong>3 Players</strong>!',
      'Tap between two stars to draw a line.',
      'Close the 4th side of a square to claim it and earn an <strong>extra turn</strong>! Most squares wins.'
    ],
    mount(stage, app) {
      const N = 4; // 4x4 boxes (5x5 dots)
      let mode = '1p'; // '1p', '2p', '3p'
      let hEdges, vEdges, boxes, turn, scores, gameOver, aiTimer;

      stage.innerHTML = `
        <div class="dyn-card">
          <div class="dyn-pill-tabs">
            <button class="dyn-pill-tab active" data-m="1p">🤖 vs Bot</button>
            <button class="dyn-pill-tab" data-m="2p">👥 2 Players</button>
            <button class="dyn-pill-tab" data-m="3p">🌟 3 Players</button>
          </div>
          <div class="dyn-stats-row" id="db-stats">
            <div class="dyn-stat-box active-turn" id="db-c1"><div class="dyn-stat-lbl" id="db-l1">🩷 P1</div><div class="dyn-stat-val" id="db-v1">0</div></div>
            <div class="dyn-stat-box" id="db-c2"><div class="dyn-stat-lbl" id="db-l2">🩵 Bot</div><div class="dyn-stat-val" id="db-v2">0</div></div>
            <div class="dyn-stat-box" id="db-c3" style="display:none"><div class="dyn-stat-lbl">💜 P3</div><div class="dyn-stat-val" id="db-v3">0</div></div>
          </div>
        </div>
        <div class="turn-banner"><span class="status-avatar">⭐</span><span class="status-text" id="db-status">Tap a gray bar to connect dots!</span></div>
        <div class="dots-grid" id="db-grid"></div>
        <div class="dyn-btn-row">
          <button class="dyn-btn primary" id="db-restart">🌸 New Game</button>
        </div>
      `;

      const gridEl = stage.querySelector('#db-grid');
      const statusEl = stage.querySelector('#db-status');
      const c1 = stage.querySelector('#db-c1'), c2 = stage.querySelector('#db-c2'), c3 = stage.querySelector('#db-c3');
      const statsEl = stage.querySelector('#db-stats');

      const playerLabel = (p) => {
        if (p === 1) return mode === '1p' ? 'You' : 'Player 1';
        if (p === 2) return mode === '1p' ? 'Bot' : 'Player 2';
        return 'Player 3';
      };

      const resetGame = () => {
        clearTimeout(aiTimer);
        hEdges = Array.from({ length: N + 1 }, () => Array(N).fill(0));
        vEdges = Array.from({ length: N }, () => Array(N + 1).fill(0));
        boxes = Array.from({ length: N }, () => Array(N).fill(0));
        turn = 1;
        scores = [0, 0, 0, 0];
        gameOver = false;
        stage.querySelector('#db-l1').textContent = mode === '1p' ? '🩷 You' : '🩷 P1';
        stage.querySelector('#db-l2').textContent = mode === '1p' ? '🩵 Bot' : '🩵 P2';
        c3.style.display = mode === '3p' ? 'block' : 'none';
        statsEl.classList.toggle('cols-2', mode !== '3p');
        statusEl.textContent = `${playerLabel(1)}'s turn! Tap any line~`;
        render();
      };

      const countBoxSides = (r, c) => {
        let count = 0;
        if (hEdges[r][c]) count++;
        if (hEdges[r + 1][c]) count++;
        if (vEdges[r][c]) count++;
        if (vEdges[r][c + 1]) count++;
        return count;
      };

      const botMove = () => {
        if (gameOver) return;
        const moves = [];
        for (let r = 0; r <= N; r++) for (let c = 0; c < N; c++) if (!hEdges[r][c]) moves.push({ type: 'h', r, c });
        for (let r = 0; r < N; r++) for (let c = 0; c <= N; c++) if (!vEdges[r][c]) moves.push({ type: 'v', r, c });
        if (moves.length === 0) return;

        // Prefer move that completes a box, else avoid creating 3-sided box
        const scoring = [];
        const safe = [];
        for (const m of moves) {
          if (m.type === 'h') hEdges[m.r][m.c] = 2; else vEdges[m.r][m.c] = 2;
          let completes = false, gives3 = false;
          const adj = m.type === 'h' ? [[m.r - 1, m.c], [m.r, m.c]] : [[m.r, m.c - 1], [m.r, m.c]];
          for (const [br, bc] of adj) {
            if (br >= 0 && br < N && bc >= 0 && bc < N) {
              const s = countBoxSides(br, bc);
              if (s === 4) completes = true;
              else if (s === 3) gives3 = true;
            }
          }
          if (m.type === 'h') hEdges[m.r][m.c] = 0; else vEdges[m.r][m.c] = 0;
          if (completes) scoring.push(m);
          else if (!gives3) safe.push(m);
        }

        const pool = scoring.length ? scoring : (safe.length ? safe : moves);
        const pick = pool[Math.floor(Math.random() * pool.length)];
        playEdge(pick.type, pick.r, pick.c, true);
      };

      const playEdge = (type, r, c, isBot = false) => {
        if (gameOver) return;
        if (mode === '1p' && turn === 2 && !isBot) return;
        if (type === 'h' && hEdges[r][c]) return;
        if (type === 'v' && vEdges[r][c]) return;

        if (type === 'h') hEdges[r][c] = turn;
        else vEdges[r][c] = turn;

        let claimed = 0;
        const checkBox = (br, bc) => {
          if (br >= 0 && br < N && bc >= 0 && bc < N && boxes[br][bc] === 0 && countBoxSides(br, bc) === 4) {
            boxes[br][bc] = turn;
            scores[turn]++;
            claimed++;
          }
        };

        if (type === 'h') { checkBox(r - 1, c); checkBox(r, c); }
        else { checkBox(r, c - 1); checkBox(r, c); }

        if (claimed > 0) app.sound.playPop(780);
        else app.sound.playClick();

        const totalClaimed = scores[1] + scores[2] + scores[3];
        if (totalClaimed === N * N) {
          gameOver = true;
          render();
          const maxPlayers = mode === '3p' ? 3 : 2;
          let best = -1, winners = [];
          for (let p = 1; p <= maxPlayers; p++) {
            if (scores[p] > best) { best = scores[p]; winners = [p]; }
            else if (scores[p] === best) winners.push(p);
          }
          if (winners.length > 1) {
            app.sound.playDraw();
            statusEl.textContent = `🤝 It's a Tie (${best} boxes each)!`;
          } else {
            app.sound.playWin();
            app.confetti.burst(75);
            const wName = playerLabel(winners[0]);
            statusEl.textContent = `🎉 ${wName} wins with ${best} boxes!`;
            setTimeout(() => app.openVictoryModal('⭐', `${wName} Wins!`, `Claimed ${best} cute squares! 🎉`, 0, resetGame), 400);
          }
          return;
        }

        if (claimed === 0) {
          const maxP = mode === '3p' ? 3 : 2;
          turn = (turn % maxP) + 1;
        }
        render();

        if (mode === '1p' && turn === 2) {
          statusEl.textContent = claimed > 0 ? '🤖 Bot got a box! Bonus turn...' : '🤖 Bot is choosing a line...';
          aiTimer = setTimeout(botMove, 450);
        } else {
          statusEl.textContent = claimed > 0
            ? `✨ ${playerLabel(turn)} claimed a box! Bonus turn!`
            : `${playerLabel(turn)}'s turn!`;
        }
      };

      const render = () => {
        stage.querySelector('#db-v1').textContent = scores[1];
        stage.querySelector('#db-v2').textContent = scores[2];
        stage.querySelector('#db-v3').textContent = scores[3];
        c1.classList.toggle('active-turn', !gameOver && turn === 1);
        c2.classList.toggle('active-turn', !gameOver && turn === 2);
        c3.classList.toggle('active-turn', !gameOver && turn === 3);

        const cols = Array.from({ length: 2 * N + 1 }, (_, i) => (i % 2 === 0 ? '12px' : '48px')).join(' ');
        gridEl.style.gridTemplateColumns = cols;
        gridEl.innerHTML = '';

        const icons = ['', '🩷', '🩵', '💜'];
        for (let r = 0; r < 2 * N + 1; r++) {
          for (let c = 0; c < 2 * N + 1; c++) {
            const evenR = r % 2 === 0, evenC = c % 2 === 0;
            if (evenR && evenC) {
              const dot = document.createElement('div');
              dot.className = 'dot-node';
              gridEl.appendChild(dot);
            } else if (evenR && !evenC) {
              const er = r / 2, ec = (c - 1) / 2;
              const btn = document.createElement('button');
              btn.className = 'edge-h' + (hEdges[er][ec] ? ` taken p${hEdges[er][ec]}` : '');
              btn.addEventListener('click', () => playEdge('h', er, ec));
              gridEl.appendChild(btn);
            } else if (!evenR && evenC) {
              const er = (r - 1) / 2, ec = c / 2;
              const btn = document.createElement('button');
              btn.className = 'edge-v' + (vEdges[er][ec] ? ` taken p${vEdges[er][ec]}` : '');
              btn.addEventListener('click', () => playEdge('v', er, ec));
              gridEl.appendChild(btn);
            } else {
              const br = (r - 1) / 2, bc = (c - 1) / 2;
              const box = document.createElement('div');
              const owner = boxes[br][bc];
              box.className = 'dot-box' + (owner ? ` p${owner}` : '');
              box.textContent = owner ? icons[owner] : '';
              gridEl.appendChild(box);
            }
          }
        }
      };

      stage.querySelectorAll('.dyn-pill-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          stage.querySelectorAll('.dyn-pill-tab').forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          mode = tab.dataset.m;
          app.sound.playClick();
          resetGame();
        });
      });

      stage.querySelector('#db-restart').addEventListener('click', () => { app.sound.playClick(); resetGame(); });
      resetGame();
      return () => clearTimeout(aiTimer);
    }
  };

  // ==========================================================================
  // #04 SNAKES & LADDERS (1P vs Bot, 2P & 3P)
  // ==========================================================================
  window.ArcadeGames.snakesladders = {
    title: '🎲 Snakes & Ladders',
    rules: [
      'Play <strong>1P vs Bot</strong>, <strong>2 Players</strong>, or <strong>3 Players</strong>!',
      'Roll the dice to race your cyber token from tile 1 to 100.',
      'Land on a <strong>🌈 Ladder</strong> bottom to climb up, or a <strong>🐍 Sleepy Snake</strong> head to slide down!'
    ],
    mount(stage, app) {
      const LADDERS = { 4: 25, 13: 46, 33: 49, 42: 63, 50: 69, 62: 81, 74: 92 };
      const SNAKES  = { 27: 5, 40: 3, 43: 18, 54: 31, 66: 45, 76: 58, 89: 53, 99: 41 };
      const DICE_FACES = ['🎲', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

      let mode = '1p';
      let positions = [1, 1, 1];
      let turn = 0;
      let rolling = false;
      let gameOver = false;
      let timers = [];

      const clearAll = () => { timers.forEach(t => clearTimeout(t)); timers = []; };

      stage.innerHTML = `
        <div class="dyn-card">
          <div class="dyn-pill-tabs">
            <button class="dyn-pill-tab active" data-m="1p">🤖 vs Bot</button>
            <button class="dyn-pill-tab" data-m="2p">👥 2 Players</button>
            <button class="dyn-pill-tab" data-m="3p">🌟 3 Players</button>
          </div>
          <div class="dyn-stats-row" id="snl-stats">
            <div class="dyn-stat-box active-turn" id="snl-c0"><div class="dyn-stat-lbl" id="snl-l0">⚡ You</div><div class="dyn-stat-val" id="snl-p0">1</div></div>
            <div class="dyn-stat-box" id="snl-c1"><div class="dyn-stat-lbl" id="snl-l1">🤖 Bot</div><div class="dyn-stat-val" id="snl-p1">1</div></div>
            <div class="dyn-stat-box" id="snl-c2" style="display:none"><div class="dyn-stat-lbl">💎 P3</div><div class="dyn-stat-val" id="snl-p2">1</div></div>
          </div>
        </div>
        <div class="turn-banner"><span class="status-avatar">🪜</span><span class="status-text" id="snl-status">Tap Roll Dice to start!</span></div>
        <div class="snl-board-wrap">
          <div class="snl-grid" id="snl-grid"></div>
          <svg class="snl-overlay" id="snl-svg" viewBox="0 0 100 100" preserveAspectRatio="none"></svg>
          <div class="snl-tokens" id="snl-tokens"></div>
        </div>
        <div class="dyn-card" style="flex-direction:row;justify-content:space-between;padding:10px 16px;">
          <div class="dice-box" id="snl-dice">🎲</div>
          <button class="dyn-btn primary" id="snl-roll" style="flex:1;padding:14px 18px;font-size:1rem;">🎲 Roll Dice!</button>
          <button class="dyn-btn secondary" id="snl-restart">🔄</button>
        </div>
      `;

      const gridEl = stage.querySelector('#snl-grid');
      const svgEl = stage.querySelector('#snl-svg');
      const tokensEl = stage.querySelector('#snl-tokens');
      const diceEl = stage.querySelector('#snl-dice');
      const rollBtn = stage.querySelector('#snl-roll');
      const statusEl = stage.querySelector('#snl-status');

      const getCoords = (num) => {
        const zeroIdx = num - 1;
        const rowFromBottom = Math.floor(zeroIdx / 10);
        const rowFromTop = 9 - rowFromBottom;
        const colInRow = zeroIdx % 10;
        const col = rowFromBottom % 2 === 0 ? colInRow : 9 - colInRow;
        return { x: col * 10 + 5, y: rowFromTop * 10 + 5 };
      };

      // Build 10x10 board once
      for (let r = 0; r < 10; r++) {
        const rowFromBottom = 9 - r;
        for (let c = 0; c < 10; c++) {
          const colInRow = rowFromBottom % 2 === 0 ? c : 9 - c;
          const num = rowFromBottom * 10 + colInRow + 1;
          const cell = document.createElement('div');
          cell.className = `snl-cell c${(r + c) % 5}`;
          cell.textContent = num;
          if (num === 100) cell.textContent = '👑100';
          if (LADDERS[num]) cell.textContent = `${num}🪜`;
          if (SNAKES[num]) cell.textContent = `${num}🐍`;
          gridEl.appendChild(cell);
        }
      }

      // Draw SVG ladders & snakes
      let svgMarkup = '';
      Object.entries(LADDERS).forEach(([from, to]) => {
        const a = getCoords(Number(from)), b = getCoords(to);
        svgMarkup += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#22c55e" stroke-width="1.6" stroke-dasharray="2.5 1.5" opacity="0.8"/>`;
      });
      Object.entries(SNAKES).forEach(([from, to]) => {
        const a = getCoords(Number(from)), b = getCoords(to);
        const mx = (a.x + b.x) / 2 + 6, my = (a.y + b.y) / 2;
        svgMarkup += `<path d="M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}" fill="none" stroke="#fb7185" stroke-width="1.7" opacity="0.85"/>`;
      });
      svgEl.innerHTML = svgMarkup;

      const playerCount = () => (mode === '3p' ? 3 : 2);
      const pName = (idx) => {
        if (idx === 0) return mode === '1p' ? 'You' : 'Player 1';
        if (idx === 1) return mode === '1p' ? 'Bot' : 'Player 2';
        return 'Player 3';
      };

      const renderTokens = () => {
        const emojis = ['⚡', mode === '1p' ? '🤖' : '🔥', '💎'];
        const bgs = ['#ff7597', '#38bdf8', '#a855f7'];
        const offsets = [[-1.6, -1.6], [1.6, 1.6], [-1.6, 1.6]];
        tokensEl.innerHTML = '';
        for (let i = 0; i < playerCount(); i++) {
          const pos = getCoords(positions[i]);
          const tok = document.createElement('div');
          tok.className = 'snl-token';
          tok.style.background = bgs[i];
          tok.style.left = `${pos.x + offsets[i][0]}%`;
          tok.style.top = `${pos.y + offsets[i][1]}%`;
          tok.textContent = emojis[i];
          tokensEl.appendChild(tok);
          stage.querySelector(`#snl-p${i}`).textContent = positions[i];
          stage.querySelector(`#snl-c${i}`).classList.toggle('active-turn', !gameOver && turn === i);
        }
      };

      const resetGame = () => {
        clearAll();
        positions = [1, 1, 1];
        turn = 0;
        rolling = false;
        gameOver = false;
        diceEl.textContent = '🎲';
        diceEl.classList.remove('rolling');
        rollBtn.disabled = false;
        stage.querySelector('#snl-l0').textContent = mode === '1p' ? '⚡ You' : '⚡ P1';
        stage.querySelector('#snl-l1').textContent = mode === '1p' ? '🤖 Bot' : '🔥 P2';
        stage.querySelector('#snl-c2').style.display = mode === '3p' ? 'block' : 'none';
        stage.querySelector('#snl-stats').classList.toggle('cols-2', mode !== '3p');
        statusEl.textContent = `${pName(0)}'s turn! Roll the dice!`;
        renderTokens();
      };

      const stepMove = (pIdx, target, onDone) => {
        const tick = () => {
          if (positions[pIdx] < target) {
            positions[pIdx]++;
            app.sound.playClick();
            renderTokens();
            timers.push(setTimeout(tick, 140));
          } else {
            onDone();
          }
        };
        tick();
      };

      const doRoll = (isBot = false) => {
        if (rolling || gameOver) return;
        if (mode === '1p' && turn === 1 && !isBot) return;
        rolling = true;
        rollBtn.disabled = true;
        diceEl.classList.add('rolling');
        app.sound.playShoot();

        timers.push(setTimeout(() => {
          diceEl.classList.remove('rolling');
          const roll = Math.floor(Math.random() * 6) + 1;
          diceEl.textContent = DICE_FACES[roll];
          const cur = positions[turn];
          let next = cur + roll;

          if (next > 100) {
            statusEl.textContent = `${pName(turn)} rolled ${roll} (need exact ${100 - cur}!).`;
            finishTurn(roll);
            return;
          }

          statusEl.textContent = `${pName(turn)} rolled ${roll}! Moving to ${next}...`;
          stepMove(turn, next, () => {
            if (LADDERS[next]) {
              const up = LADDERS[next];
              app.sound.playWin();
              statusEl.textContent = `🪜 Yay! ${pName(turn)} climbed a ladder to ${up}!`;
              positions[turn] = up;
              renderTokens();
            } else if (SNAKES[next]) {
              const down = SNAKES[next];
              app.sound.playDraw();
              statusEl.textContent = `🐍 Oops! ${pName(turn)} slid down a snake to ${down}!`;
              positions[turn] = down;
              renderTokens();
            }

            if (positions[turn] === 100) {
              gameOver = true;
              rolling = false;
              renderTokens();
              app.sound.playWin();
              app.confetti.burst(85);
              statusEl.textContent = `👑 ${pName(turn)} reached 100 and WON!`;
              timers.push(setTimeout(() => {
                app.openVictoryModal('👑', `${pName(turn)} Wins!`, 'First player to conquer tile 100! 🔥', 0, resetGame);
              }, 450));
              return;
            }
            finishTurn(roll);
          });
        }, 420));
      };

      const finishTurn = (roll) => {
        if (roll !== 6) {
          turn = (turn + 1) % playerCount();
        } else {
          statusEl.textContent += ' 🎉 Rolled 6: Bonus roll!';
        }
        rolling = false;
        renderTokens();
        if (mode === '1p' && turn === 1) {
          rollBtn.disabled = true;
          timers.push(setTimeout(() => doRoll(true), 650));
        } else {
          rollBtn.disabled = false;
        }
      };

      stage.querySelectorAll('.dyn-pill-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          stage.querySelectorAll('.dyn-pill-tab').forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          mode = tab.dataset.m;
          app.sound.playClick();
          resetGame();
        });
      });

      rollBtn.addEventListener('click', () => doRoll(false));
      stage.querySelector('#snl-restart').addEventListener('click', () => { app.sound.playClick(); resetGame(); });
      resetGame();
      return clearAll;
    }
  };

  // ==========================================================================
  // #05 HAND CRICKET DUEL (1P vs Bot & 2P)
  // ==========================================================================
  window.ArcadeGames.handcricket = {
    title: '🏏 Hand Cricket Duel',
    rules: [
      'Pick a finger number from <strong>1 to 6</strong>.',
      '<strong>Batting:</strong> If your number is DIFFERENT from the bowler, you score those runs! If it MATCHES, you are <strong>OUT!</strong>',
      'Each team gets 1 wicket (6 balls max or until OUT). Highest score wins!'
    ],
    mount(stage, app) {
      let mode = 'pve';
      let inning = 1; // 1 or 2
      let scores = { p1: 0, p2: 0 };
      let balls = 0;
      let p1Pick = null;
      let waitingP2 = false;
      let gameOver = false;

      stage.innerHTML = `
        <div class="dyn-card">
          <div class="dyn-pill-tabs">
            <button class="dyn-pill-tab active" data-m="pve">🤖 vs Bot</button>
            <button class="dyn-pill-tab" data-m="pvp">👥 2 Players</button>
          </div>
          <div class="dyn-stats-row">
            <div class="dyn-stat-box active-turn" id="hc-b1"><div class="dyn-stat-lbl" id="hc-l1">🏏 You</div><div class="dyn-stat-val" id="hc-s1">0</div></div>
            <div class="dyn-stat-box"><div class="dyn-stat-lbl">⚾ Balls</div><div class="dyn-stat-val" id="hc-balls">0/6</div></div>
            <div class="dyn-stat-box" id="hc-b2"><div class="dyn-stat-lbl" id="hc-l2">🤖 Bot</div><div class="dyn-stat-val" id="hc-s2">0</div></div>
          </div>
        </div>
        <div class="turn-banner"><span class="status-avatar" id="hc-av">🏏</span><span class="status-text" id="hc-status">Inning 1: Pick 1–6 to bat!</span></div>
        <div class="dyn-card" style="flex-direction:row;justify-content:space-around;">
          <div style="text-align:center"><div class="dyn-stat-lbl" id="hc-bat-lbl">Batter</div><div id="hc-show-a" style="font-size:2.4rem;font-weight:800;">❔</div></div>
          <div style="font-weight:800;color:var(--primary-pink);font-size:1.2rem;">VS</div>
          <div style="text-align:center"><div class="dyn-stat-lbl" id="hc-bowl-lbl">Bowler</div><div id="hc-show-b" style="font-size:2.4rem;font-weight:800;">❔</div></div>
        </div>
        <div class="finger-grid" id="hc-fingers">
          ${[1, 2, 3, 4, 5, 6].map(n => `<button class="finger-btn" data-n="${n}">${n}</button>`).join('')}
        </div>
        <div class="dyn-btn-row">
          <button class="dyn-btn primary" id="hc-restart">🏏 New Match</button>
        </div>
      `;

      const statusEl = stage.querySelector('#hc-status');
      const showA = stage.querySelector('#hc-show-a');
      const showB = stage.querySelector('#hc-show-b');
      const fingerBtns = stage.querySelectorAll('.finger-btn');

      const updateHud = () => {
        stage.querySelector('#hc-s1').textContent = scores.p1;
        stage.querySelector('#hc-s2').textContent = scores.p2;
        stage.querySelector('#hc-balls').textContent = `${balls}/6`;
        stage.querySelector('#hc-l1').textContent = inning === 1 ? (mode === 'pve' ? '🏏 You' : '🏏 P1') : (mode === 'pve' ? '⚾ You' : '⚾ P1');
        stage.querySelector('#hc-l2').textContent = inning === 2 ? (mode === 'pve' ? '🏏 Bot' : '🏏 P2') : (mode === 'pve' ? '⚾ Bot' : '⚾ P2');
        stage.querySelector('#hc-b1').classList.toggle('active-turn', !gameOver && inning === 1);
        stage.querySelector('#hc-b2').classList.toggle('active-turn', !gameOver && inning === 2);
      };

      const resetMatch = () => {
        inning = 1;
        scores = { p1: 0, p2: 0 };
        balls = 0;
        p1Pick = null;
        waitingP2 = false;
        gameOver = false;
        showA.textContent = '❔';
        showB.textContent = '❔';
        fingerBtns.forEach(b => b.disabled = false);
        statusEl.textContent = mode === 'pve' ? 'Inning 1: You are BATTING! Pick 1–6!' : 'Inning 1: P1 Batting! P1 pick secretly!';
        updateHud();
      };

      const resolveBall = (a, b) => {
        showA.textContent = a;
        showB.textContent = b;
        balls++;

        const batterKey = inning === 1 ? 'p1' : 'p2';
        const batPick = inning === 1 ? a : b;
        const bowlPick = inning === 1 ? b : a;

        if (batPick === bowlPick) {
          app.sound.playDraw();
          if (inning === 1) {
            inning = 2;
            balls = 0;
            statusEl.textContent = `💥 OUT! Both picked ${batPick}! Target is ${scores.p1 + 1}. Inning 2 begins!`;
          } else {
            finishMatch(`💥 OUT! Both picked ${batPick}!`);
          }
        } else {
          scores[batterKey] += batPick;
          app.sound.playPop(480 + batPick * 45);
          if (inning === 2 && scores.p2 > scores.p1) {
            finishMatch(`🏏 ${batPick} runs! Chased the target!`);
          } else if (balls >= 6) {
            if (inning === 1) {
              inning = 2;
              balls = 0;
              statusEl.textContent = `⏱️ Over complete! Target is ${scores.p1 + 1}. Inning 2 starts!`;
            } else {
              finishMatch('⏱️ Inning 2 complete!');
            }
          } else {
            statusEl.textContent = `✨ +${batPick} runs! ${inning === 2 ? `Need ${scores.p1 + 1 - scores.p2} more!` : ''}`;
          }
        }
        updateHud();
      };

      const finishMatch = (prefix) => {
        gameOver = true;
        fingerBtns.forEach(b => b.disabled = true);
        if (scores.p1 === scores.p2) {
          app.sound.playDraw();
          statusEl.textContent = `${prefix} 🤝 Match Tied (${scores.p1}-${scores.p2})!`;
        } else {
          const p1Won = scores.p1 > scores.p2;
          const winner = p1Won ? (mode === 'pve' ? 'You' : 'Player 1') : (mode === 'pve' ? 'Bot' : 'Player 2');
          app.sound.playWin();
          app.confetti.burst(75);
          statusEl.textContent = `${prefix} 🏆 ${winner} WON (${scores.p1} vs ${scores.p2})!`;
          setTimeout(() => app.openVictoryModal('🏏', `${winner} Wins!`, `Final Score: ${scores.p1} vs ${scores.p2} runs!`, 0, resetMatch), 450);
        }
      };

      fingerBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          if (gameOver) return;
          const n = Number(btn.dataset.n);
          if (mode === 'pve') {
            const botNum = Math.floor(Math.random() * 6) + 1;
            resolveBall(n, botNum);
          } else {
            if (!waitingP2) {
              p1Pick = n;
              waitingP2 = true;
              showA.textContent = '🔒';
              showB.textContent = '❔';
              app.sound.playClick();
              statusEl.textContent = `P1 locked in! Now Player 2 pick secretly!`;
            } else {
              waitingP2 = false;
              resolveBall(p1Pick, n);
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

      stage.querySelector('#hc-restart').addEventListener('click', () => { app.sound.playClick(); resetMatch(); });
      resetMatch();
      return () => {};
    }
  };

  // ==========================================================================
  // #06 FASTEST TAP DUEL (1P, 2P & 3P Party Reflex)
  // ==========================================================================
  window.ArcadeGames.reaction = {
    title: '⚡ Fastest Tap Duel',
    rules: [
      'Choose <strong>1P Solo</strong>, <strong>2 Players</strong>, or <strong>3 Players</strong>!',
      'Press Start, wait patiently while the pads turn RED ("Wait...")...',
      'The instant the pads flash <strong>GREEN ("GO!")</strong>, tap yours first! Tap too early = Foul!'
    ],
    mount(stage, app) {
      let players = 2;
      let state = 'idle'; // 'idle', 'armed', 'go', 'done'
      let goTime = 0;
      let waitTimer = null;
      let fouls = [false, false, false];
      let scores = [0, 0, 0];

      stage.innerHTML = `
        <div class="dyn-card">
          <div class="dyn-pill-tabs">
            <button class="dyn-pill-tab" data-p="1">⚡ 1 Player</button>
            <button class="dyn-pill-tab active" data-p="2">👥 2 Players</button>
            <button class="dyn-pill-tab" data-p="3">🌟 3 Players</button>
          </div>
          <div class="dyn-stats-row" id="rt-scores"></div>
        </div>
        <div class="turn-banner"><span class="status-avatar">⚡</span><span class="status-text" id="rt-status">Tap Start Round to test your reflexes!</span></div>
        <div class="tap-zones-grid players-2" id="rt-zones"></div>
        <div class="dyn-btn-row">
          <button class="dyn-btn primary" id="rt-start">⚡ Start Round</button>
          <button class="dyn-btn secondary" id="rt-reset">🧹 Reset</button>
        </div>
      `;

      const zonesEl = stage.querySelector('#rt-zones');
      const scoresEl = stage.querySelector('#rt-scores');
      const statusEl = stage.querySelector('#rt-status');
      const startBtn = stage.querySelector('#rt-start');

      const renderScores = () => {
        scoresEl.className = `dyn-stats-row cols-${players}`;
        scoresEl.innerHTML = Array.from({ length: players }, (_, i) => `
          <div class="dyn-stat-box"><div class="dyn-stat-lbl">Player ${i + 1}</div><div class="dyn-stat-val">${scores[i]}</div></div>
        `).join('');
      };

      const renderZones = () => {
        zonesEl.className = `tap-zones-grid players-${players}`;
        zonesEl.innerHTML = '';
        for (let i = 0; i < players; i++) {
          const btn = document.createElement('button');
          btn.className = 'tap-zone-btn';
          if (fouls[i]) {
            btn.classList.add('foul');
            btn.innerHTML = `<span>❌ P${i + 1} TOO EARLY!</span>`;
          } else if (state === 'idle' || state === 'done') {
            btn.classList.add('waiting');
            btn.innerHTML = `<span>👆 Player ${i + 1}</span><small>Press Start above</small>`;
          } else if (state === 'armed') {
            btn.classList.add('armed');
            btn.innerHTML = `<span>✋ WAIT...</span><small>Player ${i + 1}</small>`;
          } else if (state === 'go') {
            btn.classList.add('go');
            btn.innerHTML = `<span>⚡ TAP NOW!</span><small>Player ${i + 1}</small>`;
          }
          btn.addEventListener('pointerdown', () => handleTap(i));
          zonesEl.appendChild(btn);
        }
      };

      const startRound = () => {
        clearTimeout(waitTimer);
        state = 'armed';
        fouls = [false, false, false];
        startBtn.disabled = true;
        statusEl.textContent = 'Hold on... wait for GREEN!';
        renderZones();

        const delay = 1400 + Math.random() * 2600;
        waitTimer = setTimeout(() => {
          state = 'go';
          goTime = performance.now();
          app.sound.playShoot();
          statusEl.textContent = '💚 GO! TAP YOUR PAD NOW!';
          renderZones();
        }, delay);
      };

      const handleTap = (idx) => {
        if (state === 'idle' || state === 'done' || fouls[idx]) return;
        if (state === 'armed') {
          fouls[idx] = true;
          app.sound.playDraw();
          if (players === 1 || fouls.slice(0, players).every(Boolean)) {
            clearTimeout(waitTimer);
            state = 'done';
            startBtn.disabled = false;
            statusEl.textContent = `❌ Player ${idx + 1} tapped early! Press Start to retry.`;
          } else if (players === 2) {
            const other = idx === 0 ? 1 : 0;
            clearTimeout(waitTimer);
            state = 'done';
            scores[other]++;
            startBtn.disabled = false;
            app.sound.playWin();
            renderScores();
            statusEl.textContent = `❌ P${idx + 1} false-started! 🎉 Player ${other + 1} wins the point!`;
          } else {
            statusEl.textContent = `❌ P${idx + 1} fouled! Remaining players wait for GREEN!`;
          }
          renderZones();
          return;
        }

        if (state === 'go') {
          const ms = Math.round(performance.now() - goTime);
          state = 'done';
          scores[idx]++;
          startBtn.disabled = false;
          app.sound.playWin();
          app.confetti.burst(60);
          renderScores();
          renderZones();
          statusEl.textContent = `🏆 Player ${idx + 1} wins in ${ms} ms!`;
        }
      };

      stage.querySelectorAll('.dyn-pill-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          stage.querySelectorAll('.dyn-pill-tab').forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          clearTimeout(waitTimer);
          players = Number(tab.dataset.p);
          scores = [0, 0, 0];
          state = 'idle';
          fouls = [false, false, false];
          startBtn.disabled = false;
          app.sound.playClick();
          renderScores();
          renderZones();
          statusEl.textContent = 'Tap Start Round to test your reflexes!';
        });
      });

      startBtn.addEventListener('click', startRound);
      stage.querySelector('#rt-reset').addEventListener('click', () => {
        clearTimeout(waitTimer);
        scores = [0, 0, 0];
        state = 'idle';
        fouls = [false, false, false];
        startBtn.disabled = false;
        app.sound.playClick();
        renderScores();
        renderZones();
        statusEl.textContent = 'Scores cleared! Tap Start Round!';
      });

      renderScores();
      renderZones();
      return () => clearTimeout(waitTimer);
    }
  };
})();
