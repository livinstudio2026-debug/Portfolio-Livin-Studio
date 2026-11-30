/* Leo — portfolio interactions */
document.addEventListener('DOMContentLoaded', () => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Header + mobile nav */
  const header = $('.site-header'), toggle = $('#nav-toggle'), nav = $('#main-nav');
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 24);
  onScroll(); addEventListener('scroll', onScroll, { passive: true });
  const closeNav = () => { toggle.setAttribute('aria-expanded', 'false'); nav.classList.remove('is-open'); document.body.classList.remove('nav-is-open'); };
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', open); nav.classList.toggle('is-open', open); document.body.classList.toggle('nav-is-open', open);
  });
  $$('.main-nav a').forEach(a => a.addEventListener('click', closeNav));
  addEventListener('keydown', e => { if (e.key === 'Escape') closeNav(); });

  /* Motion (GSAP) */
  if (window.gsap && window.ScrollTrigger && !reduce) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from('.hero-eyebrow', { opacity: 0, y: 16, duration: .6 })
      .from('.hero-title', { opacity: 0, y: 28, duration: .8 }, '-=.4')
      .from('.hero-copy', { opacity: 0, y: 20, duration: .7 }, '-=.5')
      .from('.hero-actions', { opacity: 0, y: 16, duration: .6 }, '-=.4')
      .from('.hero-content .hero-meta-item', { opacity: 0, y: 14, stagger: .08, duration: .5 }, '-=.3')
      .from('.photo-frame', { opacity: 0, y: 40, scale: .96, duration: 1 }, '-=1')
      .from('.photo-chip', { opacity: 0, scale: .8, stagger: .15, duration: .6 }, '-=.4');

    ScrollTrigger.batch('[data-reveal]', { start: 'top 88%', once: true,
      onEnter: b => gsap.fromTo(b, { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: .75, ease: 'power3.out', stagger: .12 }) });
    $$('.work-item').forEach(item => {
      const img = $('.work-frame-body img', item) || $('.work-frame-body', item);
      gsap.set(item, { opacity: 0, y: 40 }); gsap.set(img, { scale: 1.1 });
      ScrollTrigger.create({ trigger: item, start: 'top 85%', once: true, onEnter: () => {
        gsap.to(item, { opacity: 1, y: 0, duration: .75, ease: 'power3.out' });
        gsap.to(img, { scale: 1, duration: 1, ease: 'power3.out' }); } });
    });
    $$('.skill-fill').forEach(f => ScrollTrigger.create({ trigger: f, start: 'top 92%', once: true,
      onEnter: () => gsap.to(f, { width: f.dataset.w + '%', duration: 1.3, ease: 'power3.out' }) }));
    gsap.from('.final-cta-card, .contact-copy > *, .contact-form', { opacity: 0, y: 28, duration: .7, stagger: .08,
      scrollTrigger: { trigger: '.final-cta', start: 'top 85%', once: true } });
    if (fine) {  /* cursor glow on service cards + tilt on hero portrait */
      $$('.service-card').forEach(c => c.addEventListener('mousemove', e => {
        const r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px'); }));
      const hp = $('.hero-photo'), pf = $('.photo-frame');
      hp.addEventListener('mousemove', e => { const r = hp.getBoundingClientRect();
        gsap.to(pf, { rotateY: ((e.clientX - r.left) / r.width - .5) * 10, rotateX: -((e.clientY - r.top) / r.height - .5) * 8, transformPerspective: 900, duration: .6 }); });
      hp.addEventListener('mouseleave', () => gsap.to(pf, { rotateX: 0, rotateY: 0, duration: .8 }));
    }
  } else {
    $$('.skill-fill').forEach(f => f.style.width = f.dataset.w + '%');
  }

  /* Toast */
  const toast = (type, msg) => {
    let root = $('#toast-root');
    if (!root) { root = document.createElement('div'); root.id = 'toast-root'; root.setAttribute('aria-live', 'polite'); document.body.appendChild(root); }
    const t = document.createElement('div'); t.className = `toast toast--${type}`;
    t.innerHTML = `<span class="toast-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${type === 'success' ? '<path d="M20 6 9 17l-5-5"/>' : '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/>'}</svg></span><p class="toast-message"></p><button type="button" class="toast-close" aria-label="Dismiss"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6 6 18"/></svg></button>`;
    $('.toast-message', t).textContent = msg; root.appendChild(t);
    requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add('is-visible')));
    const rm = () => { t.classList.remove('is-visible'); setTimeout(() => t.remove(), 600); };
    $('.toast-close', t).onclick = rm; setTimeout(rm, 6000);
  };

  /* EmailJS (same keys/templates as before) */
  const mailReady = window.emailjs && (emailjs.init('cVUsxGH5QF7Y3O5QM'), true);
  const send = (tpl, data) => mailReady ? emailjs.send('service_ftbvmse', tpl, data) : Promise.reject(new Error('EmailJS not loaded'));
  const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  const form = $('#contact-form');
  const setErr = (el, msg) => { const w = el.closest('.form-field'); w.classList.toggle('has-error', !!msg); $('.form-error', w).textContent = msg || ''; };
  form.addEventListener('submit', e => {
    e.preventDefault();
    const f = { name: $('#name'), email: $('#email'), message: $('#message') };
    let ok = true;
    setErr(f.name, f.name.value.trim() ? '' : (ok = false, 'Please enter your name.'));
    setErr(f.email, emailOk(f.email.value.trim()) ? '' : (ok = false, 'Please enter a valid email address.'));
    setErr(f.message, f.message.value.trim() ? '' : (ok = false, 'Please share a few details.'));
    if (!ok) return;
    const btn = $('.form-submit', form), label = $('.form-submit-label', form);
    btn.disabled = true; label.textContent = 'Sending…';
    send('template_9g4tz8q', { name: f.name.value.trim(), email: f.email.value.trim(), message: f.message.value.trim() })
      .then(() => { toast('success', "Message sent! I'll get back to you soon."); form.reset(); })
      .catch(err => { console.error(err); toast('error', 'Failed to send message. Please try again.'); })
      .finally(() => { btn.disabled = false; label.textContent = 'Send Message'; });
  });
});

/* Process: draw line + activate steps */
document.addEventListener('DOMContentLoaded', () => {
  const track = document.querySelector('.process-track'); if (!track) return;
  const go = () => { document.querySelectorAll('.process-step').forEach((s, i) => setTimeout(() => s.classList.add('is-active'), i * 220));
    const f = document.getElementById('process-line-fill'); if (f) f.style.width = '100%'; };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { go(); io.disconnect(); } }), { threshold: .25 });
  io.observe(track);
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const cards = [...document.querySelectorAll('.process-card')];
    cards.forEach(c => c.addEventListener('click', e => { const o = c.classList.contains('is-open'); cards.forEach(x => x.classList.remove('is-open')); if (!o) c.classList.add('is-open'); e.stopPropagation(); }));
    document.addEventListener('click', () => cards.forEach(x => x.classList.remove('is-open')));
  }
});
