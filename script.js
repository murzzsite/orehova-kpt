const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/61PM41U05F';
const VK_LINK = 'https://vk.ru/lesk25';
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const safe = fn => { try { fn(); } catch (e) { console.error(e); } };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => t * t * (3 - 2 * t);
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  const ROSE = [184, 69, 95], BLUE = [43, 108, 158];
  const mix = (e) => 'rgb(' + ROSE.map((c, i) => Math.round(c + (BLUE[i] - c) * e)).join(',') + ')';
  const toForm = () => scrollTo({ top: $('#form').getBoundingClientRect().top + scrollY - 56, behavior: reduce ? 'auto' : 'smooth' });

  const bar = $('#bar');
  const fb = () => bar.classList.toggle('show', scrollY > 30);
  addEventListener('scroll', fb, { passive: true }); fb();

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const h = a.getAttribute('href'); if (h.length < 2) return;
    const t = $(h); if (!t) return;
    e.preventDefault();
    scrollTo({ top: t.getBoundingClientRect().top + scrollY - 56, behavior: reduce ? 'auto' : 'smooth' });
  }));

  // нить между двумя точками: e=0 дрожит (малиновая), e=1 ровная (синяя)
  function thread(path, p, q, e, t, amp, seed) {
    const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const N = Math.round(clamp(L / 6, 10, 70));
    const k0 = (1 - ease(clamp(e))) * Math.min(amp, L * 0.1);
    let d = '';
    for (let k = 0; k <= N; k++) {
      const u = k / N, env = Math.sin(Math.PI * u);
      const o = k0 * env * (0.6 * Math.sin(k * 1.9 + seed + t * 6) + 0.4 * Math.sin(k * 4.3 + seed * 2 - t * 4));
      d += (k ? 'L' : 'M') + (p[0] + dx * u + nx * o).toFixed(1) + ' ' + (p[1] + dy * u + ny * o).toFixed(1);
    }
    path.setAttribute('d', d);
    path.setAttribute('stroke', mix(ease(clamp(e))));
  }

  // ===== hero: орбита мысль / чувство / действие вокруг монограммы =====
  safe(() => {
    const fig = $('#orbit'), g = $('#beads'), tri = $('#orbitTri'); if (!fig) return;
    const defs = [['мысль', '#B8455F'], ['чувство', '#2B6C9E'], ['действие', '#E0A12F']];
    const beads = defs.map(([name, col]) => {
      const c = mk('circle', { r: 11, fill: col });
      const h = mk('circle', { r: 20, fill: col, opacity: '.18' });
      const tx = mk('text', { 'text-anchor': 'middle', class: 'orbit__lab', stroke: '#E9F0F4', 'stroke-width': 4, 'paint-order': 'stroke' }); tx.textContent = name;
      g.append(h, c, tx); return { c, h, tx };
    });
    let ang = -1.2, speed = 0.18, want = 0.18, ox = 0, oy = 0, tx = 0, ty = 0, vis = true, last = performance.now();
    const place = () => {
      const pts = beads.map((b, i) => {
        const a = ang + i * Math.PI * 2 / 3, x = 200 + ox + 150 * Math.cos(a), y = 200 + oy + 150 * Math.sin(a);
        b.c.setAttribute('cx', x.toFixed(1)); b.c.setAttribute('cy', y.toFixed(1));
        b.h.setAttribute('cx', x.toFixed(1)); b.h.setAttribute('cy', y.toFixed(1));
        const ca = Math.cos(a), sa = Math.sin(a);
        let lx = x, ly = y + 4, an = 'middle';
        if (Math.abs(ca) > 0.5) { an = ca < 0 ? 'start' : 'end'; lx = x + (ca < 0 ? 24 : -24); }
        else { ly = y + (sa < 0 ? 38 : -28); }
        b.tx.setAttribute('text-anchor', an);
        b.tx.setAttribute('x', lx.toFixed(1)); b.tx.setAttribute('y', ly.toFixed(1));
        return [x, y];
      });
      tri.setAttribute('d', 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z');
    };
    place();
    if (reduce) return;
    if ('IntersectionObserver' in window) new IntersectionObserver(en => { vis = en[0].isIntersecting; }, { rootMargin: '60px' }).observe(fig);
    if (matchMedia('(pointer:fine)').matches) {
      addEventListener('pointermove', e => {
        const r = fig.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
        const dx = (e.clientX - (r.left + r.width / 2)) / r.width, dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        tx = clamp(dx, -.6, .6) * 26; ty = clamp(dy, -.6, .6) * 26;
        want = Math.hypot(dx, dy) < 0.6 ? 0.55 : 0.18;
      }, { passive: true });
    }
    const loop = now => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (vis) {
        speed += (want - speed) * Math.min(1, dt * 3); ang += speed * dt;
        ox += (tx - ox) * Math.min(1, dt * 4); oy += (ty - oy) * Math.min(1, dt * 4);
        place();
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });

  // ===== темы -> форма =====
  safe(() => {
    $$('[data-topic]').forEach(b => b.addEventListener('click', () => {
      const s = $('#svc'), v = b.dataset.topic;
      if (s && [...s.options].some(o => o.value === v || o.textContent === v)) s.value = v;
      toForm();
    }));
  });

  // ===== сцена «цепочка» =====
  safe(() => {
    const scene = $('#chain'); if (!scene) return;
    const stage = $('#stage'), svg = $('#stageSvg'), segG = $('#segs'), lens = $('#lens');
    const sts = $$('.st', stage), caps = $$('.cap', scene), ticks = $$('#chainSteps i');
    const segs = [0, 1, 2].map(i => { const p = mk('path', { fill: 'none', 'stroke-linecap': 'round', 'stroke-width': 3, pathLength: 1 }); segG.append(p); return { p, e: 0, d: 0 }; });
    let pts = [], isStatic = reduce || innerHeight < 520, vis = true, dirty = true, prog = 0;
    if (isStatic) { scene.classList.add('static'); }
    const layout = () => {
      const sr = stage.getBoundingClientRect();
      pts = sts.map(s => { const r = $('.st__dot', s).getBoundingClientRect(); return [r.left + r.width / 2 - sr.left, r.top + r.height / 2 - sr.top]; });
      dirty = true;
    };
    const ON = [.02, .14, .26, .38], DR = [[.04, .14], [.16, .26], [.28, .38]], FL = [0, .64, .74, .84];
    const draw = t => {
      segs.forEach((s, i) => {
        s.p.setAttribute('stroke-dasharray', '1 1');
        s.p.setAttribute('stroke-dashoffset', (1 - s.d).toFixed(3));
        s.p.setAttribute('stroke-width', (3 - 0.4 * clamp(s.e)).toFixed(2));
        if (pts[i + 1]) thread(s.p, pts[i], pts[i + 1], s.e, t, 11, i * 2.7 + 1);
      });
    };
    const apply = p => {
      let capI = p < .42 ? 0 : p < .62 ? 1 : p < .88 ? 2 : 3;
      if (isStatic) { sts.forEach(s => s.classList.add('on', 'flip')); segs.forEach(s => { s.e = 1; s.d = 1; }); dirty = true; return; }
      sts.forEach((s, i) => {
        s.classList.toggle('on', p >= ON[i]);
        s.classList.toggle('flip', i > 0 && p >= FL[i]);
        s.classList.toggle('dim', capI === 1 && i !== 1 && p >= ON[i]);
      });
      segs.forEach((s, i) => { s.d = clamp((p - DR[i][0]) / (DR[i][1] - DR[i][0])); s.e = clamp((p - FL[i + 1]) / .08); });
      caps.forEach((c, i) => c.classList.toggle('on', i === capI));
      ticks.forEach((t, i) => t.classList.toggle('on', i === capI));
      dirty = true;
    };
    const measure = () => {
      if (isStatic) return;
      const r = scene.getBoundingClientRect(), total = r.height - innerHeight;
      prog = clamp(-r.top / total);
      apply(prog);
    };
    let last = performance.now();
    const loop = now => {
      const t = now / 1000; last = now;
      if (vis && pts.length) {
        const animated = segs.some(s => s.d > 0 && s.e < 1);
        if (dirty || animated) { draw(t); dirty = false; }
        if (!isStatic && pts[1]) {
          const on = prog >= .42 && prog < .64;
          const pulse = 1 + 0.12 * Math.sin(t * 4);
          lens.setAttribute('cx', pts[1][0].toFixed(1)); lens.setAttribute('cy', pts[1][1].toFixed(1));
          lens.style.opacity = on ? '1' : '0'; lens.style.transform = 'scale(' + (on ? pulse : 0.4) + ')';
        }
      }
      requestAnimationFrame(loop);
    };
    layout(); measure(); draw(0);
    if (isStatic) { draw(0); }
    addEventListener('scroll', measure, { passive: true });
    addEventListener('resize', () => { isStatic = reduce || innerHeight < 520; scene.classList.toggle('static', isStatic); layout(); measure(); });
    document.fonts && document.fonts.ready.then(() => { layout(); measure(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(en => { vis = en[0].isIntersecting; dirty = true; }, { rootMargin: '100px' }).observe(scene);
    if (!isStatic) requestAnimationFrame(loop);
    lens.style.transition = 'opacity .4s';
  });

  // ===== нить в карточке цены =====
  safe(() => {
    const p = $('#priceThread'); if (!p) return;
    const draw = e => thread(p, [4, 10], [296, 10], e, performance.now() / 1000, 8, 3.3);
    p.setAttribute('stroke-width', 2.6); p.setAttribute('stroke-linecap', 'round');
    if (reduce || !('IntersectionObserver' in window)) { draw(1); return; }
    draw(0);
    new IntersectionObserver((en, io) => {
      if (!en[0].isIntersecting) return; io.disconnect();
      const t0 = performance.now();
      const f = n => { const e = clamp((n - t0) / 1800); draw(e); if (e < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    }, { threshold: .5 }).observe(p);
  });

  // ===== мини-тест =====
  safe(() => {
    const form = $('#qs'); if (!form) return;
    const names = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'];
    const prog = $('#prog'), btn = $('#qsBtn'), res = $('#res');
    const TH = { rel: 'Отношения', act: 'Поведение и реакции', emo: 'Эмоции' };
    const answered = () => names.filter(n => form.elements[n].value !== '').length;
    const upd = () => { const a = answered(); prog.textContent = 'Отвечено ' + a + ' из 6'; btn.disabled = a < 6; };
    form.addEventListener('change', upd);
    let topics = [];
    form.addEventListener('submit', e => {
      e.preventDefault(); if (answered() < 6) return;
      const sc = { rel: 0, act: 0, emo: 0 };
      $$('fieldset', form).forEach((f, i) => { sc[f.dataset.th] += +form.elements[names[i]].value; });
      const total = sc.rel + sc.act + sc.emo;
      let t, p;
      if (total <= 3) { t = 'Пока это скорее отдельные эпизоды'; p = 'Если интересно, начните с гайда в боте или просто задайте вопрос: можно прийти и с одной ситуацией.'; }
      else if (total <= 8) { t = 'Несколько тем звучат заметно'; p = 'Их удобно принести на консультацию: разберём одну ситуацию целиком, шаг за шагом.'; }
      else { t = 'Эти темы звучат у вас часто'; p = 'Это хороший повод поговорить и посмотреть на конкретные ситуации по шагам.'; }
      $('#resT').textContent = t; $('#resP').textContent = p;
      const bars = $('#bars'); bars.textContent = '';
      Object.keys(TH).forEach(k => {
        const d = document.createElement('div'); d.className = 'bar2';
        const l = document.createElement('span'); l.textContent = TH[k];
        const i = document.createElement('i'); i.style.setProperty('--v', '0');
        d.append(l, i); bars.append(d);
        setTimeout(() => i.style.setProperty('--v', String(sc[k] / 4)), 60);
      });
      topics = Object.keys(TH).filter(k => sc[k] >= 2).map(k => TH[k].toLowerCase());
      if (!topics.length) topics = [TH[Object.keys(sc).sort((a, b) => sc[b] - sc[a])[0]].toLowerCase()];
      if (!$('.test__note', res)) { const n = document.createElement('p'); n.className = 'test__note'; n.textContent = 'Результат не является диагнозом или оценкой состояния. Это подсказка, с чего начать разговор.'; res.append(n); }
      res.hidden = false;
      res.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
      btn.textContent = 'Обновить результат';
    });
    $('#resBtn').addEventListener('click', () => {
      const c = $('#comment'); if (c && !c.value) c.value = 'Из мини-теста, темы для разговора: ' + topics.join(', ') + '.';
      toForm();
    });
    form.addEventListener('reset', () => { res.hidden = true; });
    upd();
  });

  // ===== форма =====
  const form = $('#leadForm');
  form && form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]'), orig = btn.textContent, msg = $('#msg');
    const payload = {}; new FormData(form).forEach((v, k) => { payload[k] = v; });
    if (payload._gotcha) return;
    msg.textContent = '';
    if (!payload.name.trim() || !payload.contact.trim()) { msg.textContent = 'Укажите имя и телефон или Telegram.'; return; }
    if (!form.consent.checked) { msg.textContent = 'Отметьте согласие на обработку персональных данных.'; return; }
    payload.phone = payload.contact;
    payload.comment = 'Тема: ' + payload.service + (payload.comment ? '. ' + payload.comment : '');
    delete payload.consent;
    btn.disabled = true; btn.textContent = 'Отправляем...';
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      const r = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctrl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      msg.textContent = 'Заявка отправлена. Скоро свяжемся.'; form.reset();
    } catch (err) {
      console.error(err);
      msg.textContent = 'Заявка не ушла автоматически. Напишите во ВКонтакте: ';
      const a = document.createElement('a'); a.href = VK_LINK; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'vk.ru/lesk25';
      const b = document.createElement('a'); b.href = 'tel:+79529423131'; b.textContent = '+7 952 942-31-31';
      msg.append(a, ' или позвоните: ', b, '.');
    } finally {
      clearTimeout(timer); btn.disabled = false; btn.textContent = orig;
    }
  });
})();
