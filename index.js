document.addEventListener('DOMContentLoaded', () => {
  // Web Audio API Synthesizer for sweet, custom arpeggios and pops
  const playSound = (type) => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const now = ctx.currentTime;

      if (type === 'open') {
        // Magical opening arpeggio (C-E-G-C-E)
        const notes = [261.63, 329.63, 392.00, 523.25, 659.25];
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + i * 0.08);
          gain.gain.setValueAtTime(0.06, now + i * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.35);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.08);
          osc.stop(now + i * 0.08 + 0.35);
        });
      } else if (type === 'dodge') {
        // Quick playful slide down sound (whoosh)
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(700, now);
        osc.frequency.exponentialRampToValueAtTime(350, now + 0.1);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.1);
      } else if (type === 'success') {
        // Sparkling high arpeggio & chords
        const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + i * 0.07);
          gain.gain.setValueAtTime(0.1, now + i * 0.07);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.5);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.07);
          osc.stop(now + i * 0.07 + 0.5);
        });
      } else if (type === 'select') {
        // Warm bubble pop
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(640, now + 0.07);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.07);
      }
    } catch (e) {
      console.warn("Web Audio context blocked or not supported", e);
    }
  };

  // Initialize Background Particles
  createFloatingHearts();

  // 1. Envelope opening transition
  const sealBtn = document.getElementById('envelope-seal-btn');
  const envelope = document.getElementById('envelope');
  const envelopeContainer = document.getElementById('envelope-container');
  const proposalCard = document.getElementById('proposal-card');

  sealBtn.addEventListener('click', () => {
    playSound('open');
    envelope.classList.add('open');
    
    // Delay to let envelope open and letter lift up slightly
    setTimeout(() => {
      envelopeContainer.classList.add('fade-out');
      
      // Delay before showing proposal card to keep transitions smooth
      setTimeout(() => {
        proposalCard.classList.remove('hidden');
      }, 400);
    }, 1200);
  });

  // 2. Reasons Carousel Logic
  const slides = document.querySelectorAll('.carousel-slide');
  const dots = document.querySelectorAll('.dot');
  let currentSlide = 0;
  let carouselInterval;

  function showSlide(index) {
    slides.forEach(slide => slide.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));
    
    slides[index].classList.add('active');
    dots[index].classList.add('active');
    currentSlide = index;
  }

  function nextSlide() {
    let next = (currentSlide + 1) % slides.length;
    showSlide(next);
  }

  function startCarousel() {
    carouselInterval = setInterval(nextSlide, 3500);
  }

  function stopCarousel() {
    clearInterval(carouselInterval);
  }

  // Handle dot clicks
  dots.forEach(dot => {
    dot.addEventListener('click', (e) => {
      stopCarousel();
      const targetIndex = parseInt(e.target.dataset.slide);
      showSlide(targetIndex);
      startCarousel();
    });
  });

  startCarousel();

  // 3. Dodging "No" Button & Growing "Yes" Button
  const btnYes = document.getElementById('btn-yes');
  const btnNo = document.getElementById('btn-no');
  const card = document.getElementById('proposal-card');
  
  let noAttempts = 0;
  let yesScale = 1;
  const funnyTexts = [
    "No 😢",
    "Are you sure? 💔",
    "Think again! 🥺",
    "Pretty please? 🍕",
    "I will cry... 😭",
    "Cookies included! 🍪",
    "Please say Yes! 💕"
  ];

  function dodgeButton(e) {
    playSound('dodge');
    if (!btnNo.classList.contains('dodging')) {
      btnNo.classList.add('dodging');
    }

    const cardRect = card.getBoundingClientRect();
    const btnRect = btnNo.getBoundingClientRect();

    // Bounds inside the card container with safe padding
    const padding = 20;
    const minX = padding;
    const maxX = cardRect.width - btnRect.width - padding;
    const minY = padding;
    const maxY = cardRect.height - btnRect.height - padding;

    // Calculate mouse coordinate relative to the card container
    const clientX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
    const clientY = e.clientY || (e.touches && e.touches[0].clientY) || 0;
    const relativeMouseX = clientX - cardRect.left;
    const relativeMouseY = clientY - cardRect.top;

    let newX, newY;
    let attempts = 0;

    // Generate random positions until we find one away from the cursor
    do {
      newX = Math.random() * (maxX - minX) + minX;
      newY = Math.random() * (maxY - minY) + minY;
      attempts++;
    } while (Math.hypot(newX - relativeMouseX, newY - relativeMouseY) < 120 && attempts < 30);

    btnNo.style.left = `${newX}px`;
    btnNo.style.top = `${newY}px`;

    // Make the YES button grow in size
    noAttempts++;
    yesScale += 0.2;
    btnYes.style.transform = `scale(${yesScale})`;

    // Cycle through humorous guilt-trip texts
    const textIndex = Math.min(noAttempts, funnyTexts.length - 1);
    btnNo.textContent = funnyTexts[textIndex];
  }

  btnNo.addEventListener('mouseover', dodgeButton);
  btnNo.addEventListener('touchstart', (e) => {
    e.preventDefault(); // Prevent virtual click events
    dodgeButton(e);
  });

  // 4. Success State Transition
  const successScreen = document.getElementById('success-screen');

  btnYes.addEventListener('click', () => {
    playSound('success');
    // Hide the proposal card
    proposalCard.classList.add('hidden');
    
    // Show success screen after a tiny delay for smooth animation entry
    setTimeout(() => {
      successScreen.classList.remove('hidden');
      triggerCelebrationConfetti();
    }, 300);
  });

  // 5. Restaurant Input Live Ticket Update
  const restaurantInput = document.getElementById('restaurant-input');
  const ticketVenue = document.getElementById('ticket-venue');

  restaurantInput.addEventListener('input', (e) => {
    const value = e.target.value.trim();
    if (value) {
      ticketVenue.textContent = value;
    } else {
      ticketVenue.textContent = 'Your Choice! 🍽️';
    }
  });

  // Confetti celebrations using canvas-confetti library
  function triggerCelebrationConfetti() {
    const duration = 5 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 1000 };

    function randomInRange(min, max) {
      return Math.random() * (max - min) + min;
    }

    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      // Fling confetti from left and right corners
      confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
      confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
    }, 250);
  }
});

// Helper: Heart particle background generator
function createFloatingHearts() {
  const container = document.getElementById('hearts-bg');
  const symbols = ['❤️', '💖', '🌸', '✨', '💕', '🥰'];
  
  setInterval(() => {
    // Check if envelope or screens are still active, keep generating background vibe
    const heart = document.createElement('div');
    heart.className = 'heart-particle';
    heart.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    
    // Set random position, size, animation duration
    heart.style.left = `${Math.random() * 100}vw`;
    heart.style.animationDuration = `${6 + Math.random() * 6}s`;
    heart.style.fontSize = `${1 + Math.random() * 1.2}rem`;
    
    container.appendChild(heart);
    
    // Clean up particles
    setTimeout(() => {
      heart.remove();
    }, 12000);
  }, 450);
}
