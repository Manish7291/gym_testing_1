// PulseFit Gym - Shared JS
// EmailJS setup (frontend-only)
// Replace placeholders with your EmailJS credentials in production
const EMAILJS_PUBLIC_KEY = "YOUR_PUBLIC_KEY";
const EMAILJS_SERVICE_ID = "YOUR_SERVICE_ID";
const EMAILJS_CONTACT_TEMPLATE_ID = "YOUR_CONTACT_TEMPLATE_ID";
const EMAILJS_NEWSLETTER_TEMPLATE_ID = "YOUR_NEWSLETTER_TEMPLATE_ID";
const EMAILJS_TRIAL_TEMPLATE_ID = "YOUR_TRIAL_TEMPLATE_ID";

(function init() {
  // EmailJS CDN global is `emailjs`
  if (window.emailjs && EMAILJS_PUBLIC_KEY && EMAILJS_PUBLIC_KEY !== "YOUR_PUBLIC_KEY") {
    emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
  }
  setActiveNav();
  setupSmoothScroll();
  setupReveals();
  setupLightbox();
  setupImageFallbacks();
  bindForms();
})();

function setActiveNav() {
  const path = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".navbar .nav-link").forEach(link => {
    const href = link.getAttribute("href");
    if (href && href.endsWith(path)) link.classList.add("active"); else link.classList.remove("active");
  });
}

function setupSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href').substring(1);
      const target = document.getElementById(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

function setupReveals() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('revealed'));
    return;
  }
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('revealed');
    });
  }, { threshold: 0.15 });
  els.forEach(el => obs.observe(el));
}

function setupLightbox() {
  const overlay = document.createElement('div');
  overlay.className = 'lightbox-overlay';
  overlay.innerHTML = '<span class="lightbox-close" aria-label="Close">&times;</span><img alt="Expanded image" />';
  document.body.appendChild(overlay);
  const imgEl = overlay.querySelector('img');
  const closeBtn = overlay.querySelector('.lightbox-close');
  closeBtn.addEventListener('click', () => overlay.classList.remove('active'));
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.classList.remove('active'); });
  document.querySelectorAll('[data-lightbox] img, .gallery-grid img').forEach(img => {
    img.addEventListener('click', () => {
      imgEl.src = img.src;
      imgEl.alt = img.alt || 'Gallery image';
      overlay.classList.add('active');
    });
  });
}

function setupImageFallbacks() {
  const placeholder = 'assets/images/placeholder-images/placeholder.svg';
  document.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', () => {
      if (!img.dataset.fallbackApplied) {
        img.dataset.fallbackApplied = '1';
        img.src = placeholder;
      }
    }, { once: true });
  });
}

function bindForms() {
  const contactForm = document.getElementById('contactForm');
  const newsletterForm = document.getElementById('newsletterForm');
  const trialForm = document.getElementById('trialForm');

  if (contactForm) contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(contactForm).entries());
    await sendEmail(EMAILJS_CONTACT_TEMPLATE_ID, data, contactForm);
  });

  if (newsletterForm) newsletterForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(newsletterForm).entries());
    await sendEmail(EMAILJS_NEWSLETTER_TEMPLATE_ID, data, newsletterForm);
  });

  if (trialForm) trialForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(trialForm).entries());
    await sendEmail(EMAILJS_TRIAL_TEMPLATE_ID, data, trialForm);
  });
}

async function sendEmail(templateId, data, formEl) {
  const statusEl = formEl.querySelector('.form-status');
  const disable = (v) => formEl.querySelectorAll('input,button,textarea,select').forEach(el => el.disabled = v);
  const showStatus = (type, msg) => {
    if (!statusEl) return;
    statusEl.innerHTML = `<div class="alert alert-${type} rounded-16">${msg}</div>`;
  };

  try {
    disable(true);
    showStatus('info', 'Sending your request...');
    if (!window.emailjs || !EMAILJS_SERVICE_ID || !templateId || EMAILJS_SERVICE_ID === 'YOUR_SERVICE_ID') {
      // Demo mode: simulate success
      await new Promise(r => setTimeout(r, 800));
      showStatus('success', 'Sent! (Demo mode: configure EmailJS to enable)');
      formEl.reset();
      return;
    }
    await emailjs.send(EMAILJS_SERVICE_ID, templateId, data);
    showStatus('success', 'Thanks! We will contact you shortly.');
    formEl.reset();
  } catch (err) {
    console.error(err);
    showStatus('danger', 'Oops! Something went wrong. Please try again.');
  } finally {
    disable(false);
  }
}
