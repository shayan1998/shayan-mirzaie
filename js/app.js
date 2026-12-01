/* ==========================================================================
   Shayan Mirzaie — Stripe / Linear Precision Craft Interactivity
   Topology Workbench · Code Copy · Keyboard Shortcuts (⌘K, C, T) · Dev.to Sync
   ========================================================================== */

(function () {
  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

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
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2200);
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(label || `Copied ${text}`);
    } catch {
      if (text.includes('@')) window.location.href = `mailto:${text}`;
    }
  }

  function copyEmail() {
    copyText(DATA.profile.email, `Copied ${DATA.profile.email}`);
  }

  /* ---------- Theme Toggle (Light Studio / Linear Graphite Dark) ---------- */
  function initThemeToggle() {
    const btn = $('#theme-toggle');
    const meta = $('#theme-color-meta');
    if (!btn) return;

    function applyTheme(theme) {
      const isDark = theme === 'dark';
      if (isDark) document.documentElement.setAttribute('data-theme', 'dark');
      else document.documentElement.removeAttribute('data-theme');
      if (meta) meta.setAttribute('content', isDark ? '#0b0c0e' : '#ffffff');
      try {
        localStorage.setItem('shayan_linear_theme', isDark ? 'dark' : 'light');
      } catch {}
    }

    btn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      showToast(next === 'dark' ? 'Theme: Graphite Dark' : 'Theme: Studio Light');
    });
  }

  /* ---------- Interactive Hero Topology ---------- */
  function initTopology() {
    const nodes = $$('#topology-nodes .topo-node');
    const readout = $('#topology-readout');
    if (!nodes.length || !readout) return;

    function activate(node) {
      nodes.forEach((n) => n.classList.toggle('is-active', n === node));
      readout.textContent = node.dataset.topo || '';
    }

    nodes.forEach((node) => {
      node.addEventListener('click', () => activate(node));
      node.addEventListener('pointerenter', () => activate(node));
    });
  }

  /* ---------- Perspective Switcher + Workbench Spec Sheet ---------- */
  function setLens(lens) {
    const copy = DATA.lensCopy[lens];
    if (!copy) return;

    $$('#lens-bar .lens-tab').forEach((btn) => {
      const active = btn.dataset.lens === lens;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    $('#hero-headline').textContent = copy.headline;
    $('#hero-lead').textContent = copy.lead;

    const specsEl = $('#hero-glance-body');
    if (specsEl && copy.glance) {
      specsEl.innerHTML = `
        <dl>
          ${copy.glance.rows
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
  }

  function initLensTabs() {
    setLens('overview');
    $$('#lens-bar .lens-tab').forEach((btn) => {
      btn.addEventListener('click', () => setLens(btn.dataset.lens));
    });
  }

  /* ---------- 01. Architecture Matrix ---------- */
  function initArchitectureMatrix() {
    const listEl = $('#arch-stack');
    const detailEl = $('#arch-detail');
    if (!listEl || !detailEl) return;

    let activeId = DATA.archLayers[0].id;

    function render() {
      listEl.innerHTML = DATA.archLayers
        .map(
          (layer, idx) => `
          <button
            type="button"
            class="arch-row-btn ${layer.id === activeId ? 'is-active' : ''}"
            data-arch="${layer.id}"
            role="tab"
            aria-selected="${layer.id === activeId}"
          >
            <span class="arch-idx">0${idx + 1}</span>
            <span>
              <span class="arch-row-title">${escapeHtml(layer.title)}</span>
              <span class="arch-row-sub">${escapeHtml(layer.sub)}</span>
            </span>
          </button>`
        )
        .join('');

      $$('.arch-row-btn', listEl).forEach((btn) => {
        btn.addEventListener('click', () => {
          activeId = btn.dataset.arch;
          render();
        });
      });

      const active = DATA.archLayers.find((l) => l.id === activeId) || DATA.archLayers[0];
      detailEl.innerHTML = `
        <div>
          <span class="mono-badge">${escapeHtml(active.badge)}</span>
          <h3>${escapeHtml(active.detailTitle)}</h3>
          <p>${escapeHtml(active.detailDesc)}</p>
        </div>
        <ul class="arch-bullets">
          ${active.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
        </ul>
      `;
    }

    render();
  }

  /* ---------- Ariadne Interactive Tabs ---------- */
  function initAriadne() {
    const tabsEl = $('#ariadne-tabs');
    const boxEl = $('#ariadne-box');
    if (!tabsEl || !boxEl) return;

    let activeKey = 'plugin';

    function render() {
      tabsEl.innerHTML = Object.entries(DATA.ariadneShells)
        .map(
          ([key, item]) => `
          <button type="button" class="inline-tab ${key === activeKey ? 'is-active' : ''}" data-shell="${key}" role="tab" aria-selected="${key === activeKey}">
            ${escapeHtml(item.label)}
          </button>`
        )
        .join('');

      $$('.inline-tab', tabsEl).forEach((btn) => {
        btn.addEventListener('click', () => {
          activeKey = btn.dataset.shell;
          render();
        });
      });

      const current = DATA.ariadneShells[activeKey];
      boxEl.innerHTML = `
        <div class="flow-pipeline">
          ${current.pipeline
            .map(
              (step, idx) =>
                `<span class="flow-step ${idx === 1 ? 'is-core' : ''}">${escapeHtml(step)}</span>${
                  idx < current.pipeline.length - 1 ? '<span class="flow-arrow">→</span>' : ''
                }`
            )
            .join('')}
        </div>
        <p class="ariadne-summary">${escapeHtml(current.summary)}</p>
      `;
    }

    render();
  }

  /* ---------- Stripe Docs Code Panel (namespaced-storage) ---------- */
  function initStorageCode() {
    const tabsEl = $('#storage-tabs');
    const codeEl = $('#storage-code');
    const copyBtn = $('#copy-code-btn');
    if (!tabsEl || !codeEl) return;

    let activeKey = 'api';

    function render() {
      tabsEl.innerHTML = Object.entries(DATA.storageTabs)
        .map(
          ([key, item]) => `
          <button type="button" class="code-tab ${key === activeKey ? 'is-active' : ''}" data-st="${key}" role="tab" aria-selected="${key === activeKey}">
            ${escapeHtml(item.label)}
          </button>`
        )
        .join('');

      $$('.code-tab', tabsEl).forEach((btn) => {
        btn.addEventListener('click', () => {
          activeKey = btn.dataset.st;
          render();
        });
      });

      codeEl.textContent = DATA.storageTabs[activeKey].code;
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        copyText(DATA.storageTabs[activeKey].code, 'Copied snippet');
      });
    }

    render();
  }

  /* ---------- 02. Experience (Linear Changelog) ---------- */
  function renderJobs() {
    const container = $('#jobs-list');
    if (!container) return;

    container.innerHTML = DATA.jobs
      .map(
        (job) => `
        <article class="changelog-row">
          <div class="changelog-meta">
            <div class="changelog-period">${escapeHtml(job.period)}</div>
            <div class="changelog-company">${escapeHtml(job.company)}</div>
            <div class="changelog-scale">${escapeHtml(job.scale)}</div>
          </div>
          <div class="changelog-body">
            <h3 class="changelog-role">${escapeHtml(job.role)}</h3>
            <p class="changelog-summary">${escapeHtml(job.summary)}</p>
            ${
              job.highlights.length
                ? `<ul class="changelog-highlights">${job.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>`
                : ''
            }
            <div class="tag-row">
              ${job.tags.map((t) => `<span class="mono-badge">${escapeHtml(t)}</span>`).join('')}
            </div>
          </div>
        </article>`
      )
      .join('');
  }

  /* ---------- 03. Education ---------- */
  function renderEducation() {
    const container = $('#education-grid');
    if (!container || !DATA.education) return;

    container.innerHTML = DATA.education
      .map(
        (edu) => `
        <article class="edu-cell">
          <div>
            <span class="mono-kicker">${escapeHtml(edu.level.toUpperCase())}</span>
            <h3 class="edu-degree">${escapeHtml(edu.degree)}</h3>
            <p class="edu-school">${escapeHtml(edu.school)}</p>
          </div>
          <div class="edu-period">${escapeHtml(edu.period)} · Computer Science &amp; Engineering</div>
        </article>`
      )
      .join('');
  }

  /* ---------- 04. Principles ---------- */
  let thoughtFilter = 'all';

  function renderThoughts() {
    const container = $('#thoughts-grid');
    if (!container) return;

    const list =
      thoughtFilter === 'all'
        ? DATA.thoughts
        : DATA.thoughts.filter((t) => t.category === thoughtFilter);

    container.innerHTML = list
      .map(
        (t, idx) => `
        <article class="principle-cell">
          <div>
            <div class="principle-head">
              <span class="mono-kicker" style="margin-bottom: 0;">0${idx + 1}</span>
              <span class="mono-badge">${escapeHtml(t.label)}</span>
            </div>
            <h3 class="principle-quote">“${escapeHtml(t.quote)}”</h3>
            <p class="principle-body">${escapeHtml(t.body)}</p>
          </div>
          <div class="principle-source">${escapeHtml(t.context)}</div>
        </article>`
      )
      .join('');
  }

  function initThoughtFilters() {
    $$('[data-thought-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        thoughtFilter = btn.dataset.thoughtFilter;
        $$('[data-thought-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderThoughts();
      });
    });
  }

  /* ---------- 05. Writing (Dev.to Live Sync) ---------- */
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

  function renderArticles() {
    const container = $('#articles-grid');
    if (!container) return;

    const list =
      articleFilter === 'all' ? articles : articles.filter((a) => a.category === articleFilter);

    if (!list.length) {
      container.innerHTML = `<p style="font-size:0.88rem;color:var(--ink-secondary);">No posts in this topic yet — explore <a href="${DATA.profile.links.devto}" target="_blank" rel="noopener" class="inline-link">dev.to/leopold2 ↗</a></p>`;
      return;
    }

    container.innerHTML = list
      .slice(0, 6)
      .map(
        (a) => `
        <a class="article-card" href="${escapeHtml(a.url)}" target="_blank" rel="noopener noreferrer">
          <div class="article-cover-wrap">
            ${
              a.coverImage
                ? `<img class="article-cover" src="${escapeHtml(a.coverImage)}" alt="${escapeHtml(a.title)}" loading="lazy" decoding="async" />`
                : `<div class="article-cover-fallback">${escapeHtml(a.category || 'Article')}</div>`
            }
          </div>
          <div class="article-body">
            <div class="article-meta">${escapeHtml(a.publishedAt)} · ${escapeHtml(a.readingTime)} min read</div>
            <h3 class="article-title">${escapeHtml(a.title)}</h3>
            <p class="article-desc">${escapeHtml(a.description || '')}</p>
            <span class="article-read">Read article →</span>
          </div>
        </a>`
      )
      .join('');

    $$('.article-cover', container).forEach((img) => {
      img.addEventListener('error', () => {
        if (img.parentElement) img.parentElement.innerHTML = `<div class="article-cover-fallback">Article</div>`;
      });
    });
  }

  async function syncDevtoArticles() {
    const badge = $('#articles-sync-status');
    const url = `https://dev.to/api/articles?username=${encodeURIComponent(DATA.profile.devtoUsername)}&per_page=12`;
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
            tags: Array.isArray(item.tag_list) ? item.tag_list : [],
          };
          mapped.category = inferCategory(mapped);
          return mapped;
        });

      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(articles));
      } catch {}

      renderArticles();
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
        renderArticles();
      });
    });
  }

  /* ---------- Linear Command Palette (⌘K) + Shortcuts (C, T) ---------- */
  function initCommandPalette() {
    const backdrop = $('#cmd-backdrop');
    const input = $('#cmd-input');
    const listEl = $('#cmd-list');
    if (!backdrop || !input || !listEl) return;

    const actions = [
      { label: 'Jump to Systems & Tools', hint: '#work', run: () => location.assign('#work') },
      { label: 'Jump to Changelog (Experience)', hint: '#jobs', run: () => location.assign('#jobs') },
      { label: 'Jump to Education', hint: '#education', run: () => location.assign('#education') },
      { label: 'Jump to Principles', hint: '#thoughts', run: () => location.assign('#thoughts') },
      { label: 'Jump to Writing', hint: '#articles', run: () => location.assign('#articles') },
      { label: 'Jump to Contact', hint: '#connect', run: () => location.assign('#connect') },
      { label: 'Perspective → Engineering Lead', hint: 'Hero', run: () => { setLens('lead'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
      { label: 'Perspective → Hands-on Architect', hint: 'Hero', run: () => { setLens('architect'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
      { label: 'Perspective → Overview', hint: 'Hero', run: () => { setLens('overview'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
      { label: 'Toggle Light / Dark Theme', hint: 'T', run: () => $('#theme-toggle')?.click() },
      { label: 'Copy Email', hint: 'C', run: () => copyEmail() },
      { label: 'Open GitHub', hint: 'github.com/shayan1998', run: () => window.open(DATA.profile.links.github, '_blank', 'noopener') },
      { label: 'Open LinkedIn', hint: 'linkedin.com', run: () => window.open(DATA.profile.links.linkedin, '_blank', 'noopener') },
      { label: 'Open Dev.to', hint: 'dev.to/leopold2', run: () => window.open(DATA.profile.links.devto, '_blank', 'noopener') },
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

    $('#cmd-open')?.addEventListener('click', open);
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

      const tag = document.activeElement?.tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA';

      if (!backdrop.classList.contains('is-open')) {
        if (!inInput && !e.metaKey && !e.ctrlKey && !e.altKey) {
          if (e.key.toLowerCase() === 'c') copyEmail();
          else if (e.key.toLowerCase() === 't') $('#theme-toggle')?.click();
        }
        return;
      }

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
      { rootMargin: '-30% 0px -60% 0px' }
    );

    sections.forEach((sec) => io.observe(sec));
  }

  /* ---------- Service Worker ---------- */
  function registerServiceWorker() {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  /* ---------- Boot ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initTopology();
    initLensTabs();
    initArchitectureMatrix();
    initAriadne();
    initStorageCode();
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

    $$('[data-copy-email]').forEach((btn) => btn.addEventListener('click', copyEmail));

    const yearEl = $('#year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  });
})();
