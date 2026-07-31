// Cinematic intro animations
let heartAnimationFrameId = null;
let heartsAnimationActive = false;

window.addEventListener('load', () => {
  document.body.classList.add('loaded');
  const isMobile = window.matchMedia('(max-width: 768px)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  createInitialParticles(isMobile, prefersReducedMotion);
  startFallingHearts(isMobile, prefersReducedMotion);
});

// Create initial floating particles (fewer on mobile)
function createInitialParticles(isMobile, prefersReducedMotion) {
  const container = document.querySelector('.particle-container');
  if (!container || prefersReducedMotion) {
    return;
  }

  const particleCount = isMobile ? 4 : 15;
  
  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.textContent = '✨';
    particle.style.left = Math.random() * 100 + '%';
    particle.style.top = Math.random() * 100 + '%';
    particle.style.animationDelay = Math.random() * 2 + 's';
    container.appendChild(particle);
  }
}

// Cursor tracking effect (throttled on mobile)
let lastSparkleTime = 0;
const sparkleThrottle = 50; // ms between sparkles on mobile
const isFinePointer = window.matchMedia('(pointer: fine)').matches;

if (isFinePointer) {
  document.addEventListener('mousemove', (e) => {
    const x = e.clientX;
    const y = e.clientY;
    createCursorEffect(x, y, false);
  }, { passive: true });
}

function createCursorEffect(x, y, isTouchInput = false) {
  const now = Date.now();
  const isMobile = window.matchMedia('(max-width: 768px)').matches;
  
  if ((isMobile || isTouchInput) && now - lastSparkleTime < sparkleThrottle) {
    return;
  }
  if (isMobile && isTouchInput) {
    return;
  }
  
  lastSparkleTime = now;

  const sparkle = document.createElement('div');
  sparkle.className = 'cursor-sparkle';
  sparkle.textContent = '♥';
  sparkle.style.left = x + 'px';
  sparkle.style.top = y + 'px';
  document.body.appendChild(sparkle);

  setTimeout(() => sparkle.remove(), 600);
}

// Falling hearts with canvas (optimized for mobile)
function startFallingHearts(isMobile, prefersReducedMotion) {
  const canvas = document.getElementById('heart-canvas');
  const ctx = canvas.getContext('2d');
  
  if (prefersReducedMotion) {
    canvas.classList.add('motion-disabled');
    return;
  }

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const hearts = [];
  const maxHearts = isMobile ? 10 : 40;
  const spawnRate = isMobile ? 0.02 : 0.15;
  heartsAnimationActive = true;

  if (heartAnimationFrameId !== null) {
    cancelAnimationFrame(heartAnimationFrameId);
    heartAnimationFrameId = null;
  }

  class Heart {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = -30;
      this.size = Math.random() * 15 + 10;
      this.speed = Math.random() * 1.5 + 0.5;
      this.opacity = Math.random() * 0.5 + 0.3;
      this.wobble = Math.random() * 2 - 1;
      this.wobbleSpeed = Math.random() * 0.02 + 0.01;
    }

    update() {
      this.y += this.speed;
      this.x += Math.sin(this.y * this.wobbleSpeed) * 0.5;
      this.opacity -= 0.0015;
    }

    draw() {
      ctx.save();
      ctx.globalAlpha = this.opacity;
      ctx.fillStyle = '#ff8fb1';
      ctx.font = this.size + 'px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('♥', this.x, this.y);
      ctx.restore();
    }

    isDead() {
      return this.y > canvas.height || this.opacity <= 0;
    }
  }

  function animate() {
    if (!heartsAnimationActive) {
      heartAnimationFrameId = null;
      return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (hearts.length < maxHearts && Math.random() < spawnRate) {
      hearts.push(new Heart());
    }

    for (let i = hearts.length - 1; i >= 0; i--) {
      hearts[i].update();
      hearts[i].draw();
      
      if (hearts[i].isDead()) {
        hearts.splice(i, 1);
      }
    }

    heartAnimationFrameId = requestAnimationFrame(animate);
  }

  animate();

  const resizeCanvas = throttle(() => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }, 150);

  window.addEventListener('resize', resizeCanvas, { passive: true });
}

document.addEventListener('visibilitychange', () => {
  const canvas = document.getElementById('heart-canvas');

  if (document.hidden) {
    heartsAnimationActive = false;
    if (heartAnimationFrameId !== null) {
      cancelAnimationFrame(heartAnimationFrameId);
      heartAnimationFrameId = null;
    }
    return;
  }

  if (canvas && canvas.getContext && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    startFallingHearts(isMobile, false);
  }
});

// Touch effect for mobile (tap creates hearts)
document.addEventListener('touchstart', (e) => {
  const touch = e.touches[0];
  createCursorEffect(touch.clientX, touch.clientY, true);
}, { passive: true });

document.addEventListener('touchmove', (e) => {
  if (Math.random() < 0.05) {
    const touch = e.touches[0];
    createCursorEffect(touch.clientX, touch.clientY, true);
  }
}, { passive: true });

// Throttle helper function
function throttle(func, delay) {
  let lastCall = 0;
  return function(...args) {
    const now = Date.now();
    if (now - lastCall >= delay) {
      lastCall = now;
      return func(...args);
    }
  };
}

// Memory Photo Modal
function initMemoryPhoto() {
  const photoImg = document.querySelector('.polaroid-photo');
  const modal = document.getElementById('memory-modal');
  const closeBtn = document.querySelector('.memory-close-btn');
  const closeXBtn = document.querySelector('.memory-close-x');
  const expandedPhoto = document.querySelector('.memory-photo-expanded');
  
  if (!photoImg || !modal) return;
  
  // Open memory
  photoImg.addEventListener('click', () => {
    modal.classList.add('active');
    // Create floating hearts
    createMemoryHearts();
  });
  
  // Close memory - all methods
  const closeModal = () => {
    modal.classList.remove('active');
  };
  
  closeBtn.addEventListener('click', closeModal);
  closeXBtn.addEventListener('click', closeModal);
  expandedPhoto.addEventListener('click', closeModal);
  
  // Close on background click
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });
}

function createMemoryHearts() {
  const modal = document.getElementById('memory-modal');
  const isMobile = window.matchMedia('(max-width: 768px)').matches;
  const heartCount = isMobile ? 4 : 15;
  
  for (let i = 0; i < heartCount; i++) {
    setTimeout(() => {
      const heart = document.createElement('div');
      heart.className = 'floating-heart';
      heart.textContent = '♥';
      
      const startX = Math.random() * window.innerWidth;
      const startY = window.innerHeight - 100;
      
      heart.style.left = startX + 'px';
      heart.style.top = startY + 'px';
      heart.style.color = ['#ff8fb1', '#ff6b9d', '#ff1493', '#ff69b4'][Math.floor(Math.random() * 4)];
      heart.style.setProperty('--offset', (Math.random() - 0.5) * (isMobile ? 80 : 150) + 'px');
      
      modal.appendChild(heart);
      
      setTimeout(() => heart.remove(), isMobile ? 1400 : 2000);
    }, i * (isMobile ? 80 : 100));
  }
}

// Initialize memory photo when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initMemoryPhoto);
} else {
  initMemoryPhoto();
}

// Chapter Timeline Navigation & Multi-page Navigation
function initChapterTimeline() {
  const enterGiftBtn = document.querySelector('.enter-gift-btn');
  const backToGiftBtnTimeline = document.querySelector('.back-to-gift-btn');
  const backToGiftBtnLove = document.querySelector('.back-to-gift-btn-love');
  const nextChapterBtn = document.querySelector('.next-chapter-btn');
  const nextMoodBtn = document.querySelector('.next-mood-btn');
  const backToGiftBtnMood = document.querySelector('.back-to-gift-btn-mood');
  const chapterTimeline = document.getElementById('chapter-timeline');
  const thingsILove = document.getElementById('things-i-love');
  const moodPage = document.getElementById('mood-page');
  const heroSection = document.querySelector('.hero');
  const expandBtns = document.querySelectorAll('.expand-btn');
  const moodTabs = document.querySelectorAll('.mood-tab');
  const moodPanels = document.querySelectorAll('.mood-panel');
  
  if (!enterGiftBtn) return;
  
  // Enter gift - show timeline
  enterGiftBtn.addEventListener('click', () => {
    heroSection.style.display = 'none';
    thingsILove.classList.remove('active');
    chapterTimeline.classList.add('active');
    window.scrollTo(0, 0);
  });
  
  // Next chapter - show things I love
  if (nextChapterBtn) {
    nextChapterBtn.addEventListener('click', () => {
      chapterTimeline.classList.remove('active');
      thingsILove.classList.add('active');
      moodPage.classList.remove('active');
      window.scrollTo(0, 0);
    });
  }

  // Next mood chapter - show mood notes
  if (nextMoodBtn) {
    nextMoodBtn.addEventListener('click', () => {
      thingsILove.classList.remove('active');
      moodPage.classList.add('active');
      window.scrollTo(0, 0);
    });
  }
  
  // Back to gift from timeline
  if (backToGiftBtnTimeline) {
    backToGiftBtnTimeline.addEventListener('click', () => {
      chapterTimeline.classList.remove('active');
      thingsILove.classList.remove('active');
      moodPage.classList.remove('active');
      heroSection.style.display = 'block';
      window.scrollTo(0, 0);
    });
  }
  
  // Back to gift from love section
  if (backToGiftBtnLove) {
    backToGiftBtnLove.addEventListener('click', () => {
      thingsILove.classList.remove('active');
      chapterTimeline.classList.remove('active');
      moodPage.classList.remove('active');
      heroSection.style.display = 'block';
      window.scrollTo(0, 0);
    });
  }

  if (backToGiftBtnMood) {
    backToGiftBtnMood.addEventListener('click', () => {
      moodPage.classList.remove('active');
      thingsILove.classList.remove('active');
      chapterTimeline.classList.remove('active');
      heroSection.style.display = 'block';
      window.scrollTo(0, 0);
    });
  }

  function setMood(mood) {
    moodTabs.forEach((tab) => {
      const isActive = tab.dataset.mood === mood;
      tab.classList.toggle('active', isActive);
      tab.setAttribute('aria-selected', String(isActive));
    });

    moodPanels.forEach((panel) => {
      panel.classList.toggle('active', panel.dataset.moodPanel === mood);
    });
  }

  moodTabs.forEach((tab) => {
    tab.addEventListener('click', () => setMood(tab.dataset.mood));
  });
  
  // Expand/collapse event details
  expandBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const eventDetails = btn.nextElementSibling;
      btn.classList.toggle('expanded');
      eventDetails.classList.toggle('expanded');
    });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initChapterTimeline);
} else {
  initChapterTimeline()
  ;
}

