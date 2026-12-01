/* ==========================================================================
   Shayan Mirzaie — Architectural Blueprint / Technical Dossier Interactivity
   Vellum Paper <-> Cyanotype Blueprint · SVG Schematic · Index (⌘K, B, C)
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
      showToast(label || `COPIED: ${text}`);
    } catch {
      if (text.includes('@')) window.location.href = `mailto:${text}`;
    }
  }

  function copyEmail() {
    copyText(DATA.profile.email, `COPIED: ${DATA.profile.email}`);
  }

  /* ---------- Vellum Paper <-> Cyanotype Blueprint Toggle ---------- */
  function initThemeToggle() {
    const btn = $('#theme-toggle');
    const label = $('#theme-label');
    const meta = $('#theme-color-meta');
    if (!btn) return;

    function syncLabel() {
      const isBlue = document.documentElement.getAttribute('data-theme') === 'blueprint';
      if (label) label.textContent = isBlue ? 'PAPER' : 'CYANOTYPE';
      if (meta) meta.setAttribute('content', isBlue ? '#0a2540' : '#f5f7fa');
    }

    function applyTheme(mode) {
      if (mode === 'blueprint') document.documentElement.setAttribute('data-theme', 'blueprint');
      else document.documentElement.removeAttribute('data-theme');
      syncLabel();
      try {
        localStorage.setItem('shayan_blueprint_theme', mode);
      } catch {}
    }

    syncLabel();
    btn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'blueprint' ? 'paper' : 'blueprint';
      applyTheme(next);
      showToast(next === 'blueprint' ? 'MODE: CYANOTYPE BLUEPRINT' : 'MODE: VELLUM PAPER');
    });
  }

  /* ---------- Interactive Orthographic SVG Schematic ---------- */
  function initSchematic() {
    const nodes = $$('.schem-node');
    const readout = $('#schematic-readout');
    if (!nodes.length || !readout) return;

    function activate(node) {
      nodes.forEach((n) => n.classList.toggle('is-active', n === node));
      readout.textContent = node.dataset.schem || '';
    }

    nodes.forEach((node) => {
      node.addEventListener('click', () => activate(node));
      node.addEventListener('pointerenter', () => activate(node));
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate(node);
        }
      });
    });
  }

  /* ---------- Drafting Perspective Tabs + Subject Spec Sheet ---------- */
  function setLens(lens) {
    const copy = DATA.lensCopy[lens];
    if (!copy) return;

    $$('#lens-bar .draft-tab').forEach((btn) => {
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
    $$('#lens-bar .draft-tab').forEach((btn) => {
      btn.addEventListener('click', () => setLens(btn.dataset.lens));
    });
  }

  /* ---------- SPEC 01: Architecture Matrix ---------- */
  function initArchitectureMatrix() {
    const indexEl = $('#arch-stack');
    const detailEl = $('#arch-detail');
    if (!indexEl || !detailEl) return;

    let activeId = DATA.archLayers[0].id;

    function render() {
      indexEl.innerHTML = DATA.archLayers
        .map(
          (layer, idx) => `
          <button type="button" class="layer-btn ${layer.id === activeId ? 'is-active' : ''}" data-arch="${layer.id}" role="tab" aria-selected="${layer.id === activeId}">
            <span class="layer-num">L-0${idx + 1}</span>
            <span>
              <span class="layer-title">${escapeHtml(layer.title)}</span>
              <span class="layer-sub">${escapeHtml(layer.sub)}</span>
            </span>
          </button>`
        )
        .join('');

      $$('.layer-btn', indexEl).forEach((btn) => {
        btn.addEventListener('click', () => {
          activeId = btn.dataset.arch;
          render();
        });
      });

      const active = DATA.archLayers.find((l) => l.id === activeId) || DATA.archLayers[0];
      detailEl.innerHTML = `
        <div>
          <span class="spec-tag">${escapeHtml(active.badge.toUpperCase())}</span>
          <h3>${escapeHtml(active.detailTitle)}</h3>
          <p>${escapeHtml(active.detailDesc)}</p>
        </div>
        <ul class="spec-bullets">
          ${active.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
        </ul>
      `;
    }

    render();
  }

  /* ---------- EXHIBIT A: Ariadne ---------- */
  function initAriadne() {
    const tabsEl = $('#ariadne-tabs');
    const boxEl = $('#ariadne-box');
    if (!tabsEl || !boxEl) return;

    let activeKey = 'plugin';

    function render() {
      tabsEl.innerHTML = Object.entries(DATA.ariadneShells)
        .map(
          ([key, item]) => `
          <button type="button" class="draft-tab ${key === activeKey ? 'is-active' : ''}" data-shell="${key}" role="tab" aria-selected="${key === activeKey}">
            ${escapeHtml(item.label.toUpperCase())}
          </button>`
        )
        .join('');

      $$('.draft-tab', tabsEl).forEach((btn) => {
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
        <p class="exhibit-summary">${escapeHtml(current.summary)}</p>
      `;
    }

    render();
  }

  /* ---------- EXHIBIT B: namespaced-storage ---------- */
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
            ${escapeHtml(item.label.toUpperCase())}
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
        copyText(DATA.storageTabs[activeKey].code, 'COPIED CODE LISTING');
      });
    }

    render();
  }

  /* ---------- SPEC 02: Service Record ---------- */
  function renderJobs() {
    const container = $('#jobs-list');
    if (!container) return;

    container.innerHTML = DATA.jobs
      .map(
        (job) => `
        <article class="record-row">
          <div class="record-meta">
            <div class="record-period">${escapeHtml(job.period.toUpperCase())}</div>
            <div class="record-company">${escapeHtml(job.company)}</div>
            <div class="record-scale">${escapeHtml(job.scale)}</div>
          </div>
          <div class="record-body">
            <h3 class="record-role">${escapeHtml(job.role)}</h3>
            <p class="record-summary">${escapeHtml(job.summary)}</p>
            ${
              job.highlights.length
                ? `<ul class="record-highlights">${job.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>`
                : ''
            }
            <div class="stack-tags">
              ${job.tags.map((t) => `<span class="stack-tag">[${escapeHtml(t.toUpperCase())}]</span>`).join('')}
            </div>
          </div>
        </article>`
      )
      .join('');
  }

  /* ---------- SPEC 03: Credentials ---------- */
  function renderEducation() {
    const container = $('#education-grid');
    if (!container || !DATA.education) return;

    container.innerHTML = DATA.education
      .map(
        (edu, idx) => `
        <article class="cred-cell">
          <div>
            <span class="section-code">CRED-0${idx + 1} · ${escapeHtml(edu.level.toUpperCase())}</span>
            <h3 class="cred-degree">${escapeHtml(edu.degree)}</h3>
            <p class="cred-school">${escapeHtml(edu.school)}</p>
          </div>
          <div class="cred-meta">${escapeHtml(edu.period)} · COMPUTER SCIENCE &amp; ENGINEERING</div>
        </article>`
      )
      .join('');
  }

  /* ---------- SPEC 04: Axioms ---------- */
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
        <article class="axiom-cell">
          <div>
            <div class="axiom-head">
              <span>AX-0${idx + 1}</span>
              <span>[${escapeHtml(t.label.toUpperCase())}]</span>
            </div>
            <h3 class="axiom-quote">“${escapeHtml(t.quote)}”</h3>
            <p class="axiom-body">${escapeHtml(t.body)}</p>
          </div>
          <div class="axiom-source">REF: ${escapeHtml(t.context)}</div>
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

  /* ---------- SPEC 05: Technical Publications ---------- */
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
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }).toUpperCase();
  }

  function renderArticles() {
    const container = $('#articles-grid');
    if (!container) return;

    const list =
      articleFilter === 'all' ? articles : articles.filter((a) => a.category === articleFilter);

    if (!list.length) {
      container.innerHTML = `<div style="padding:28px;font-family:var(--font-mono);font-size:0.78rem;color:var(--ink-secondary);">NO ENTRIES IN THIS FILTER — ARCHIVE: <a href="${DATA.profile.links.devto}" target="_blank" rel="noopener" style="color:var(--accent);">DEV.TO/LEOPOLD2 ↗</a></div>`;
      return;
    }

    container.innerHTML = list
      .slice(0, 6)
      .map(
        (a) => `
        <a class="pub-card" href="${escapeHtml(a.url)}" target="_blank" rel="noopener noreferrer">
          <div class="pub-cover-wrap">
            ${
              a.coverImage
                ? `<img class="pub-cover" src="${escapeHtml(a.coverImage)}" alt="${escapeHtml(a.title)}" loading="lazy" decoding="async" />`
                : `<div class="pub-cover-fallback">[${escapeHtml((a.category || 'DOC').toUpperCase())}]</div>`
            }
          </div>
          <div class="pub-body">
            <div class="pub-meta">${escapeHtml(a.publishedAt)} · ${escapeHtml(a.readingTime)} MIN READ</div>
            <h3 class="pub-title">${escapeHtml(a.title)}</h3>
            <p class="pub-desc">${escapeHtml(a.description || '')}</p>
            <span class="pub-link">OPEN DOCUMENT ↗</span>
          </div>
        </a>`
      )
      .join('');

    $$('.pub-cover', container).forEach((img) => {
      img.addEventListener('error', () => {
        if (img.parentElement) img.parentElement.innerHTML = `<div class="pub-cover-fallback">[DOCUMENT]</div>`;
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
      if (badge) badge.textContent = `STATUS: SYNCED WITH DEV.TO · ${articles.length} PUBLICATIONS`;
    } catch {
      if (badge) badge.textContent = 'STATUS: OFFLINE ARCHIVE READY';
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

  /* ---------- Dossier Index (⌘K) + Shortcuts (B, C) ---------- */
  function initIndexModal() {
    const backdrop = $('#cmd-backdrop');
    const input = $('#cmd-input');
    const listEl = $('#cmd-list');
    if (!backdrop || !input || !listEl) return;

    const actions = [
      { label: '01 · Systems & Exhibits', hint: '#work', run: () => location.assign('#work') },
      { label: '02 · Service Record (Experience)', hint: '#jobs', run: () => location.assign('#jobs') },
      { label: '03 · Academic Credentials', hint: '#education', run: () => location.assign('#education') },
      { label: '04 · Engineering Axioms', hint: '#thoughts', run: () => location.assign('#thoughts') },
      { label: '05 · Technical Publications', hint: '#articles', run: () => location.assign('#articles') },
      { label: '06 · Communications', hint: '#connect', run: () => location.assign('#connect') },
      { label: 'Perspective → Engineering Lead', hint: 'COVER', run: () => { setLens('lead'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
      { label: 'Perspective → Hands-on Architect', hint: 'COVER', run: () => { setLens('architect'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
      { label: 'Perspective → Overview', hint: 'COVER', run: () => { setLens('overview'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
      { label: 'Toggle Vellum Paper / Cyanotype Blueprint', hint: 'B', run: () => $('#theme-toggle')?.click() },
      { label: 'Copy Email Address', hint: 'C', run: () => copyEmail() },
      { label: 'Open GitHub', hint: 'GITHUB', run: () => window.open(DATA.profile.links.github, '_blank', 'noopener') },
      { label: 'Open LinkedIn', hint: 'LINKEDIN', run: () => window.open(DATA.profile.links.linkedin, '_blank', 'noopener') },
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
          else if (e.key.toLowerCase() === 'b') $('#theme-toggle')?.click();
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

  /* ---------- Scroll-Spy ---------- */
  function initScrollSpy() {
    const links = $$('.doc-nav a[href^="#"]');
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
    initSchematic();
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
    initIndexModal();
    initScrollSpy();
    registerServiceWorker();

    $$('[data-copy-email]').forEach((btn) => btn.addEventListener('click', copyEmail));

    const yearEl = $('#year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  });
})();
