// Year
document.getElementById('year').textContent = new Date().getFullYear();

// Navbar scroll effect
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
});

// Mobile menu
const navToggle = document.getElementById('navToggle');
const mobileMenu = document.getElementById('mobileMenu');
const mobileClose = document.getElementById('mobileClose');

navToggle.addEventListener('click', () => mobileMenu.classList.add('open'));
mobileClose.addEventListener('click', () => mobileMenu.classList.remove('open'));

function closeMobile() {
  mobileMenu.classList.remove('open');
}

// Back to top
const backToTop = document.getElementById('backToTop');
window.addEventListener('scroll', () => {
  backToTop.classList.toggle('visible', window.scrollY > 400);
});
backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Reveal on scroll (Intersection Observer)
const revealElements = document.querySelectorAll('.reveal, .stagger-children');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, index) => {
    if (entry.isIntersecting) {
      if (entry.target.classList.contains('stagger-children')) {
        entry.target.classList.add('active');
        // Stagger children animation
        const children = entry.target.querySelectorAll('.glass-card');
        children.forEach((child, i) => {
          child.style.transitionDelay = `${i * 0.04}s`;
        });
        setTimeout(() => {
          children.forEach(child => {
            child.style.opacity = '1';
            child.style.transform = 'translateY(0)';
          });
        }, 50);
      } else {
        entry.target.classList.add('active');
      }
      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
});

revealElements.forEach(el => revealObserver.observe(el));

// Stats count-up animation
const statsNumbers = document.querySelectorAll('.hero-stat-number');
const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const target = parseInt(el.getAttribute('data-target'), 10);
      const suffix = el.getAttribute('data-suffix') || '';
      const duration = 1500; // 1.5 seconds animation

      // Set starting state
      el.textContent = '0' + suffix;

      let startTimestamp = null;
      const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3); // Cubic ease-out
        const currentCount = Math.floor(easeProgress * target);
        el.textContent = currentCount + suffix;
        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          el.textContent = target + suffix;
        }
      };

      // Delay the count-up start to match the fadeInUp animation (0.6s)
      setTimeout(() => {
        window.requestAnimationFrame(step);
      }, 600);

      statsObserver.unobserve(el);
    }
  });
}, {
  threshold: 0.1
});

statsNumbers.forEach(stat => statsObserver.observe(stat));

// Contact form (simple demo handler)
document.getElementById('contactForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const btn = this.querySelector('.btn-submit');
  const originalHTML = btn.innerHTML;
  btn.innerHTML = '<i class="fas fa-check"></i> Message envoyé !';
  btn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
  setTimeout(() => {
    btn.innerHTML = originalHTML;
    btn.style.background = '';
    this.reset();
  }, 3000);
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// ============================================
// MODAL & LIVE SIMULATION FOR "LA PAIE"
// ============================================
const paieCard = document.querySelector('a[href*="ecriture-comptable-de-la-paie"]');
const modalOverlay = document.getElementById('paieModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const brutInput = document.getElementById('brutInput');

function openModal() {
  modalOverlay.classList.add('active');
  document.body.style.overflow = 'hidden'; // Disable background scrolling
  updatePaieCalculations(); // Initialize values
}

function closeModal() {
  modalOverlay.classList.remove('active');
  document.body.style.overflow = ''; // Re-enable background scrolling
}

if (paieCard) {
  paieCard.addEventListener('click', (e) => {
    e.preventDefault();
    openModal();
  });
}

if (closeModalBtn) {
  closeModalBtn.addEventListener('click', closeModal);
}

// Close on clicking overlay outside the container
if (modalOverlay) {
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) {
      closeModal();
    }
  });
}

// Close modal on Escape key
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
    closeModal();
  }
});

// Modal Tabs switching
const tabButtons = document.querySelectorAll('.modal-tab-btn');
const tabPanes = document.querySelectorAll('.modal-tab-pane');

tabButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const targetTab = btn.getAttribute('data-tab');
    
    tabButtons.forEach(b => b.classList.remove('active'));
    tabPanes.forEach(p => p.classList.remove('active'));
    
    btn.classList.add('active');
    document.getElementById(targetTab).classList.add('active');
  });
});

// Live Calculator
if (brutInput) {
  brutInput.addEventListener('input', updatePaieCalculations);
}

function formatCurrency(val) {
  return val.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' DH';
}

function formatTableNum(val) {
  return val.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function updatePaieCalculations() {
  const sb = parseFloat(document.getElementById('brutInput').value) || 0;
  
  // 1. Social charges salariales
  const cnssSal = Math.min(sb, 6000) * 0.0448;
  const amoSal = sb * 0.0226;
  const totalSocialSal = cnssSal + amoSal;
  
  // 2. Tax calculations (IR)
  const fp = Math.min(sb * 0.20, 2500);
  const sni = Math.max(0, sb - fp - totalSocialSal);
  
  let irBrut = 0;
  if (sni <= 2500) {
    irBrut = 0;
  } else if (sni <= 4166.67) {
    irBrut = sni * 0.10 - 250;
  } else if (sni <= 5000) {
    irBrut = sni * 0.20 - 666.67;
  } else if (sni <= 6666.67) {
    irBrut = sni * 0.30 - 1166.67;
  } else if (sni <= 15000) {
    irBrut = sni * 0.34 - 1433.33;
  } else {
    irBrut = sni * 0.38 - 2033.33;
  }
  const irNet = Math.max(0, irBrut);
  
  // 3. Net salary
  const net = sb - totalSocialSal - irNet;
  
  // 4. Social charges patronales
  const cnssPatCapped = Math.min(sb, 6000) * 0.1289;
  const cnssPatUncapped = sb * 0.0898;
  const cnssPat = cnssPatCapped + cnssPatUncapped;
  
  const amoPat = sb * 0.0411; // 4.11%
  const tfpPat = sb * 0.016; // 1.6%
  const totalSocialPat = cnssPat + amoPat + tfpPat;
  
  // Update Widget display
  document.getElementById('resSocial').textContent = formatCurrency(totalSocialSal);
  document.getElementById('resIR').textContent = formatCurrency(irNet);
  document.getElementById('resNet').textContent = formatCurrency(net);
  
  // Update Tab 1 table
  document.getElementById('t1_d6171').textContent = formatTableNum(sb);
  document.getElementById('t1_c4441').textContent = formatTableNum(cnssSal);
  document.getElementById('t1_c4443').textContent = formatTableNum(amoSal);
  document.getElementById('t1_c44525').textContent = formatTableNum(irNet);
  document.getElementById('t1_c4432').textContent = formatTableNum(net);
  
  // Update Tab 2 table
  document.getElementById('t2_d6174').textContent = formatTableNum(totalSocialPat);
  document.getElementById('t2_c4441').textContent = formatTableNum(cnssPat);
  document.getElementById('t2_c4443').textContent = formatTableNum(amoPat);
  document.getElementById('t2_c4448').textContent = formatTableNum(tfpPat);
  
  // Update Tab 3 table
  document.getElementById('t3_d4432').textContent = formatTableNum(net);
  document.getElementById('t3_c5141').textContent = formatTableNum(net);
}
