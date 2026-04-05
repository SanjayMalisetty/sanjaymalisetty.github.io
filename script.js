/* Safety net: if any JS error occurs, make all content visible immediately */
window.addEventListener('error', function() {
  document.querySelectorAll('.reveal').forEach(function(el) {
    el.classList.add('visible');
  });
});

/* Also show all reveals after 2s as a guaranteed fallback */
setTimeout(function() {
  document.querySelectorAll('.reveal').forEach(function(el) {
    el.classList.add('visible');
  });
}, 2000);

/* ============================================================
   Sanjay Malisetty — script.js
   Features: Theme toggle, Nav scroll, Mobile menu, Scroll reveal,
   Constellation canvas, Custom cursor, Typewriter, Skills radar,
   AI Chat assistant, Stat counter, Card tilt
   ============================================================ */

(function () {
  'use strict';

  /* ── THEME TOGGLE ─────────────────────────────────────────── */
  const root = document.documentElement;
  const themeToggle = document.querySelector('[data-theme-toggle]');
  let currentTheme = root.getAttribute('data-theme') || 'dark';
  root.setAttribute('data-theme', currentTheme);
  updateThemeIcon(currentTheme);

  themeToggle && themeToggle.addEventListener('click', () => {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', currentTheme);
    updateThemeIcon(currentTheme);
  });

  function updateThemeIcon(theme) {
    if (!themeToggle) return;
    themeToggle.innerHTML = theme === 'dark'
      ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>`
      : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
  }

  /* ── NAV SCROLL ───────────────────────────────────────────── */
  const nav = document.getElementById('nav');
  let lastScrollY = window.scrollY;
  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        nav.classList.toggle('nav--scrolled', scrollY > 20);
        nav.classList.toggle('nav--hidden', scrollY > lastScrollY && scrollY > 200);
        lastScrollY = scrollY;
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  /* ── MOBILE MENU ──────────────────────────────────────────── */
  const mobileMenuToggle = document.getElementById('mobileMenuToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  if (mobileMenuToggle && mobileMenu) {
    mobileMenuToggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      mobileMenuToggle.classList.toggle('open', isOpen);
      mobileMenuToggle.setAttribute('aria-expanded', isOpen);
    });
    mobileMenu.querySelectorAll('.nav__mobile-link').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        mobileMenuToggle.classList.remove('open');
      });
    });
  }

  /* ── SCROLL REVEAL ────────────────────────────────────────── */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  /* ── SMOOTH SCROLL ────────────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
    });
  });


  /* ── BUTTON CLICK HANDLERS — force open links correctly —————————─ */
  document.querySelectorAll('a[href]').forEach(function(a) {
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#')) return; // skip anchor links handled above

    a.addEventListener('click', function(e) {
      e.preventDefault();
      if (href.startsWith('mailto:') || href.startsWith('tel:')) {
        window.location.href = href;
      } else if (href.startsWith('http') || href.startsWith('//')) {
        window.open(href, '_blank', 'noopener,noreferrer');
      } else {
        // relative links like resume.pdf — use download attribute if present
        const dl = a.getAttribute('download');
        if (dl) {
          const link = document.createElement('a');
          link.href = href;
          link.download = dl;
          link.target = '_blank';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        } else {
          window.open(href, '_blank');
        }
      }
    });
  });

  /* ── CONSTELLATION CANVAS ─────────────────────────────────── */
  (function initConstellation() {
    const canvas = document.getElementById('constellation');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, particles = [], mouse = { x: -9999, y: -9999 };
    const COUNT = 90, CONNECT_DIST = 140, MOUSE_DIST = 180;

    function resize() {
      W = canvas.width = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
    }

    function randomParticle() {
      return {
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 1.5 + 0.5,
      };
    }

    function getAccentColor() {
      return getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim() || '#60a5fa';
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      const accent = getAccentColor();

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;

        // Mouse repulsion
        const mdx = p.x - mouse.x, mdy = p.y - mouse.y;
        const md = Math.sqrt(mdx * mdx + mdy * mdy);
        if (md < MOUSE_DIST) {
          const force = (MOUSE_DIST - md) / MOUSE_DIST * 0.6;
          p.vx += (mdx / md) * force;
          p.vy += (mdy / md) * force;
          // Clamp velocity
          const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
          if (speed > 3) { p.vx = (p.vx / speed) * 3; p.vy = (p.vy / speed) * 3; }
        }

        // Draw dot
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.globalAlpha = 0.5;
        ctx.fill();

        // Connect dots
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x, dy = p.y - q.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < CONNECT_DIST) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = accent;
            ctx.globalAlpha = (1 - dist / CONNECT_DIST) * 0.18;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(draw);
    }

    resize();
    for (let i = 0; i < COUNT; i++) particles.push(randomParticle());
    draw();

    window.addEventListener('resize', () => { resize(); }, { passive: true });
    window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    window.addEventListener('mouseleave', () => { mouse.x = -9999; mouse.y = -9999; });
  })();

  /* ── CUSTOM CURSOR ────────────────────────────────────────── */
  (function initCursor() {
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const dot = document.createElement('div');
    dot.className = 'cursor-dot';
    const ring = document.createElement('div');
    ring.className = 'cursor-ring';
    document.body.appendChild(dot);
    document.body.appendChild(ring);

    let mx = 0, my = 0, rx = 0, ry = 0;

    window.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });

    function animateCursor() {
      dot.style.transform = `translate(${mx}px, ${my}px)`;
      rx += (mx - rx) * 0.12;
      ry += (my - ry) * 0.12;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    document.querySelectorAll('a, button, [role="button"]').forEach(el => {
      el.addEventListener('mouseenter', () => ring.classList.add('cursor-ring--hover'));
      el.addEventListener('mouseleave', () => ring.classList.remove('cursor-ring--hover'));
    });
  })();

  /* ── TYPEWRITER HERO ──────────────────────────────────────── */
  (function initTypewriter() {
    const el = document.getElementById('typewriter');
    if (!el) return;
    const phrases = [
      'Systems & Intelligence.',
      'AI & ML Engineering.',
      'Performance at Scale.',
      'Building the Future.',
    ];
    let phraseIdx = 0, charIdx = 0, deleting = false;

    function type() {
      const phrase = phrases[phraseIdx];
      if (!deleting) {
        el.textContent = phrase.slice(0, ++charIdx);
        if (charIdx === phrase.length) {
          deleting = true;
          setTimeout(type, 1800);
          return;
        }
        setTimeout(type, 55);
      } else {
        el.textContent = phrase.slice(0, --charIdx);
        if (charIdx === 0) {
          deleting = false;
          phraseIdx = (phraseIdx + 1) % phrases.length;
          setTimeout(type, 300);
          return;
        }
        setTimeout(type, 30);
      }
    }
    type();
  })();

  /* ── SKILLS RADAR CHART ───────────────────────────────────── */
  (function initRadar() {
    const canvas = document.getElementById('skills-radar');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const skills = [
      { label: 'Python / C++', value: 0.95 },
      { label: 'AI / ML', value: 0.90 },
      { label: 'Systems', value: 0.85 },
      { label: 'LLM / Agents', value: 0.88 },
      { label: 'WebXR / 3D', value: 0.75 },
      { label: 'SQL / Data', value: 0.82 },
    ];

    let animProgress = 0;
    let animating = false;

    function drawRadar(progress) {
      const size = Math.min(canvas.width, canvas.height);
      const cx = canvas.width / 2, cy = canvas.height / 2;
      const radius = size * 0.38;
      const n = skills.length;
      const accent = getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim() || '#60a5fa';
      const textColor = getComputedStyle(document.documentElement).getPropertyValue('--color-text').trim() || '#e8e7e4';
      const mutedColor = getComputedStyle(document.documentElement).getPropertyValue('--color-border').trim() || '#2a2a30';

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Grid circles
      for (let r = 1; r <= 4; r++) {
        ctx.beginPath();
        for (let i = 0; i <= n; i++) {
          const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
          const x = cx + Math.cos(angle) * radius * (r / 4);
          const y = cy + Math.sin(angle) * radius * (r / 4);
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = mutedColor;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Axis lines
      for (let i = 0; i < n; i++) {
        const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
        ctx.strokeStyle = mutedColor;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Data polygon
      ctx.beginPath();
      skills.forEach((s, i) => {
        const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
        const r = radius * s.value * progress;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fillStyle = accent + '30';
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Dots on vertices
      skills.forEach((s, i) => {
        const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
        const r = radius * s.value * progress;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.fill();
      });

      // Labels
      skills.forEach((s, i) => {
        const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
        const labelR = radius + 32;
        const x = cx + Math.cos(angle) * labelR;
        const y = cy + Math.sin(angle) * labelR;
        ctx.font = `500 12px 'Satoshi', sans-serif`;
        ctx.fillStyle = textColor;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(s.label, x, y);
      });
    }

    function animate() {
      if (animProgress >= 1) { animProgress = 1; drawRadar(1); return; }
      animProgress += 0.02;
      drawRadar(animProgress);
      requestAnimationFrame(animate);
    }

    const radarObserver = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && !animating) {
        animating = true;
        animate();
      }
    }, { threshold: 0.3 });
    radarObserver.observe(canvas);

    // Resize
    function resizeRadar() {
      const parent = canvas.parentElement;
      canvas.width = parent.offsetWidth;
      canvas.height = parent.offsetWidth;
      if (animProgress >= 1) drawRadar(1);
    }
    resizeRadar();
    window.addEventListener('resize', resizeRadar, { passive: true });

    // Redraw on theme change
    const themeBtn = document.querySelector('[data-theme-toggle]');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        setTimeout(() => drawRadar(animProgress), 50);
      });
    }
  })();

  /* ── STAT COUNTER ─────────────────────────────────────────── */
  const statObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const text = el.textContent.trim();
      const match = text.match(/^([\d.]+)(.*)$/);
      if (!match) return;
      const target = parseFloat(match[1]), suffix = match[2];
      const isFloat = text.includes('.');
      const duration = 1200, startTime = performance.now();
      function tick(now) {
        const p = Math.min((now - startTime) / duration, 1);
        const ease = 1 - Math.pow(1 - p, 4);
        el.textContent = (isFloat ? (target * ease).toFixed(1) : Math.round(target * ease)) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      statObserver.unobserve(el);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.stat-card__num').forEach(el => statObserver.observe(el));

  /* ── CARD TILT ────────────────────────────────────────────── */
  if (window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.project-card, .stat-card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `translateY(-4px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

})();

/* ── TERMINAL EASTER EGG ──────────────────────────────────── */
(function initTerminal() {
  const overlay   = document.getElementById('terminal-overlay');
  const closeBtn  = document.getElementById('terminal-close');
  const input     = document.getElementById('terminal-input');
  const output    = document.getElementById('terminal-output');
  const hint      = document.getElementById('terminal-hint-btn');
  if (!overlay || !input || !output) return;

  let isOpen = false;
  let cmdHistory = [], histIdx = -1;

  const COMMANDS = {
    help: { run: () => [
      { cls: 'blue',   text: '╔══════════════════════════════════════╗' },
      { cls: 'blue',   text: '║       sanjay@portfolio — help        ║' },
      { cls: 'blue',   text: '╚══════════════════════════════════════╝' },
      { cls: 'blank' },
      { cls: 'green',  text: 'whoami          ·  who is this guy?' },
      { cls: 'green',  text: 'ls projects     ·  list all projects' },
      { cls: 'green',  text: 'cat resume.txt  ·  resume highlights' },
      { cls: 'green',  text: 'cat skills.txt  ·  tech stack' },
      { cls: 'green',  text: 'ssh google.com  ·  say hi to my future team' },
      { cls: 'green',  text: 'git log         ·  what have I shipped?' },
      { cls: 'green',  text: 'uname -a        ·  system info' },
      { cls: 'green',  text: 'chess           ·  my off-hours OS' },
      { cls: 'green',  text: 'echo <anything> ·  echo it back' },
      { cls: 'green',  text: 'clear           ·  clear terminal' },
      { cls: 'green',  text: 'exit            ·  close terminal' },
      { cls: 'blank' },
      { cls: 'muted',  text: 'Tip: press ↑ / ↓ to navigate history' },
    ]},
    whoami: { run: () => [
      { cls: 'accent', text: 'Sanjay Malisetty' },
      { cls: 'out',    text: 'CS @ UIUC  ·  GPA: 4.0/4.0' },
      { cls: 'out',    text: 'Incoming SWE Intern @ Google Search (Chicago, Summer 2026)' },
      { cls: 'out',    text: 'Technical Lead — Spatial AI, Disruption Lab @ Gies' },
      { cls: 'blank' },
      { cls: 'muted',  text: 'Building at the intersection of systems and intelligence.' },
    ]},
    'ls projects': { run: () => [
      { cls: 'blue',   text: 'drwxr-xr-x  PacketVision/' },
      { cls: 'out',    text: '            Network threat detection · 100k+ packets · 7 algorithms' },
      { cls: 'blank' },
      { cls: 'blue',   text: 'drwxr-xr-x  DevPal/' },
      { cls: 'out',    text: '            CLI snippet manager · SQLite · 200+ snippets' },
      { cls: 'blank' },
      { cls: 'blue',   text: 'drwxr-xr-x  spatial-ai-vr-cad/' },
      { cls: 'out',    text: '            LLM → parametric 3D geometry · Next.js + WebXR' },
      { cls: 'blank' },
      { cls: 'blue',   text: 'drwxr-xr-x  agentic-email-system/' },
      { cls: 'out',    text: '            LangGraph pipeline · OpenAI · AI trend digests' },
    ]},
    ls: { run: () => [
      { cls: 'blue',  text: 'about.txt    resume.pdf   projects/   skills.txt' },
      { cls: 'muted', text: '(try: ls projects)' },
    ]},
    'cat resume.txt': { run: () => [
      { cls: 'yellow', text: '━━━ EXPERIENCE ━━━━━━━━━━━━━━━━━━━━━━━━' },
      { cls: 'green',  text: '▸ Google           SWE Intern (Incoming)  May–Aug 2026' },
      { cls: 'out',    text: '  Search Performance Benchmarking · C++ / Java at scale' },
      { cls: 'green',  text: '▸ Disruption Lab   Technical Lead, Spatial AI  Jan 2026–' },
      { cls: 'out',    text: '  LLM-powered natural language → WebXR 3D CAD edits' },
      { cls: 'green',  text: '▸ FaceFrame        Founding ML Engineer  Jul 2025–Feb 2026' },
      { cls: 'out',    text: '  Fine-tuned GPT-3.5 · 77%→90% on 10k+ images' },
      { cls: 'green',  text: '▸ Reality AI Lab   AI Engineer Intern  Jul–Oct 2024' },
      { cls: 'out',    text: '  HuggingFace Transformers · RF + K-Means pipeline' },
      { cls: 'blank' },
      { cls: 'yellow', text: '━━━ EDUCATION ━━━━━━━━━━━━━━━━━━━━━━━━━' },
      { cls: 'out',    text: '  UIUC · B.S. CS · GPA 4.0 · Aug 2025 – Dec 2027' },
    ]},
    'cat skills.txt': { run: () => [
      { cls: 'yellow', text: 'LANGUAGES' },
      { cls: 'out',    text: '  Python  C/C++  Java  SQL  JavaScript  MIPS Assembly' },
      { cls: 'blank' },
      { cls: 'yellow', text: 'AI / ML' },
      { cls: 'out',    text: '  PyTorch  TensorFlow  HuggingFace  LangGraph  OpenAI API' },
      { cls: 'out',    text: '  OpenCV  MediaPipe  Scikit-learn' },
      { cls: 'blank' },
      { cls: 'yellow', text: 'TOOLS' },
      { cls: 'out',    text: '  Git  Docker  TravisCI  Unity  PostgreSQL  SQLite  Next.js' },
    ]},
    'ssh google.com': { run: () => [
      { cls: 'out',    text: 'Connecting to google.com...' },
      { cls: 'out',    text: 'SSH-2.0-OpenSSH_8.9' },
      { cls: 'blank' },
      { cls: 'green',  text: '  ██████╗  ██████╗  ██████╗  ██████╗ ██╗     ███████╗' },
      { cls: 'green',  text: '  ██╔════╝ ██╔═══██╗██╔═══██╗██╔════╝ ██║     ██╔════╝' },
      { cls: 'green',  text: '  ██║  ███╗██║   ██║██║   ██║██║  ███╗██║     █████╗  ' },
      { cls: 'green',  text: '  ██║   ██║██║   ██║██║   ██║██║   ██║██║     ██╔══╝  ' },
      { cls: 'green',  text: '  ╚██████╔╝╚██████╔╝╚██████╔╝╚██████╔╝███████╗███████╗' },
      { cls: 'green',  text: '   ╚═════╝  ╚═════╝  ╚═════╝  ╚═════╝ ╚══════╝╚══════╝' },
      { cls: 'blank' },
      { cls: 'accent', text: '  Welcome, Sanjay. Search Performance Benchmarking awaits.' },
      { cls: 'out',    text: '  Start date: May 2026  ·  Chicago, IL' },
      { cls: 'blank' },
      { cls: 'muted',  text: '  Connection closed. (Too early to log in.)' },
    ]},
    'git log': { run: () => [
      { cls: 'yellow', text: 'commit a3f9d12  (HEAD -> main)' },
      { cls: 'out',    text: 'Date:   Summer 2026' },
      { cls: 'out',    text: '    feat: survive Google internship and ship something fast' },
      { cls: 'blank' },
      { cls: 'yellow', text: 'commit 8bc1e45' },
      { cls: 'out',    text: 'Date:   Jan 2026 – Present' },
      { cls: 'out',    text: '    feat: LLM → WebXR 3D CAD interface @ Disruption Lab' },
      { cls: 'blank' },
      { cls: 'yellow', text: 'commit 2de7c98' },
      { cls: 'out',    text: 'Date:   Jul 2025 – Feb 2026' },
      { cls: 'out',    text: '    feat: fine-tune GPT-3.5 @ FaceFrame · 77%→90% accuracy' },
      { cls: 'blank' },
      { cls: 'yellow', text: 'commit 1c0ffee' },
      { cls: 'out',    text: 'Date:   Aug 2025' },
      { cls: 'out',    text: '    chore: enroll UIUC CS · set GPA target = 4.0' },
      { cls: 'muted',  text: '    (target achieved ✓)' },
    ]},
    'uname -a': { run: () => [
      { cls: 'out', text: 'SanjayOS 4.0-release UIUC-x86_64 2025-Present' },
      { cls: 'out', text: 'CPU: Brain (overclocked on caffeine)' },
      { cls: 'out', text: 'RAM: Enough to memorize MIPS instruction sets' },
      { cls: 'out', text: 'KERNEL: curiosity-6.2.0-stable · UPTIME: 20 years' },
    ]},
    chess: { run: () => [
      { cls: 'out',    text: 'Loading chess engine...' },
      { cls: 'blank' },
      { cls: 'out',    text: '  ♜ ♞ ♝ ♛ ♚ ♝ ♞ ♜' },
      { cls: 'out',    text: '  ♟ ♟ ♟ ♟ ♟ ♟ ♟ ♟' },
      { cls: 'muted',  text: '  · · · · · · · ·' },
      { cls: 'muted',  text: '  · · · · · · · ·' },
      { cls: 'muted',  text: '  · · · · · · · ·' },
      { cls: 'muted',  text: '  · · · · · · · ·' },
      { cls: 'out',    text: '  ♙ ♙ ♙ ♙ ♙ ♙ ♙ ♙' },
      { cls: 'out',    text: '  ♖ ♘ ♗ ♕ ♔ ♗ ♘ ♖' },
      { cls: 'blank' },
      { cls: 'accent', text: '  Your move. (This is how I unwind.)' },
    ]},
    clear: { run: () => null },
    exit:  { run: () => null },
  };

  function openTerminal() {
    if (isOpen) return;
    isOpen = true;
    overlay.classList.add('terminal--open');
    overlay.setAttribute('aria-hidden', 'false');
    setTimeout(() => input.focus(), 250);
    if (output.children.length === 0) printWelcome();
  }

  function closeTerminal() {
    isOpen = false;
    overlay.classList.remove('terminal--open');
    overlay.setAttribute('aria-hidden', 'true');
  }

  function printWelcome() {
    printLines([
      { cls: 'green',  text: '  ___  __ _ _ __  _  __ _ _   _' },
      { cls: 'green',  text: ' / __|/ _` | \'_ \\| |/ _` | | | |' },
      { cls: 'green',  text: ' \\__ \\ (_| | | | | | (_| | |_| |' },
      { cls: 'green',  text: ' |___/\\__,_|_| |_| |\\__,_|\\__, |' },
      { cls: 'green',  text: '                 _/ |       __/ |' },
      { cls: 'green',  text: '                |__/       |___/ ' },
      { cls: 'blank' },
      { cls: 'accent', text: ' Welcome to Sanjay\'s portfolio terminal.' },
      { cls: 'out',    text: ' Type "help" to see available commands.' },
      { cls: 'blank' },
    ]);
  }

  function printLines(lines) {
    lines.forEach(l => {
      const el = document.createElement('div');
      el.className = `terminal__line terminal__line--${l.cls}`;
      if (l.cls !== 'blank') el.textContent = l.text;
      output.appendChild(el);
    });
    document.getElementById('terminal-body').scrollTop = 99999;
  }

  function printCmd(cmd) {
    const el = document.createElement('div');
    el.className = 'terminal__line terminal__line--cmd';
    el.textContent = 'sanjay@portfolio:~$ ' + cmd;
    output.appendChild(el);
  }

  function runCommand(raw) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    cmdHistory.unshift(raw);
    histIdx = -1;
    printCmd(raw);
    if (cmd === 'clear') { output.innerHTML = ''; return; }
    if (cmd === 'exit') {
      printLines([{ cls: 'out', text: 'Closing terminal... bye!' }]);
      setTimeout(closeTerminal, 600);
      return;
    }
    if (cmd.startsWith('echo ')) { printLines([{ cls: 'out', text: raw.slice(5) }]); return; }
    const match = Object.keys(COMMANDS).find(k => cmd === k.toLowerCase());
    if (match) { const r = COMMANDS[match].run(); if (r) printLines(r); return; }
    printLines([
      { cls: 'red',   text: 'bash: ' + raw + ': command not found' },
      { cls: 'muted', text: 'Type "help" for available commands.' },
    ]);
  }

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') { const v = input.value; input.value = ''; runCommand(v); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (histIdx < cmdHistory.length - 1) { histIdx++; input.value = cmdHistory[histIdx]; } }
    else if (e.key === 'ArrowDown') { e.preventDefault(); if (histIdx > 0) { histIdx--; input.value = cmdHistory[histIdx]; } else { histIdx = -1; input.value = ''; } }
  });

  // ── TRIGGERS ─────────────────────────────────────────────
  // 1. Backtick key (works when site is opened directly, not in iframe)
  document.addEventListener('keydown', e => {
    if (e.key === '`' && !e.ctrlKey && !e.metaKey) {
      const tag = document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      e.preventDefault();
      isOpen ? closeTerminal() : openTerminal();
    }
    if (e.key === 'Escape' && isOpen) closeTerminal();
  });

  // 2. Click the hint text to open (works everywhere including iframes)
  if (hint) {
    hint.style.cursor = 'pointer';
    hint.addEventListener('click', () => isOpen ? closeTerminal() : openTerminal());
  }

  // 3. Close button & click outside
  closeBtn && closeBtn.addEventListener('click', closeTerminal);
  overlay.addEventListener('click', e => { if (e.target === overlay) closeTerminal(); });

})();
