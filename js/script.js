// In-page navigation: scroll manually instead of relying on default anchor
  // navigation, which some embedded preview frames can misinterpret as a
  // top-level navigation.
  document.querySelectorAll('a[href^="#"]').forEach(function(link) {
    link.addEventListener('click', function(e) {
      const id = link.getAttribute('href').slice(1);
      const target = id ? document.getElementById(id) : null;
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  const revealEls = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  revealEls.forEach(el => io.observe(el));

  /* ---------------- Scroll-driven 3D flight, locked to real sections ---------------- */
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const jetWrap = document.getElementById('jetWrap');
  const jetShadow = document.getElementById('jetShadow');
  const flameA = document.getElementById('flameA');
  const flameB = document.getElementById('flameB');
  const runwayWrap = document.getElementById('runwayWrap');
  const skyLayer = document.getElementById('skyLayer');
  const airport = document.getElementById('airport');
  const gearGroup = document.getElementById('gearGroup');

  const sectionIds = ['top', 'about', 'skills', 'experience', 'projects', 'credentials', 'contact'];
  let starts = {};

  function measureSections() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    sectionIds.forEach(id => {
      const el = document.getElementById(id);
      starts[id] = el && max > 0 ? Math.min(1, el.offsetTop / max) : 0;
    });
    starts.end = 1;
  }

  function between(idA, idB, t) { return lerp(starts[idA], starts[idB], t); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  // Story: top(board+start) -> about(taxi) -> skills(takeoff) -> experience(climb into sky)
  // -> projects(cruise) -> credentials(turn back, descend) -> contact(flame out, land)
  function buildKeyframes() {
    return [
      { p: starts.top,                          x: 8,  y: 84, rot: 0,   scale: 0.60, runway: 1,    exhaust: 0.10, sky: 0,    gear: 1, dir: 1 },
      { p: between('top','about', 0.7),         x: 8,  y: 84, rot: 0,   scale: 0.60, runway: 1,    exhaust: 0.22, sky: 0,    gear: 1, dir: 1 },
      { p: starts.about,                        x: 16, y: 84, rot: 0,   scale: 0.63, runway: 1,    exhaust: 0.45, sky: 0,    gear: 1, dir: 1 },
      { p: between('about','skills', 0.75),     x: 46, y: 84, rot: 0,   scale: 0.70, runway: 1,    exhaust: 0.7,  sky: 0,    gear: 1, dir: 1 },
      { p: starts.skills,                       x: 68, y: 82, rot: -4,  scale: 0.74, runway: 0.7,  exhaust: 0.95, sky: 0.08, gear: 1, dir: 1 },
      { p: between('skills','experience', 0.45),x: 84, y: 62, rot: -20, scale: 0.66, runway: 0.1,  exhaust: 1,    sky: 0.5,  gear: 0.3, dir: 1 },
      { p: starts.experience,                   x: 86, y: 34, rot: -12, scale: 0.56, runway: 0,    exhaust: 0.7,  sky: 0.95, gear: 0, dir: 1 },
      { p: between('experience','projects', 0.6), x: 62, y: 18, rot: -2, scale: 0.48, runway: 0,   exhaust: 0.45, sky: 1,    gear: 0, dir: 1 },
      { p: starts.projects,                     x: 40, y: 16, rot: 2,   scale: 0.46, runway: 0,    exhaust: 0.4,  sky: 1,    gear: 0, dir: 1 },
      { p: between('projects','credentials', 0.5), x: 22, y: 20, rot: 6, scale: 0.48, runway: 0,   exhaust: 0.4,  sky: 0.9,  gear: 0, dir: -1 },
      { p: starts.credentials,                  x: 14, y: 34, rot: 9,   scale: 0.55, runway: 0,    exhaust: 0.35, sky: 0.6,  gear: 0.2, dir: -1 },
      { p: between('credentials','contact', 0.55), x: 9, y: 58, rot: 8, scale: 0.62, runway: 0.25, exhaust: 0.3,  sky: 0.2,  gear: 0.8, dir: -1 },
      { p: starts.contact,                      x: 7,  y: 78, rot: 3,   scale: 0.65, runway: 0.8,  exhaust: 0.18, sky: 0,    gear: 1, dir: -1 },
      { p: between('contact','end', 0.55),      x: 6,  y: 84, rot: 0,   scale: 0.62, runway: 1,    exhaust: 0,    sky: 0,    gear: 1, dir: -1 },
      { p: 1,                                   x: 6,  y: 84, rot: 0,   scale: 0.62, runway: 1,    exhaust: 0,    sky: 0,    gear: 1, dir: -1 },
    ];
  }

  let keyframes = [];

  function sample(progress) {
    let a = keyframes[0], b = keyframes[keyframes.length - 1];
    for (let i = 0; i < keyframes.length - 1; i++) {
      if (progress >= keyframes[i].p && progress <= keyframes[i + 1].p) {
        a = keyframes[i]; b = keyframes[i + 1]; break;
      }
    }
    const span = (b.p - a.p) || 1;
    const t = Math.min(1, Math.max(0, (progress - a.p) / span));
    return {
      x: lerp(a.x, b.x, t),
      y: lerp(a.y, b.y, t),
      rot: lerp(a.rot, b.rot, t),
      scale: lerp(a.scale, b.scale, t),
      runway: lerp(a.runway, b.runway, t),
      exhaust: lerp(a.exhaust, b.exhaust, t),
      sky: lerp(a.sky, b.sky, t),
      gear: lerp(a.gear, b.gear, t),
      dir: t < 0.5 ? a.dir : b.dir
    };
  }

  let ticking = false;
  function renderJet() {
    ticking = false;
    const doc = document.documentElement;
    const scrollTop = window.scrollY || doc.scrollTop;
    const max = doc.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(1, Math.max(0, scrollTop / max)) : 0;
    const s = sample(progress);

    const vw = window.innerWidth, vh = window.innerHeight;
    const px = (s.x / 100) * vw;
    const py = (s.y / 100) * vh;
    const bank = Math.sin(progress * Math.PI * 2) * (progress > starts.skills && progress < starts.credentials ? 6 : 0);

    jetWrap.style.transform =
      `translate3d(${px}px, ${py}px, 0) scale(${s.scale}) rotateZ(${s.rot}deg) rotateY(${bank}deg) scaleX(${s.dir})`;

    const flameLen = 0.5 + s.exhaust * 0.8;
    flameA.style.opacity = s.exhaust;
    flameB.style.opacity = s.exhaust;
    flameA.style.transform = `scaleX(${flameLen})`;
    flameB.style.transform = `scaleX(${flameLen})`;

    gearGroup.style.opacity = s.gear;
    gearGroup.style.transform = `translateY(${(1 - s.gear) * -14}px) scale(${0.85 + s.gear * 0.15})`;

    runwayWrap.style.opacity = s.runway;
    jetShadow.style.opacity = Math.max(0, s.runway * 0.9);
    airport.style.opacity = Math.max(0.15, s.runway);
    skyLayer.style.opacity = s.sky;
  }

  function onScroll() {
    if (!ticking) { window.requestAnimationFrame(renderJet); ticking = true; }
  }

  function onResize() {
    measureSections();
    keyframes = buildKeyframes();
    renderJet();
  }

  if (!reduceMotion) {
    measureSections();
    keyframes = buildKeyframes();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('load', onResize);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(onResize).catch(function(){});
    }
    if ('ResizeObserver' in window) {
      let roTimer = null;
      const ro = new ResizeObserver(function() {
        clearTimeout(roTimer);
        roTimer = setTimeout(onResize, 120);
      });
      ro.observe(document.body);
    }
    renderJet();
  } else {
    document.querySelector('.scene').style.display = 'none';
  }
