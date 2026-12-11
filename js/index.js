(()=>{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const nav = $('#nav'), prog = $('#progress'), heroBg = $('#heroBg'), heroInner = $('#heroInner');
  const pars = $$('.par'), plates = $('#plates'), track = $('#track'), trackImgs = [...track.querySelectorAll('img')];
  const mgive = $('#mgive'), verse = $('#verseText'), supper = $('#supper');

  $('#menuBtn').onclick = () => $('#menu').classList.toggle('open');
  $$('#menu a').forEach(a => a.addEventListener('click', () => $('#menu').classList.remove('open')));

  // duplicate logo row for a seamless loop
  const lr = $('#logoRow'); lr.innerHTML += lr.innerHTML;

  verse.innerHTML = verse.textContent.split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
  const words = [...verse.querySelectorAll('.w')];

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold:.15});
  $$('.rv').forEach(el => io.observe(el));

  // checklist ticks one by one
  const checks = $$('#checks li');
  const ck = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { ck.disconnect(); checks.forEach((li,i) => setTimeout(() => li.classList.add('in'), reduce ? 0 : 250*i + 200)); } }), {threshold:.4});
  ck.observe($('#checks'));

  // counters
  const fmt = n => n.toLocaleString('en-US');
  const co = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; co.unobserve(e.target);
    const end = +e.target.dataset.count, t0 = performance.now();
    if (reduce) { e.target.textContent = fmt(end); return; }
    const tick = t => { const p = Math.min(1,(t-t0)/1800); e.target.textContent = fmt(Math.round(end*(1-Math.pow(1-p,3)))); if (p<1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }), {threshold:.6});
  $$('[data-count]').forEach(el => co.observe(el));

  // sticky deployment steps
  const media = $$('#deployMedia img'), cap = $('#deployCap'), steps = $$('.deploy .step');
  const so = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    steps.forEach(s => s.classList.toggle('on', s === e.target));
    media.forEach(m => m.classList.toggle('on', m.dataset.i === e.target.dataset.i));
    cap.textContent = e.target.dataset.cap;
  }), {rootMargin:'-45% 0px -45% 0px'});
  steps.forEach(s => so.observe(s));

  // click-to-load YouTube
  $$('.vid').forEach(v => {
    let done = false;
    const go = () => {
      if (done) return; done = true;
      v.removeAttribute('role'); v.removeAttribute('tabindex'); v.removeAttribute('aria-label');
      v.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.dataset.yt)}?autoplay=1&rel=0" title="One Voice NOLA deployment video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    };
    v.addEventListener('click', go);
    v.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });

  // contact form -> mail app (demo)
  $('#msgForm').addEventListener('submit', e => {
    e.preventDefault(); const f = e.target;
    location.href = `mailto:info@onevoicenola.com?subject=${encodeURIComponent('Message from ' + f.name.value)}&body=${encodeURIComponent(f.message.value + '\n\n' + f.name.value + ' (' + f.email.value + ')')}`;
  });

  const travel = () => track.scrollWidth - innerWidth + innerWidth*0.08;
  const sizePlates = () => { plates.style.height = innerWidth <= 760 ? '' : (innerHeight + travel()) + 'px'; };
  addEventListener('resize', sizePlates); addEventListener('load', sizePlates); sizePlates();

  let ticking = false;
  const onScroll = () => {
    const y = scrollY, h = innerHeight;
    nav.classList.toggle('solid', supper.getBoundingClientRect().bottom < 0);
    prog.style.width = (y / (document.documentElement.scrollHeight - h) * 100) + '%';
    mgive.classList.toggle('show', y > h);
    if (reduce) return;
    if (y < h*1.2) {
      const p = y / h;
      heroBg.style.transform = `translateY(${y*0.38}px) scale(${1.04 + p*0.12})`;
      heroInner.style.transform = `translateY(${y*-0.2}px)`;
      heroInner.style.opacity = Math.max(0, 1 - p*1.15);
    }
    pars.forEach(el => {
      const r = el.getBoundingClientRect(); if (r.bottom < -300 || r.top > h+300) return;
      el.style.transform = `translateY(${(r.top + r.height/2 - h/2) * +el.dataset.speed}px)`;
    });
    if (innerWidth > 760) {
      const r = plates.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - h)));
      track.style.transform = `translateX(${-p*travel()}px)`;
      trackImgs.forEach(img => {
        const ir = img.parentElement.getBoundingClientRect();
        img.style.transform = `scale(1.15) translateX(${(ir.left + ir.width/2 - innerWidth/2) / innerWidth * -46}px)`;
      });
    }
    const vr = verse.getBoundingClientRect();
    const vp = Math.min(1, Math.max(0, (h*0.85 - vr.top) / (h*0.55)));
    const lit = Math.round(vp * words.length);
    words.forEach((w,i) => w.classList.toggle('lit', i < lit));
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { onScroll(); ticking = false; }); } }, {passive:true});
  onScroll();
  if (reduce) words.forEach(w => w.classList.add('lit'));
})();
