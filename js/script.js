(function() {
  "use strict";

  // ===== DOM REFS =====
  const circle = document.getElementById('breathCircle');
  const breathStatus = document.getElementById('breathStatus');
  const affirmationText = document.getElementById('affirmationText');
  const affirmationEmoji = document.querySelector('.affirmation-emoji');
  const startBtn = document.getElementById('startBtn');
  const resetBtn = document.getElementById('resetBtn');
  const themeBtns = document.querySelectorAll('[data-theme]');
  const affirmationBox = document.getElementById('affirmationBox');
  const breathCountEl = document.getElementById('breathCount');
  const celebrationContainer = document.getElementById('celebrationContainer');
  const soundToggle = document.getElementById('soundToggle');
  const soundIcon = document.getElementById('soundIcon');
  const soundLabel = document.getElementById('soundLabel');
  const themeIcon = document.getElementById('themeIcon');
  const floatingElements = document.getElementById('floatingElements');
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  // ===== STATE =====
  let isBreathing = false;
  let timer = null;
  let currentTheme = 'day';
  let breathCount = 0;
  let soundEnabled = true;
  let audioContext = null;

  // ===== TAB SWITCHING =====
  tabBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      const tab = this.dataset.tab;
      tabBtns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      tabPanels.forEach(p => p.classList.remove('active'));
      const targetPanel = document.getElementById(tab + 'Tab');
      if (targetPanel) targetPanel.classList.add('active');
      
      // Initialize games when switching tabs
      const initMap = {
        'waves': initWaveCanvas,
        'bubbles': initBubbleGame,
        'stars': initStarGame,
        'mandala': initMandalaGame,
        'aquarium': initAquariumGame,
        'garden': initGardenGame,
        'zen': initZenGame
      };
      if (initMap[tab]) setTimeout(initMap[tab], 200);
      if (tab === 'match' && !window.matchInitialized) initMatchGame();
    });
  });

  // ===== THEME SYSTEM =====
  const themes = {
    day: { class: 'theme-day', icon: '☀️', floatEmojis: ['☁️', '✨', '🌸', '⭐', '🌿', '🦋', '🌈', '💫'] },
    night: { class: 'theme-night', icon: '🌙', floatEmojis: ['⭐', '🌙', '✨', '💫', '🌟', '🌌', '🌠', '🪐'] },
    garden: { class: 'theme-garden', icon: '🌺', floatEmojis: ['🌸', '🌺', '🌻', '🌷', '🌿', '🍃', '🦋', '🐝'] }
  };

  function setTheme(theme) {
    currentTheme = theme;
    document.body.className = themes[theme].class;
    themeIcon.textContent = themes[theme].icon;
    const emojis = themes[theme].floatEmojis;
    const items = floatingElements.querySelectorAll('.float-item');
    items.forEach((el, index) => {
      el.textContent = emojis[index % emojis.length];
    });
    themeBtns.forEach(btn => {
      btn.classList.toggle('active-mood', btn.dataset.theme === theme);
    });
  }

  // ===== AFFIRMATIONS =====
  const affirmations = [
    '🌸 You are safe, you are kind.',
    '🌿 Peace begins with a breath.',
    '💧 You are like a still lake.',
    '🌟 You are enough, just as you are.',
    '🍃 Soften your shoulders, relax.',
    '🌈 You bring sunshine to the world!',
    '💛 You are loved and you love.',
    '🌙 The night is quiet and soft.',
    '⭐ Stars are watching over you.',
    '🌌 Drift like a gentle cloud.'
  ];

  function getRandomAffirmation() {
    return affirmations[Math.floor(Math.random() * affirmations.length)];
  }

  function updateAffirmation() {
    affirmationText.textContent = getRandomAffirmation();
    affirmationEmoji.textContent = '🌸';
  }

  // ===== SOUND ENGINE =====
  function initAudio() {
    if (!audioContext) {
      try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
      } catch(e) { console.warn('Audio not supported'); }
    }
  }

  function playTone(frequency, duration, volume = 0.1) {
    if (!soundEnabled || !audioContext) return;
    try {
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      osc.connect(gain);
      gain.connect(audioContext.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, audioContext.currentTime);
      gain.gain.setValueAtTime(volume, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
      osc.start(audioContext.currentTime);
      osc.stop(audioContext.currentTime + duration);
    } catch(e) {}
  }

  function playInhaleSound() {
    playTone(523.25, 0.2, 0.08);
    setTimeout(() => playTone(659.25, 0.2, 0.08), 100);
  }

  function playExhaleSound() {
    playTone(392.00, 0.25, 0.08);
    setTimeout(() => playTone(349.23, 0.25, 0.08), 120);
  }

  function playCelebrationSound() {
    [523.25, 587.33, 659.25, 783.99].forEach((freq, i) => {
      setTimeout(() => playTone(freq, 0.12, 0.08), i * 100);
    });
  }

  function playPopSound() { playTone(800 + Math.random() * 400, 0.08, 0.06); }
  function playPlopSound() { playTone(300 + Math.random() * 200, 0.15, 0.05); }

  // ===== CELEBRATION =====
  function triggerCelebration() {
    const colors = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#ff6bd6', '#a66bff'];
    const container = celebrationContainer;
    container.innerHTML = '';
    for (let i = 0; i < 30; i++) {
      const confetti = document.createElement('div');
      confetti.className = 'confetti';
      confetti.style.left = Math.random() * 100 + '%';
      confetti.style.top = '-10px';
      confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
      confetti.style.width = (Math.random() * 8 + 4) + 'px';
      confetti.style.height = (Math.random() * 8 + 4) + 'px';
      confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
      confetti.style.animationDelay = (Math.random() * 0.4) + 's';
      container.appendChild(confetti);
    }
    playCelebrationSound();
    setTimeout(() => container.innerHTML = '', 3000);
  }

  // ===== BREATHING LOGIC =====
  function stopBreathing() {
    if (timer) { clearTimeout(timer); timer = null; }
    isBreathing = false;
    circle.classList.remove('expand');
    breathStatus.textContent = '🌱 ready';
  }

  function startBreathingCycle() {
    if (isBreathing) {
      stopBreathing();
      setTimeout(() => startBreathingCycle(), 200);
      return;
    }
    isBreathing = true;
    breathStatus.textContent = '🌬️ breathe in ...';
    circle.classList.add('expand');
    affirmationText.textContent = '✨ Breathe in calm ...';
    affirmationEmoji.textContent = '🌿';
    playInhaleSound();

    timer = setTimeout(() => {
      if (!isBreathing) return;
      breathStatus.textContent = '🌊 breathe out ...';
      circle.classList.remove('expand');
      affirmationText.textContent = '🌬️ Let go of worries ...';
      affirmationEmoji.textContent = '🍃';
      playExhaleSound();

      timer = setTimeout(() => {
        if (!isBreathing) return;
        breathStatus.textContent = '🌬️ breathe in ...';
        circle.classList.add('expand');
        affirmationText.textContent = '✨ Breathe in peace ...';
        affirmationEmoji.textContent = '💧';
        playInhaleSound();

        timer = setTimeout(() => {
          if (!isBreathing) return;
          breathStatus.textContent = '🌊 breathe out ...';
          circle.classList.remove('expand');
          affirmationText.textContent = '🌿 You are doing great.';
          affirmationEmoji.textContent = '⭐';
          playExhaleSound();

          breathCount++;
          breathCountEl.textContent = breathCount;

          if (breathCount % 5 === 0 && breathCount > 0) {
            triggerCelebration();
          }

          timer = setTimeout(() => {
            if (!isBreathing) return;
            startBreathingCycle();
          }, 3000);
        }, 3000);
      }, 3000);
    }, 3000);
  }

  function resetBreathing() {
    stopBreathing();
    breathStatus.textContent = '🌱 ready';
    circle.classList.remove('expand');
    updateAffirmation();
  }

  function handleStart() {
    initAudio();
    if (isBreathing) {
      stopBreathing();
      setTimeout(() => startBreathingCycle(), 150);
    } else {
      startBreathingCycle();
    }
  }

  // ===== SOUND TOGGLE =====
  soundToggle.addEventListener('click', function(e) {
    e.preventDefault();
    soundEnabled = !soundEnabled;
    soundIcon.textContent = soundEnabled ? '🔊' : '🔇';
    soundLabel.textContent = soundEnabled ? 'Sound' : 'Muted';
    if (soundEnabled) initAudio();
  });

  // ===== EVENT LISTENERS =====
  startBtn.addEventListener('click', handleStart);
  circle.addEventListener('click', handleStart);
  circle.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleStart(); }
  });
  resetBtn.addEventListener('click', resetBreathing);

  themeBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      setTheme(this.dataset.theme);
      if (!isBreathing) updateAffirmation();
    });
  });

  affirmationBox.addEventListener('click', function() { updateAffirmation(); });

  // ===== 1. COLOR CALM =====
  function initColorGame() {
    const grid = document.getElementById('colorGrid');
    if (!grid) return;
    let selectedColor = '#FF6B6B';
    
    grid.innerHTML = '';
    for (let i = 0; i < 16; i++) {
      const cell = document.createElement('div');
      cell.className = 'color-cell';
      cell.addEventListener('click', function() {
        if (!this.classList.contains('filled')) {
          this.style.background = selectedColor;
          this.classList.add('filled');
          playTone(440 + Math.random() * 300, 0.08, 0.04);
        }
      });
      grid.appendChild(cell);
    }
    
    document.querySelectorAll('.color-btn').forEach(btn => {
      btn.addEventListener('click', function() {
        document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        selectedColor = this.dataset.color;
      });
    });
    
    const resetColorsBtn = document.getElementById('resetColorsBtn');
    if (resetColorsBtn) {
      resetColorsBtn.addEventListener('click', function() {
        document.querySelectorAll('.color-cell').forEach(cell => {
          cell.style.background = '#e8ecf0';
          cell.classList.remove('filled');
        });
      });
    }
  }

  // ===== 2. SHAPE MATCH =====
  let matchCards = [];
  let flippedCards = [];
  let matchedPairs = 0;
  let lockBoard = false;

  function initMatchGame() {
    const grid = document.getElementById('matchGrid');
    const matchCount = document.getElementById('matchCount');
    if (!grid || !matchCount) return;
    window.matchInitialized = true;
    matchedPairs = 0;
    flippedCards = [];
    lockBoard = false;
    matchCount.textContent = '0';
    
    const shapes = ['⭐', '🌙', '🌸', '🌈', '🦋', '☀️'];
    const deck = [...shapes, ...shapes];
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    
    grid.innerHTML = '';
    deck.forEach((shape) => {
      const card = document.createElement('div');
      card.className = 'match-card';
      card.dataset.shape = shape;
      card.innerHTML = '<span class="card-content" style="display:none">' + shape + '</span>';
      card.addEventListener('click', function() {
        if (lockBoard) return;
        if (this.classList.contains('flipped') || this.classList.contains('matched')) return;
        
        this.classList.add('flipped');
        this.querySelector('.card-content').style.display = 'block';
        playTone(600 + Math.random() * 200, 0.08, 0.04);
        flippedCards.push(this);
        
        if (flippedCards.length === 2) {
          lockBoard = true;
          const card1 = flippedCards[0];
          const card2 = flippedCards[1];
          
          if (card1.dataset.shape === card2.dataset.shape) {
            card1.classList.add('matched');
            card2.classList.add('matched');
            matchedPairs++;
            matchCount.textContent = matchedPairs;
            flippedCards = [];
            lockBoard = false;
            playTone(523.25, 0.12, 0.06);
            
            if (matchedPairs === 6) {
              setTimeout(() => {
                triggerCelebration();
                matchCount.textContent = '🎉 All matched!';
              }, 300);
            }
          } else {
            setTimeout(() => {
              card1.classList.remove('flipped');
              card1.querySelector('.card-content').style.display = 'none';
              card2.classList.remove('flipped');
              card2.querySelector('.card-content').style.display = 'none';
              flippedCards = [];
              lockBoard = false;
            }, 700);
          }
        }
      });
      grid.appendChild(card);
    });
    
    const resetMatchBtn = document.getElementById('resetMatchBtn');
    if (resetMatchBtn) {
      resetMatchBtn.addEventListener('click', function() {
        initMatchGame();
      });
    }
  }

  // ===== 3. OCEAN WAVES =====
  let wavePoints = [];
  let autoWaveActive = false;
  let autoWaveInterval = null;
  let waveCanvas, waveCtx;
  let waveAnimId = null;

  function initWaveCanvas() {
    waveCanvas = document.getElementById('waveCanvas');
    if (!waveCanvas) return;
    waveCtx = waveCanvas.getContext('2d');
    
    waveCanvas.width = waveCanvas.offsetWidth || 400;
    waveCanvas.height = waveCanvas.offsetHeight || 220;
    
    wavePoints = [];
    if (autoWaveInterval) { clearInterval(autoWaveInterval); autoWaveInterval = null; }
    autoWaveActive = false;
    const autoBtn = document.getElementById('autoWaveBtn');
    if (autoBtn) autoBtn.innerHTML = '🎵 Auto Wave';
    
    // Remove old listeners by cloning
    const newCanvas = waveCanvas.cloneNode(true);
    waveCanvas.parentNode.replaceChild(newCanvas, waveCanvas);
    waveCanvas = newCanvas;
    waveCtx = waveCanvas.getContext('2d');
    
    waveCanvas.addEventListener('mousedown', (e) => {
      const pos = getCanvasPos(e, waveCanvas);
      if (pos) { wavePoints.push({ x: pos.x, y: pos.y, life: 1 }); drawWaves(); }
    });
    waveCanvas.addEventListener('mousemove', (e) => {
      if (e.buttons === 1) {
        const pos = getCanvasPos(e, waveCanvas);
        if (pos) { wavePoints.push({ x: pos.x, y: pos.y, life: 1 }); drawWaves(); }
      }
    });
    waveCanvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      const rect = waveCanvas.getBoundingClientRect();
      const x = (touch.clientX - rect.left) / rect.width * waveCanvas.width;
      const y = (touch.clientY - rect.top) / rect.height * waveCanvas.height;
      wavePoints.push({ x, y, life: 1 });
      drawWaves();
    });
    waveCanvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      const rect = waveCanvas.getBoundingClientRect();
      const x = (touch.clientX - rect.left) / rect.width * waveCanvas.width;
      const y = (touch.clientY - rect.top) / rect.height * waveCanvas.height;
      wavePoints.push({ x, y, life: 1 });
      drawWaves();
    });
    
    // Re-bind buttons
    const clearBtn = document.getElementById('clearWavesBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', function() {
        wavePoints = [];
        drawWaves();
        if (autoWaveActive) toggleAutoWave();
      });
    }
    const autoBtn2 = document.getElementById('autoWaveBtn');
    if (autoBtn2) {
      autoBtn2.addEventListener('click', toggleAutoWave);
    }
    
    drawWaves();
  }

  function getCanvasPos(e, canvas) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / rect.width * canvas.width,
      y: (e.clientY - rect.top) / rect.height * canvas.height
    };
  }

  function drawWaves() {
    if (!waveCtx) return;
    waveCtx.clearRect(0, 0, waveCanvas.width, waveCanvas.height);
    
    const grad = waveCtx.createLinearGradient(0, 0, 0, waveCanvas.height);
    grad.addColorStop(0, '#4A90D9');
    grad.addColorStop(0.5, '#3A7BC8');
    grad.addColorStop(1, '#2E5F8A');
    waveCtx.fillStyle = grad;
    waveCtx.fillRect(0, 0, waveCanvas.width, waveCanvas.height);
    
    wavePoints = wavePoints.filter(p => p.life > 0);
    wavePoints.forEach(p => {
      const radius = 25 * (1 - p.life * 0.3);
      const alpha = p.life * 0.5;
      
      const gradient = waveCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius * 1.5);
      gradient.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.8})`);
      gradient.addColorStop(0.3, `rgba(200, 230, 255, ${alpha * 0.5})`);
      gradient.addColorStop(1, `rgba(255, 255, 255, 0)`);
      waveCtx.beginPath();
      waveCtx.arc(p.x, p.y, radius * 1.5, 0, Math.PI * 2);
      waveCtx.fillStyle = gradient;
      waveCtx.fill();
      
      waveCtx.beginPath();
      waveCtx.arc(p.x, p.y, radius * 0.4, 0, Math.PI * 2);
      waveCtx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.4})`;
      waveCtx.fill();
      p.life -= 0.01;
    });
    
    if (wavePoints.length > 0) {
      if (waveAnimId) cancelAnimationFrame(waveAnimId);
      waveAnimId = requestAnimationFrame(drawWaves);
    } else {
      // Draw subtle waves
      for (let i = 0; i < 3; i++) {
        waveCtx.beginPath();
        waveCtx.moveTo(0, waveCanvas.height * 0.3 + i * 25);
        for (let x = 0; x < waveCanvas.width; x += 2) {
          const y = Math.sin(x * 0.03 + i * 1.5 + Date.now() * 0.0005) * 8 + waveCanvas.height * 0.3 + i * 25;
          waveCtx.lineTo(x, y);
        }
        waveCtx.strokeStyle = `rgba(255, 255, 255, ${0.05 + i * 0.02})`;
        waveCtx.lineWidth = 2;
        waveCtx.stroke();
      }
      if (!autoWaveActive) {
        if (waveAnimId) cancelAnimationFrame(waveAnimId);
        waveAnimId = setTimeout(drawWaves, 50);
      }
    }
  }

  function toggleAutoWave() {
    const btn = document.getElementById('autoWaveBtn');
    if (!btn) return;
    autoWaveActive = !autoWaveActive;
    
    if (autoWaveActive) {
      btn.innerHTML = '⏹️ Stop';
      if (autoWaveInterval) clearInterval(autoWaveInterval);
      autoWaveInterval = setInterval(() => {
        wavePoints.push({
          x: Math.random() * waveCanvas.width,
          y: Math.random() * waveCanvas.height,
          life: 1
        });
        drawWaves();
      }, 250);
    } else {
      btn.innerHTML = '🎵 Auto Wave';
      if (autoWaveInterval) { clearInterval(autoWaveInterval); autoWaveInterval = null; }
    }
  }

  // ===== 4. BUBBLE POP =====
  let bubbles = [];
  let bubbleCanvas, bubbleCtx;
  let bubbleAnimId = null;

  function initBubbleGame() {
    bubbleCanvas = document.getElementById('bubbleCanvas');
    if (!bubbleCanvas) return;
    bubbleCtx = bubbleCanvas.getContext('2d');
    bubbleCanvas.width = bubbleCanvas.offsetWidth || 400;
    bubbleCanvas.height = bubbleCanvas.offsetHeight || 220;
    bubbles = [];
    updateBubbleCount();
    
    // Clone to remove old listeners
    const newCanvas = bubbleCanvas.cloneNode(true);
    bubbleCanvas.parentNode.replaceChild(newCanvas, bubbleCanvas);
    bubbleCanvas = newCanvas;
    bubbleCtx = bubbleCanvas.getContext('2d');
    
    bubbleCanvas.addEventListener('click', (e) => {
      const rect = bubbleCanvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width * bubbleCanvas.width;
      const y = (e.clientY - rect.top) / rect.height * bubbleCanvas.height;
      
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        const dx = x - b.x;
        const dy = y - b.y;
        if (dx * dx + dy * dy < b.radius * b.radius) {
          playPopSound();
          bubbles.splice(i, 1);
          updateBubbleCount();
          drawBubbles();
          return;
        }
      }
    });

    const addBtn = document.getElementById('addBubbleBtn');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        bubbles.push(createBubble());
        updateBubbleCount();
        drawBubbles();
      });
    }

    const clearBtn = document.getElementById('clearBubblesBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        bubbles = [];
        updateBubbleCount();
        drawBubbles();
      });
    }

    for (let i = 0; i < 8; i++) {
      bubbles.push(createBubble());
    }
    updateBubbleCount();
    drawBubbles();
    if (bubbleAnimId) cancelAnimationFrame(bubbleAnimId);
    animateBubbles();
  }

  function createBubble() {
    const canvas = bubbleCanvas;
    return {
      x: 40 + Math.random() * (canvas.width - 80),
      y: 40 + Math.random() * (canvas.height - 80),
      radius: 15 + Math.random() * 25,
      dx: (Math.random() - 0.5) * 0.5,
      dy: -0.2 - Math.random() * 0.3,
      color: `hsla(${200 + Math.random() * 60}, 70%, 70%, ${0.3 + Math.random() * 0.3})`
    };
  }

  function drawBubbles() {
    if (!bubbleCtx) return;
    bubbleCtx.clearRect(0, 0, bubbleCanvas.width, bubbleCanvas.height);
    
    const grad = bubbleCtx.createLinearGradient(0, 0, 0, bubbleCanvas.height);
    grad.addColorStop(0, '#87CEEB');
    grad.addColorStop(1, '#4A90D9');
    bubbleCtx.fillStyle = grad;
    bubbleCtx.fillRect(0, 0, bubbleCanvas.width, bubbleCanvas.height);
    
    bubbles.forEach(b => {
      const glow = bubbleCtx.createRadialGradient(b.x - b.radius * 0.3, b.y - b.radius * 0.3, 0, b.x, b.y, b.radius);
      glow.addColorStop(0, `rgba(255, 255, 255, 0.3)`);
      glow.addColorStop(0.5, b.color);
      glow.addColorStop(1, `rgba(255, 255, 255, 0.1)`);
      bubbleCtx.beginPath();
      bubbleCtx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      bubbleCtx.fillStyle = glow;
      bubbleCtx.fill();
      
      bubbleCtx.beginPath();
      bubbleCtx.arc(b.x - b.radius * 0.3, b.y - b.radius * 0.3, b.radius * 0.2, 0, Math.PI * 2);
      bubbleCtx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      bubbleCtx.fill();
      
      bubbleCtx.beginPath();
      bubbleCtx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      bubbleCtx.strokeStyle = `rgba(255, 255, 255, 0.2)`;
      bubbleCtx.lineWidth = 1.5;
      bubbleCtx.stroke();
    });
  }

  function animateBubbles() {
    if (!bubbleCanvas) return;
    bubbles.forEach(b => {
      b.x += b.dx;
      b.y += b.dy;
      if (b.x < 0 || b.x > bubbleCanvas.width) b.dx *= -1;
      if (b.y < 0) { b.y = bubbleCanvas.height; }
    });
    drawBubbles();
    bubbleAnimId = requestAnimationFrame(animateBubbles);
  }

  function updateBubbleCount() {
    const el = document.getElementById('bubbleCount');
    if (el) el.textContent = bubbles.length;
  }

  // ===== 5. STAR CATCHER =====
  let stars = [];
  let starScore = 0;
  let starCanvas, starCtx;
  let starAnimId = null;
  let starGameActive = false;

  function initStarGame() {
    starCanvas = document.getElementById('starCanvas');
    if (!starCanvas) return;
    starCtx = starCanvas.getContext('2d');
    starCanvas.width = starCanvas.offsetWidth || 400;
    starCanvas.height = starCanvas.offsetHeight || 220;
    stars = [];
    starScore = 0;
    const starCountEl = document.getElementById('starCount');
    if (starCountEl) starCountEl.textContent = '0';
    starGameActive = true;
    
    const newCanvas = starCanvas.cloneNode(true);
    starCanvas.parentNode.replaceChild(newCanvas, starCanvas);
    starCanvas = newCanvas;
    starCtx = starCanvas.getContext('2d');
    
    starCanvas.addEventListener('click', (e) => {
      const rect = starCanvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width * starCanvas.width;
      const y = (e.clientY - rect.top) / rect.height * starCanvas.height;
      
      for (let i = stars.length - 1; i >= 0; i--) {
        const s = stars[i];
        const dx = x - s.x;
        const dy = y - s.y;
        if (dx * dx + dy * dy < 20 * 20) {
          playTone(600 + Math.random() * 400, 0.1, 0.06);
          starScore++;
          const countEl = document.getElementById('starCount');
          if (countEl) countEl.textContent = starScore;
          stars.splice(i, 1);
          if (starScore % 10 === 0) triggerCelebration();
        }
      }
    });

    const resetBtn2 = document.getElementById('resetStarsBtn');
    if (resetBtn2) {
      resetBtn2.addEventListener('click', () => {
        stars = [];
        starScore = 0;
        const countEl = document.getElementById('starCount');
        if (countEl) countEl.textContent = '0';
      });
    }

    for (let i = 0; i < 5; i++) createStar();
    if (starAnimId) cancelAnimationFrame(starAnimId);
    animateStars();
  }

  function createStar() {
    const canvas = starCanvas;
    stars.push({
      x: 20 + Math.random() * (canvas.width - 40),
      y: -20,
      speed: 0.5 + Math.random() * 1.5,
      size: 12 + Math.random() * 12,
      twinkle: Math.random() * Math.PI * 2
    });
  }

  function animateStars() {
    if (!starGameActive || !starCanvas) return;
    const canvas = starCanvas;
    starCtx.clearRect(0, 0, canvas.width, canvas.height);
    
    const grad = starCtx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#0b1a2e');
    grad.addColorStop(1, '#1a2f44');
    starCtx.fillStyle = grad;
    starCtx.fillRect(0, 0, canvas.width, canvas.height);
    
    stars.forEach(s => {
      s.y += s.speed;
      s.twinkle += 0.05;
      const alpha = 0.5 + 0.5 * Math.sin(s.twinkle);
      
      const glow = starCtx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.size * 2);
      glow.addColorStop(0, `rgba(255, 215, 0, ${alpha * 0.3})`);
      glow.addColorStop(1, 'rgba(255, 215, 0, 0)');
      starCtx.beginPath();
      starCtx.arc(s.x, s.y, s.size * 2, 0, Math.PI * 2);
      starCtx.fillStyle = glow;
      starCtx.fill();
      
      starCtx.font = `${s.size}px Arial`;
      starCtx.textAlign = 'center';
      starCtx.textBaseline = 'middle';
      starCtx.globalAlpha = alpha;
      starCtx.fillStyle = '#FFD700';
      starCtx.fillText('⭐', s.x, s.y);
      starCtx.globalAlpha = 1;
    });
    
    if (stars.length < 8 && Math.random() < 0.02) createStar();
    stars = stars.filter(s => s.y < canvas.height + 20);
    
    starAnimId = requestAnimationFrame(animateStars);
  }

  // ===== 6. MANDALA ART =====
  let mandalaPoints = [];
  let mandalaCanvas, mandalaCtx;
  let mandalaColor = '#FF6B6B';

  function initMandalaGame() {
    mandalaCanvas = document.getElementById('mandalaCanvas');
    if (!mandalaCanvas) return;
    mandalaCtx = mandalaCanvas.getContext('2d');
    mandalaCanvas.width = mandalaCanvas.offsetWidth || 400;
    mandalaCanvas.height = mandalaCanvas.offsetHeight || 220;
    mandalaPoints = [];
    
    const newCanvas = mandalaCanvas.cloneNode(true);
    mandalaCanvas.parentNode.replaceChild(newCanvas, mandalaCanvas);
    mandalaCanvas = newCanvas;
    mandalaCtx = mandalaCanvas.getContext('2d');
    
    mandalaCanvas.addEventListener('click', (e) => {
      const rect = mandalaCanvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width * mandalaCanvas.width;
      const y = (e.clientY - rect.top) / rect.height * mandalaCanvas.height;
      mandalaPoints.push({ x, y });
      drawMandala();
      playTone(440 + Math.random() * 300, 0.08, 0.04);
    });

    const clearBtn = document.getElementById('clearMandalaBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        mandalaPoints = [];
        drawMandala();
      });
    }

    const randomBtn = document.getElementById('randomMandalaBtn');
    if (randomBtn) {
      randomBtn.addEventListener('click', () => {
        mandalaPoints = [];
        for (let i = 0; i < 20; i++) {
          mandalaPoints.push({
            x: 20 + Math.random() * (mandalaCanvas.width - 40),
            y: 20 + Math.random() * (mandalaCanvas.height - 40)
          });
        }
        drawMandala();
      });
    }

    const colorInput = document.getElementById('mandalaColor');
    if (colorInput) {
      colorInput.addEventListener('change', function() {
        mandalaColor = this.value;
      });
    }

    drawMandala();
  }

  function drawMandala() {
    if (!mandalaCtx) return;
    mandalaCtx.clearRect(0, 0, mandalaCanvas.width, mandalaCanvas.height);
    
    const grad = mandalaCtx.createRadialGradient(
      mandalaCanvas.width / 2, mandalaCanvas.height / 2, 0,
      mandalaCanvas.width / 2, mandalaCanvas.height / 2, mandalaCanvas.width / 2
    );
    grad.addColorStop(0, '#f5f0eb');
    grad.addColorStop(1, '#e8e0d8');
    mandalaCtx.fillStyle = grad;
    mandalaCtx.fillRect(0, 0, mandalaCanvas.width, mandalaCanvas.height);
    
    const cx = mandalaCanvas.width / 2;
    const cy = mandalaCanvas.height / 2;
    
    mandalaPoints.forEach(p => {
      const dx = p.x - cx;
      const dy = p.y - cy;
      const angles = [0, Math.PI / 4, Math.PI / 2, 3 * Math.PI / 4, Math.PI, 5 * Math.PI / 4, 3 * Math.PI / 2, 7 * Math.PI / 4];
      
      angles.forEach(angle => {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const rx = dx * cos - dy * sin;
        const ry = dx * sin + dy * cos;
        const fx = cx + rx;
        const fy = cy + ry;
        
        const size = 4 + Math.random() * 4;
        mandalaCtx.beginPath();
        mandalaCtx.arc(fx, fy, size, 0, Math.PI * 2);
        mandalaCtx.fillStyle = mandalaColor;
        mandalaCtx.globalAlpha = 0.6 + Math.random() * 0.3;
        mandalaCtx.fill();
        mandalaCtx.globalAlpha = 1;
      });
    });
  }

  // ===== 7. AQUARIUM =====
  let fish = [];
  let aquariumCanvas, aquariumCtx;
  let aquariumAnimId = null;

  function initAquariumGame() {
    aquariumCanvas = document.getElementById('aquariumCanvas');
    if (!aquariumCanvas) return;
    aquariumCtx = aquariumCanvas.getContext('2d');
    aquariumCanvas.width = aquariumCanvas.offsetWidth || 400;
    aquariumCanvas.height = aquariumCanvas.offsetHeight || 220;
    fish = [];
    
    const newCanvas = aquariumCanvas.cloneNode(true);
    aquariumCanvas.parentNode.replaceChild(newCanvas, aquariumCanvas);
    aquariumCanvas = newCanvas;
    aquariumCtx = aquariumCanvas.getContext('2d');
    
    aquariumCanvas.addEventListener('click', (e) => {
      const rect = aquariumCanvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width * aquariumCanvas.width;
      const y = (e.clientY - rect.top) / rect.height * aquariumCanvas.height;
      
      fish.forEach(f => {
        const dx = x - f.x;
        const dy = y - f.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100) {
          f.targetX = x + (Math.random() - 0.5) * 20;
          f.targetY = y + (Math.random() - 0.5) * 20;
        }
      });
      playPlopSound();
    });

    const addBtn = document.getElementById('addFishBtn');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        fish.push(createFish());
        updateFishCount();
      });
    }

    const clearBtn = document.getElementById('clearFishBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        fish = [];
        updateFishCount();
      });
    }

    for (let i = 0; i < 5; i++) fish.push(createFish());
    updateFishCount();
    if (aquariumAnimId) cancelAnimationFrame(aquariumAnimId);
    animateAquarium();
  }

  function createFish() {
    const canvas = aquariumCanvas;
    const colors = ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF', '#FF6BD6', '#A66BFF'];
    return {
      x: 30 + Math.random() * (canvas.width - 60),
      y: 30 + Math.random() * (canvas.height - 60),
      size: 12 + Math.random() * 10,
      speed: 0.3 + Math.random() * 0.5,
      angle: Math.random() * Math.PI * 2,
      color: colors[Math.floor(Math.random() * colors.length)],
      targetX: 30 + Math.random() * (canvas.width - 60),
      targetY: 30 + Math.random() * (canvas.height - 60),
      tailAngle: 0
    };
  }

  function animateAquarium() {
    if (!aquariumCtx) return;
    aquariumCtx.clearRect(0, 0, aquariumCanvas.width, aquariumCanvas.height);
    
    const grad = aquariumCtx.createLinearGradient(0, 0, 0, aquariumCanvas.height);
    grad.addColorStop(0, '#4A90D9');
    grad.addColorStop(0.5, '#3A7BC8');
    grad.addColorStop(1, '#2E5F8A');
    aquariumCtx.fillStyle = grad;
    aquariumCtx.fillRect(0, 0, aquariumCanvas.width, aquariumCanvas.height);
    
    for (let i = 0; i < 5; i++) {
      const bx = Math.random() * aquariumCanvas.width;
      const by = Math.random() * aquariumCanvas.height;
      const br = 2 + Math.random() * 4;
      aquariumCtx.beginPath();
      aquariumCtx.arc(bx, by, br, 0, Math.PI * 2);
      aquariumCtx.fillStyle = `rgba(255, 255, 255, ${0.03 + Math.random() * 0.05})`;
      aquariumCtx.fill();
    }
    
    fish.forEach(f => {
      const dx = f.targetX - f.x;
      const dy = f.targetY - f.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 2) {
        f.x += (dx / dist) * f.speed;
        f.y += (dy / dist) * f.speed;
        f.angle = Math.atan2(dy, dx);
      } else {
        f.targetX = 20 + Math.random() * (aquariumCanvas.width - 40);
        f.targetY = 20 + Math.random() * (aquariumCanvas.height - 40);
      }
      
      f.tailAngle = Math.sin(Date.now() * 0.005 + f.x) * 0.3;
      
      aquariumCtx.save();
      aquariumCtx.translate(f.x, f.y);
      aquariumCtx.rotate(f.angle);
      
      aquariumCtx.beginPath();
      aquariumCtx.ellipse(0, 0, f.size, f.size * 0.6, 0, 0, Math.PI * 2);
      aquariumCtx.fillStyle = f.color;
      aquariumCtx.fill();
      aquariumCtx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      aquariumCtx.lineWidth = 1;
      aquariumCtx.stroke();
      
      aquariumCtx.beginPath();
      aquariumCtx.moveTo(-f.size * 0.8, 0);
      aquariumCtx.lineTo(-f.size * 1.3, -f.size * 0.5 + Math.sin(f.tailAngle) * f.size * 0.3);
      aquariumCtx.lineTo(-f.size * 1.3, f.size * 0.5 + Math.sin(f.tailAngle) * f.size * 0.3);
      aquariumCtx.closePath();
      aquariumCtx.fillStyle = f.color;
      aquariumCtx.fill();
      aquariumCtx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      aquariumCtx.lineWidth = 1;
      aquariumCtx.stroke();
      
      aquariumCtx.beginPath();
      aquariumCtx.arc(f.size * 0.4, -f.size * 0.1, f.size * 0.15, 0, Math.PI * 2);
      aquariumCtx.fillStyle = 'white';
      aquariumCtx.fill();
      aquariumCtx.beginPath();
      aquariumCtx.arc(f.size * 0.45, -f.size * 0.1, f.size * 0.08, 0, Math.PI * 2);
      aquariumCtx.fillStyle = '#1a1a2e';
      aquariumCtx.fill();
      
      aquariumCtx.restore();
    });
    
    aquariumAnimId = requestAnimationFrame(animateAquarium);
  }

  function updateFishCount() {
    const el = document.getElementById('fishCount');
    if (el) el.textContent = fish.length;
  }

  // ===== 8. GARDEN =====
  let flowers = [];
  let gardenCanvas, gardenCtx;
  let gardenAnimId = null;

  function initGardenGame() {
    gardenCanvas = document.getElementById('gardenCanvas');
    if (!gardenCanvas) return;
    gardenCtx = gardenCanvas.getContext('2d');
    gardenCanvas.width = gardenCanvas.offsetWidth || 400;
    gardenCanvas.height = gardenCanvas.offsetHeight || 220;
    flowers = [];
    
    const newCanvas = gardenCanvas.cloneNode(true);
    gardenCanvas.parentNode.replaceChild(newCanvas, gardenCanvas);
    gardenCanvas = newCanvas;
    gardenCtx = gardenCanvas.getContext('2d');
    
    gardenCanvas.addEventListener('click', (e) => {
      const rect = gardenCanvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width * gardenCanvas.width;
      const y = (e.clientY - rect.top) / rect.height * gardenCanvas.height;
      
      const colors = ['#FF6B6B', '#FFD93D', '#FF6BD6', '#A66BFF', '#6BCB77', '#4D96FF'];
      flowers.push({
        x, y,
        size: 15 + Math.random() * 15,
        color: colors[Math.floor(Math.random() * colors.length)],
        petalCount: 5 + Math.floor(Math.random() * 3),
        angle: Math.random() * Math.PI * 2,
        grow: 0
      });
      updateFlowerCount();
      drawGarden();
      playTone(500 + Math.random() * 300, 0.1, 0.05);
    });

    const plantBtn = document.getElementById('plantFlowerBtn');
    if (plantBtn) {
      plantBtn.addEventListener('click', () => {
        const colors = ['#FF6B6B', '#FFD93D', '#FF6BD6', '#A66BFF', '#6BCB77', '#4D96FF'];
        flowers.push({
          x: 30 + Math.random() * (gardenCanvas.width - 60),
          y: 30 + Math.random() * (gardenCanvas.height - 60),
          size: 15 + Math.random() * 15,
          color: colors[Math.floor(Math.random() * colors.length)],
          petalCount: 5 + Math.floor(Math.random() * 3),
          angle: Math.random() * Math.PI * 2,
          grow: 0
        });
        updateFlowerCount();
        drawGarden();
      });
    }

    const clearBtn = document.getElementById('clearGardenBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        flowers = [];
        updateFlowerCount();
        drawGarden();
      });
    }

    drawGarden();
    if (gardenAnimId) clearInterval(gardenAnimId);
    gardenAnimId = setInterval(() => {
      flowers.forEach(f => {
        if (f.grow < 1) f.grow += 0.02;
      });
      drawGarden();
    }, 100);
  }

  function drawGarden() {
    if (!gardenCtx) return;
    gardenCtx.clearRect(0, 0, gardenCanvas.width, gardenCanvas.height);
    
    const grad = gardenCtx.createLinearGradient(0, 0, 0, gardenCanvas.height);
    grad.addColorStop(0, '#7BC67E');
    grad.addColorStop(1, '#5DAE5F');
    gardenCtx.fillStyle = grad;
    gardenCtx.fillRect(0, 0, gardenCanvas.width, gardenCanvas.height);
    
    for (let i = 0; i < 80; i++) {
      const gx = Math.random() * gardenCanvas.width;
      const gy = Math.random() * gardenCanvas.height;
      const gh = 3 + Math.random() * 8;
      gardenCtx.beginPath();
      gardenCtx.moveTo(gx, gy);
      gardenCtx.quadraticCurveTo(gx + (Math.random() - 0.5) * 4, gy - gh, gx + (Math.random() - 0.5) * 4, gy - gh);
      gardenCtx.strokeStyle = `rgba(50, 150, 50, ${0.2 + Math.random() * 0.3})`;
      gardenCtx.lineWidth = 1.5;
      gardenCtx.stroke();
    }
    
    flowers.forEach(f => {
      const grow = f.grow || 0;
      const size = f.size * Math.min(grow * 1.2, 1);
      
      gardenCtx.beginPath();
      gardenCtx.moveTo(f.x, f.y);
      gardenCtx.lineTo(f.x, f.y + size * 0.8);
      gardenCtx.strokeStyle = '#3a7a3a';
      gardenCtx.lineWidth = 2;
      gardenCtx.stroke();
      
      for (let i = 0; i < 2; i++) {
        const lx = f.x + (i === 0 ? -1 : 1) * size * 0.3;
        const ly = f.y + size * 0.5;
        gardenCtx.beginPath();
        gardenCtx.ellipse(lx, ly, size * 0.2, size * 0.1, i === 0 ? -0.5 : 0.5, 0, Math.PI * 2);
        gardenCtx.fillStyle = '#4a9a4a';
        gardenCtx.fill();
      }
      
      const petalCount = f.petalCount || 6;
      for (let i = 0; i < petalCount; i++) {
        const angle = (i / petalCount) * Math.PI * 2 + f.angle;
        const px = f.x + Math.cos(angle) * size * 0.7;
        const py = f.y + Math.sin(angle) * size * 0.7;
        gardenCtx.beginPath();
        gardenCtx.ellipse(px, py, size * 0.4, size * 0.3, angle, 0, Math.PI * 2);
        gardenCtx.fillStyle = f.color;
        gardenCtx.globalAlpha = 0.7 + 0.3 * grow;
        gardenCtx.fill();
        gardenCtx.globalAlpha = 1;
      }
      
      gardenCtx.beginPath();
      gardenCtx.arc(f.x, f.y, size * 0.2, 0, Math.PI * 2);
      gardenCtx.fillStyle = '#FFD93D';
      gardenCtx.fill();
    });
  }

  function updateFlowerCount() {
    const el = document.getElementById('flowerCount');
    if (el) el.textContent = flowers.length;
  }

  // ===== 9. ZEN ZONE =====
  let zenPoints = [];
  let zenCanvas, zenCtx;
  let zenColor = '#4D96FF';
  let zenSize = 8;
  let isDrawing = false;

  function initZenGame() {
    zenCanvas = document.getElementById('zenCanvas');
    if (!zenCanvas) return;
    zenCtx = zenCanvas.getContext('2d');
    zenCanvas.width = zenCanvas.offsetWidth || 400;
    zenCanvas.height = zenCanvas.offsetHeight || 220;
    zenPoints = [];
    
    const newCanvas = zenCanvas.cloneNode(true);
    zenCanvas.parentNode.replaceChild(newCanvas, zenCanvas);
    zenCanvas = newCanvas;
    zenCtx = zenCanvas.getContext('2d');
    
    zenCanvas.addEventListener('mousedown', (e) => {
      isDrawing = true;
      const pos = getCanvasPos(e, zenCanvas);
      if (pos) {
        zenPoints.push({ x: pos.x, y: pos.y, size: zenSize, color: zenColor });
        drawZen();
      }
    });
    
    zenCanvas.addEventListener('mousemove', (e) => {
      if (isDrawing) {
        const pos = getCanvasPos(e, zenCanvas);
        if (pos) {
          zenPoints.push({ x: pos.x, y: pos.y, size: zenSize, color: zenColor });
          drawZen();
        }
      }
    });
    
    zenCanvas.addEventListener('mouseup', () => { isDrawing = false; });
    zenCanvas.addEventListener('mouseleave', () => { isDrawing = false; });
    
    zenCanvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      isDrawing = true;
      const touch = e.touches[0];
      const rect = zenCanvas.getBoundingClientRect();
      const x = (touch.clientX - rect.left) / rect.width * zenCanvas.width;
      const y = (touch.clientY - rect.top) / rect.height * zenCanvas.height;
      zenPoints.push({ x, y, size: zenSize, color: zenColor });
      drawZen();
    });
    
    zenCanvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      if (isDrawing) {
        const touch = e.touches[0];
        const rect = zenCanvas.getBoundingClientRect();
        const x = (touch.clientX - rect.left) / rect.width * zenCanvas.width;
        const y = (touch.clientY - rect.top) / rect.height * zenCanvas.height;
        zenPoints.push({ x, y, size: zenSize, color: zenColor });
        drawZen();
      }
    });
    
    zenCanvas.addEventListener('touchend', () => { isDrawing = false; });

    const clearBtn = document.getElementById('clearZenBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        zenPoints = [];
        drawZen();
      });
    }

    const rainbowBtn = document.getElementById('rainbowZenBtn');
    if (rainbowBtn) {
      rainbowBtn.addEventListener('click', () => {
        zenPoints = [];
        const colors = ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF', '#FF6BD6', '#A66BFF'];
        for (let i = 0; i < 30; i++) {
          zenPoints.push({
            x: 20 + Math.random() * (zenCanvas.width - 40),
            y: 20 + Math.random() * (zenCanvas.height - 40),
            size: 5 + Math.random() * 15,
            color: colors[Math.floor(Math.random() * colors.length)]
          });
        }
        drawZen();
      });
    }

    const colorInput = document.getElementById('zenColor');
    if (colorInput) {
      colorInput.addEventListener('change', function() {
        zenColor = this.value;
      });
    }

    const sizeInput = document.getElementById('zenSize');
    if (sizeInput) {
      sizeInput.addEventListener('input', function() {
        zenSize = parseInt(this.value);
      });
    }

    drawZen();
  }

  function drawZen() {
    if (!zenCtx) return;
    zenCtx.clearRect(0, 0, zenCanvas.width, zenCanvas.height);
    
    const grad = zenCtx.createRadialGradient(
      zenCanvas.width / 2, zenCanvas.height / 2, 0,
      zenCanvas.width / 2, zenCanvas.height / 2, zenCanvas.width / 2
    );
    grad.addColorStop(0, '#f8f4f0');
    grad.addColorStop(1, '#e8e0d8');
    zenCtx.fillStyle = grad;
    zenCtx.fillRect(0, 0, zenCanvas.width, zenCanvas.height);
    
    if (zenPoints.length > 1) {
      zenCtx.beginPath();
      zenCtx.moveTo(zenPoints[0].x, zenPoints[0].y);
      for (let i = 1; i < zenPoints.length; i++) {
        const p = zenPoints[i];
        zenCtx.lineTo(p.x, p.y);
      }
      zenCtx.strokeStyle = zenPoints[zenPoints.length - 1].color || zenColor;
      zenCtx.lineWidth = zenPoints[zenPoints.length - 1].size || zenSize;
      zenCtx.lineCap = 'round';
      zenCtx.lineJoin = 'round';
      zenCtx.globalAlpha = 0.6;
      zenCtx.stroke();
      zenCtx.globalAlpha = 1;
    }
    
    zenPoints.forEach((p) => {
      zenCtx.beginPath();
      zenCtx.arc(p.x, p.y, (p.size || zenSize) / 2, 0, Math.PI * 2);
      zenCtx.fillStyle = p.color || zenColor;
      zenCtx.globalAlpha = 0.5;
      zenCtx.fill();
      zenCtx.globalAlpha = 1;
    });
  }

  // ===== INIT =====
  setTheme('day');
  updateAffirmation();
  breathCountEl.textContent = '0';
  initColorGame();
  setTimeout(initWaveCanvas, 300);
})();