/**
 * ⚡ ACTION & ARCADE GAMES MODULE (Games #12 - #15)
 * Candy Snake, Flappy Duckling, Whac-a-Bunny, Pastel Pong & Bricks
 */
(() => {
  'use strict';
  window.ArcadeGames = window.ArcadeGames || {};

  // ==========================================================================
  // #12 CANDY SNAKE
  // ==========================================================================
  window.ArcadeGames.snake = {
    title: '🐛 Candy Snake',
    rules: [
      'Guide your cute pastel caterpillar using <strong>Arrow Keys</strong>, <strong>Swipe</strong>, or the <strong>D-Pad</strong>.',
      'Eat 🍓 Strawberries (+1) and 🧁 Golden Cupcakes (+3) to grow!',
      'Don\'t bump into the garden walls or your own colorful tail!'
    ],
    mount(stage, app) {
      const GRID = 16;
      const SIZE = 360;
      const CELL = SIZE / GRID;
      let snake, dir, nextDir, food, score, best, loopTimer, alive, started, touchStart;
      best = Number(localStorage.getItem('arcade_snake_best') || 0);

      stage.innerHTML = `
        <div class="dyn-card">
          <div class="dyn-stats-row cols-2">
            <div class="dyn-stat-box"><div class="dyn-stat-lbl">🍓 Score</div><div class="dyn-stat-val" id="snk-score">0</div></div>
            <div class="dyn-stat-box"><div class="dyn-stat-lbl">🏆 Best</div><div class="dyn-stat-val" id="snk-best">${best}</div></div>
          </div>
        </div>
        <div class="turn-banner"><span class="status-avatar">🐛</span><span class="status-text" id="snk-status">Press any arrow / D-Pad to start crawling!</span></div>
        <canvas id="snk-canvas" class="dyn-canvas" width="${SIZE}" height="${SIZE}"></canvas>
        <div class="dpad-controls">
          <div></div><button class="dpad-btn" data-d="up">⬆️</button><div></div>
          <button class="dpad-btn" data-d="left">⬅️</button>
          <button class="dpad-btn" data-d="down">⬇️</button>
          <button class="dpad-btn" data-d="right">➡️</button>
        </div>
        <div class="dyn-btn-row">
          <button class="dyn-btn primary" id="snk-restart">🔄 Play Again</button>
        </div>
      `;

      const canvas = stage.querySelector('#snk-canvas');
      const ctx = canvas.getContext('2d');
      const scoreEl = stage.querySelector('#snk-score');
      const bestEl = stage.querySelector('#snk-best');
      const statusEl = stage.querySelector('#snk-status');

      const placeFood = () => {
        while (true) {
          const x = Math.floor(Math.random() * GRID);
          const y = Math.floor(Math.random() * GRID);
          if (!snake.some(s => s.x === x && s.y === y)) {
            food = { x, y, bonus: Math.random() < 0.2 };
            break;
          }
        }
      };

      const draw = () => {
        // Pastel checkerboard grass
        for (let y = 0; y < GRID; y++) {
          for (let x = 0; x < GRID; x++) {
            ctx.fillStyle = (x + y) % 2 === 0 ? '#fff5f8' : '#fdf2ff';
            ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
          }
        }

        // Draw food
        ctx.font = `${CELL * 0.78}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(food.bonus ? '🧁' : '🍓', food.x * CELL + CELL / 2, food.y * CELL + CELL / 2 + 1);

        // Draw caterpillar body
        const colors = ['#ff7597', '#fb7185', '#f472b6', '#c084fc', '#60a5fa', '#4ade80'];
        snake.forEach((seg, idx) => {
          const cx = seg.x * CELL + CELL / 2;
          const cy = seg.y * CELL + CELL / 2;
          ctx.fillStyle = idx === 0 ? '#ff477e' : colors[idx % colors.length];
          ctx.beginPath();
          ctx.arc(cx, cy, CELL * (idx === 0 ? 0.46 : 0.41), 0, Math.PI * 2);
          ctx.fill();

          if (idx === 0) {
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(cx - 4, cy - 3, 3, 0, Math.PI * 2);
            ctx.arc(cx + 4, cy - 3, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#373244';
            ctx.beginPath();
            ctx.arc(cx - 4, cy - 3, 1.5, 0, Math.PI * 2);
            ctx.arc(cx + 4, cy - 3, 1.5, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      };

      const step = () => {
        if (!alive || !started) return;
        dir = nextDir;
        const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

        if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID || snake.some(s => s.x === head.x && s.y === head.y)) {
          alive = false;
          clearInterval(loopTimer);
          app.sound.playDraw();
          statusEl.textContent = `💥 Oops! Final Score: ${score}. Tap Play Again!`;
          draw();
          return;
        }

        snake.unshift(head);
        if (head.x === food.x && head.y === food.y) {
          score += food.bonus ? 3 : 1;
          scoreEl.textContent = score;
          if (score > best) {
            best = score;
            localStorage.setItem('arcade_snake_best', String(best));
            bestEl.textContent = best;
          }
          app.sound.playPop(food.bonus ? 820 : 640);
          placeFood();
        } else {
          snake.pop();
        }
        draw();
      };

      const setDirection = (d) => {
        if (!alive) return;
        const vec = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } }[d];
        if (!vec) return;
        if (started && vec.x === -dir.x && vec.y === -dir.y) return;
        if (!started && vec.x === -1 && vec.y === 0) return; // don't turn directly into initial body
        nextDir = vec;
        if (!started) {
          started = true;
          dir = vec;
          statusEl.textContent = 'Yum! Collect strawberries & cupcakes!';
          loopTimer = setInterval(step, 145);
        }
      };

      const reset = () => {
        clearInterval(loopTimer);
        snake = [{ x: 8, y: 8 }, { x: 7, y: 8 }, { x: 6, y: 8 }];
        dir = { x: 1, y: 0 };
        nextDir = { x: 1, y: 0 };
        score = 0;
        alive = true;
        started = false;
        scoreEl.textContent = '0';
        statusEl.textContent = 'Press any arrow / D-Pad to start crawling!';
        placeFood();
        draw();
      };

      const onKey = (e) => {
        const map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
        if (map[e.key]) {
          e.preventDefault();
          setDirection(map[e.key]);
        }
      };

      const onTouchStart = (e) => { touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY }; };
      const onTouchEnd = (e) => {
        if (!touchStart) return;
        const dx = e.changedTouches[0].clientX - touchStart.x;
        const dy = e.changedTouches[0].clientY - touchStart.y;
        touchStart = null;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
        if (Math.abs(dx) > Math.abs(dy)) setDirection(dx > 0 ? 'right' : 'left');
        else setDirection(dy > 0 ? 'down' : 'up');
      };

      window.addEventListener('keydown', onKey);
      canvas.addEventListener('touchstart', onTouchStart, { passive: true });
      canvas.addEventListener('touchend', onTouchEnd, { passive: true });
      stage.querySelectorAll('.dpad-btn').forEach(b => b.addEventListener('click', () => setDirection(b.dataset.d)));
      stage.querySelector('#snk-restart').addEventListener('click', () => { app.sound.playClick(); reset(); });

      reset();
      return () => {
        clearInterval(loopTimer);
        window.removeEventListener('keydown', onKey);
      };
    }
  };

  // ==========================================================================
  // #13 FLAPPY DUCKLING
  // ==========================================================================
  window.ArcadeGames.flappy = {
    title: '🐥 Flappy Duckling',
    rules: [
      'Tap the screen, click, or press <strong>Spacebar / Up Arrow</strong> to flap!',
      'Guide your baby duckling safely through the gaps between pastel rainbow pipes.',
      'See how high you can score!'
    ],
    mount(stage, app) {
      const W = 340, H = 420;
      let duck, pipes, score, best, state, raf, frame;
      best = Number(localStorage.getItem('arcade_flappy_best') || 0);

      stage.innerHTML = `
        <div class="dyn-card">
          <div class="dyn-stats-row cols-2">
            <div class="dyn-stat-box"><div class="dyn-stat-lbl">🌈 Score</div><div class="dyn-stat-val" id="fl-score">0</div></div>
            <div class="dyn-stat-box"><div class="dyn-stat-lbl">🏆 Best</div><div class="dyn-stat-val" id="fl-best">${best}</div></div>
          </div>
        </div>
        <canvas id="fl-canvas" class="dyn-canvas rect" width="${W}" height="${H}"></canvas>
        <div class="dyn-btn-row">
          <button class="dyn-btn primary" id="fl-flap">🐥 Flap!</button>
          <button class="dyn-btn secondary" id="fl-restart">🔄 Reset</button>
        </div>
      `;

      const canvas = stage.querySelector('#fl-canvas');
      const ctx = canvas.getContext('2d');
      const scoreEl = stage.querySelector('#fl-score');
      const bestEl = stage.querySelector('#fl-best');

      const reset = () => {
        duck = { x: 85, y: H / 2, vy: 0, r: 15 };
        pipes = [];
        score = 0;
        frame = 0;
        state = 'ready'; // 'ready', 'play', 'over'
        scoreEl.textContent = '0';
      };

      const flap = () => {
        if (state === 'over') {
          reset();
        }
        if (state === 'ready') state = 'play';
        if (state === 'play') {
          duck.vy = -5.6;
          app.sound.playPop(640);
        }
      };

      const loop = () => {
        // Sky gradient
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, '#bae6fd');
        grad.addColorStop(1, '#fff0f3');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        // Clouds
        ctx.font = '24px sans-serif';
        ctx.fillText('☁️', ((frame * 0.4) % (W + 40)) - 20, 65);
        ctx.fillText('☁️', (((frame * 0.3) + 180) % (W + 40)) - 20, 120);

        if (state === 'play') {
          frame++;
          duck.vy += 0.27;
          duck.y += duck.vy;

          if (frame % 95 === 1) {
            const gap = 118;
            const topH = 55 + Math.random() * (H - gap - 135);
            pipes.push({ x: W + 10, w: 46, topH, gap, passed: false });
          }

          for (let i = pipes.length - 1; i >= 0; i--) {
            const p = pipes[i];
            p.x -= 2.3;
            if (!p.passed && p.x + p.w < duck.x) {
              p.passed = true;
              score++;
              scoreEl.textContent = score;
              app.sound.playPop(820);
              if (score > best) {
                best = score;
                localStorage.setItem('arcade_flappy_best', String(best));
                bestEl.textContent = best;
              }
            }
            // Collision check
            if (duck.x + duck.r - 3 > p.x && duck.x - duck.r + 3 < p.x + p.w) {
              if (duck.y - duck.r + 3 < p.topH || duck.y + duck.r - 3 > p.topH + p.gap) {
                state = 'over';
                app.sound.playDraw();
              }
            }
            if (p.x + p.w < -10) pipes.splice(i, 1);
          }

          if (duck.y + duck.r > H - 24 || duck.y - duck.r < 0) {
            state = 'over';
            app.sound.playDraw();
          }
        } else if (state === 'ready') {
          frame++;
          duck.y = H / 2 + Math.sin(frame * 0.08) * 8;
        }

        // Draw pipes
        pipes.forEach(p => {
          ctx.fillStyle = '#86efac';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 3;
          ctx.fillRect(p.x, 0, p.w, p.topH);
          ctx.strokeRect(p.x, -2, p.w, p.topH + 2);
          ctx.fillRect(p.x, p.topH + p.gap, p.w, H - (p.topH + p.gap) - 24);
          ctx.strokeRect(p.x, p.topH + p.gap, p.w, H - (p.topH + p.gap) - 24);
        });

        // Ground strip
        ctx.fillStyle = '#fbcfe8';
        ctx.fillRect(0, H - 24, W, 24);

        // Draw duckling
        ctx.font = '30px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🐥', duck.x, duck.y);

        if (state === 'ready') {
          ctx.fillStyle = 'rgba(255,255,255,0.88)';
          ctx.fillRect(45, H / 2 + 38, W - 90, 42);
          ctx.fillStyle = '#373244';
          ctx.font = 'bold 16px Fredoka, sans-serif';
          ctx.fillText('Tap or Spacebar to Fly!', W / 2, H / 2 + 59);
        } else if (state === 'over') {
          ctx.fillStyle = 'rgba(255,255,255,0.92)';
          ctx.fillRect(40, H / 2 - 44, W - 80, 88);
          ctx.fillStyle = '#e11d48';
          ctx.font = 'bold 20px Fredoka, sans-serif';
          ctx.fillText(`Oops! Score: ${score}`, W / 2, H / 2 - 12);
          ctx.fillStyle = '#373244';
          ctx.font = 'bold 14px Fredoka, sans-serif';
          ctx.fillText('Tap to Flap Again!', W / 2, H / 2 + 18);
        }

        raf = requestAnimationFrame(loop);
      };

      const onKey = (e) => {
        if (e.code === 'Space' || e.key === 'ArrowUp') {
          e.preventDefault();
          flap();
        }
      };

      canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); flap(); });
      stage.querySelector('#fl-flap').addEventListener('click', flap);
      stage.querySelector('#fl-restart').addEventListener('click', () => { app.sound.playClick(); reset(); });
      window.addEventListener('keydown', onKey);

      reset();
      loop();
      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener('keydown', onKey);
      };
    }
  };

  // ==========================================================================
  // #14 WHAC-A-BUNNY (30s REFLEX RUSH)
  // ==========================================================================
  window.ArcadeGames.whac = {
    title: '🐰 Whac-a-Bunny',
    rules: [
      'You have <strong>30 seconds</strong>! Tap popping critters fast!',
      '🐰 <strong>Bunny = +1 pt</strong> • 🌟 <strong>Golden Star = +3 pts</strong>',
      '💣 <strong>Sleepy Bomb = -2 pts</strong> — don\'t tap it!'
    ],
    mount(stage, app) {
      let score = 0;
      let best = Number(localStorage.getItem('arcade_whac_best') || 0);
      let timeLeft = 30;
      let activeIdx = -1;
      let activeType = null; // 'bunny', 'star', 'bomb'
      let running = false;
      let popTimer = null;
      let secTimer = null;

      stage.innerHTML = `
        <div class="dyn-card">
          <div class="dyn-stats-row">
            <div class="dyn-stat-box"><div class="dyn-stat-lbl">Score</div><div class="dyn-stat-val" id="wh-score">0</div></div>
            <div class="dyn-stat-box"><div class="dyn-stat-lbl">⏱️ Time</div><div class="dyn-stat-val" id="wh-time">30s</div></div>
            <div class="dyn-stat-box"><div class="dyn-stat-lbl">🏆 Best</div><div class="dyn-stat-val" id="wh-best">${best}</div></div>
          </div>
        </div>
        <div class="turn-banner"><span class="status-avatar">🐰</span><span class="status-text" id="wh-status">Tap Start Sprint for a 30-second rush!</span></div>
        <div class="whac-grid" id="wh-grid">
          ${Array.from({ length: 9 }, (_, i) => `<button class="whac-hole" data-i="${i}"></button>`).join('')}
        </div>
        <div class="dyn-btn-row">
          <button class="dyn-btn primary" id="wh-start">⚡ Start 30s Sprint</button>
        </div>
      `;

      const holes = Array.from(stage.querySelectorAll('.whac-hole'));
      const scoreEl = stage.querySelector('#wh-score');
      const timeEl = stage.querySelector('#wh-time');
      const bestEl = stage.querySelector('#wh-best');
      const statusEl = stage.querySelector('#wh-status');
      const startBtn = stage.querySelector('#wh-start');

      const clearHoles = () => {
        activeIdx = -1;
        activeType = null;
        holes.forEach(h => {
          h.textContent = '';
          h.classList.remove('has-critter');
        });
      };

      const spawnNext = () => {
        if (!running) return;
        clearHoles();
        activeIdx = Math.floor(Math.random() * 9);
        const r = Math.random();
        activeType = r < 0.65 ? 'bunny' : (r < 0.85 ? 'star' : 'bomb');
        const icon = activeType === 'bunny' ? '🐰' : (activeType === 'star' ? '🌟' : '💣');
        holes[activeIdx].textContent = icon;
        holes[activeIdx].classList.add('has-critter');

        const stayMs = Math.max(480, 920 - (30 - timeLeft) * 12);
        popTimer = setTimeout(spawnNext, stayMs);
      };

      const stopGame = () => {
        running = false;
        clearTimeout(popTimer);
        clearInterval(secTimer);
        clearHoles();
        startBtn.disabled = false;
        app.sound.playWin();
        if (score >= 15) app.confetti.burst(70);
        statusEl.textContent = `🎉 Time's up! Final Score: ${score} pts!`;
      };

      const startGame = () => {
        clearTimeout(popTimer);
        clearInterval(secTimer);
        score = 0;
        timeLeft = 30;
        running = true;
        startBtn.disabled = true;
        scoreEl.textContent = '0';
        timeEl.textContent = '30s';
        statusEl.textContent = 'Tap 🐰 and 🌟 — avoid 💣!';
        spawnNext();

        secTimer = setInterval(() => {
          timeLeft--;
          timeEl.textContent = `${timeLeft}s`;
          if (timeLeft <= 0) stopGame();
        }, 1000);
      };

      holes.forEach(h => {
        h.addEventListener('pointerdown', () => {
          if (!running) return;
          const idx = Number(h.dataset.i);
          if (idx !== activeIdx || !activeType) return;

          if (activeType === 'bunny') {
            score += 1;
            app.sound.playPop(580);
          } else if (activeType === 'star') {
            score += 3;
            app.sound.playPop(840);
          } else {
            score = Math.max(0, score - 2);
            app.sound.playDraw();
          }

          scoreEl.textContent = score;
          if (score > best) {
            best = score;
            localStorage.setItem('arcade_whac_best', String(best));
            bestEl.textContent = best;
          }
          clearTimeout(popTimer);
          spawnNext();
        });
      });

      startBtn.addEventListener('click', startGame);
      return () => {
        clearTimeout(popTimer);
        clearInterval(secTimer);
      };
    }
  };

  // ==========================================================================
  // #15 PASTEL PONG & BRICK BREAKER (1P Bricks + Pong Duel)
  // ==========================================================================
  window.ArcadeGames.pongbricks = {
    title: '🏓 Pastel Pong & Bricks',
    rules: [
      'Switch between <strong>🧱 1P Brick Breaker</strong> and <strong>🏓 Pong vs Bot</strong>!',
      'Drag your finger/mouse across the canvas (or use Left/Right Arrows) to move the bottom paddle.',
      'Smash all pastel bricks in Brick Breaker, or score 5 goals first in Pong!'
    ],
    mount(stage, app) {
      const W = 350, H = 400;
      let mode = 'bricks'; // 'bricks', 'pong'
      let raf, paddleX, botX, ball, bricks, pScore, bScore, lives, paused, keys = {};

      stage.innerHTML = `
        <div class="dyn-card">
          <div class="dyn-pill-tabs">
            <button class="dyn-pill-tab active" data-m="bricks">🧱 1P Brick Breaker</button>
            <button class="dyn-pill-tab" data-m="pong">🏓 Pastel Pong vs Bot</button>
          </div>
          <div class="dyn-stats-row cols-2">
            <div class="dyn-stat-box"><div class="dyn-stat-lbl" id="pb-l1">🧱 Score</div><div class="dyn-stat-val" id="pb-v1">0</div></div>
            <div class="dyn-stat-box"><div class="dyn-stat-lbl" id="pb-l2">💖 Lives</div><div class="dyn-stat-val" id="pb-v2">3</div></div>
          </div>
        </div>
        <canvas id="pb-canvas" class="dyn-canvas rect" width="${W}" height="${H}"></canvas>
        <div class="dyn-btn-row">
          <button class="dyn-btn primary" id="pb-restart">🔄 Restart</button>
        </div>
      `;

      const canvas = stage.querySelector('#pb-canvas');
      const ctx = canvas.getContext('2d');
      const l1 = stage.querySelector('#pb-l1'), l2 = stage.querySelector('#pb-l2');
      const v1 = stage.querySelector('#pb-v1'), v2 = stage.querySelector('#pb-v2');

      const buildBricks = () => {
        const list = [];
        const colors = ['#ff7597', '#fb923c', '#facc15', '#4ade80', '#38bdf8'];
        for (let r = 0; r < 5; r++) {
          for (let c = 0; c < 6; c++) {
            list.push({ x: 14 + c * 54, y: 42 + r * 24, w: 48, h: 16, alive: true, color: colors[r] });
          }
        }
        return list;
      };

      const resetBall = (dirY = -1) => {
        ball = { x: W / 2, y: H / 2 + 30, vx: (Math.random() < 0.5 ? -1 : 1) * 2.8, vy: dirY * 3.3, r: 8 };
      };

      const reset = () => {
        paddleX = W / 2 - 42;
        botX = W / 2 - 42;
        pScore = 0;
        bScore = 0;
        lives = 3;
        paused = false;
        bricks = buildBricks();
        resetBall(-1);
        l1.textContent = mode === 'bricks' ? '🧱 Score' : '👶 You';
        l2.textContent = mode === 'bricks' ? '💖 Lives' : '🤖 Bot';
        updateHud();
      };

      const updateHud = () => {
        v1.textContent = pScore;
        v2.textContent = mode === 'bricks' ? lives : bScore;
      };

      const loop = () => {
        ctx.fillStyle = '#fff9fc';
        ctx.fillRect(0, 0, W, H);

        if (!paused) {
          if (keys.ArrowLeft || keys.a) paddleX -= 5.2;
          if (keys.ArrowRight || keys.d) paddleX += 5.2;
          paddleX = Math.max(4, Math.min(W - 88, paddleX));

          ball.x += ball.vx;
          ball.y += ball.vy;

          if (ball.x - ball.r < 0) { ball.x = ball.r; ball.vx *= -1; }
          if (ball.x + ball.r > W) { ball.x = W - ball.r; ball.vx *= -1; }

          // Player bottom paddle
          if (ball.vy > 0 && ball.y + ball.r >= H - 28 && ball.y + ball.r <= H - 14 && ball.x >= paddleX - 6 && ball.x <= paddleX + 90) {
            const hit = (ball.x - (paddleX + 42)) / 42;
            ball.vx = hit * 4.2;
            ball.vy = -Math.abs(ball.vy);
            app.sound.playPop(540);
          }

          if (mode === 'bricks') {
            if (ball.y - ball.r < 0) { ball.y = ball.r; ball.vy *= -1; }
            for (const br of bricks) {
              if (!br.alive) continue;
              if (ball.x + ball.r > br.x && ball.x - ball.r < br.x + br.w && ball.y + ball.r > br.y && ball.y - ball.r < br.y + br.h) {
                br.alive = false;
                ball.vy *= -1;
                pScore += 10;
                updateHud();
                app.sound.playPop(720);
                break;
              }
            }
            if (bricks.every(b => !b.alive)) {
              paused = true;
              app.sound.playWin();
              app.confetti.burst(80);
              setTimeout(() => app.openVictoryModal('🧱', 'All Bricks Cleared!', `Awesome score: ${pScore}! 🎉`, 0, reset), 250);
            }
            if (ball.y - ball.r > H) {
              lives--;
              updateHud();
              app.sound.playDraw();
              if (lives <= 0) {
                paused = true;
              } else {
                resetBall(-1);
              }
            }
          } else {
            // Pong bot top paddle
            const target = ball.x - 42;
            botX += Math.sign(target - botX) * Math.min(3.1, Math.abs(target - botX));
            botX = Math.max(4, Math.min(W - 88, botX));

            if (ball.vy < 0 && ball.y - ball.r <= 28 && ball.y - ball.r >= 14 && ball.x >= botX - 6 && ball.x <= botX + 90) {
              const hit = (ball.x - (botX + 42)) / 42;
              ball.vx = hit * 4.0;
              ball.vy = Math.abs(ball.vy);
              app.sound.playPop(640);
            }
            if (ball.y < 0) {
              pScore++;
              updateHud();
              app.sound.playWin();
              if (pScore >= 5) {
                paused = true;
                app.confetti.burst(75);
                setTimeout(() => app.openVictoryModal('🏓', 'You Won Pong!', `Beat Bot ${pScore} - ${bScore}! 🎉`, 0, reset), 250);
              } else resetBall(1);
            } else if (ball.y > H) {
              bScore++;
              updateHud();
              app.sound.playDraw();
              if (bScore >= 5) paused = true;
              else resetBall(-1);
            }
          }
        }

        // Draw bricks or center net
        if (mode === 'bricks') {
          bricks.forEach(br => {
            if (!br.alive) return;
            ctx.fillStyle = br.color;
            ctx.beginPath();
            ctx.roundRect(br.x, br.y, br.w, br.h, 6);
            ctx.fill();
          });
        } else {
          ctx.setLineDash([8, 8]);
          ctx.strokeStyle = '#e9d5ff';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(0, H / 2);
          ctx.lineTo(W, H / 2);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.roundRect(botX, 16, 84, 12, 6);
          ctx.fill();
        }

        // Draw player paddle & star ball
        ctx.fillStyle = '#ff5e85';
        ctx.beginPath();
        ctx.roundRect(paddleX, H - 28, 84, 12, 6);
        ctx.fill();

        ctx.fillStyle = '#a855f7';
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
        ctx.fill();

        if (paused && (lives <= 0 || bScore >= 5)) {
          ctx.fillStyle = 'rgba(255,255,255,0.92)';
          ctx.fillRect(45, H / 2 - 36, W - 90, 72);
          ctx.fillStyle = '#e11d48';
          ctx.font = 'bold 18px Fredoka, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(mode === 'bricks' ? `Game Over! Score: ${pScore}` : '🤖 Bot Won! Try Again!', W / 2, H / 2 + 5);
        }

        raf = requestAnimationFrame(loop);
      };

      const movePointer = (e) => {
        const rect = canvas.getBoundingClientRect();
        const scaleX = W / rect.width;
        const px = (e.clientX - rect.left) * scaleX;
        paddleX = Math.max(4, Math.min(W - 88, px - 42));
      };

      const onKeyDown = (e) => { keys[e.key] = true; };
      const onKeyUp = (e) => { keys[e.key] = false; };

      canvas.addEventListener('pointermove', movePointer);
      canvas.addEventListener('pointerdown', movePointer);
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);

      stage.querySelectorAll('.dyn-pill-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          stage.querySelectorAll('.dyn-pill-tab').forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          mode = tab.dataset.m;
          app.sound.playClick();
          reset();
        });
      });

      stage.querySelector('#pb-restart').addEventListener('click', () => { app.sound.playClick(); reset(); });

      reset();
      loop();
      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
      };
    }
  };
})();
