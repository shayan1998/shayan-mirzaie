/* ==========================================================================
   Shayan Mirzaie — Portfolio Interactivity
   Apple-Inspired · Tactile Segmented Controls · Spotlight · Offline-First
   ========================================================================== */

(function () {
  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------- Utilities ---------- */
  function escapeHtml(str = '') {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  let toastTimer;
  function showToast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2400);
  }

  async function copyEmail() {
    const email = DATA.profile.email;
    try {
      await navigator.clipboard.writeText(email);
      showToast(`Copied ${email}`);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  }

  /* ---------- Appearance Toggle (Apple Daylight / Titanium Dark) ---------- */
  let setThemeMode = () => 'light';

  function initThemeToggle() {
    const btn = $('#theme-toggle');
    const meta = $('#theme-color-meta');
    if (!btn) return;

    function applyTheme(theme) {
      const isDark = theme === 'dark';
      if (isDark) {
        document.documentElement.setAttribute('data-theme', 'dark');
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
      if (meta) meta.setAttribute('content', isDark ? '#000000' : '#fbfbfd');
      btn.setAttribute('aria-label', isDark ? 'Switch to light appearance' : 'Switch to dark appearance');
      try {
        localStorage.setItem('shayan_theme', isDark ? 'dark' : 'light');
      } catch {
        // Ignore storage errors
      }
      return isDark ? 'dark' : 'light';
    }

    setThemeMode = (mode) => {
      if (mode === 'toggle') {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        return applyTheme(next);
      }
      return applyTheme(mode === 'dark' ? 'dark' : 'light');
    };

    const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    btn.setAttribute('aria-label', current === 'dark' ? 'Switch to light appearance' : 'Switch to dark appearance');

    btn.addEventListener('click', () => {
      setThemeMode('toggle');
    });
  }

  /* ---------- Subtle Scroll Reveal ---------- */
  let revealObserver;
  function initRevealObserver() {
    if (!('IntersectionObserver' in window)) {
      $$('.reveal').forEach((el) => el.classList.add('is-visible'));
      return;
    }

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
    );

    observeReveals(document);
  }

  function observeReveals(root = document) {
    if (!revealObserver) {
      $$('.reveal', root).forEach((el) => el.classList.add('is-visible'));
      return;
    }
    $$('.reveal', root).forEach((el, idx) => {
      if (el.dataset.revealBound) return;
      el.dataset.revealBound = '1';
      el.style.transitionDelay = `${Math.min(idx * 45, 180)}ms`;
      revealObserver.observe(el);
    });
  }

  /* ---------- Sliding Segmented & Sidebar Helpers ---------- */
  const crossfadeTimers = new WeakMap();

  function crossfadeSwap(el, updateFn) {
    if (!el) return;
    el.classList.add('smooth-panel');
    clearTimeout(crossfadeTimers.get(el));
    el.classList.add('is-fading');
    const timer = setTimeout(() => {
      updateFn();
      requestAnimationFrame(() => el.classList.remove('is-fading'));
    }, 155);
    crossfadeTimers.set(el, timer);
  }

  function moveHorizontalThumb(container, thumb, activeBtn, animate = true) {
    if (!container || !thumb || !activeBtn) return;
    thumb.classList.toggle('is-animated', animate);
    thumb.style.width = `${activeBtn.offsetWidth}px`;
    thumb.style.height = `${activeBtn.offsetHeight}px`;
    thumb.style.transform = `translate3d(${activeBtn.offsetLeft}px, ${activeBtn.offsetTop}px, 0)`;
    thumb.classList.add('is-ready');
  }

  function moveVerticalThumb(container, thumb, activeBtn, animate = true) {
    if (!container || !thumb || !activeBtn) return;
    thumb.classList.toggle('is-animated', animate);
    thumb.style.height = `${activeBtn.offsetHeight}px`;
    thumb.style.transform = `translate3d(0, ${activeBtn.offsetTop}px, 0)`;
    thumb.classList.add('is-ready');
  }

  /* ---------- Hero Perspective Segmented Control + Live Spec Sheet ---------- */
  let currentLens = 'overview';
  let lensSwapTimer = null;

  function setLens(lens) {
    const copy = DATA.lensCopy[lens];
    if (!copy || lens === currentLens) return;
    currentLens = lens;

    const bar = $('#lens-bar');
    const thumb = $('#lens-indicator');
    let activeBtn = null;

    $$('.segmented-btn', bar).forEach((btn) => {
      const active = btn.dataset.lens === lens;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
      if (active) activeBtn = btn;
    });

    moveHorizontalThumb(bar, thumb, activeBtn, true);

    const headlineEl = $('#hero-headline');
    const leadEl = $('#hero-lead');
    const glanceEl = $('#hero-glance-body');
    if (!headlineEl || !leadEl) return;

    clearTimeout(lensSwapTimer);
    headlineEl.classList.add('is-fading');
    leadEl.classList.add('is-fading');
    if (glanceEl) glanceEl.classList.add('is-fading');

    lensSwapTimer = setTimeout(() => {
      headlineEl.textContent = copy.headline;
      leadEl.textContent = copy.lead;

      if (glanceEl && copy.glance) {
        const g = copy.glance;
        glanceEl.innerHTML = `
          <div class="spec-head">
            <span class="spec-title">${escapeHtml(g.title)}</span>
            <span class="spec-badge">${escapeHtml(g.badge)}</span>
          </div>
          <dl class="spec-list">
            ${g.rows
              .map(
                (r) => `
              <div class="spec-row">
                <dt>${escapeHtml(r.label)}</dt>
                <dd>${escapeHtml(r.value)}</dd>
              </div>`
              )
              .join('')}
          </dl>
        `;
      }

      requestAnimationFrame(() => {
        headlineEl.classList.remove('is-fading');
        leadEl.classList.remove('is-fading');
        if (glanceEl) glanceEl.classList.remove('is-fading');
      });
    }, 160);
  }

  function initHeroLens() {
    const bar = $('#lens-bar');
    const thumb = $('#lens-indicator');
    if (!bar || !thumb) return;

    $$('.segmented-btn', bar).forEach((btn) => {
      btn.addEventListener('click', () => setLens(btn.dataset.lens));
    });

    const sync = () => moveHorizontalThumb(bar, thumb, $('.segmented-btn.is-active', bar), false);
    requestAnimationFrame(sync);
    window.addEventListener('resize', sync);
  }

  /* ---------- Interactive Architecture Explorer ---------- */
  function initArchitectureExplorer() {
    const stackEl = $('#arch-stack');
    const detailEl = $('#arch-detail');
    if (!stackEl || !detailEl) return;

    let activeId = DATA.archLayers[0].id;
    detailEl.classList.add('smooth-panel');

    stackEl.innerHTML =
      `<span class="arch-indicator" id="arch-indicator" aria-hidden="true"></span>` +
      DATA.archLayers
        .map(
          (layer) => `
          <button type="button" class="arch-node ${layer.id === activeId ? 'is-active' : ''}" data-arch="${layer.id}">
            <div class="arch-node-text">
              <span class="arch-node-title">${escapeHtml(layer.title)}</span>
              <span class="arch-node-sub">${escapeHtml(layer.sub)}</span>
            </div>
            <span class="arch-node-chevron" aria-hidden="true">›</span>
          </button>`
        )
        .join('');

    const indicator = $('#arch-indicator', stackEl);

    function renderDetail() {
      const active = DATA.archLayers.find((l) => l.id === activeId) || DATA.archLayers[0];
      detailEl.innerHTML = `
        <div>
          <span class="arch-badge">${escapeHtml(active.badge)}</span>
          <h4>${escapeHtml(active.detailTitle)}</h4>
          <p>${escapeHtml(active.detailDesc)}</p>
        </div>
        <ul class="arch-bullets">
          ${active.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
        </ul>
      `;
    }

    renderDetail();
    const sync = () => moveVerticalThumb(stackEl, indicator, $('.arch-node.is-active', stackEl), false);
    requestAnimationFrame(sync);
    window.addEventListener('resize', sync);

    $$('.arch-node', stackEl).forEach((btn) => {
      btn.addEventListener('click', () => {
        if (activeId === btn.dataset.arch) return;
        activeId = btn.dataset.arch;
        $$('.arch-node', stackEl).forEach((b) => b.classList.toggle('is-active', b === btn));
        moveVerticalThumb(stackEl, indicator, btn, true);
        crossfadeSwap(detailEl, renderDetail);
      });
    });
  }

  /* ---------- Interactive Ariadne Explorer ---------- */
  function initAriadneExplorer() {
    const tabsEl = $('#ariadne-tabs');
    const boxEl = $('#ariadne-box');
    if (!tabsEl || !boxEl) return;

    let activeKey = 'plugin';
    boxEl.classList.add('smooth-panel');

    tabsEl.innerHTML =
      `<span class="segmented-thumb" aria-hidden="true"></span>` +
      Object.entries(DATA.ariadneShells)
        .map(
          ([key, item]) => `
          <button type="button" class="segmented-btn ${key === activeKey ? 'is-active' : ''}" data-shell="${key}" role="tab" aria-selected="${key === activeKey}">
            ${escapeHtml(item.label)}
          </button>`
        )
        .join('');

    const thumb = $('.segmented-thumb', tabsEl);

    function renderBox() {
      const current = DATA.ariadneShells[activeKey];
      boxEl.innerHTML = `
        <div class="flow-pipeline" aria-label="Ariadne workflow">
          ${current.pipeline
            .map(
              (step, idx) =>
                `<span class="flow-step ${idx === 1 ? 'is-core' : ''}">${escapeHtml(step)}</span>${
                  idx < current.pipeline.length - 1 ? '<span class="flow-arrow" aria-hidden="true">→</span>' : ''
                }`
            )
            .join('')}
        </div>
        <p class="ariadne-summary">${escapeHtml(current.summary)}</p>
      `;
    }

    renderBox();
    const sync = () => moveHorizontalThumb(tabsEl, thumb, $('.segmented-btn.is-active', tabsEl), false);
    requestAnimationFrame(sync);
    window.addEventListener('resize', sync);

    $$('.segmented-btn', tabsEl).forEach((btn) => {
      btn.addEventListener('click', () => {
        if (activeKey === btn.dataset.shell) return;
        activeKey = btn.dataset.shell;
        $$('.segmented-btn', tabsEl).forEach((b) => {
          const isAct = b === btn;
          b.classList.toggle('is-active', isAct);
          b.setAttribute('aria-selected', String(isAct));
        });
        moveHorizontalThumb(tabsEl, thumb, btn, true);
        crossfadeSwap(boxEl, renderBox);
      });
    });
  }

  /* ---------- Interactive namespaced-storage Tabs ---------- */
  function initStorageTabs() {
    const tabsEl = $('#storage-tabs');
    const codeEl = $('#storage-code');
    if (!tabsEl || !codeEl) return;

    let activeKey = 'api';
    codeEl.classList.add('smooth-panel');

    tabsEl.innerHTML =
      `<span class="segmented-thumb" aria-hidden="true"></span>` +
      Object.entries(DATA.storageTabs)
        .map(
          ([key, item]) => `
          <button type="button" class="segmented-btn ${key === activeKey ? 'is-active' : ''}" data-storage="${key}" role="tab" aria-selected="${key === activeKey}">
            ${escapeHtml(item.label)}
          </button>`
        )
        .join('');

    const thumb = $('.segmented-thumb', tabsEl);

    function renderCode() {
      codeEl.textContent = DATA.storageTabs[activeKey].code;
    }

    renderCode();
    const sync = () => moveHorizontalThumb(tabsEl, thumb, $('.segmented-btn.is-active', tabsEl), false);
    requestAnimationFrame(sync);
    window.addEventListener('resize', sync);

    $$('.segmented-btn', tabsEl).forEach((btn) => {
      btn.addEventListener('click', () => {
        if (activeKey === btn.dataset.storage) return;
        activeKey = btn.dataset.storage;
        $$('.segmented-btn', tabsEl).forEach((b) => {
          const isAct = b === btn;
          b.classList.toggle('is-active', isAct);
          b.setAttribute('aria-selected', String(isAct));
        });
        moveHorizontalThumb(tabsEl, thumb, btn, true);
        crossfadeSwap(codeEl, renderCode);
      });
    });
  }

  /* ---------- Experience Renderer (Editorial Hairline Timeline) ---------- */
  function renderJobs() {
    const container = $('#jobs-list');
    if (!container) return;

    container.innerHTML = DATA.jobs
      .map(
        (job) => `
        <article class="job-row reveal">
          <div>
            <div class="job-period">${escapeHtml(job.period)}</div>
            <div class="job-company">${escapeHtml(job.company)}</div>
            <div class="job-scale">${escapeHtml(job.scale)}</div>
          </div>
          <div>
            <h3 class="job-role">${escapeHtml(job.role)}</h3>
            <p class="job-summary">${escapeHtml(job.summary)}</p>
            ${
              job.highlights.length
                ? `<ul class="job-highlights">
                    ${job.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
                   </ul>`
                : ''
            }
            <div class="meta-tags">
              ${job.tags.map((t) => `<span class="meta-tag">${escapeHtml(t)}</span>`).join('')}
            </div>
          </div>
        </article>`
      )
      .join('');

    observeReveals(container);
  }

  /* ---------- Education Renderer ---------- */
  function renderEducation() {
    const container = $('#education-grid');
    if (!container || !DATA.education) return;

    container.innerHTML = DATA.education
      .map(
        (edu) => `
        <article class="edu-tile reveal">
          <div>
            <div class="edu-level">${escapeHtml(edu.level)}</div>
            <h3 class="edu-degree">${escapeHtml(edu.degree)}</h3>
            <p class="edu-school">${escapeHtml(edu.school)}</p>
          </div>
          <div class="edu-meta">
            <span>${escapeHtml(edu.period)}</span>
            <span>Computer Science &amp; Engineering</span>
          </div>
        </article>`
      )
      .join('');

    observeReveals(container);
  }

  /* ---------- Notes (Thoughts) Renderer & Filter ---------- */
  let thoughtFilter = 'all';

  function renderThoughts(animate = false) {
    const container = $('#thoughts-grid');
    if (!container) return;

    const list =
      thoughtFilter === 'all'
        ? DATA.thoughts
        : DATA.thoughts.filter((t) => t.category === thoughtFilter);

    container.innerHTML = list
      .map(
        (t) => `
        <article class="note-tile ${animate ? 'fade-swap' : 'reveal'}">
          <div>
            <div class="note-category">${escapeHtml(t.label)}</div>
            <h3 class="note-quote">“${escapeHtml(t.quote)}”</h3>
            <p class="note-body">${escapeHtml(t.body)}</p>
          </div>
          <div class="note-source">${escapeHtml(t.context)}</div>
        </article>`
      )
      .join('');

    if (!animate) observeReveals(container);
  }

  function initThoughtFilters() {
    $$('[data-thought-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        thoughtFilter = btn.dataset.thoughtFilter;
        $$('[data-thought-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderThoughts(true);
      });
    });
  }

  /* ---------- Writing (Auto-Updating Dev.to Articles) ---------- */
  const CACHE_KEY = 'shayan_devto_articles_v3';
  const EXCLUDED = (DATA.excludedArticles || []).map((s) => s.toLowerCase());
  const isExcludedArticle = (url = '') => EXCLUDED.some((pattern) => url.toLowerCase().includes(pattern));

  let articles = (loadCachedArticles() || [...DATA.fallbackArticles]).filter((a) => !isExcludedArticle(a.url));
  let articleFilter = 'all';

  function loadCachedArticles() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      return Array.isArray(parsed) && parsed.length ? parsed : null;
    } catch {
      return null;
    }
  }

  function inferCategory(article) {
    const text = `${article.title} ${article.description || ''} ${(article.tags || []).join(' ')}`.toLowerCase();
    if (/(ai|llm|agent|memory|claude|gpt|prompt|mastra)/.test(text)) return 'ai';
    if (/(lead|manager|mentor|sponsor|career|senior|conversation|hiring|team|game theory)/.test(text))
      return 'leadership';
    return 'architecture';
  }

  function formatDate(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  }

  function renderArticles(animate = false) {
    const container = $('#articles-grid');
    if (!container) return;

    const list =
      articleFilter === 'all' ? articles : articles.filter((a) => a.category === articleFilter);

    if (!list.length) {
      container.innerHTML = `<div class="note-tile"><p class="note-body">No articles in this topic yet — explore the full archive on <a href="${DATA.profile.links.devto}" target="_blank" rel="noopener" style="color: var(--accent-link);">Dev.to</a>.</p></div>`;
      return;
    }

    container.innerHTML = list
      .slice(0, 6)
      .map(
        (a) => `
        <a class="article-card ${animate ? 'fade-swap' : 'reveal'}" href="${escapeHtml(a.url)}" target="_blank" rel="noopener noreferrer">
          <div class="article-cover-wrap">
            ${
              a.coverImage
                ? `<img class="article-cover" src="${escapeHtml(a.coverImage)}" alt="${escapeHtml(a.title)}" loading="lazy" decoding="async" />`
                : `<div class="article-cover-fallback">${escapeHtml(a.category || 'Article')}</div>`
            }
          </div>
          <div class="article-body">
            <div>
              <div class="article-meta">
                <span>${escapeHtml(a.publishedAt)}</span>
                <span>·</span>
                <span>${escapeHtml(a.readingTime)} min read</span>
                ${a.reactions ? `<span>·</span><span>${escapeHtml(a.reactions)} likes</span>` : ''}
              </div>
              <h3 class="article-title">${escapeHtml(a.title)}</h3>
              <p class="article-desc">${escapeHtml(a.description || '')}</p>
            </div>
            <span class="article-read">Read article ›</span>
          </div>
        </a>`
      )
      .join('');

    $$('.article-cover', container).forEach((img) => {
      img.addEventListener('error', () => {
        const wrap = img.parentElement;
        if (wrap) {
          wrap.innerHTML = `<div class="article-cover-fallback">Article</div>`;
        }
      });
    });

    if (!animate) observeReveals(container);
  }

  async function syncDevtoArticles() {
    const badge = $('#articles-sync-status');
    const url = `https://dev.to/api/articles?username=${encodeURIComponent(
      DATA.profile.devtoUsername
    )}&per_page=12`;

    try {
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error('Dev.to request failed');
      const live = await res.json();
      if (!Array.isArray(live) || !live.length) return;

      articles = live
        .filter((item) => !isExcludedArticle(item.url || item.slug || ''))
        .map((item) => {
          const mapped = {
            title: item.title,
            description: item.description,
            url: item.url,
            coverImage: item.cover_image || item.social_image || '',
            publishedAt: formatDate(item.published_at),
            readingTime: item.reading_time_minutes || 5,
            reactions: item.public_reactions_count || 0,
            tags: Array.isArray(item.tag_list) ? item.tag_list : [],
          };
          mapped.category = inferCategory(mapped);
          return mapped;
        });

      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(articles));
      } catch {
        // Ignore storage quota errors
      }

      renderArticles(true);
      if (badge) badge.textContent = `Synced from Dev.to · ${articles.length} posts`;
    } catch {
      if (badge) badge.textContent = 'Offline archive ready';
    }
  }

  function initArticleFilters() {
    $$('[data-article-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        articleFilter = btn.dataset.articleFilter;
        $$('[data-article-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderArticles(true);
      });
    });
  }

  /* ---------- macOS Spotlight (⌘K) ---------- */
  function initSpotlight() {
    const backdrop = $('#cmd-backdrop');
    const input = $('#cmd-input');
    const listEl = $('#cmd-list');
    const openBtn = $('#cmd-open');
    if (!backdrop || !input || !listEl) return;

    const actions = [
      { label: 'Systems & Architecture', hint: '#work', run: () => location.assign('#work') },
      { label: 'Experience', hint: '#jobs', run: () => location.assign('#jobs') },
      { label: 'Education', hint: '#education', run: () => location.assign('#education') },
      { label: 'Notes', hint: '#thoughts', run: () => location.assign('#thoughts') },
      { label: 'Writing & Articles', hint: '#articles', run: () => location.assign('#articles') },
      { label: 'Contact', hint: '#connect', run: () => location.assign('#connect') },
      { label: 'Perspective → Engineering Lead', hint: 'Hero', run: () => { setLens('lead'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
      { label: 'Perspective → Hands-on Architect', hint: 'Hero', run: () => { setLens('architect'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
      { label: 'Perspective → Overview', hint: 'Hero', run: () => { setLens('overview'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
      { label: 'Toggle Light / Dark Appearance', hint: 'Theme', run: () => $('#theme-toggle')?.click() },
      { label: 'Open Interactive Terminal', hint: '` or ⌘J', run: () => window.PORTFOLIO_TERMINAL?.open() },
      { label: 'Copy Email', hint: DATA.profile.email, run: () => copyEmail() },
      { label: 'Open GitHub', hint: 'github.com/shayan1998', run: () => window.open(DATA.profile.links.github, '_blank', 'noopener') },
      { label: 'Open LinkedIn', hint: 'linkedin.com', run: () => window.open(DATA.profile.links.linkedin, '_blank', 'noopener') },
      { label: 'Open Dev.to', hint: 'dev.to/leopold2', run: () => window.open(DATA.profile.links.devto, '_blank', 'noopener') },
      { label: 'Open Medium', hint: 'medium.com', run: () => window.open(DATA.profile.links.medium, '_blank', 'noopener') },
    ];

    let filtered = [...actions];
    let selectedIndex = 0;

    function renderList() {
      listEl.innerHTML = filtered
        .map(
          (item, i) => `
          <button type="button" class="cmd-item ${i === selectedIndex ? 'is-selected' : ''}" data-cmd-idx="${i}">
            <span>${escapeHtml(item.label)}</span>
            <span class="cmd-item-hint">${escapeHtml(item.hint)}</span>
          </button>`
        )
        .join('');

      $$('.cmd-item', listEl).forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.cmdIdx);
          close();
          filtered[idx]?.run();
        });
      });
    }

    function open() {
      backdrop.classList.add('is-open');
      input.value = '';
      filtered = [...actions];
      selectedIndex = 0;
      renderList();
      requestAnimationFrame(() => input.focus());
    }

    function close() {
      backdrop.classList.remove('is-open');
    }

    if (openBtn) openBtn.addEventListener('click', open);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) close();
    });

    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      filtered = actions.filter(
        (a) => a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q)
      );
      selectedIndex = 0;
      renderList();
    });

    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        backdrop.classList.contains('is-open') ? close() : open();
        return;
      }
      if (!backdrop.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIndex = (selectedIndex + 1) % Math.max(filtered.length, 1);
        renderList();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIndex = (selectedIndex - 1 + Math.max(filtered.length, 1)) % Math.max(filtered.length, 1);
        renderList();
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault();
        const action = filtered[selectedIndex];
        close();
        action.run();
      }
    });
  }

  /* ---------- Scroll-Spy Active Nav ---------- */
  function initScrollSpy() {
    const links = $$('.nav-links a[href^="#"]');
    const sections = links.map((a) => $(a.getAttribute('href'))).filter(Boolean);
    if (!sections.length || !('IntersectionObserver' in window)) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          links.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === id));
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    sections.forEach((sec) => io.observe(sec));
  }

  /* ---------- Offline Service Worker Registration ---------- */
  function registerServiceWorker() {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  /* ---------- Boot ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initRevealObserver();
    initHeroLens();
    $$('[data-copy-email]').forEach((btn) => btn.addEventListener('click', copyEmail));

    initArchitectureExplorer();
    initAriadneExplorer();
    initStorageTabs();
    renderJobs();
    renderEducation();
    initThoughtFilters();
    renderThoughts();
    initArticleFilters();
    renderArticles();
    syncDevtoArticles();
    initSpotlight();
    initScrollSpy();
    registerServiceWorker();

    const yearEl = $('#year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    window.PORTFOLIO_APP = {
      setLens,
      setTheme: (mode) => setThemeMode(mode),
      copyEmail,
      showToast,
      getArticles: () => articles,
    };
  });
})();
