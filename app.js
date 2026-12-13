/* ==========================================================================
   LOVISH CHAUDHARY — PORTFOLIO RENDERER & INTERACTIONS
   Reads all content from window.PORTFOLIO_DATA (portfolio-data.js)
   ========================================================================== */

(function () {
  'use strict';

  let data = cloneData(window.PORTFOLIO_DATA || {});
  let activeResumeTab = 'experience';
  let activeProjectIndex = 0;

  // Simulated in-memory store for the C++ Redis Server interactive demo
  const simStore = new Map([
    ['candidate', 'Lovish Chaudhary'],
    ['focus', 'Software Engineering & AI/ML'],
    ['event_loop', 'poll() single-threaded']
  ]);

  // --------------------------------------------------------------------------
  // Helpers
  // --------------------------------------------------------------------------
  function cloneData(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.classList.add('hidden'), 2800);
  }

  // Adds https:// to bare links such as "www.linkedin.com/in/..." so they don't resolve as relative paths
  function normalizeUrl(u) {
    const url = String(u || '').trim();
    if (!url || /^(https?:|mailto:|tel:|\.{0,2}\/|#)/i.test(url)) return url;
    return 'https://' + url;
  }

  function getSocialIcon(name) {
    switch (name) {
      case 'github':
        return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>';
      case 'linkedin':
        return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>';
      case 'mail':
        return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>';
      case 'phone':
        return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>';
      default:
        return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"></circle></svg>';
    }
  }

  // --------------------------------------------------------------------------
  // Render Sections
  // --------------------------------------------------------------------------
  function renderHero() {
    document.title = data.meta.pageTitle;
    document.getElementById('brandNameText').textContent = data.meta.brandName;
    document.getElementById('drawerBrandName').textContent = data.meta.brandName;
    document.getElementById('availabilityText').textContent = data.meta.availabilityText;
    document.getElementById('heroRole').textContent = data.hero.roleLabel;
    document.getElementById('heroGreeting').textContent = data.hero.greeting;
    document.getElementById('heroName').textContent = data.hero.name;
    document.getElementById('heroBio').textContent = data.hero.bio;
    document.getElementById('headerCtaBtn').textContent = data.hero.ctaLabel;
    document.getElementById('cvBtnLabel').textContent = data.hero.cvButtonLabel;

    // Social circles
    const socialsEl = document.getElementById('heroSocials');
    socialsEl.innerHTML = (data.hero.socials || [])
      .map((s) => ({ ...s, url: normalizeUrl(s.url) }))
      .map(
        (s) => `
        <a
          href="${esc(s.url)}"
          class="social-circle"
          ${s.url.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}
          aria-label="${esc(s.name)}"
          title="${esc(s.name)}"
        >
          ${getSocialIcon(s.icon)}
        </a>`
      )
      .join('');

    // Avatar or Developer Monogram
    const avatarCore = document.getElementById('avatarCore');
    if (data.meta.avatarUrl) {
      avatarCore.innerHTML = `<img src="${esc(data.meta.avatarUrl)}" alt="${esc(data.hero.name)}" />`;
    } else {
      const parts = (data.hero.name || 'L C').trim().split(/\s+/);
      const firstInit = parts[0] ? parts[0][0] : 'L';
      const lastInit = parts[1] ? parts[1][0] : 'C';
      avatarCore.innerHTML = `
        <div class="monogram-letters">${esc(firstInit)}<span>${esc(lastInit)}</span></div>
        <div class="monogram-sub">SWE &bull; AI / ML &bull; Systems</div>
        <div class="monogram-pills">
          <span>C++</span>
          <span>Python</span>
          <span>RAG</span>
          <span>Node.js</span>
        </div>
      `;
    }

    // Stats bar
    const statsEl = document.getElementById('heroStats');
    statsEl.innerHTML = (data.hero.stats || [])
      .map(
        (st, idx) => `
        <div class="stat-item">
          <span class="stat-value" data-target="${esc(st.value)}" id="statVal${idx}">${esc(st.value)}</span>
          <span class="stat-label">${esc(st.label)}</span>
        </div>`
      )
      .join('');

    animateStats();
  }

  function animateStats() {
    (data.hero.stats || []).forEach((st, idx) => {
      const el = document.getElementById(`statVal${idx}`);
      if (!el) return;
      const raw = String(st.value);
      const match = raw.match(/^(\d+(?:\.\d+)?)(.*)$/);
      if (!match) return;
      const target = parseFloat(match[1]);
      const suffix = match[2] || '';
      const decimals = (match[1].split('.')[1] || '').length;
      const duration = 900;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = target * eased;
        el.textContent = current.toFixed(decimals) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
        else el.textContent = raw;
      }

      requestAnimationFrame(tick);
    });
  }

  function renderFocusAreas() {
    const grid = document.getElementById('focusGrid');
    grid.innerHTML = (data.focusAreas || [])
      .map(
        (item) => `
        <article class="focus-card">
          <div>
            <div class="focus-card-top">
              <span class="text-outline focus-num">${esc(item.num)}</span>
              <a href="${esc(item.targetSection || '#projects')}" class="focus-arrow-btn" aria-label="Explore ${esc(item.title)}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="7" y1="7" x2="17" y2="17"></line>
                  <polyline points="17 7 17 17 7 17"></polyline>
                </svg>
              </a>
            </div>
            <h3 class="focus-card-title">${esc(item.title)}</h3>
            <p class="focus-card-desc">${esc(item.description)}</p>
          </div>
        </article>`
      )
      .join('');
  }

  function renderResumePanel() {
    const panel = document.getElementById('resumePanel');
    const r = data.resume;

    if (activeResumeTab === 'experience') {
      panel.innerHTML = `
        <h3 class="panel-heading">My experience</h3>
        <p class="panel-intro">${esc(r.experienceIntro)}</p>
        <div class="exp-cards">
          ${(r.experience || [])
            .map(
              (exp) => `
            <article class="resume-card">
              <div class="card-meta-row">
                <span class="card-duration">${esc(exp.duration)}</span>
              </div>
              <h4 class="card-title-lg">${esc(exp.role)}</h4>
              <div class="card-org">
                <span class="green-dot"></span>
                <span>${esc(exp.company)}</span>
              </div>
              <ul class="bullet-list">
                ${(exp.bullets || []).map((b) => `<li>${esc(b)}</li>`).join('')}
              </ul>
              <div class="tag-row">
                ${(exp.tags || []).map((t) => `<span class="tech-tag">${esc(t)}</span>`).join('')}
              </div>
            </article>`
            )
            .join('')}
        </div>`;
    } else if (activeResumeTab === 'education') {
      panel.innerHTML = `
        <h3 class="panel-heading">My education</h3>
        <p class="panel-intro">${esc(r.educationIntro)}</p>
        <div class="edu-grid">
          ${(r.education || [])
            .map(
              (edu) => `
            <article class="resume-card">
              <div class="card-meta-row">
                <span class="card-duration">${esc(edu.duration)}</span>
                <span class="card-badge">${esc(edu.grade)}</span>
              </div>
              <h4 class="card-title-lg">${esc(edu.degree)}</h4>
              <div class="card-org" style="margin-bottom:0;">
                <span class="green-dot"></span>
                <span>${esc(edu.institution)}</span>
              </div>
            </article>`
            )
            .join('')}
        </div>`;
    } else if (activeResumeTab === 'skills') {
      panel.innerHTML = `
        <h3 class="panel-heading">My skills</h3>
        <p class="panel-intro">${esc(r.skillsIntro)}</p>
        <div class="skills-groups">
          ${(r.skillCategories || [])
            .map(
              (cat) => `
            <div>
              <h4 class="skill-group-title">${esc(cat.category)}</h4>
              <div class="skill-tiles">
                ${(cat.items || []).map((skill) => `<span class="skill-tile">${esc(skill)}</span>`).join('')}
              </div>
            </div>`
            )
            .join('')}
        </div>`;
    } else {
      panel.innerHTML = `
        <h3 class="panel-heading">About me</h3>
        <p class="panel-intro">${esc(r.aboutIntro)}</p>
        <div class="about-grid">
          ${(r.aboutInfo || [])
            .map(
              (item) => `
            <div class="about-item">
              <span class="about-label">${esc(item.label)}</span>
              <span class="about-value">${esc(item.value)}</span>
            </div>`
            )
            .join('')}
        </div>`;
    }
  }

  function renderProjects() {
    const projects = data.projects || [];
    if (!projects.length) return;
    if (activeProjectIndex >= projects.length) activeProjectIndex = 0;

    const proj = projects[activeProjectIndex];

    // Top pill switcher
    const switcher = document.getElementById('projectSwitcher');
    switcher.innerHTML = projects
      .map(
        (p, idx) => `
        <button
          type="button"
          class="project-pill-btn ${idx === activeProjectIndex ? 'active' : ''}"
          data-proj-idx="${idx}"
        >
          ${esc(p.num)} &middot; ${esc(p.title.split('—')[0].trim())}
        </button>`
      )
      .join('');

    switcher.querySelectorAll('.project-pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeProjectIndex = Number(btn.dataset.projIdx);
        renderProjects();
      });
    });

    // Left details column
    const infoEl = document.getElementById('projectInfo');
    infoEl.innerHTML = `
      <div class="text-outline project-index">${esc(proj.num)}</div>
      <h3 class="project-title">${esc(proj.title)}</h3>
      <p class="project-category">${esc(proj.category)}</p>
      <p class="project-desc">${esc(proj.description)}</p>
      <ul class="project-highlights">
        ${(proj.highlights || []).map((h) => `<li>${esc(h)}</li>`).join('')}
      </ul>
      <div class="project-stack-line">${(proj.stack || []).map(esc).join(', ')}</div>
      <hr class="project-divider" />
      <div class="project-actions">
        ${
          proj.liveUrl
            ? `<a href="${esc(proj.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn-pill-accent">
                <span>${esc(proj.liveLabel || 'Live Demo')}</span>
                <svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="7" y1="17" x2="17" y2="7"></line>
                  <polyline points="7 7 17 7 17 17"></polyline>
                </svg>
              </a>`
            : ''
        }
        ${
          proj.githubUrl
            ? `<a href="${esc(proj.githubUrl)}" target="_blank" rel="noopener noreferrer" class="circle-action-btn" title="View on GitHub" aria-label="View source on GitHub">
                ${getSocialIcon('github')}
              </a>`
            : ''
        }
      </div>
    `;

    // Counter
    document.getElementById('projectCounter').textContent =
      `${String(activeProjectIndex + 1).padStart(2, '0')} / ${String(projects.length).padStart(2, '0')}`;

    // Right preview stage
    const frame = document.getElementById('projectPreviewFrame');
    if (proj.previewType === 'focusflow' && proj.liveUrl) {
      frame.innerHTML = `
        <div class="preview-topbar">
          <div class="traffic-dots"><span></span><span></span><span></span></div>
          <span>FocusFlow &mdash; Interactive Live Preview</span>
          <a href="${esc(proj.liveUrl)}" target="_blank" rel="noopener noreferrer" class="accent-text">Open Fullscreen &nearr;</a>
        </div>
        <div class="preview-iframe-wrap">
          <iframe
            class="preview-iframe"
            src="${esc(proj.liveUrl)}"
            title="FocusFlow Live Workspace Preview"
            loading="lazy"
          ></iframe>
        </div>
      `;
    } else if (proj.previewType === 'redis') {
      frame.innerHTML = `
        <div class="preview-topbar">
          <div class="traffic-dots"><span></span><span></span><span></span></div>
          <span>C++ RESP Server &bull; Interactive Protocol Sandbox</span>
          <span class="accent-text">poll() loop</span>
        </div>
        <div class="redis-terminal">
          <div class="redis-log" id="redisLog">
            <div class="redis-line-meta">// Simulated client connected to Lovish's C++ RESP server (single-threaded poll() event loop)</div>
            <div class="redis-line-meta">// Try clicking a command below or typing: PING, ECHO hi, SET key val, GET key, EXISTS key, DEL key</div>
            <div class="redis-line-cmd">&gt; PING</div>
            <div class="redis-line-out">+PONG</div>
            <div class="redis-line-cmd">&gt; GET candidate</div>
            <div class="redis-line-out">$16\r\n"Lovish Chaudhary"</div>
          </div>
          <div class="redis-quick-cmds">
            <button type="button" class="redis-chip" data-cmd="PING">PING</button>
            <button type="button" class="redis-chip" data-cmd="ECHO hello">ECHO hello</button>
            <button type="button" class="redis-chip" data-cmd="SET role SDE_AI">SET role SDE_AI</button>
            <button type="button" class="redis-chip" data-cmd="GET role">GET role</button>
            <button type="button" class="redis-chip" data-cmd="EXISTS role">EXISTS role</button>
            <button type="button" class="redis-chip" data-cmd="DEL role">DEL role</button>
          </div>
          <form class="redis-input-row" id="redisForm">
            <span class="redis-prompt">resp&gt;</span>
            <input type="text" id="redisCmdInput" class="redis-input" placeholder="Enter RESP command (e.g. SET stack C++)" autocomplete="off" />
          </form>
        </div>
      `;
      bindRedisTerminal();
    } else {
      frame.innerHTML = `
        <div class="preview-topbar">
          <div class="traffic-dots"><span></span><span></span><span></span></div>
          <span>${esc(proj.title)}</span>
          <span></span>
        </div>
        <div class="redis-terminal" style="justify-content:center;align-items:center;text-align:center;">
          <p class="accent-text" style="font-size:1.1rem;font-weight:700;">${esc(proj.title)}</p>
          <p style="color:var(--text-muted);max-width:420px;">${esc(proj.description)}</p>
        </div>
      `;
    }
  }

  function runRedisSimCommand(rawInput) {
    const trimmed = rawInput.trim();
    if (!trimmed) return '';
    const tokens = trimmed.match(/"[^"]+"|\S+/g) || [];
    const cmd = (tokens[0] || '').toUpperCase();
    const arg1 = tokens[1] ? tokens[1].replace(/^"|"$/g, '') : '';
    const arg2 = tokens.slice(2).join(' ').replace(/^"|"$/g, '');

    switch (cmd) {
      case 'PING':
        return arg1 ? `$${arg1.length}\\r\\n"${arg1}"` : '+PONG';
      case 'ECHO':
        return arg1 ? `$${arg1.length}\\r\\n"${arg1}"` : '-ERR wrong number of arguments for \'echo\' command';
      case 'SET':
        if (!arg1 || !arg2) return '-ERR wrong number of arguments for \'set\' command';
        simStore.set(arg1, arg2);
        return '+OK';
      case 'GET':
        if (!arg1) return '-ERR wrong number of arguments for \'get\' command';
        if (!simStore.has(arg1)) return '$-1 (nil)';
        {
          const val = simStore.get(arg1);
          return `$${val.length}\\r\\n"${val}"`;
        }
      case 'EXISTS':
        if (!arg1) return '-ERR wrong number of arguments for \'exists\' command';
        return simStore.has(arg1) ? ':1' : ':0';
      case 'DEL':
        if (!arg1) return '-ERR wrong number of arguments for \'del\' command';
        return simStore.delete(arg1) ? ':1' : ':0';
      case 'HELP':
        return 'Supported RESP commands: PING, ECHO <msg>, SET <key> <val>, GET <key>, EXISTS <key>, DEL <key>';
      default:
        return `-ERR unknown command '${cmd}' (supported: PING, ECHO, SET, GET, DEL, EXISTS)`;
    }
  }

  function bindRedisTerminal() {
    const log = document.getElementById('redisLog');
    const form = document.getElementById('redisForm');
    const input = document.getElementById('redisCmdInput');
    if (!log || !form || !input) return;

    function execute(cmdText) {
      const out = runRedisSimCommand(cmdText);
      const cmdLine = document.createElement('div');
      cmdLine.className = 'redis-line-cmd';
      cmdLine.textContent = `> ${cmdText}`;
      const outLine = document.createElement('div');
      outLine.className = 'redis-line-out';
      outLine.textContent = out;
      log.appendChild(cmdLine);
      log.appendChild(outLine);
      log.scrollTop = log.scrollHeight;
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!input.value.trim()) return;
      execute(input.value);
      input.value = '';
    });

    document.querySelectorAll('.redis-chip').forEach((chip) => {
      chip.addEventListener('click', () => execute(chip.dataset.cmd));
    });
  }

  function renderContact() {
    const c = data.contact;
    document.getElementById('contactHeading').textContent = c.heading;
    document.getElementById('contactSubheading').textContent = c.subheading;
    document.getElementById('footerName').textContent = data.hero.name;

    const detailsEl = document.getElementById('contactDetails');
    detailsEl.innerHTML = `
      <div class="contact-info-row">
        <div class="contact-icon-tile">${getSocialIcon('phone')}</div>
        <div>
          <p class="contact-info-label">Phone</p>
          <a href="tel:${esc(c.phone.replace(/\s+/g, ''))}" class="contact-info-value">${esc(c.phone)}</a>
        </div>
      </div>

      <div class="contact-info-row">
        <div class="contact-icon-tile">${getSocialIcon('mail')}</div>
        <div>
          <p class="contact-info-label">Email</p>
          <a href="mailto:${esc(c.email)}" class="contact-info-value">${esc(c.email)}</a>
        </div>
      </div>

      <div class="contact-info-row">
        <div class="contact-icon-tile">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
            <circle cx="12" cy="10" r="3"></circle>
          </svg>
        </div>
        <div>
          <p class="contact-info-label">Location</p>
          <p class="contact-info-value">${esc(c.address)}</p>
        </div>
      </div>

      <div class="contact-info-row">
        <div class="contact-icon-tile">${getSocialIcon('linkedin')}</div>
        <div>
          <p class="contact-info-label">LinkedIn</p>
          <a href="${esc(normalizeUrl(c.linkedin))}" target="_blank" rel="noopener noreferrer" class="contact-info-value">${esc(c.linkedin.replace(/^https?:\/\//, ''))}</a>
        </div>
      </div>
    `;
  }

  function renderPrintableCv() {
    const paper = document.getElementById('cvPaper');
    const c = data.contact;
    const r = data.resume;
    paper.innerHTML = `
      <h1>${esc(data.hero.name)}</h1>
      <div class="cv-contact-line">
        ${esc(c.address)} | ${esc(c.phone)} | ${esc(c.email)} | ${esc(c.linkedin.replace(/^https?:\/\//, ''))} | ${esc(c.github.replace(/^https?:\/\//, ''))}
      </div>

      <h2>Summary</h2>
      <p>${esc(data.hero.bio)}</p>

      <h2>Experience</h2>
      ${(r.experience || [])
        .map(
          (e) => `
        <div class="cv-entry-head">
          <span>${esc(e.role)}, ${esc(e.company)}</span>
          <span>${esc(e.duration)}</span>
        </div>
        <ul>${(e.bullets || []).map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`
        )
        .join('')}

      <h2>Projects</h2>
      ${(data.projects || [])
        .map(
          (p) => `
        <div class="cv-entry-head">
          <span>${esc(p.title)}</span>
          <span>${esc((p.stack || []).slice(0, 4).join(', '))}</span>
        </div>
        <ul>${(p.highlights || []).map((h) => `<li>${esc(h)}</li>`).join('')}</ul>`
        )
        .join('')}

      <h2>Education</h2>
      ${(r.education || [])
        .map(
          (ed) => `
        <div class="cv-entry-head">
          <span>${esc(ed.degree)} &mdash; ${esc(ed.institution)}</span>
          <span>${esc(ed.duration)} (${esc(ed.grade)})</span>
        </div>`
        )
        .join('')}

      <h2>Skills</h2>
      ${(r.skillCategories || [])
        .map((cat) => `<p style="margin:4px 0;"><strong>${esc(cat.category)}:</strong> ${esc((cat.items || []).join(', '))}</p>`)
        .join('')}
    `;
  }

  function renderAll() {
    renderHero();
    renderFocusAreas();
    renderResumePanel();
    renderProjects();
    renderContact();
    renderPrintableCv();
  }

  // --------------------------------------------------------------------------
  // Navigation, Modals & Form Events
  // --------------------------------------------------------------------------
  function initInteractions() {
    // Resume tabs
    document.querySelectorAll('.resume-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.resume-tab').forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        activeResumeTab = btn.dataset.tab;
        renderResumePanel();
      });
    });

    // Project Prev/Next
    document.getElementById('prevProjectBtn').addEventListener('click', () => {
      const len = (data.projects || []).length;
      if (!len) return;
      activeProjectIndex = (activeProjectIndex - 1 + len) % len;
      renderProjects();
    });

    document.getElementById('nextProjectBtn').addEventListener('click', () => {
      const len = (data.projects || []).length;
      if (!len) return;
      activeProjectIndex = (activeProjectIndex + 1) % len;
      renderProjects();
    });

    // CV Modal / Direct Download
    const cvModal = document.getElementById('cvModal');
    function openCvModal() {
      if (data.meta.resumePdfUrl) {
        const a = document.createElement('a');
        a.href = data.meta.resumePdfUrl;
        a.download = 'Lovish_Chaudhary_Resume.pdf';
        document.body.appendChild(a);
        a.click();
        a.remove();
        showToast('Downloading resume...');
        return;
      }
      renderPrintableCv();
      cvModal.classList.remove('hidden');
    }

    document.getElementById('downloadCvBtn').addEventListener('click', openCvModal);
    document.getElementById('openPrintableResumeBtn').addEventListener('click', () => {
      renderPrintableCv();
      cvModal.classList.remove('hidden');
    });
    document.getElementById('closeCvModalBtn').addEventListener('click', () => cvModal.classList.add('hidden'));
    document.getElementById('printCvBtn').addEventListener('click', () => window.print());
    cvModal.addEventListener('click', (e) => {
      if (e.target === cvModal) cvModal.classList.add('hidden');
    });

    // Contact form -> mailto + copy email
    document.getElementById('contactForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const first = document.getElementById('contactFirstName').value.trim();
      const last = document.getElementById('contactLastName').value.trim();
      const senderEmail = document.getElementById('contactEmailInput').value.trim();
      const company = document.getElementById('contactCompany').value.trim();
      const topic = document.getElementById('contactTopic').value;
      const msg = document.getElementById('contactMessage').value.trim();

      const subject = `[Portfolio Inquiry: ${topic}] ${first} ${last}${company ? ` (${company})` : ''}`;
      const body = `From: ${first} ${last} (${senderEmail})\nCompany/Role: ${company || 'N/A'}\nTopic: ${topic}\n\n${msg}`;
      window.location.href = `mailto:${data.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      showToast('Opening your email client...');
    });

    document.getElementById('copyEmailBtn').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(data.contact.email);
        showToast(`Copied ${data.contact.email}`);
      } catch {
        showToast(`Email: ${data.contact.email}`);
      }
    });

    // Mobile drawer
    const drawer = document.getElementById('mobileDrawer');
    const backdrop = document.getElementById('drawerBackdrop');
    const openBtn = document.getElementById('mobileMenuOpenBtn');
    const closeBtn = document.getElementById('mobileMenuCloseBtn');

    function setDrawer(open) {
      drawer.classList.toggle('open', open);
      backdrop.classList.toggle('hidden', !open);
      drawer.setAttribute('aria-hidden', String(!open));
      openBtn.setAttribute('aria-expanded', String(open));
    }

    openBtn.addEventListener('click', () => setDrawer(true));
    closeBtn.addEventListener('click', () => setDrawer(false));
    backdrop.addEventListener('click', () => setDrawer(false));
    drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setDrawer(false)));

    // Scroll Spy
    const sectionIds = ['home', 'focus', 'resume', 'projects', 'contact'];
    const navLinks = document.querySelectorAll('.nav-link, .drawer-link');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.dataset.section === id);
            });
          }
        });
      },
      { rootMargin: '-40% 0px -50% 0px' }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    // Visual Content Editor (?edit=1 or Ctrl+Shift+E or Footer button)
    initEditor();
  }

  // --------------------------------------------------------------------------
  // Live Content Editor & portfolio-data.js Exporter
  // --------------------------------------------------------------------------
  function initEditor() {
    const editorModal = document.getElementById('editorModal');
    const edRole = document.getElementById('edRole');
    const edAvailability = document.getElementById('edAvailability');
    const edBio = document.getElementById('edBio');
    const edResumePdf = document.getElementById('edResumePdf');
    const edAvatarUrl = document.getElementById('edAvatarUrl');
    const edJson = document.getElementById('edJson');

    function openEditor() {
      edRole.value = data.hero.roleLabel || '';
      edAvailability.value = data.meta.availabilityText || '';
      edBio.value = data.hero.bio || '';
      edResumePdf.value = data.meta.resumePdfUrl || '';
      edAvatarUrl.value = data.meta.avatarUrl || '';
      edJson.value = JSON.stringify(data, null, 2);
      editorModal.classList.remove('hidden');
    }

    function readEditorIntoData() {
      const parsed = JSON.parse(edJson.value);
      parsed.hero = parsed.hero || {};
      parsed.meta = parsed.meta || {};
      parsed.hero.roleLabel = edRole.value.trim();
      parsed.meta.availabilityText = edAvailability.value.trim();
      parsed.hero.bio = edBio.value.trim();
      parsed.meta.resumePdfUrl = edResumePdf.value.trim();
      parsed.meta.avatarUrl = edAvatarUrl.value.trim();
      return parsed;
    }

    document.getElementById('openEditorTrigger').addEventListener('click', openEditor);
    document.getElementById('closeEditorBtn').addEventListener('click', () => editorModal.classList.add('hidden'));
    editorModal.addEventListener('click', (e) => {
      if (e.target === editorModal) editorModal.classList.add('hidden');
    });

    document.getElementById('applyEditorPreviewBtn').addEventListener('click', () => {
      try {
        data = readEditorIntoData();
        renderAll();
        showToast('Preview updated! Click Download portfolio-data.js to save.');
      } catch (err) {
        showToast('Invalid JSON syntax in editor: ' + err.message);
      }
    });

    document.getElementById('exportDataJsBtn').addEventListener('click', () => {
      try {
        data = readEditorIntoData();
        renderAll();
        const fileContent =
          `/**\n * Portfolio content configuration — edit & push to update your site at the same URL.\n */\nwindow.PORTFOLIO_DATA = ${JSON.stringify(data, null, 2)};\n`;
        const blob = new Blob([fileContent], { type: 'application/javascript;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'portfolio-data.js';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast('Downloaded updated portfolio-data.js!');
      } catch (err) {
        showToast('Invalid JSON syntax: ' + err.message);
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        openEditor();
      }
    });

    if (new URLSearchParams(window.location.search).get('edit') === '1') {
      openEditor();
    }
  }

  // Boot
  renderAll();
  initInteractions();
})();
