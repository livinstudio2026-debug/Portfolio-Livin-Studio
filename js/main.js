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
      const img = $('.work-frame-body img', item);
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

  /* Course modal (no pricing) */
  const courses = {
    fullstack: { t: 'Fullstack Mastery', lv: 'Complete MERN Stack Development', dur: '10-12 Weeks',
      topics: ['React fundamentals', 'Node.js & Express', 'MongoDB & Mongoose', 'REST APIs & Authentication', 'State management', 'Git & GitHub', 'Full project deployment', 'Real-world capstone project'],
      road: ['Weeks 1-3: Frontend with React', 'Weeks 4-6: Backend with Node & Express', 'Weeks 7-8: MongoDB & Database Design', 'Weeks 9-10: Full Integration & Auth', 'Weeks 11-12: Capstone Project & Deployment'] },
    javascript: { t: 'JavaScript Mastery', lv: 'Core to Advanced JavaScript', dur: '4-5 Weeks',
      topics: ['JavaScript fundamentals', 'DOM', 'Events', 'Arrays', 'Objects', 'ES6+', 'Promises', 'Async/Await', 'APIs', 'Local storage', 'Real projects'],
      road: ['Week 1: JS Fundamentals & DOM', 'Week 2: Events & ES6+ Features', 'Week 3: Async Programming', 'Week 4: APIs & Projects', 'Week 5: Portfolio Building'] },
    node: { t: 'Node Mastery', lv: 'Backend Development with Node.js', dur: '5-6 Weeks',
      topics: ['Node.js fundamentals', 'Express.js', 'REST API design', 'MongoDB & Mongoose', 'Authentication (JWT)', 'Middleware & error handling', 'Git & GitHub workflow', 'Deployment basics'],
      road: ['Week 1: Node.js & Express Basics', 'Week 2: REST API Design', 'Week 3: MongoDB & Mongoose', 'Week 4: Auth & Middleware', 'Week 5-6: Git, Deployment & Projects'] },
    python: { t: 'Python Mastery', lv: 'Beginner to Intermediate', dur: '3-4 Weeks',
      topics: ['Python basics', 'Variables', 'Conditions', 'Loops', 'Functions', 'OOP', 'File handling', 'Exception handling', 'Mini projects'],
      road: ['Week 1: Python Basics & Variables', 'Week 2: Conditions, Loops & Functions', 'Week 3: OOP Concepts', 'Week 4: Projects & File Handling'] },
    frontend: { t: 'Frontend Mastery', lv: 'HTML to React Development', dur: '6-8 Weeks',
      topics: ['HTML', 'CSS', 'Flexbox', 'Grid', 'Responsive design', 'Tailwind CSS', 'JavaScript integration', 'React basics', 'Components', 'Hooks', 'Routing', 'Deployment'],
      road: ['Week 1: HTML & CSS Fundamentals', 'Week 2: Flexbox, Grid & Responsive', 'Week 3: Tailwind CSS', 'Week 4: JavaScript Integration', 'Week 5: React Basics & Components', 'Week 6: Hooks, Routing & Deployment'] }
  };
  const perks = ['One-on-One Personal Mentoring', 'Live Support', 'Lifetime Recorded Sessions', 'Private GitHub Repository', 'Flexible Learning', 'Practical Projects', 'Personal Guidance', 'Career Support'];
  const modal = $('#course-modal'), body = $('#modal-body');
  let lastFocus = null;
  const li = a => a.map(x => `<li>${x}</li>`).join('');

  const detailView = k => { const c = courses[k]; return `
    <div class="m-hero"><img src="assets/coaching/${k}.webp" alt=""></div>
    <div class="m-body"><div><p class="eyebrow">${c.dur} · One-on-One Live Tutoring</p><h3 id="modal-title">${c.t}</h3><p class="course-level">${c.lv}</p></div>
    <div class="m-cols"><div><h4>What you'll learn</h4><ul class="m-tags">${li(c.topics)}</ul></div><div><h4>Learning roadmap</h4><ol class="m-road">${li(c.road)}</ol></div></div>
    <div><h4>Included with every course</h4><ul class="m-perks">${li(perks)}</ul></div>
    <div class="m-actions"><button class="btn btn-primary" data-enroll="${k}">Enroll Now</button><button class="btn btn-secondary" data-close>Close</button></div></div>`; };

  const enrollView = k => { const c = courses[k]; return `
    <div class="m-body" style="margin-top:0;padding-top:64px"><div><p class="eyebrow">ENROLL NOW</p><h3 id="modal-title">Start your learning journey</h3><p class="course-level">${c.t}</p></div>
    <form class="m-form" id="enroll-form" novalidate>
      <input id="en-name" placeholder="Full name" autocomplete="name" required><input id="en-email" type="email" placeholder="Email address" autocomplete="email" required>
      <input id="en-phone" type="tel" placeholder="Phone number" autocomplete="tel" required><input id="en-course" value="${c.t}" readonly>
      <textarea id="en-msg" rows="3" placeholder="Any questions or comments? (optional)"></textarea>
      <div class="m-actions"><button type="submit" class="btn btn-primary">Submit Enrollment</button><button type="button" class="btn btn-secondary" data-back="${k}">Back</button></div></form></div>`; };

  const openModal = k => { lastFocus = document.activeElement; body.innerHTML = detailView(k); modal.classList.add('is-open'); modal.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; $('.modal-close').focus(); };
  const closeModal = () => { modal.classList.remove('is-open'); modal.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; lastFocus && lastFocus.focus(); };

  $$('.course-btn').forEach(b => b.addEventListener('click', () => openModal(b.dataset.course)));
  modal.addEventListener('click', e => {
    const t = e.target.closest('[data-close],[data-enroll],[data-back]'); if (!t) return;
    if (t.hasAttribute('data-close')) closeModal();
    else if (t.dataset.enroll) { body.innerHTML = enrollView(t.dataset.enroll); $('.modal-panel').scrollTop = 0; $('#en-name').focus(); }
    else if (t.dataset.back) body.innerHTML = detailView(t.dataset.back);
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); closeNav(); } });
  modal.addEventListener('submit', e => {
    if (e.target.id !== 'enroll-form') return; e.preventDefault();
    const d = { name: $('#en-name').value.trim(), email: $('#en-email').value.trim(), phone: $('#en-phone').value.trim(), course: $('#en-course').value.trim(), message: $('#en-msg').value.trim() };
    if (!d.name || !d.phone || !emailOk(d.email)) return toast('error', 'Please enter your name, a valid email and phone number.');
    const btn = e.target.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = 'Sending…';
    send('template_59cfdk7', d).then(() => { closeModal(); toast('success', 'Thank you! I will contact you soon.'); })
      .catch(err => { console.error(err); toast('error', 'Failed to submit. Please try again.'); btn.disabled = false; btn.textContent = 'Submit Enrollment'; });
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
