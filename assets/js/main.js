const HAS_GSAP = typeof gsap !== 'undefined';
const reduce = window.matchMedia('(prefers-reduced-motion:reduce)').matches;

document.addEventListener("DOMContentLoaded", function () {
  /* FAQ accordion */
  document.querySelectorAll('.faq-item').forEach(item => {
    const q = item.querySelector('.faq-q');
    const a = item.querySelector('.faq-a');
    if (!q || !a) return;
    q.addEventListener('click', () => {
      const open = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => {
        i.classList.remove('open');
        const body = i.querySelector('.faq-a');
        if (body) body.style.maxHeight = null;
      });
      if (!open) {
        item.classList.add('open');
        a.style.maxHeight = a.scrollHeight + 'px';
      }
    });
  });

  /* Toast feedback for placeholders */
  function toast(msg) {
    const t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'position:fixed;bottom:28px;left:50%;transform:translateX(-50%);background:#0B3334;color:#fff;padding:14px 26px;border-radius:50px;font-family:Fredoka,sans-serif;z-index:2000;box-shadow:0 10px 30px rgba(0,0,0,.25);opacity:0;transition:opacity .3s';
    document.body.appendChild(t);
    requestAnimationFrame(() => t.style.opacity = 1);
    setTimeout(() => {
      t.style.opacity = 0;
      setTimeout(() => t.remove(), 300);
    }, 2600);
  }

  const formBtn = document.getElementById('formBtn');
  const tourFrame = document.getElementById('tourFrame');
  if (formBtn) formBtn.addEventListener('click', () => toast('Thanks! Connect this form to email/WhatsApp to go live.'));
  if (tourFrame) tourFrame.addEventListener('click', () => toast('Add your 360 tour or video here.'));
  document.querySelectorAll('.teacher .play, .tcard.video').forEach(el =>
    el.addEventListener('click', () => toast('Drop in your video here.')));

  /* Campus virtual tour hotspots */
  (function () {
    const viewer = document.getElementById('campusViewer');
    if (!viewer) return;
    const title = document.getElementById('viewerTitle');
    const text = document.getElementById('viewerText');
    const fullscreen = document.getElementById('campusFullscreen');
    const copy = {
      'Classrooms': 'Bright, child-scaled classrooms designed for focus, discovery, movement, and teacher-guided small-group learning.',
      'Play Area': 'Safe indoor and outdoor play zones where children build balance, coordination, friendship, and confidence.',
      'Activity Rooms': 'Flexible activity spaces for music, movement, pretend play, sensory exploration, yoga, and group projects.',
      'Reading Corner': 'Cozy book nooks where stories, picture talk, rhymes, listening, and imagination become daily habits.',
      'Day Care Area': 'Home-like care spaces for rest, meals, quiet routines, and gentle supervision through the day.',
      'Outdoor Spaces': 'Fresh-air areas for free play, nature observation, gross motor development, and joyful school memories.'
    };
    function setArea(area) {
      if (title) title.textContent = area;
      if (text) text.textContent = copy[area] || copy.Classrooms;
      viewer.querySelectorAll('[data-area]').forEach(el => el.classList.toggle('active', el.dataset.area === area));
      const pano = viewer.querySelector('.viewer-panorama');
      if (pano) {
        const areas = Object.keys(copy);
        const index = Math.max(0, areas.indexOf(area));
        pano.style.transform = `scale(1.04) translateX(${(index - 2) * -1.4}%)`;
        pano.style.filter = `hue-rotate(${index * 14}deg)`;
      }
    }
    document.querySelectorAll('#campusViewer .hotspot, #areaTabs button').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        setArea(btn.dataset.area);
      });
    });
    if (fullscreen) fullscreen.addEventListener('click', e => {
      e.stopPropagation();
      viewer.classList.toggle('fullscreen-mode');
      fullscreen.textContent = viewer.classList.contains('fullscreen-mode') ? 'Exit Fullscreen' : 'Fullscreen';
      document.body.style.overflow = viewer.classList.contains('fullscreen-mode') ? 'hidden' : '';
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && viewer.classList.contains('fullscreen-mode')) {
        viewer.classList.remove('fullscreen-mode');
        if (fullscreen) fullscreen.textContent = 'Fullscreen';
        document.body.style.overflow = '';
      }
    });
  })();

  /* Category filters for campus galleries and social wall */
  (function () {
    document.querySelectorAll('.gallery-filters').forEach(group => {
      const buttons = [...group.querySelectorAll('[data-filter]')];
      const target = group.nextElementSibling;
      if (!buttons.length || !target) return;
      const items = [...target.querySelectorAll('[data-category]')];
      buttons.forEach(btn => {
        btn.addEventListener('click', () => {
          const filter = btn.dataset.filter;
          buttons.forEach(b => b.classList.toggle('active', b === btn));
          items.forEach(item => {
            const show = filter === 'all' || item.dataset.category === filter;
            item.classList.toggle('is-hidden', !show);
          });
        });
      });
    });
  })();

  /* Gallery lightbox */
  (function () {
    const items = [...document.querySelectorAll('.gal-grid .gal-item')];
    const lb = document.getElementById('lightbox');
    if (!lb || !items.length) return;
    const media = document.getElementById('lbMedia');
    const cap = document.getElementById('lbCap');
    const btnClose = document.getElementById('lbClose');
    const btnPrev = document.getElementById('lbPrev');
    const btnNext = document.getElementById('lbNext');
    let idx = 0;

    function render(i) {
      idx = (i + items.length) % items.length;
      const it = items[idx];
      const img = it.querySelector('img');
      const ph = it.querySelector('.imgph');
      const capText = (it.querySelector('.cap') || {}).textContent || '';
      media.innerHTML = '';
      if (img) {
        const c = document.createElement('img');
        c.src = img.src;
        c.alt = img.alt || capText;
        media.appendChild(c);
      } else if (ph) {
        media.appendChild(ph.cloneNode(true));
      }
      cap.innerHTML = capText + '<span class="lb-count">' + (idx + 1) + ' / ' + items.length + '</span>';
    }
    function open(i) {
      render(i);
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
    function close() {
      lb.classList.remove('open');
      document.body.style.overflow = '';
    }

    items.forEach((it, i) => {
      it.style.cursor = 'zoom-in';
      it.addEventListener('click', () => open(i));
    });
    if (btnClose) btnClose.addEventListener('click', close);
    if (btnPrev) btnPrev.addEventListener('click', e => { e.stopPropagation(); render(idx - 1); });
    if (btnNext) btnNext.addEventListener('click', e => { e.stopPropagation(); render(idx + 1); });
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') render(idx - 1);
      else if (e.key === 'ArrowRight') render(idx + 1);
    });
  })();

  /* Team track manual drag/swipe scrolling with autoplay pause/resume */
  (function () {
    document.querySelectorAll('[data-team-track]').forEach(track => {
      let isDragging = false;
      let startX = 0;
      let startScroll = 0;
      let autoFrame = null;
      let autoResumeTimer = null;
      let autoDirection = 1;

      const pauseAuto = () => {
        if (autoFrame) {
          cancelAnimationFrame(autoFrame);
          autoFrame = null;
        }
        if (autoResumeTimer) {
          clearTimeout(autoResumeTimer);
          autoResumeTimer = null;
        }
      };

      const resumeAuto = () => {
        if (autoFrame || isDragging) return;
        if (autoResumeTimer) clearTimeout(autoResumeTimer);
        autoResumeTimer = setTimeout(() => {
          autoResumeTimer = null;
          startAuto();
        }, 1400);
      };

      const startAuto = () => {
        if (autoFrame || isDragging) return;
        const step = () => {
          const maxScroll = track.scrollWidth - track.clientWidth;
          if (maxScroll <= 0) {
            autoFrame = requestAnimationFrame(step);
            return;
          }
          track.scrollLeft += autoDirection * 0.45;
          if (track.scrollLeft <= 0) autoDirection = 1;
          else if (track.scrollLeft >= maxScroll) autoDirection = -1;
          autoFrame = requestAnimationFrame(step);
        };
        autoFrame = requestAnimationFrame(step);
      };

      track.addEventListener('pointerdown', (event) => {
        if (event.button !== 0) return;
        isDragging = true;
        pauseAuto();
        track.setPointerCapture(event.pointerId);
        startX = event.clientX;
        startScroll = track.scrollLeft;
        track.classList.add('dragging');
      });

      track.addEventListener('pointermove', (event) => {
        if (!isDragging) return;
        event.preventDefault();
        track.scrollLeft = startScroll - (event.clientX - startX);
      });

      const endDrag = () => {
        if (!isDragging) return;
        isDragging = false;
        track.classList.remove('dragging');
        resumeAuto();
      };

      track.addEventListener('pointerup', endDrag);
      track.addEventListener('pointercancel', endDrag);
      track.addEventListener('pointerleave', endDrag);
      track.addEventListener('dragstart', (event) => event.preventDefault());

      track.addEventListener('touchstart', pauseAuto, { passive: true });
      track.addEventListener('wheel', (event) => {
        if (Math.abs(event.deltaY) > 0 && !event.shiftKey) {
          event.preventDefault();
          pauseAuto();
          track.scrollLeft += event.deltaY;
          resumeAuto();
        }
      }, { passive: false });

      startAuto();
    });
  })();

  /* Scroll reveals */
  if (reduce) {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  }

  /* Animated story counters */
  const statCounters = document.querySelectorAll('.stat-number');
  if (statCounters.length) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const counterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.dataset.target || 0);
        const suffix = el.dataset.suffix || '';
        const prefix = el.dataset.prefix || '';
        const duration = reduceMotion ? 0 : 1200;
        const startTime = performance.now();

        const tick = (time) => {
          const progress = Math.min((time - startTime) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = Math.round(target * eased);
          el.textContent = `${prefix}${current}${suffix}`;

          if (progress < 1) {
            requestAnimationFrame(tick);
          } else {
            el.textContent = `${prefix}${target}${suffix}`;
            el.closest('.about-badge')?.classList.add('is-animated');
          }
        };

        if (!reduceMotion) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = `${prefix}${target}${suffix}`;
          el.closest('.about-badge')?.classList.add('is-animated');
        }

        observer.unobserve(el);
      });
    }, { threshold: 0.6 });

    statCounters.forEach(counter => counterObserver.observe(counter));
  }

  /* Hero parallax */
  if (!reduce) {
    const layer = document.getElementById('parallax');
    if (layer) {
      const items = [...layer.querySelectorAll('[data-depth]')];
      window.addEventListener('mousemove', e => {
        const cx = (e.clientX / window.innerWidth - .5);
        const cy = (e.clientY / window.innerHeight - .5);
        items.forEach(it => {
          const d = parseFloat(it.dataset.depth);
          it.style.transform = `translate(${cx * d * 60}px,${cy * d * 40}px)`;
        });
      });
    }
  }

  /* GSAP enhancements */
  if (HAS_GSAP && !reduce && document.querySelector('.hero')) {
    gsap.to('.cloud.c1', { x: 40, duration: 9, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    gsap.to('.cloud.c2', { x: -50, duration: 11, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    gsap.to('.cloud.c3', { x: 30, duration: 13, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    gsap.to('.bird', { y: -10, duration: 2, yoyo: true, repeat: -1, ease: 'sine.inOut', stagger: .3 });
    gsap.fromTo('#plane', { x: -100, y: 0, rotation: 8 }, { x: window.innerWidth + 150, y: -80, rotation: -6, duration: 14, repeat: -1, ease: 'none', delay: 2 });
    gsap.from('.hero-content h1', { y: 40, opacity: 0, duration: 1, ease: 'power3.out', delay: .2 });
    gsap.from('.hero-sub', { y: 30, opacity: 0, duration: 1, ease: 'power3.out', delay: .45 });
    gsap.from('.hero-intro', { y: 24, opacity: 0, duration: 1, ease: 'power3.out', delay: .6 });
    gsap.from('.hero-btns', { y: 24, opacity: 0, duration: 1, ease: 'power3.out', delay: .65 });
  }
});
