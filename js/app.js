/* ==========================================================================
   Shayan Mirzaie — Swiss Editorial / Print Broadsheet Interactivity
   Day & Night Editions · Broadsheet Index (⌘K, N, C) · Live Dev.to Dispatch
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

  /* ---------- Day / Night Edition Toggle ---------- */
  function initThemeToggle() {
    const btn = $('#theme-toggle');
    const label = $('#theme-label');
    const meta = $('#theme-color-meta');
    if (!btn) return;

    function syncLabel() {
      const isNight = document.documentElement.getAttribute('data-theme') === 'night';
      if (label) label.textContent = isNight ? 'DAY EDITION' : 'NIGHT EDITION';
      if (meta) meta.setAttribute('content', isNight ? '#121110' : '#f6f3ec');
    }

    function applyTheme(mode) {
      if (mode === 'night') document.documentElement.setAttribute('data-theme', 'night');
      else document.documentElement.removeAttribute('data-theme');
      syncLabel();
      try {
        localStorage.setItem('shayan_swiss_theme', mode);
      } catch {}
    }

    syncLabel();
    btn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'night' ? 'day' : 'night';
      applyTheme(next);
      showToast(next === 'night' ? 'Night Edition' : 'Day Edition');
    });
  }

  /* ---------- Front Page Perspective Switcher ---------- */
  function setLens(lens) {
    const copy = DATA.lensCopy[lens];
    if (!copy) return;

    $$('#lens-bar .edition-tab').forEach((btn) => {
      const active = btn.dataset.lens === lens;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    $('#hero-headline').textContent = copy.headline;
    $('#hero-lead').textContent = copy.lead;

    const factEl = $('#hero-glance-body');
    if (factEl && copy.glance) {
      factEl.innerHTML = `
        <div class="fact-title">${escapeHtml(copy.glance.title)} · ${escapeHtml(copy.glance.badge)}</div>
        <dl>
          ${copy.glance.rows
            .map(
              (r) => `
            <div class="fact-row">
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
    $$('#lens-bar .edition-tab').forEach((btn) => {
      btn.addEventListener('click', () => setLens(btn.dataset.lens));
    });
  }

  /* ---------- I. Systems Reader ---------- */
  function initArchitectureReader() {
    const tocEl = $('#arch-stack');
    const essayEl = $('#arch-detail');
    if (!tocEl || !essayEl) return;

    let activeId = DATA.archLayers[0].id;

    function render() {
      tocEl.innerHTML = DATA.archLayers
        .map(
          (layer, idx) => `
          <button type="button" class="toc-btn ${layer.id === activeId ? 'is-active' : ''}" data-arch="${layer.id}" role="tab" aria-selected="${layer.id === activeId}">
            <span class="toc-num">0${idx + 1}</span>
            <span>
              <span class="toc-title">${escapeHtml(layer.title)}</span>
              <span class="toc-sub">${escapeHtml(layer.sub)}</span>
            </span>
          </button>`
        )
        .join('');

      $$('.toc-btn', tocEl).forEach((btn) => {
        btn.addEventListener('click', () => {
          activeId = btn.dataset.arch;
          render();
        });
      });

      const active = DATA.archLayers.find((l) => l.id === activeId) || DATA.archLayers[0];
      essayEl.innerHTML = `
        <div>
          <p class="kicker">${escapeHtml(active.badge)}</p>
          <h3>${escapeHtml(active.detailTitle)}</h3>
          <p>${escapeHtml(active.detailDesc)}</p>
        </div>
        <ul class="editorial-bullets">
          ${active.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
        </ul>
      `;
    }

    render();
  }

  /* ---------- Ariadne Featurette ---------- */
  function initAriadne() {
    const tabsEl = $('#ariadne-tabs');
    const boxEl = $('#ariadne-box');
    if (!tabsEl || !boxEl) return;

    let activeKey = 'plugin';

    function render() {
      tabsEl.innerHTML = Object.entries(DATA.ariadneShells)
        .map(
          ([key, item]) => `
          <button type="button" class="edition-tab ${key === activeKey ? 'is-active' : ''}" data-shell="${key}" role="tab" aria-selected="${key === activeKey}">
            ${escapeHtml(item.label)}
          </button>`
        )
        .join('');

      $$('.edition-tab', tabsEl).forEach((btn) => {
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
        <p class="featurette-summary">${escapeHtml(current.summary)}</p>
      `;
    }

    render();
  }

  /* ---------- namespaced-storage Code Plate ---------- */
  function initStoragePlate() {
    const tabsEl = $('#storage-tabs');
    const codeEl = $('#storage-code');
    const copyBtn = $('#copy-code-btn');
    if (!tabsEl || !codeEl) return;

    let activeKey = 'api';

    function render() {
      tabsEl.innerHTML = Object.entries(DATA.storageTabs)
        .map(
          ([key, item]) => `
          <button type="button" class="edition-tab ${key === activeKey ? 'is-active' : ''}" data-st="${key}" role="tab" aria-selected="${key === activeKey}">
            ${escapeHtml(item.label)}
          </button>`
        )
        .join('');

      $$('.edition-tab', tabsEl).forEach((btn) => {
        btn.addEventListener('click', () => {
          activeKey = btn.dataset.st;
          render();
        });
      });

      codeEl.textContent = DATA.storageTabs[activeKey].code;
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        copyText(DATA.storageTabs[activeKey].code, 'Copied code snippet');
      });
    }

    render();
  }

  /* ---------- II. Career ---------- */
  function renderJobs() {
    const container = $('#jobs-list');
    if (!container) return;

    container.innerHTML = DATA.jobs
      .map(
        (job) => `
        <article class="cv-row">
          <div class="cv-meta">
            <div class="cv-period">${escapeHtml(job.period)}</div>
            <div class="cv-company">${escapeHtml(job.company)}</div>
            <div class="cv-scale">${escapeHtml(job.scale)}</div>
          </div>
          <div class="cv-body">
            <h3 class="cv-role">${escapeHtml(job.role)}</h3>
            <p class="cv-summary">${escapeHtml(job.summary)}</p>
            ${
              job.highlights.length
                ? `<ul class="cv-highlights">${job.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>`
                : ''
            }
            <div class="cv-tags">${job.tags.map((t) => escapeHtml(t)).join(' · ')}</div>
          </div>
        </article>`
      )
      .join('');
  }

  /* ---------- III. Education ---------- */
  function renderEducation() {
    const container = $('#education-grid');
    if (!container || !DATA.education) return;

    container.innerHTML = DATA.education
      .map(
        (edu) => `
        <article class="edu-col">
          <div>
            <p class="kicker">${escapeHtml(edu.level)}</p>
            <h3 class="edu-degree">${escapeHtml(edu.degree)}</h3>
            <p class="edu-school">${escapeHtml(edu.school)}</p>
          </div>
          <div class="edu-period">${escapeHtml(edu.period)} · Computer Science &amp; Engineering</div>
        </article>`
      )
      .join('');
  }

  /* ---------- IV. Notes (Pull-Quotes) ---------- */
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
        (t) => `
        <article class="quote-cell">
          <div>
            <p class="kicker">${escapeHtml(t.label)}</p>
            <h3 class="quote-text">“${escapeHtml(t.quote)}”</h3>
            <p class="quote-body">${escapeHtml(t.body)}</p>
          </div>
          <div class="quote-source">— ${escapeHtml(t.context)}</div>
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

  /* ---------- V. Dispatch (Dev.to Live Sync) ---------- */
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
      container.innerHTML = `<p style="font-size:0.9rem;color:var(--ink-secondary);">No essays in this category yet — see the full archive on <a href="${DATA.profile.links.devto}" target="_blank" rel="noopener" class="editorial-link">Dev.to ↗</a></p>`;
      return;
    }

    container.innerHTML = list
      .slice(0, 6)
      .map(
        (a) => `
        <a class="dispatch-card" href="${escapeHtml(a.url)}" target="_blank" rel="noopener noreferrer">
          <div class="dispatch-cover-wrap">
            ${
              a.coverImage
                ? `<img class="dispatch-cover" src="${escapeHtml(a.coverImage)}" alt="${escapeHtml(a.title)}" loading="lazy" decoding="async" />`
                : `<div class="dispatch-cover-fallback">${escapeHtml(a.category || 'Essay')}</div>`
            }
          </div>
          <div class="dispatch-meta">${escapeHtml(a.publishedAt)} · ${escapeHtml(a.readingTime)} min read</div>
          <h3 class="dispatch-title">${escapeHtml(a.title)}</h3>
          <p class="dispatch-desc">${escapeHtml(a.description || '')}</p>
          <span class="dispatch-read">Read dispatch →</span>
        </a>`
      )
      .join('');

    $$('.dispatch-cover', container).forEach((img) => {
      img.addEventListener('error', () => {
        if (img.parentElement) img.parentElement.innerHTML = `<div class="dispatch-cover-fallback">Essay</div>`;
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
      if (badge) badge.textContent = `Synced with Dev.to — ${articles.length} published essays.`;
    } catch {
      if (badge) badge.textContent = 'Offline archive ready.';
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

  /* ---------- Broadsheet Index (⌘K) + Shortcuts (N, C) ---------- */
  function initIndexModal() {
    const backdrop = $('#cmd-backdrop');
    const input = $('#cmd-input');
    const listEl = $('#cmd-list');
    if (!backdrop || !input || !listEl) return;

    const actions = [
      { label: 'I. Systems & Architecture', hint: '#work', run: () => location.assign('#work') },
      { label: 'II. Career (Curriculum Vitae)', hint: '#jobs', run: () => location.assign('#jobs') },
      { label: 'III. Education', hint: '#education', run: () => location.assign('#education') },
      { label: 'IV. Notes Along the Way', hint: '#thoughts', run: () => location.assign('#thoughts') },
      { label: 'V. The Dispatch (Articles)', hint: '#articles', run: () => location.assign('#articles') },
      { label: 'VI. Correspondence', hint: '#connect', run: () => location.assign('#connect') },
      { label: 'Perspective → Engineering Lead', hint: 'Front Page', run: () => { setLens('lead'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
      { label: 'Perspective → Hands-on Architect', hint: 'Front Page', run: () => { setLens('architect'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
      { label: 'Perspective → Overview', hint: 'Front Page', run: () => { setLens('overview'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
      { label: 'Toggle Day / Night Edition', hint: 'N', run: () => $('#theme-toggle')?.click() },
      { label: 'Copy Email Address', hint: 'C', run: () => copyEmail() },
      { label: 'Open GitHub', hint: 'External', run: () => window.open(DATA.profile.links.github, '_blank', 'noopener') },
      { label: 'Open LinkedIn', hint: 'External', run: () => window.open(DATA.profile.links.linkedin, '_blank', 'noopener') },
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
          else if (e.key.toLowerCase() === 'n') $('#theme-toggle')?.click();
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

  /* ---------- Service Worker ---------- */
  function registerServiceWorker() {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  /* ---------- Boot ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initLensTabs();
    initArchitectureReader();
    initAriadne();
    initStoragePlate();
    renderJobs();
    renderEducation();
    initThoughtFilters();
    renderThoughts();
    initArticleFilters();
    renderArticles();
    syncDevtoArticles();
    initIndexModal();
    registerServiceWorker();

    $$('[data-copy-email]').forEach((btn) => btn.addEventListener('click', copyEmail));

    const yearEl = $('#year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  });
})();
