/* ==========================================================================
   Shayan Mirzaie — Portfolio Interactivity
   Smooth animations · Dev.to cover images · Offline cache · Zero dependencies
   ========================================================================== */

(function () {
  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const ICONS = {
    layers:
      '<svg class="icon arch-node-icon" viewBox="0 0 24 24" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    server:
      '<svg class="icon arch-node-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="3" width="20" height="7" rx="2"/><rect x="2" y="14" width="20" height="7" rx="2"/><line x1="6" y1="6.5" x2="6.01" y2="6.5"/><line x1="6" y1="17.5" x2="6.01" y2="17.5"/></svg>',
    gauge:
      '<svg class="icon arch-node-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>',
    rocket:
      '<svg class="icon arch-node-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>',
    arrowRight:
      '<svg class="icon icon-sm arch-node-arrow" viewBox="0 0 24 24" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
    graduation:
      '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
    book:
      '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  };

  /* ---------- Utilities ---------- */
  function escapeHtml(str = '') {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function triggerFadeSwap(el) {
    if (!el) return;
    el.classList.remove('fade-swap');
    void el.offsetWidth;
    el.classList.add('fade-swap');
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

  /* ---------- Scroll Reveal Animations ---------- */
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
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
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
      el.style.transitionDelay = `${Math.min(idx * 55, 220)}ms`;
      revealObserver.observe(el);
    });
  }

  /* ---------- Cursor Spotlight on Cards ---------- */
  function bindSpotlights(root = document) {
    $$('.card', root).forEach((card) => {
      if (card.dataset.spotlightBound) return;
      card.dataset.spotlightBound = '1';
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      });
    });
  }

  /* ---------- Dual-Lens Switcher (Silky Moving Toggle + Slow Crossfade) ---------- */
  let currentLens = 'overview';
  let lensSwapTimer = null;

  function moveLensIndicator(activeBtn, animate = true) {
    const indicator = $('#lens-indicator');
    if (!indicator || !activeBtn) return;

    indicator.classList.toggle('is-animated', animate);
    indicator.style.width = `${activeBtn.offsetWidth}px`;
    indicator.style.height = `${activeBtn.offsetHeight}px`;
    indicator.style.transform = `translate3d(${activeBtn.offsetLeft}px, ${activeBtn.offsetTop}px, 0)`;
    indicator.classList.add('is-ready');
  }

  function setLens(lens) {
    const copy = DATA.lensCopy[lens];
    if (!copy || lens === currentLens) return;
    currentLens = lens;

    let activeBtn = null;
    $$('.lens-btn').forEach((btn) => {
      const active = btn.dataset.lens === lens;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
      if (active) activeBtn = btn;
    });

    moveLensIndicator(activeBtn, true);

    const visualEl = $('#hero-visual');
    if (visualEl) visualEl.dataset.mode = lens;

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
          <div class="glance-head">
            <span class="glance-title">
              <span class="brand-dot" aria-hidden="true"></span>
              <span>${escapeHtml(g.title)}</span>
            </span>
            <span class="tag tag-gold">${escapeHtml(g.badge)}</span>
          </div>
          <dl class="glance-list">
            ${g.rows
              .map(
                (r) => `
              <div class="glance-row">
                <dt>${escapeHtml(r.label)}</dt>
                <dd>${escapeHtml(r.value)}</dd>
              </div>`
              )
              .join('')}
          </dl>
          <div class="pill-row glance-pills">
            ${g.pills.map((p) => `<span class="tag">${escapeHtml(p)}</span>`).join('')}
          </div>
        `;
      }

      requestAnimationFrame(() => {
        headlineEl.classList.remove('is-fading');
        leadEl.classList.remove('is-fading');
        if (glanceEl) glanceEl.classList.remove('is-fading');
      });
    }, 210);
  }

  /* ---------- Subtle 3D Tilt & Node Inspector on Hero Visual ---------- */
  function initHeroVisualParallax() {
    const visual = $('#hero-visual');
    const stage = $('#orbit-stage');
    const caption = $('#orbit-caption');
    const captionText = $('#orbit-caption-text');
    if (!visual || !stage) return;

    const defaultCaption = 'Hover a node to inspect the system';

    visual.addEventListener('pointermove', (e) => {
      const rect = visual.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      const dx = (nx * 14).toFixed(1);
      const dy = (ny * 14).toFixed(1);
      const rx = (-ny * 7).toFixed(1);
      const ry = (nx * 7).toFixed(1);
      stage.style.transform = `translate3d(${dx}px, ${dy}px, 0) rotateX(${rx}deg) rotateY(${ry}deg)`;
    });

    visual.addEventListener('pointerleave', () => {
      stage.style.transform = 'translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg)';
      if (caption && captionText) {
        caption.classList.remove('is-active');
        captionText.textContent = defaultCaption;
      }
    });

    $$('.constellation-node', visual).forEach((node) => {
      node.addEventListener('pointerenter', () => {
        if (!caption || !captionText) return;
        captionText.textContent = node.dataset.nodeInfo || defaultCaption;
        caption.classList.add('is-active');
      });
      node.addEventListener('pointerleave', () => {
        if (!caption || !captionText) return;
        caption.classList.remove('is-active');
        captionText.textContent = defaultCaption;
      });
    });
  }

  /* ---------- Reusable Smooth Sliding & Crossfade Helpers ---------- */
  const crossfadeTimers = new WeakMap();

  function crossfadeSwap(el, updateFn) {
    if (!el) return;
    el.classList.add('smooth-panel');
    clearTimeout(crossfadeTimers.get(el));
    el.classList.add('is-fading');
    const timer = setTimeout(() => {
      updateFn();
      requestAnimationFrame(() => el.classList.remove('is-fading'));
    }, 185);
    crossfadeTimers.set(el, timer);
  }

  function moveHorizontalPill(container, indicator, activeBtn, animate = true) {
    if (!container || !indicator || !activeBtn) return;
    indicator.classList.toggle('is-animated', animate);
    indicator.style.width = `${activeBtn.offsetWidth}px`;
    indicator.style.height = `${activeBtn.offsetHeight}px`;
    indicator.style.transform = `translate3d(${activeBtn.offsetLeft}px, ${activeBtn.offsetTop}px, 0)`;
    indicator.classList.add('is-ready');
  }

  function moveVerticalPill(container, indicator, activeBtn, animate = true) {
    if (!container || !indicator || !activeBtn) return;
    indicator.classList.toggle('is-animated', animate);
    indicator.style.height = `${activeBtn.offsetHeight}px`;
    indicator.style.transform = `translate3d(0, ${activeBtn.offsetTop}px, 0)`;
    indicator.classList.add('is-ready');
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
            <div class="arch-node-left">
              ${ICONS[layer.icon] || ICONS.layers}
              <div>
                <span class="arch-node-title">${escapeHtml(layer.title)}</span>
                <span class="arch-node-sub">${escapeHtml(layer.sub)}</span>
              </div>
            </div>
            ${ICONS.arrowRight}
          </button>`
        )
        .join('');

    const indicator = $('#arch-indicator', stackEl);

    function renderDetail() {
      const active = DATA.archLayers.find((l) => l.id === activeId) || DATA.archLayers[0];
      detailEl.innerHTML = `
        <div>
          <span class="tag tag-gold">${escapeHtml(active.badge)}</span>
          <h4>${escapeHtml(active.detailTitle)}</h4>
          <p>${escapeHtml(active.detailDesc)}</p>
        </div>
        <ul class="arch-bullets">
          ${active.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
        </ul>
      `;
    }

    renderDetail();
    requestAnimationFrame(() => moveVerticalPill(stackEl, indicator, $('.arch-node.is-active', stackEl), false));
    window.addEventListener('resize', () => moveVerticalPill(stackEl, indicator, $('.arch-node.is-active', stackEl), false));

    $$('.arch-node', stackEl).forEach((btn) => {
      btn.addEventListener('click', () => {
        if (activeId === btn.dataset.arch) return;
        activeId = btn.dataset.arch;
        $$('.arch-node', stackEl).forEach((b) => b.classList.toggle('is-active', b === btn));
        moveVerticalPill(stackEl, indicator, btn, true);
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
      `<span class="tab-indicator" aria-hidden="true"></span>` +
      Object.entries(DATA.ariadneShells)
        .map(
          ([key, item]) => `
          <button type="button" class="shell-tab ${key === activeKey ? 'is-active' : ''}" data-shell="${key}">
            ${escapeHtml(item.label)}
          </button>`
        )
        .join('');

    const indicator = $('.tab-indicator', tabsEl);

    function renderBox() {
      const current = DATA.ariadneShells[activeKey];
      boxEl.innerHTML = `
        <div class="flow-pipeline" aria-label="Ariadne workflow">
          ${current.pipeline
            .map(
              (step, idx) =>
                `<span class="flow-step ${idx === 1 ? 'is-core' : ''}">${escapeHtml(step)}</span>${
                  idx < current.pipeline.length - 1 ? '<span class="flow-arrow">→</span>' : ''
                }`
            )
            .join('')}
        </div>
        <p class="card-desc">${escapeHtml(current.summary)}</p>
      `;
    }

    renderBox();
    requestAnimationFrame(() => moveHorizontalPill(tabsEl, indicator, $('.shell-tab.is-active', tabsEl), false));
    window.addEventListener('resize', () => moveHorizontalPill(tabsEl, indicator, $('.shell-tab.is-active', tabsEl), false));

    $$('.shell-tab', tabsEl).forEach((btn) => {
      btn.addEventListener('click', () => {
        if (activeKey === btn.dataset.shell) return;
        activeKey = btn.dataset.shell;
        $$('.shell-tab', tabsEl).forEach((b) => b.classList.toggle('is-active', b === btn));
        moveHorizontalPill(tabsEl, indicator, btn, true);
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
      `<span class="tab-indicator" aria-hidden="true"></span>` +
      Object.entries(DATA.storageTabs)
        .map(
          ([key, item]) => `
          <button type="button" class="shell-tab ${key === activeKey ? 'is-active' : ''}" data-storage="${key}">
            ${escapeHtml(item.label)}
          </button>`
        )
        .join('');

    const indicator = $('.tab-indicator', tabsEl);

    function renderCode() {
      codeEl.textContent = DATA.storageTabs[activeKey].code;
    }

    renderCode();
    requestAnimationFrame(() => moveHorizontalPill(tabsEl, indicator, $('.shell-tab.is-active', tabsEl), false));
    window.addEventListener('resize', () => moveHorizontalPill(tabsEl, indicator, $('.shell-tab.is-active', tabsEl), false));

    $$('.shell-tab', tabsEl).forEach((btn) => {
      btn.addEventListener('click', () => {
        if (activeKey === btn.dataset.storage) return;
        activeKey = btn.dataset.storage;
        $$('.shell-tab', tabsEl).forEach((b) => b.classList.toggle('is-active', b === btn));
        moveHorizontalPill(tabsEl, indicator, btn, true);
        crossfadeSwap(codeEl, renderCode);
      });
    });
  }

  /* ---------- Jobs Renderer ---------- */
  function renderJobs() {
    const container = $('#jobs-list');
    if (!container) return;

    container.innerHTML = DATA.jobs
      .map(
        (job) => `
        <article class="card job-card reveal">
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
            <div class="pill-row">
              ${job.tags.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
            </div>
          </div>
        </article>`
      )
      .join('');

    bindSpotlights(container);
    observeReveals(container);
  }

  /* ---------- Dedicated Education Renderer (2 Degrees) ---------- */
  function renderEducation() {
    const container = $('#education-grid');
    if (!container || !DATA.education) return;

    container.innerHTML = DATA.education
      .map(
        (edu, idx) => `
        <article class="card edu-card reveal">
          <div>
            <div class="edu-top">
              <span class="icon-box ${idx === 1 ? 'icon-box-sage' : ''}">${ICONS.graduation}</span>
              <span class="tag ${idx === 0 ? 'tag-gold' : 'tag-sage'}">${escapeHtml(edu.level)}</span>
            </div>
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

    bindSpotlights(container);
    observeReveals(container);
  }

  /* ---------- Thoughts Renderer & Filter ---------- */
  let thoughtFilter = 'all';

  function renderThoughts(animate = false) {
    const container = $('#thoughts-grid');
    if (!container) return;

    const list =
      thoughtFilter === 'all'
        ? DATA.thoughts
        : DATA.thoughts.filter((t) => t.category === thoughtFilter);

    const tagClass = (cat) =>
      cat === 'ai' ? 'tag-gold' : cat === 'leadership' ? 'tag-sage' : 'tag-rose';

    container.innerHTML = list
      .map(
        (t) => `
        <article class="card thought-card ${animate ? 'fade-swap' : 'reveal'}">
          <div>
            <span class="tag ${tagClass(t.category)}" style="margin-bottom: 16px;">${escapeHtml(t.label)}</span>
            <h3 class="thought-quote">“${escapeHtml(t.quote)}”</h3>
            <p class="thought-body">${escapeHtml(t.body)}</p>
          </div>
          <div class="thought-footer">
            <span>${escapeHtml(t.context)}</span>
          </div>
        </article>`
      )
      .join('');

    bindSpotlights(container);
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

  /* ---------- Auto-Updating Articles with Cover Images & Offline Cache ---------- */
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
      container.innerHTML = `<div class="card"><p class="card-desc">No articles in this topic yet — explore the full archive on <a href="${DATA.profile.links.devto}" target="_blank" rel="noopener" style="color: var(--accent-primary);">Dev.to</a>.</p></div>`;
      return;
    }

    container.innerHTML = list
      .slice(0, 6)
      .map(
        (a) => `
        <a class="card article-card ${animate ? 'fade-swap' : 'reveal'}" href="${escapeHtml(a.url)}" target="_blank" rel="noopener noreferrer">
          <div class="article-cover-wrap">
            ${
              a.coverImage
                ? `<img class="article-cover" src="${escapeHtml(a.coverImage)}" alt="${escapeHtml(a.title)}" loading="lazy" decoding="async" />`
                : `<div class="article-cover-fallback">${ICONS.book}<span>${escapeHtml(a.category || 'Article')}</span></div>`
            }
          </div>
          <div class="article-body">
            <div>
              <div class="article-meta">
                <span>${escapeHtml(a.publishedAt)}</span>
                <span>·</span>
                <span>${escapeHtml(a.readingTime)} min read</span>
                ${a.reactions ? `<span>·</span><span>♥ ${escapeHtml(a.reactions)}</span>` : ''}
              </div>
              <h3 class="article-title">${escapeHtml(a.title)}</h3>
              <p class="article-desc">${escapeHtml(a.description || '')}</p>
            </div>
            <div class="article-bottom">
              <div class="pill-row">
                ${(a.tags || [])
                  .slice(0, 2)
                  .map((t) => `<span class="tag">#${escapeHtml(t)}</span>`)
                  .join('')}
              </div>
              <span class="article-read">Read →</span>
            </div>
          </div>
        </a>`
      )
      .join('');

    // Graceful offline fallback if a cover image fails to load
    $$('.article-cover', container).forEach((img) => {
      img.addEventListener('error', () => {
        const wrap = img.parentElement;
        if (wrap) {
          wrap.innerHTML = `<div class="article-cover-fallback">${ICONS.book}<span>Dev.to Article</span></div>`;
        }
      });
    });

    bindSpotlights(container);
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
      if (badge) badge.textContent = 'Offline / Cached archive ready';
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

  /* ---------- Command Palette (⌘K) ---------- */
  function initCommandPalette() {
    const backdrop = $('#cmd-backdrop');
    const input = $('#cmd-input');
    const listEl = $('#cmd-list');
    const openBtn = $('#cmd-open');
    if (!backdrop || !input || !listEl) return;

    const actions = [
      { label: 'Jump to Systems & Architecture', hint: '#work', run: () => location.assign('#work') },
      { label: 'Jump to Experience', hint: '#jobs', run: () => location.assign('#jobs') },
      { label: 'Jump to Education', hint: '#education', run: () => location.assign('#education') },
      { label: 'Jump to Thoughts', hint: '#thoughts', run: () => location.assign('#thoughts') },
      { label: 'Jump to Articles', hint: '#articles', run: () => location.assign('#articles') },
      { label: 'Jump to Connect', hint: '#connect', run: () => location.assign('#connect') },
      { label: 'Lens → Engineering Lead', hint: 'Hero', run: () => { setLens('lead'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
      { label: 'Lens → Hands-on Architect', hint: 'Hero', run: () => { setLens('architect'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
      { label: 'Lens → Overview', hint: 'Hero', run: () => { setLens('overview'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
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
    initRevealObserver();
    bindSpotlights();
    $$('.lens-btn').forEach((btn) => btn.addEventListener('click', () => setLens(btn.dataset.lens)));
    requestAnimationFrame(() => moveLensIndicator($('.lens-btn.is-active'), false));
    window.addEventListener('resize', () => moveLensIndicator($('.lens-btn.is-active'), false));
    $$('[data-copy-email]').forEach((btn) => btn.addEventListener('click', copyEmail));

    initHeroVisualParallax();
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
    initCommandPalette();
    initScrollSpy();
    registerServiceWorker();

    const yearEl = $('#year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  });
})();
