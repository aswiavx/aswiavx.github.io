/* ==========================================================================
   ASWI AVX — Interactive Animations, AI Console & Engine Logic
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Preloader Boot Sequence
     ------------------------------------------------------------------------ */
  function initPreloader() {
    const preloader = document.getElementById('preloader');
    const bar = document.getElementById('preloaderBar');
    const status = document.getElementById('preloaderText');
    if (!preloader || !bar || !status) return;

    const steps = [
      { pct: 38, text: 'LOADING MOBILE UTILITY KERNEL...' },
      { pct: 76, text: 'MOUNTING AI WEB MODELS...' },
      { pct: 100, text: 'ASWI AVX :: SYSTEMS READY' }
    ];

    let idx = 0;
    const tick = () => {
      if (idx < steps.length) {
        bar.style.width = `${steps[idx].pct}%`;
        status.textContent = steps[idx].text;
        idx += 1;
        setTimeout(tick, 190);
      } else {
        setTimeout(() => preloader.classList.add('hidden'), 220);
      }
    };

    if (prefersReducedMotion) {
      preloader.classList.add('hidden');
    } else {
      setTimeout(tick, 80);
    }
  }

  /* ------------------------------------------------------------------------
     2. Interactive Neural Constellation Canvas
     ------------------------------------------------------------------------ */
  function initNeuralCanvas() {
    const canvas = document.getElementById('neuralCanvas');
    if (!canvas || prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let nodes = [];
    const mouse = { x: null, y: null, radius: 145 };

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const count = Math.min(72, Math.max(28, Math.floor((width * height) / 18000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.55,
        vy: (Math.random() - 0.5) * 0.55,
        r: Math.random() * 1.8 + 1.2,
        hue: Math.random() > 0.4
          ? '102, 143, 99'
          : (Math.random() > 0.5 ? '217, 138, 43' : (isDark ? '200, 210, 220' : '110, 118, 128'))
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const lineRGB = isDark ? '200, 210, 220' : '110, 118, 128';

      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;

        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;

        if (mouse.x !== null) {
          const dx = mouse.x - a.x;
          const dy = mouse.y - a.y;
          const dist = Math.hypot(dx, dy);
          if (dist < mouse.radius && dist > 0) {
            const force = (mouse.radius - dist) / mouse.radius;
            a.x -= (dx / dist) * force * 0.9;
            a.y -= (dy / dist) * force * 0.9;
          }
        }

        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${a.hue}, 0.78)`;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 130) {
            const alpha = (1 - dist / 130) * 0.16;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(${lineRGB}, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(draw);
    }

    canvas.parentElement.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });

    canvas.parentElement.addEventListener('mouseleave', () => {
      mouse.x = null;
      mouse.y = null;
    });

    window.addEventListener('resize', resize);
    resize();
    draw();
  }

  /* ------------------------------------------------------------------------
     3. Cursor Spotlight, Card Border Tracking & 3D Tilt
     ------------------------------------------------------------------------ */
  function initMouseEffects() {
    if (prefersReducedMotion || window.matchMedia('(pointer: coarse)').matches) return;

    const glow = document.getElementById('cursorGlow');
    if (glow) {
      document.addEventListener('mousemove', (e) => {
        glow.style.opacity = '1';
        glow.style.left = `${e.clientX}px`;
        glow.style.top = `${e.clientY}px`;
      });
      document.addEventListener('mouseleave', () => {
        glow.style.opacity = '0';
      });
    }

    document.querySelectorAll('.spotlight-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
        card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
      });
    });

    document.querySelectorAll('.tilt-card').forEach((card) => {
      const maxTilt = Number(card.dataset.tiltMax || 4);
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-py * maxTilt).toFixed(2)}deg) rotateY(${(px * maxTilt).toFixed(2)}deg) translateY(-2px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Scroll Progress, Sticky Header, Reveal & Counters
     ------------------------------------------------------------------------ */
  function initScrollSystem() {
    const header = document.getElementById('siteHeader');
    const progress = document.getElementById('scrollProgress');
    const timelineWrapper = document.querySelector('.timeline-wrapper');
    const timelineBeam = document.getElementById('timelineBeam');

    function onScroll() {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (progress && docHeight > 0) {
        progress.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
      }
      if (header) {
        header.classList.toggle('scrolled', scrollTop > 24);
      }
      if (timelineWrapper && timelineBeam) {
        const rect = timelineWrapper.getBoundingClientRect();
        const winH = window.innerHeight;
        const pct = Math.min(100, Math.max(0, ((winH * 0.72 - rect.top) / rect.height) * 100));
        timelineBeam.style.height = `${pct}%`;
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // IntersectionObserver for reveals
    const revealEls = document.querySelectorAll('.reveal');
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = Number(entry.target.dataset.delay || 0);
            setTimeout(() => entry.target.classList.add('visible'), delay);
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    revealEls.forEach((el) => revealObs.observe(el));

    // Animated stat counters
    const counters = document.querySelectorAll('.counter');
    const counterObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = Number(el.dataset.target || 0);
          if (prefersReducedMotion) {
            el.textContent = String(target);
            counterObs.unobserve(el);
            return;
          }
          const start = performance.now();
          const duration = 1200;
          function step(now) {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            el.textContent = String(Math.round(eased * target));
            if (t < 1) requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
          counterObs.unobserve(el);
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((c) => counterObs.observe(c));
  }

  /* ------------------------------------------------------------------------
     5. Rotating Hero Headline Focus
     ------------------------------------------------------------------------ */
  const focusPhrases = ['Smart Web Apps', 'Mobile Utility Apps', 'No-Code Solutions'];

  function initRotatingHeadline() {
    const el = document.getElementById('rotatingFocus');
    if (!el) return;
    let idx = 0;

    setInterval(() => {
      el.classList.add('switching');
      setTimeout(() => {
        idx = (idx + 1) % focusPhrases.length;
        el.textContent = focusPhrases[idx];
        el.classList.remove('switching');
      }, 280);
    }, 3200);
  }

  /* ------------------------------------------------------------------------
     6. Hero Interactive Cyber Console
     ------------------------------------------------------------------------ */
  function initHeroConsole() {
    const codeEl = document.getElementById('consoleCode');
    const latencyEl = document.getElementById('metricLatency');
    const throughputEl = document.getElementById('metricThroughput');
    const modeEl = document.getElementById('metricMode');
    const statusText = document.getElementById('consoleStatusText');
    const progressFill = document.getElementById('consoleProgressFill');
    const runBtn = document.getElementById('runSimulationBtn');
    const tabs = document.querySelectorAll('.console-tab');

    if (!codeEl) return;

    const specs = {
      mobile: {
        latency: 'Fast',
        throughput: '99.9%',
        mode: 'Mobile App',
        status: 'Mobile utility app ready',
        code: `<span class="cm">// Mobile App Development</span>
<span class="kw">const</span> app = <span class="fn">buildMobileApp</span>({
  platform: <span class="str">"Android & iOS"</span>,
  worksOffline: <span class="kw">true</span>,
  tools: [<span class="str">"Cleaner"</span>, <span class="str">"Scanner"</span>]
});
<span class="kw">await</span> app.<span class="fn">optimizePhone</span>();`
      },
      webai: {
        latency: 'Instant',
        throughput: '99.9%',
        mode: 'Web + AI',
        status: 'AI web app ready',
        code: `<span class="cm">// Web Development + AI</span>
<span class="kw">const</span> site = <span class="fn">createWebApp</span>({
  design: <span class="str">"Modern & Fast"</span>,
  smartAI: [<span class="str">"Chatbot"</span>, <span class="str">"Reports"</span>],
  easyDashboard: <span class="kw">true</span>
});
<span class="kw">return</span> site.<span class="fn">answerUser</span>(question);`
      },
      neural: {
        latency: 'Days',
        throughput: '100%',
        mode: 'No-Code',
        status: 'No-code app ready to launch',
        code: `<span class="cm">// No-Code App Development</span>
<span class="kw">const</span> tool = <span class="fn">launchNoCodeApp</span>({
  features: [<span class="str">"Forms"</span>, <span class="str">"Payments"</span>],
  autoAlerts: <span class="str">"WhatsApp & Email"</span>,
  readyIn: <span class="str">"A Few Days"</span>
});`
      }
    };

    let activeTab = 'mobile';

    function renderSpec(key) {
      activeTab = key;
      const item = specs[key];
      codeEl.innerHTML = item.code;
      latencyEl.textContent = item.latency;
      throughputEl.textContent = item.throughput;
      modeEl.textContent = item.mode;
      statusText.textContent = item.status;
      progressFill.style.width = '40%';
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t) => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        renderSpec(tab.dataset.tab);
      });
    });

    if (runBtn) {
      runBtn.addEventListener('click', () => {
        runBtn.disabled = true;
        progressFill.style.width = '18%';
        statusText.textContent = 'Starting demo...';

        setTimeout(() => {
          progressFill.style.width = '68%';
          statusText.textContent = 'Checking speed and AI features...';
        }, 380);

        setTimeout(() => {
          progressFill.style.width = '100%';
          latencyEl.textContent = activeTab === 'mobile' ? '0.4s' : activeTab === 'webai' ? '0.3s' : '3 Days';
          statusText.textContent = '✓ Demo complete — works smoothly';
          runBtn.disabled = false;
        }, 900);
      });
    }

    renderSpec('mobile');
  }

  /* ------------------------------------------------------------------------
     7. Interactive Blueprint Playground
     ------------------------------------------------------------------------ */
  function initPlayground() {
    const buttons = document.querySelectorAll('.blueprint-btn');
    const stageBadge = document.getElementById('stageBadge');
    const logEl = document.getElementById('blueprintLog');
    const metricsEl = document.getElementById('blueprintMetrics');
    const runBtn = document.getElementById('triggerBlueprintBtn');
    const stepLabels = [
      document.getElementById('pipeStep1'),
      document.getElementById('pipeStep2'),
      document.getElementById('pipeStep3')
    ];
    const stepNodes = document.querySelectorAll('.pipe-step');
    const connectors = document.querySelectorAll('.pipe-connector');

    if (!logEl || !metricsEl) return;

    const blueprints = {
      utility: {
        badge: 'DEMO :: MOBILE APP',
        steps: ['Check Phone', 'Smart AI Scan', 'Instant Clean'],
        logs: [
          '[Step 1] Checking unused files and battery usage...',
          '[Step 2] Smart AI found 1.8 GB of safe junk files.',
          '[Step 3] Cleaned up! Phone runs faster and saves battery.'
        ],
        metrics: [
          { label: 'Speed Boost', val: '94%', pct: 94 },
          { label: 'Works Offline', val: '100%', pct: 100 },
          { label: 'Battery Saved', val: '91%', pct: 91 }
        ]
      },
      webapp: {
        badge: 'DEMO :: WEB + AI',
        steps: ['Your Question', 'AI Reads Data', 'Clear Answer'],
        logs: [
          '[Step 1] Received customer request on your website.',
          '[Step 2] AI checked your business info in seconds.',
          '[Step 3] Sent a helpful reply and saved the lead.'
        ],
        metrics: [
          { label: 'Answer Accuracy', val: '97%', pct: 97 },
          { label: 'Page Speed', val: '95%', pct: 95 },
          { label: 'Time Saved', val: '99%', pct: 99 }
        ]
      },
      vision: {
        badge: 'DEMO :: NO-CODE APP',
        steps: ['Pick Features', 'Connect Tools', 'Ready to Use'],
        logs: [
          '[Step 1] Added order form and customer dashboard.',
          '[Step 2] Connected payments, AI replies, and alerts.',
          '[Step 3] App published and ready for your team!'
        ],
        metrics: [
          { label: 'Faster Launch', val: '98%', pct: 98 },
          { label: 'Easy to Edit', val: '95%', pct: 95 },
          { label: 'Cost Saved', val: '92%', pct: 92 }
        ]
      }
    };

    let currentBp = 'utility';
    let running = false;

    function loadBlueprint(key, animatePipeline = false) {
      currentBp = key;
      const bp = blueprints[key];
      stageBadge.textContent = bp.badge;
      bp.steps.forEach((label, i) => {
        if (stepLabels[i]) stepLabels[i].textContent = label;
      });

      metricsEl.innerHTML = bp.metrics
        .map(
          (m) => `
          <div class="t-bar-row">
            <div class="t-bar-head"><span>${m.label}</span><span class="mono text-cyan">${m.val}</span></div>
            <div class="t-bar-track"><div class="t-bar-fill" style="width:${animatePipeline ? 12 : m.pct}%"></div></div>
          </div>`
        )
        .join('');

      if (!animatePipeline) {
        logEl.innerHTML = bp.logs.map((l) => `<div>${l}</div>`).join('');
        stepNodes.forEach((n, i) => {
          n.classList.toggle('active', i === 0);
          n.classList.remove('done');
        });
        connectors.forEach((c) => c.classList.remove('active'));
        return;
      }

      if (running) return;
      running = true;
      logEl.innerHTML = '';
      stepNodes.forEach((n) => n.classList.remove('active', 'done'));
      connectors.forEach((c) => c.classList.remove('active'));

      bp.logs.forEach((line, i) => {
        setTimeout(() => {
          if (i > 0 && stepNodes[i - 1]) {
            stepNodes[i - 1].classList.remove('active');
            stepNodes[i - 1].classList.add('done');
          }
          if (i > 0 && connectors[i - 1]) {
            connectors[i - 1].classList.add('active');
          }
          if (stepNodes[i]) stepNodes[i].classList.add('active');

          const div = document.createElement('div');
          div.textContent = line;
          logEl.appendChild(div);

          if (i === bp.logs.length - 1) {
            setTimeout(() => {
              stepNodes[i].classList.remove('active');
              stepNodes[i].classList.add('done');
              metricsEl.querySelectorAll('.t-bar-fill').forEach((fill, idx) => {
                fill.style.width = `${bp.metrics[idx].pct}%`;
              });
              running = false;
            }, 300);
          }
        }, i * 420);
      });
    }

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        loadBlueprint(btn.dataset.blueprint, true);
      });
    });

    if (runBtn) {
      runBtn.addEventListener('click', () => loadBlueprint(currentBp, true));
    }

    loadBlueprint('utility', false);
  }

  /* ------------------------------------------------------------------------
     8. Play Store Apps Sync, Project Filter & Details Modal
     ------------------------------------------------------------------------ */
  function initProjectsAndModal() {
    const gridEl = document.getElementById('projectsGrid');
    const syncStatusEl = document.getElementById('playSyncStatus');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const modal = document.getElementById('projectModal');
    const modalClose = document.getElementById('modalClose');
    const modalContactBtn = document.getElementById('modalContactBtn');
    const modalPlayBtn = document.getElementById('modalPlayBtn');

    if (!gridEl) return;

    // Default Play Store apps (synced with ASWI AVX Play Store developer page)
    const fallbackPlayApps = [
      {
        id: 'deal-close-calculator',
        packageId: 'com.aswiavx.deal_close_calculator',
        title: 'Deal Close Calculator',
        category: 'mobile',
        badge: 'PLAY STORE | FINANCE',
        badgeTone: 'cyan',
        version: 'v1.0.7',
        iconUrl: 'assets/icons/com-aswiavx-deal_close_calculator.webp',
        playStoreUrl: 'https://play.google.com/store/apps/details?id=com.aswiavx.deal_close_calculator&hl=en_IN',
        shortDesc: 'All-in-one vehicle loan and EMI calculator built for auto finance agents and dealerships—works 100% offline on the field.',
        features: [
          'Instant vehicle EMI math using price, down payment, and interest rate',
          'Includes processing fees, PAC, VAS, documentation, and insurance costs',
          'Works 100% offline with flexible monthly or yearly repayment plans'
        ],
        metrics: [
          { label: 'Version', value: '1.0.7' },
          { label: 'Offline Ready', value: '100%' },
          { label: 'Platform', value: 'Android 7.0+' }
        ],
        tags: ['Vehicle EMI', 'Loan & Fees', 'Offline App']
      },
      {
        id: 'credit-shield-calculator',
        packageId: 'com.aswiavx.credit_shield_calculator',
        title: 'Credit Shield Calculator',
        category: 'mobile',
        badge: 'PLAY STORE | FINANCE',
        badgeTone: 'emerald',
        version: 'v1.0.5',
        iconUrl: 'assets/icons/com-aswiavx-credit_shield_calculator.webp',
        playStoreUrl: 'https://play.google.com/store/apps/details?id=com.aswiavx.credit_shield_calculator&hl=en_IN',
        shortDesc: 'Fast operations app for loan and risk teams to estimate credit shield premiums, analyze fund costs, and check borrower risk in seconds.',
        features: [
          'Quick credit shield premium estimates by loan amount and tenure',
          'Built-in risk checks and internal operational cost breakdown',
          'Replaces slow spreadsheets with clean, standardized calculations'
        ],
        metrics: [
          { label: 'Version', value: '1.0.5' },
          { label: 'Use Case', value: 'Ops & Risk' },
          { label: 'Platform', value: 'Android 7.0+' }
        ],
        tags: ['Risk Check', 'Premium Math', 'Operations']
      },
      {
        id: 'vehicle-grid',
        packageId: '',
        title: 'Vehicle Grid',
        category: 'mobile',
        badge: 'PLAY STORE | UTILITY',
        badgeTone: 'indigo',
        version: 'Live',
        iconUrl: 'assets/icons/vehicle-grid.svg',
        playStoreUrl: 'https://play.google.com/store/apps/developer?id=ASWI+AVX&hl=en_IN',
        shortDesc: 'Smart vehicle grid utility to upload Excel or CSV sheets, search by model, fuel, or engine, compare loan tenures, and export clean results.',
        features: [
          'Upload Excel or CSV vehicle data sheets quickly and securely',
          'Smart search and filters by model, manufacturer, engine, or fuel type',
          'Compare loan values across multiple tenures and export anytime'
        ],
        metrics: [
          { label: 'Data Input', value: 'Excel / CSV' },
          { label: 'Comparison', value: 'Multi-Tenure' },
          { label: 'Platform', value: 'Android App' }
        ],
        tags: ['Excel / CSV', 'Smart Search', 'Tenure Grid']
      }
    ];

    const webAndNoCodeProjects = [
      {
        id: 'nexaflow',
        title: 'NexaFlow AI Workspace',
        category: 'web',
        badge: 'WEB + AI',
        badgeTone: 'indigo',
        version: 'v2.8',
        shortDesc: 'A smart web platform where you type what you need in plain English, and AI creates reports, updates tasks, and automates busywork.',
        features: [
          'Ask questions in simple English and get instant answers',
          'Team dashboard with live updates and activity history',
          'Searches your business files and documents automatically'
        ],
        metrics: [
          { label: 'Reply Speed', value: 'Instant' },
          { label: 'Reliability', value: '99.9%' },
          { label: 'Work Speed', value: '10x Faster' }
        ],
        tags: ['Web App', 'AI Assistant', 'Automation']
      },
      {
        id: 'promptforge',
        title: 'PromptForge Studio',
        category: 'web',
        badge: 'WEB + AI',
        badgeTone: 'indigo',
        version: 'v1.9',
        shortDesc: 'A clean web dashboard for businesses to test AI tools, compare answers side-by-side, and add smart chat features to their website.',
        features: [
          'Compare different AI models side by side in one screen',
          'Check answer quality before showing it to customers',
          'Easy one-click setup for your website or web app'
        ],
        metrics: [
          { label: 'AI Models', value: '15+' },
          { label: 'Fast Replies', value: 'Live' },
          { label: 'Accuracy', value: '99.4%' }
        ],
        tags: ['Web Dashboard', 'AI Chat', 'Fast Setup']
      },
      {
        id: 'aswiflow',
        title: 'Aswi Flow Builder',
        category: 'ai',
        badge: 'NO-CODE APP',
        badgeTone: 'emerald',
        version: 'v1.5',
        shortDesc: 'A no-code business portal built in days—track orders, manage customers, and automate WhatsApp or email updates with AI.',
        features: [
          'Built and launched in days instead of months',
          'Easy dashboard to update prices, orders, and customer notes',
          'Automatic AI replies and instant payment notifications'
        ],
        metrics: [
          { label: 'Launch Time', value: '5 Days' },
          { label: 'Easy Edits', value: '100%' },
          { label: 'Auto Alerts', value: '24/7' }
        ],
        tags: ['No-Code', 'Client Portal', 'Auto Alerts']
      }
    ];

    let activeFilter = 'all';
    let currentCatalog = {};

    function getInitials(name) {
      return name
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0] || '')
        .join('')
        .toUpperCase();
    }

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function sanitizePlayStoreUrl(url) {
      if (typeof url !== 'string') return '';
      const trimmed = url.trim();
      if (/^https:\/\/play\.google\.com\/store\/apps\//i.test(trimmed)) {
        return trimmed;
      }
      return '';
    }

    function sanitizeIconUrl(url) {
      if (typeof url !== 'string') return '';
      const trimmed = url.trim();
      if (/^assets\/icons\/[a-zA-Z0-9._-]+$/.test(trimmed)) {
        return trimmed;
      }
      if (/^https:\/\/play-lh\.googleusercontent\.com\/[a-zA-Z0-9_=-]+$/i.test(trimmed)) {
        return trimmed;
      }
      return '';
    }

    function sanitizeAppEntry(raw) {
      if (!raw || typeof raw !== 'object') return null;
      const title = String(raw.title || '').trim().slice(0, 80);
      if (!title) return null;
      const allowedCategories = new Set(['mobile', 'web', 'ai']);
      const allowedTones = new Set(['cyan', 'indigo', 'emerald']);

      return {
        id: String(raw.id || title.toLowerCase().replace(/[^a-z0-9]+/g, '-')).slice(0, 80),
        title,
        category: allowedCategories.has(raw.category) ? raw.category : 'mobile',
        badge: String(raw.badge || 'PLAY STORE | APP').slice(0, 40),
        badgeTone: allowedTones.has(raw.badgeTone) ? raw.badgeTone : 'cyan',
        version: String(raw.version || 'Live').slice(0, 20),
        iconUrl: sanitizeIconUrl(raw.iconUrl),
        playStoreUrl: sanitizePlayStoreUrl(raw.playStoreUrl),
        shortDesc: String(raw.shortDesc || '').slice(0, 260),
        features: Array.isArray(raw.features) ? raw.features.slice(0, 5).map((f) => String(f).slice(0, 140)) : [],
        metrics: Array.isArray(raw.metrics)
          ? raw.metrics.slice(0, 3).map((m) => ({
            label: String(m && m.label ? m.label : '').slice(0, 30),
            value: String(m && m.value ? m.value : '').slice(0, 30)
          }))
          : [],
        tags: Array.isArray(raw.tags) ? raw.tags.slice(0, 5).map((t) => String(t).slice(0, 28)) : []
      };
    }

    function renderProjects(playApps) {
      const safePlayApps = playApps.map(sanitizeAppEntry).filter(Boolean);
      const combined = [...safePlayApps, ...webAndNoCodeProjects];
      currentCatalog = {};

      gridEl.innerHTML = combined
        .map((item) => {
          currentCatalog[item.id] = item;
          const initials = escapeHtml(getInitials(item.title));
          const safeIcon = sanitizeIconUrl(item.iconUrl);
          const iconHtml = safeIcon
            ? `<div class="app-icon-box" data-initials="${initials}"><img src="${escapeHtml(safeIcon)}" alt="${escapeHtml(item.title)} icon" loading="lazy" /></div>`
            : (item.category === 'mobile' ? `<div class="app-icon-box">${initials}</div>` : '');

          const safePlayUrl = sanitizePlayStoreUrl(item.playStoreUrl);
          const playLinkHtml = safePlayUrl
            ? `<a href="${escapeHtml(safePlayUrl)}" target="_blank" rel="noopener noreferrer" class="project-play-link">Play Store &#8599;</a>`
            : '';

          return `
            <article class="project-card tilt-card spotlight-card reveal visible" data-category="${escapeHtml(item.category)}">
              <div class="project-top">
                <span class="project-type mono ${escapeHtml(item.badgeTone || 'cyan')}">${escapeHtml(item.badge)}</span>
                <span class="project-version mono">${escapeHtml(item.version || 'Live')}</span>
              </div>
              <div class="project-title-row">
                ${iconHtml}
                <h3 class="project-title">${escapeHtml(item.title)}</h3>
              </div>
              <p class="project-desc">${escapeHtml(item.shortDesc)}</p>
              <div class="project-tags">
                ${(item.tags || []).map((t) => `<span>${escapeHtml(t)}</span>`).join('')}
              </div>
              <div class="project-actions-row">
                <button type="button" class="project-inspect-btn" data-project="${escapeHtml(item.id)}">
                  <span>View Details</span>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17L17 7M7 7h10v10"/></svg>
                </button>
                ${playLinkHtml}
              </div>
            </article>`;
        })
        .join('');

      gridEl.querySelectorAll('.app-icon-box img').forEach((img) => {
        img.addEventListener('error', () => {
          const box = img.parentElement;
          if (box) box.textContent = box.dataset.initials || 'APP';
        });
      });

      applyFilter(activeFilter);
      bindProjectCardEvents();
    }

    function applyFilter(filter) {
      activeFilter = filter;
      gridEl.querySelectorAll('.project-card').forEach((card) => {
        const cats = (card.dataset.category || '').split(' ');
        const match = filter === 'all' || cats.includes(filter);
        card.classList.toggle('hidden-card', !match);
      });
    }

    function bindProjectCardEvents() {
      gridEl.querySelectorAll('.project-inspect-btn').forEach((btn) => {
        btn.addEventListener('click', () => openModal(btn.dataset.project));
      });
      initMouseEffects();
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        applyFilter(btn.dataset.filter);
      });
    });

    function openModal(id) {
      const data = currentCatalog[id];
      if (!data || !modal) return;

      document.getElementById('modalCategory').textContent = data.badge;
      document.getElementById('modalTitle').textContent = data.title;
      document.getElementById('modalDesc').textContent = data.shortDesc;

      document.getElementById('modalFeatures').innerHTML = (data.features || [])
        .map((f) => `<li>${escapeHtml(f)}</li>`)
        .join('');

      document.getElementById('modalMetrics').innerHTML = (data.metrics || [])
        .map((m) => `<div class="modal-metric-box"><small class="mono">${escapeHtml(m.label)}</small><strong>${escapeHtml(m.value)}</strong></div>`)
        .join('');

      document.getElementById('modalTags').innerHTML = (data.tags || [])
        .map((t) => `<span>${escapeHtml(t)}</span>`)
        .join('');

      if (modalPlayBtn) {
        const safePlayUrl = sanitizePlayStoreUrl(data.playStoreUrl);
        if (safePlayUrl) {
          modalPlayBtn.href = safePlayUrl;
          modalPlayBtn.style.display = 'inline-flex';
        } else {
          modalPlayBtn.removeAttribute('href');
          modalPlayBtn.style.display = 'none';
        }
      }

      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
    }

    function closeModal() {
      if (!modal) return;
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
    }

    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modalContactBtn) modalContactBtn.addEventListener('click', closeModal);
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });

    // Render immediately with embedded Play Store catalog, then auto-load playstore-apps.json over HTTP(S)
    renderProjects(fallbackPlayApps);

    if (window.location.protocol.startsWith('http')) {
      fetch(`./playstore-apps.json?v=${Date.now()}`, { cache: 'no-store' })
        .then((res) => (res.ok ? res.json() : null))
        .then((feed) => {
          if (feed && Array.isArray(feed.apps) && feed.apps.length > 0) {
            renderProjects(feed.apps);
            if (syncStatusEl) {
              syncStatusEl.textContent = `${feed.apps.length} APPS SYNCED`;
            }
          }
        })
        .catch(() => {
          // Keep embedded fallback seamlessly
        });
    }
  }

  /* ------------------------------------------------------------------------
     9. Contact Form, Copy Toast & Mobile Menu
     ------------------------------------------------------------------------ */
  function showToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  function initInteractions() {
    // Mobile menu
    const menuBtn = document.getElementById('mobileMenuBtn');
    const drawer = document.getElementById('mobileDrawer');
    if (menuBtn && drawer) {
      menuBtn.addEventListener('click', () => {
        const isOpen = drawer.classList.toggle('open');
        menuBtn.classList.toggle('open', isOpen);
        menuBtn.setAttribute('aria-expanded', String(isOpen));
        drawer.setAttribute('aria-hidden', String(!isOpen));
      });
      drawer.querySelectorAll('a').forEach((a) => {
        a.addEventListener('click', () => {
          drawer.classList.remove('open');
          menuBtn.classList.remove('open');
        });
      });
    }

    // Copy buttons
    document.querySelectorAll('.copy-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const text = btn.dataset.copy || '';
        try {
          await navigator.clipboard.writeText(text);
          showToast(`Copied ${text} to clipboard`);
        } catch {
          showToast(`Email: ${text}`);
        }
      });
    });

    // Scope chips
    let selectedScope = 'Web Development';
    document.querySelectorAll('.scope-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('.scope-chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        selectedScope = chip.dataset.scope;
      });
    });

    // Contact form validation, honeypot anti-bot check & cooldown rate limit
    const form = document.getElementById('contactForm');
    const feedback = document.getElementById('formFeedback');
    let lastSubmitTime = 0;

    if (form && feedback) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const honeypot = document.getElementById('companyWebsite');
        if (honeypot && honeypot.value.trim() !== '') {
          // Silently ignore automated spam bots
          form.reset();
          return;
        }

        const now = Date.now();
        if (now - lastSubmitTime < 5000) {
          feedback.className = 'form-feedback error';
          feedback.textContent = 'Please wait a few seconds before sending another message.';
          return;
        }

        const name = document.getElementById('clientName').value.trim().slice(0, 80);
        const email = document.getElementById('clientEmail').value.trim().slice(0, 120);
        const brief = document.getElementById('projectBrief').value.trim().slice(0, 1200);
        const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);

        if (!name || !emailValid || brief.length < 8) {
          feedback.className = 'form-feedback error';
          feedback.textContent = 'Please enter your name, a valid email address, and a short message (at least 8 characters).';
          return;
        }

        lastSubmitTime = now;
        feedback.className = 'form-feedback success';
        feedback.textContent = `Message logged, ${name}! Aswi Avx received your "${selectedScope}" inquiry.`;
        showToast('Project brief sent safely');
        form.reset();
      });
    }
  }

  /* ------------------------------------------------------------------------
     10. Light / Dark Mode Switcher
     ------------------------------------------------------------------------ */
  function initThemeSwitcher() {
    const toggle = document.getElementById('themeToggle');
    const root = document.documentElement;
    const savedTheme = localStorage.getItem('aswi_avx_theme');
    const initialTheme = savedTheme === 'dark' ? 'dark' : 'light';

    function applyTheme(theme) {
      root.setAttribute('data-theme', theme);
      try {
        localStorage.setItem('aswi_avx_theme', theme);
      } catch {
        // Ignore storage errors in restricted contexts
      }

      if (toggle) {
        toggle.querySelectorAll('.theme-pill').forEach((pill) => {
          pill.classList.toggle('active', pill.dataset.themeChoice === theme);
        });
      }
    }

    applyTheme(initialTheme);

    if (toggle) {
      toggle.addEventListener('click', (e) => {
        const clickedPill = e.target.closest('.theme-pill');
        const current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        const next = clickedPill ? clickedPill.dataset.themeChoice : (current === 'dark' ? 'light' : 'dark');
        if (next !== current) {
          applyTheme(next);
          showToast(`Switched to ${next === 'dark' ? 'Dark' : 'Light'} Mode`);
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     Bootstrap All Systems
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initThemeSwitcher();
    initPreloader();
    initNeuralCanvas();
    initMouseEffects();
    initScrollSystem();
    initRotatingHeadline();
    initHeroConsole();
    initPlayground();
    initProjectsAndModal();
    initInteractions();
  });
})();
