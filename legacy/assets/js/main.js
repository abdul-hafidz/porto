// =============================================
// PORTOFOLIO NEON - main.js
// =============================================

// --- Mobile Nav Toggle ---
const navToggle = document.querySelector('.nav-toggle');
const navLinks  = document.querySelector('.nav-links');

navToggle?.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

// Tutup menu saat link diklik
navLinks?.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => navLinks.classList.remove('open'));
});

// --- Active nav link on scroll ---
const sections = document.querySelectorAll('section[id]');

function highlightNav() {
  const scrollY = window.scrollY;
  sections.forEach(section => {
    const offset = section.offsetTop - 100;
    const height = section.offsetHeight;
    const id     = section.getAttribute('id');
    const link   = document.querySelector(`.nav-links a[href="#${id}"]`);
    if (scrollY >= offset && scrollY < offset + height) {
      link?.classList.add('active');
    } else {
      link?.classList.remove('active');
    }
  });
}

window.addEventListener('scroll', highlightNav);

// --- Contact form handler (placeholder) ---
const contactForm = document.querySelector('.contact-form');

contactForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const btn = contactForm.querySelector('[type="submit"]');
  btn.textContent = 'Terkirim! ✓';
  btn.disabled = true;
  setTimeout(() => {
    btn.textContent = 'Kirim Pesan';
    btn.disabled = false;
    contactForm.reset();
  }, 3000);
});
