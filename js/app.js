/* ==========================================================================
   ShayanOS — Interactive macOS Desktop Portfolio Engine
   Window Manager · Draggable Windows · 7 Apps · Interactive Terminal · ⌘K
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
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2300);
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

  /* ---------- Live Menu Bar Clock ---------- */
  function initClock() {
    const el = $('#menubar-clock');
    if (!el) return;
    function update() {
      const now = new Date();
      const day = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
      const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
      el.textContent = `${day} · ${time}`;
    }
    update();
    setInterval(update, 15000);
  }

  /* ---------- Appearance Toggle ---------- */
  function initThemeToggle() {
    const btn = $('#theme-toggle');
    const meta = $('#theme-color-meta');
    if (!btn) return;

    function applyTheme(theme) {
      const isDark = theme === 'dark';
      if (isDark) document.documentElement.setAttribute('data-theme', 'dark');
      else document.documentElement.removeAttribute('data-theme');
      if (meta) meta.setAttribute('content', isDark ? '#0b0e14' : '#eef1f5');
      try {
        localStorage.setItem('shayan_os_theme', isDark ? 'dark' : 'light');
      } catch {}
    }

    btn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      showToast(next === 'dark' ? 'Dark Appearance' : 'Light Appearance');
    });
  }

  /* ---------- macOS Window Manager ---------- */
  let topZ = 20;
  const defaultRects = {};

  function recordDefaultRects() {
    $$('.window').forEach((win) => {
      defaultRects[win.dataset.app] = {
        left: win.style.left,
        top: win.style.top,
        width: win.style.width,
        height: win.style.height,
      };
    });
  }

  function updateMenubarTitle() {
    const active = $('.window.is-active.is-open:not(.is-minimized)');
    const label = $('#menubar-active-app');
    if (label) label.textContent = active ? active.dataset.title || 'Finder' : 'ShayanOS';
  }

  function syncDockDots() {
    $$('.dock-item[data-dock-app]').forEach((item) => {
      const win = $(`#win-${item.dataset.dockApp}`);
      const open = Boolean(win && win.classList.contains('is-open'));
      item.classList.toggle('is-open', open);
    });
  }

  function focusWindow(win) {
    if (!win) return;
    $$('.window').forEach((w) => w.classList.remove('is-active'));
    topZ += 1;
    win.style.zIndex = String(topZ);
    win.classList.add('is-active');
    updateMenubarTitle();
  }

  function openApp(appId) {
    const win = $(`#win-${appId}`);
    if (!win) return;

    // On narrow mobile screens, keep one clean active app at a time
    if (window.innerWidth <= 820) {
      $$('.window').forEach((w) => {
        if (w !== win) {
          w.classList.remove('is-open', 'is-active', 'is-minimized');
        }
      });
    }

    win.classList.add('is-open');
    win.classList.remove('is-minimized');
    focusWindow(win);
    syncDockDots();

    if (appId === 'terminal') {
      setTimeout(() => $('#terminal-input')?.focus(), 80);
    }
  }

  function closeApp(appId) {
    const win = $(`#win-${appId}`);
    if (!win) return;
    win.classList.remove('is-open', 'is-active', 'is-minimized', 'is-maximized');
    syncDockDots();

    // Focus next highest open window
    const remaining = $$('.window.is-open:not(.is-minimized)').sort(
      (a, b) => (Number(b.style.zIndex) || 0) - (Number(a.style.zIndex) || 0)
    );
    if (remaining[0]) focusWindow(remaining[0]);
    else updateMenubarTitle();
  }

  function minimizeApp(appId) {
    const win = $(`#win-${appId}`);
    if (!win) return;
    win.classList.add('is-minimized');
    win.classList.remove('is-active');
    const remaining = $$('.window.is-open:not(.is-minimized)').sort(
      (a, b) => (Number(b.style.zIndex) || 0) - (Number(a.style.zIndex) || 0)
    );
    if (remaining[0]) focusWindow(remaining[0]);
    else updateMenubarTitle();
  }

  function toggleMaximize(appId) {
    const win = $(`#win-${appId}`);
    if (!win) return;
    win.classList.toggle('is-maximized');
    focusWindow(win);
  }

  function resetLayout() {
    $$('.window').forEach((win) => {
      const app = win.dataset.app;
      const rect = defaultRects[app];
      if (rect) {
        win.style.left = rect.left;
        win.style.top = rect.top;
        win.style.width = rect.width;
        win.style.height = rect.height;
      }
      win.classList.remove('is-maximized', 'is-minimized', 'is-open', 'is-active');
    });
    openApp('about');
    showToast('Desktop layout reset');
  }

  function initWindowDragging() {
    let dragState = null;

    $$('[data-drag-handle]').forEach((bar) => {
      const win = bar.closest('.window');
      if (!win) return;

      bar.addEventListener('dblclick', (e) => {
        if (e.target.closest('button, input, a')) return;
        toggleMaximize(win.dataset.app);
      });

      bar.addEventListener('pointerdown', (e) => {
        if (window.innerWidth <= 820) return;
        if (e.target.closest('button, input, a')) return;
        if (win.classList.contains('is-maximized')) return;

        focusWindow(win);
        const layerRect = $('#windows-layer').getBoundingClientRect();
        const winRect = win.getBoundingClientRect();
        dragState = {
          win,
          startX: e.clientX,
          startY: e.clientY,
          origLeft: winRect.left - layerRect.left,
          origTop: winRect.top - layerRect.top,
          maxLeft: layerRect.width - 140,
          maxTop: layerRect.height - 50,
        };
        win.classList.add('is-dragging');
        bar.setPointerCapture(e.pointerId);
      });

      bar.addEventListener('pointermove', (e) => {
        if (!dragState || dragState.win !== win) return;
        const dx = e.clientX - dragState.startX;
        const dy = e.clientY - dragState.startY;
        const nextLeft = Math.max(-win.offsetWidth + 140, Math.min(dragState.maxLeft, dragState.origLeft + dx));
        const nextTop = Math.max(0, Math.min(dragState.maxTop, dragState.origTop + dy));
        win.style.left = `${nextLeft}px`;
        win.style.top = `${nextTop}px`;
      });

      const endDrag = () => {
        if (!dragState || dragState.win !== win) return;
        win.classList.remove('is-dragging');
        dragState = null;
      };

      bar.addEventListener('pointerup', endDrag);
      bar.addEventListener('pointercancel', endDrag);
    });
  }

  function initWindowControls() {
    recordDefaultRects();

    $$('.window').forEach((win) => {
      win.addEventListener('pointerdown', () => focusWindow(win));

      $$('[data-win-action]', win).forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const action = btn.dataset.winAction;
          const app = win.dataset.app;
          if (action === 'close') closeApp(app);
          else if (action === 'minimize') minimizeApp(app);
          else if (action === 'maximize') toggleMaximize(app);
        });
      });
    });

    $$('[data-open-app]').forEach((el) => {
      el.addEventListener('click', () => openApp(el.dataset.openApp));
    });

    $$('[data-dock-app]').forEach((el) => {
      el.addEventListener('click', () => {
        const app = el.dataset.dockApp;
        const win = $(`#win-${app}`);
        if (win && win.classList.contains('is-open') && !win.classList.contains('is-minimized') && win.classList.contains('is-active') && window.innerWidth > 820) {
          minimizeApp(app);
        } else {
          openApp(app);
        }
      });
    });

    $('#btn-reset-layout')?.addEventListener('click', resetLayout);
    initWindowDragging();
    focusWindow($('#win-about'));
    syncDockDots();
  }

  /* ---------- 1. ABOUT APP (Perspective Switcher) ---------- */
  function renderLens(lens) {
    const copy = DATA.lensCopy[lens];
    if (!copy) return;

    $$('#lens-bar .segmented-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.lens === lens);
    });

    $('#hero-headline').textContent = copy.headline;
    $('#hero-lead').textContent = copy.lead;

    const specEl = $('#hero-glance-body');
    if (specEl && copy.glance) {
      specEl.innerHTML = `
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

  function initAboutApp() {
    renderLens('overview');
    $$('#lens-bar .segmented-btn').forEach((btn) => {
      btn.addEventListener('click', () => renderLens(btn.dataset.lens));
    });
  }

  /* ---------- 2. SYSTEMS & TOOLS APP (Finder Split-View) ---------- */
  function initSystemsApp() {
    const sidebar = $('#systems-sidebar');
    const pane = $('#systems-pane');
    if (!sidebar || !pane) return;

    let selectedId = DATA.archLayers[0].id;
    let ariadneShell = 'plugin';
    let storageTab = 'api';

    function renderSidebar() {
      sidebar.innerHTML = `
        <div class="sidebar-group-title">SnappFood Architecture</div>
        ${DATA.archLayers
          .map(
            (l) => `
          <button type="button" class="sidebar-item ${selectedId === l.id ? 'is-active' : ''}" data-sys-id="${l.id}">
            <span class="sidebar-item-title">${escapeHtml(l.title)}</span>
            <span class="sidebar-item-sub">${escapeHtml(l.sub)}</span>
          </button>`
          )
          .join('')}
        <div class="sidebar-group-title">Developer &amp; AI Tools</div>
        <button type="button" class="sidebar-item ${selectedId === 'ariadne' ? 'is-active' : ''}" data-sys-id="ariadne">
          <span class="sidebar-item-title">Ariadne &amp; AI Tooling</span>
          <span class="sidebar-item-sub">1 core · 3 shells</span>
        </button>
        <button type="button" class="sidebar-item ${selectedId === 'storage' ? 'is-active' : ''}" data-sys-id="storage">
          <span class="sidebar-item-title">namespaced-storage</span>
          <span class="sidebar-item-sub">Open Source · ESLint + CLI</span>
        </button>
      `;

      $$('[data-sys-id]', sidebar).forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedId = btn.dataset.sysId;
          renderSidebar();
          renderPane();
        });
      });
    }

    function renderPane() {
      if (selectedId === 'ariadne') {
        const current = DATA.ariadneShells[ariadneShell];
        pane.innerHTML = `
          <div class="pane-kicker">Internal AI Tooling · SnappFood</div>
          <h3 class="pane-title">Ariadne — Product Docs to Jira</h3>
          <p class="pane-desc">
            Built Ariadne to turn product docs into ready-to-work Jira tickets (one core, three ways to use it), contributed plugins and skills to our internal coding agent, and wrote a Sentry plugin for Claude Code.
          </p>
          <div class="segmented" id="sys-ariadne-tabs">
            ${Object.entries(DATA.ariadneShells)
              .map(
                ([k, v]) => `
              <button type="button" class="segmented-btn ${k === ariadneShell ? 'is-active' : ''}" data-shell="${k}">
                ${escapeHtml(v.label)}
              </button>`
              )
              .join('')}
          </div>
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
          <p class="pane-desc">${escapeHtml(current.summary)}</p>
        `;
        $$('#sys-ariadne-tabs .segmented-btn', pane).forEach((btn) => {
          btn.addEventListener('click', () => {
            ariadneShell = btn.dataset.shell;
            renderPane();
          });
        });
        return;
      }

      if (selectedId === 'storage') {
        const current = DATA.storageTabs[storageTab];
        pane.innerHTML = `
          <div class="pane-kicker">Open Source · Used at SnappFood</div>
          <h3 class="pane-title">namespaced-storage</h3>
          <p class="pane-desc">
            A type-safe, SSR-safe browser storage wrapper with an ESLint rule to enforce ownership and a CLI to audit every namespace across squads.
          </p>
          <div class="segmented" id="sys-storage-tabs">
            ${Object.entries(DATA.storageTabs)
              .map(
                ([k, v]) => `
              <button type="button" class="segmented-btn ${k === storageTab ? 'is-active' : ''}" data-st="${k}">
                ${escapeHtml(v.label)}
              </button>`
              )
              .join('')}
          </div>
          <pre class="code-block"><code>${escapeHtml(current.code)}</code></pre>
        `;
        $$('#sys-storage-tabs .segmented-btn', pane).forEach((btn) => {
          btn.addEventListener('click', () => {
            storageTab = btn.dataset.st;
            renderPane();
          });
        });
        return;
      }

      const layer = DATA.archLayers.find((l) => l.id === selectedId) || DATA.archLayers[0];
      pane.innerHTML = `
        <div class="pane-kicker">${escapeHtml(layer.badge)}</div>
        <h3 class="pane-title">${escapeHtml(layer.detailTitle)}</h3>
        <p class="pane-desc">${escapeHtml(layer.detailDesc)}</p>
        <ul class="pane-bullets">
          ${layer.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
        </ul>
      `;
    }

    renderSidebar();
    renderPane();
  }

  /* ---------- 3. EXPERIENCE & EDUCATION APP ---------- */
  function initExperienceApp() {
    const content = $('#exp-content');
    if (!content) return;

    let activeTab = 'jobs';

    function render() {
      $$('#exp-tabs .segmented-btn').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.expTab === activeTab);
      });

      if (activeTab === 'education') {
        content.innerHTML = `
          <div class="edu-grid">
            ${DATA.education
              .map(
                (edu) => `
              <article class="edu-card">
                <div>
                  <div class="edu-level">${escapeHtml(edu.level)}</div>
                  <h3 class="edu-degree">${escapeHtml(edu.degree)}</h3>
                  <p class="edu-school">${escapeHtml(edu.school)}</p>
                </div>
                <div class="edu-meta">${escapeHtml(edu.period)} · Computer Science &amp; Engineering</div>
              </article>`
              )
              .join('')}
          </div>
        `;
        return;
      }

      content.innerHTML = DATA.jobs
        .map(
          (job) => `
          <article class="job-row">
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
                  ? `<ul class="job-highlights">${job.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>`
                  : ''
              }
              <div class="meta-tags">
                ${job.tags.map((t) => `<span class="meta-tag">${escapeHtml(t)}</span>`).join('')}
              </div>
            </div>
          </article>`
        )
        .join('');
    }

    $$('#exp-tabs .segmented-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.expTab;
        render();
      });
    });

    render();
  }

  /* ---------- 4. NOTES APP (Apple Notes 2-Pane) ---------- */
  function initNotesApp() {
    const listEl = $('#notes-list');
    const readerEl = $('#notes-reader');
    if (!listEl || !readerEl) return;

    let filter = 'all';
    let selectedIndex = 0;

    function getFiltered() {
      return filter === 'all' ? DATA.thoughts : DATA.thoughts.filter((t) => t.category === filter);
    }

    function render() {
      const items = getFiltered();
      if (selectedIndex >= items.length) selectedIndex = 0;

      listEl.innerHTML = items
        .map(
          (t, i) => `
          <button type="button" class="note-list-item ${i === selectedIndex ? 'is-active' : ''}" data-note-idx="${i}">
            <div class="note-list-title">${escapeHtml(t.quote)}</div>
            <div class="note-list-meta">${escapeHtml(t.label)} · ${escapeHtml(t.context)}</div>
          </button>`
        )
        .join('');

      $$('[data-note-idx]', listEl).forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedIndex = Number(btn.dataset.noteIdx);
          render();
        });
      });

      const current = items[selectedIndex];
      if (current) {
        readerEl.innerHTML = `
          <div class="note-reader-cat">${escapeHtml(current.label)}</div>
          <h3 class="note-reader-quote">“${escapeHtml(current.quote)}”</h3>
          <p class="note-reader-body">${escapeHtml(current.body)}</p>
          <div class="note-reader-source">${escapeHtml(current.context)}</div>
        `;
      }
    }

    $$('[data-thought-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        filter = btn.dataset.thoughtFilter;
        selectedIndex = 0;
        $$('[data-thought-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
        render();
      });
    });

    render();
  }

  /* ---------- 5. SAFARI APP (Writing & Dev.to Sync) ---------- */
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
      container.innerHTML = `<p style="font-size:0.86rem;color:var(--text-secondary);">No posts in this topic yet — view all on <a href="${DATA.profile.links.devto}" target="_blank" rel="noopener" class="mac-link">Dev.to ↗</a></p>`;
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
            <span class="article-read">Read on Dev.to ›</span>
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
      if (badge) badge.textContent = `${articles.length} synced`;
    } catch {
      if (badge) badge.textContent = 'Cached';
    }
  }

  function initSafariApp() {
    renderArticles();
    syncDevtoArticles();
    $$('[data-article-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        articleFilter = btn.dataset.articleFilter;
        $$('[data-article-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderArticles();
      });
    });
  }

  /* ---------- 6. INTERACTIVE TERMINAL APP ---------- */
  function initTerminalApp() {
    const output = $('#terminal-output');
    const form = $('#terminal-form');
    const input = $('#terminal-input');
    const body = $('#terminal-body');
    if (!output || !form || !input) return;

    const history = [];
    let historyIdx = -1;

    function print(text, cls = '') {
      const div = document.createElement('div');
      div.className = `term-line ${cls}`.trim();
      div.textContent = text;
      output.appendChild(div);
      body.scrollTop = body.scrollHeight;
    }

    print('Last login: today on ttys001 — ShayanOS 1.0', 'term-muted');
    print('Type "help" to list commands, or click a shortcut below.', 'term-blue');

    function runCommand(raw) {
      const cmd = raw.trim();
      if (!cmd) return;
      history.unshift(cmd);
      historyIdx = -1;

      print(`shayan@macbook ~ % ${cmd}`, 'term-cmd');
      const lower = cmd.toLowerCase();

      if (lower === 'help') {
        print(
          [
            'Available commands:',
            '  whoami                         Quick intro & current role',
            '  ls apps                        List installed desktop apps',
            '  open <app>                     Open about | systems | experience | notes | safari | contact',
            '  npx namespaced-storage audit   Run storage namespace audit',
            '  cat ariadne.md                 Inspect Ariadne AI tooling',
            '  email                          Copy email address to clipboard',
            '  theme                          Toggle Light / Dark appearance',
            '  clear                          Clear terminal buffer',
          ].join('\n')
        );
      } else if (lower === 'whoami') {
        print('Shayan Mirzaie — Frontend Lead at SnappFood (20M+ MAU, 500K+ daily orders).\n7+ years building fast React/Next.js products, leading 6 engineers, and shipping practical AI dev tools.');
      } else if (lower === 'ls' || lower === 'ls apps') {
        print('About.app    Systems.app    Experience.app    Notes.app    Safari.app    Terminal.app    Contact.app');
      } else if (lower.startsWith('open ')) {
        const target = lower.replace('open ', '').replace('.app', '').trim();
        const valid = ['about', 'systems', 'experience', 'notes', 'safari', 'terminal', 'contact'];
        if (valid.includes(target)) {
          openApp(target);
          print(`Opening ${target}...`, 'term-blue');
        } else {
          print(`open: app "${target}" not found. Try: ${valid.join(', ')}`, 'term-muted');
        }
      } else if (lower.includes('namespaced-storage')) {
        print(DATA.storageTabs.cli.code);
      } else if (lower === 'cat ariadne.md') {
        print('# Ariadne\nOne core analysis engine, three surfaces:\n  1. Agent Plugin  → BRD/PRD inside Claude Code → Jira Tree\n  2. Typed AI SDK  → Internal scripts & planning workflows\n  3. Web UI        → PM review workspace with 1-click Jira sync');
      } else if (lower === 'email') {
        copyEmail();
        print(`Copied ${DATA.profile.email} to clipboard.`, 'term-blue');
      } else if (lower === 'theme') {
        $('#theme-toggle')?.click();
        print('Switched system appearance.', 'term-blue');
      } else if (lower === 'clear') {
        output.innerHTML = '';
      } else {
        print(`zsh: command not found: ${cmd}. Type "help" for available commands.`, 'term-muted');
      }
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      runCommand(input.value);
      input.value = '';
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp' && history.length) {
        e.preventDefault();
        historyIdx = Math.min(historyIdx + 1, history.length - 1);
        input.value = history[historyIdx];
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        historyIdx = Math.max(historyIdx - 1, -1);
        input.value = historyIdx === -1 ? '' : history[historyIdx];
      }
    });

    body.addEventListener('click', () => input.focus());

    $$('[data-term-cmd]').forEach((chip) => {
      chip.addEventListener('click', () => {
        runCommand(chip.dataset.termCmd);
        input.focus();
      });
    });
  }

  /* ---------- SPOTLIGHT (⌘K) ---------- */
  function initSpotlight() {
    const backdrop = $('#cmd-backdrop');
    const input = $('#cmd-input');
    const listEl = $('#cmd-list');
    if (!backdrop || !input || !listEl) return;

    const actions = [
      { label: 'Open About Shayan', hint: 'App', run: () => openApp('about') },
      { label: 'Open Systems & AI Tools', hint: 'App', run: () => openApp('systems') },
      { label: 'Open Experience & Education', hint: 'App', run: () => openApp('experience') },
      { label: 'Open Notes', hint: 'App', run: () => openApp('notes') },
      { label: 'Open Safari (Writing & Dev.to)', hint: 'App', run: () => openApp('safari') },
      { label: 'Open Interactive Terminal', hint: 'App', run: () => openApp('terminal') },
      { label: 'Open Contact', hint: 'App', run: () => openApp('contact') },
      { label: 'Perspective → Engineering Lead', hint: 'About', run: () => { openApp('about'); renderLens('lead'); } },
      { label: 'Perspective → Hands-on Architect', hint: 'About', run: () => { openApp('about'); renderLens('architect'); } },
      { label: 'Toggle Light / Dark Appearance', hint: 'System', run: () => $('#theme-toggle')?.click() },
      { label: 'Reset Desktop Layout', hint: 'Window', run: () => resetLayout() },
      { label: 'Copy Email', hint: DATA.profile.email, run: () => copyEmail() },
      { label: 'Open GitHub', hint: 'github.com/shayan1998', run: () => window.open(DATA.profile.links.github, '_blank', 'noopener') },
      { label: 'Open LinkedIn', hint: 'linkedin.com', run: () => window.open(DATA.profile.links.linkedin, '_blank', 'noopener') },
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
    $('#dock-spotlight')?.addEventListener('click', open);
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

  /* ---------- Service Worker ---------- */
  function registerServiceWorker() {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  /* ---------- Boot ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    initClock();
    initThemeToggle();
    initWindowControls();
    initAboutApp();
    initSystemsApp();
    initExperienceApp();
    initNotesApp();
    initSafariApp();
    initTerminalApp();
    initSpotlight();
    registerServiceWorker();

    $$('[data-copy-email]').forEach((btn) => btn.addEventListener('click', copyEmail));
  });
})();
