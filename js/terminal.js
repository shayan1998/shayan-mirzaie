/* ==========================================================================
   Shayan Mirzaie — Interactive Terminal Mode
   macOS-inspired zsh shell · Virtual FS · Tab Autocomplete · History
   Trigger: Backquote (`) · ⌘J / Ctrl+J · Header button · Spotlight
   ========================================================================== */

(function () {
  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const $ = (sel, ctx = document) => ctx.querySelector(sel);

  function escapeHtml(str = '') {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ---------- Build Virtual Filesystem from PORTFOLIO_DATA ---------- */
  function buildFileSystem() {
    const slugify = (s) =>
      String(s)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    const expDir = {};
    DATA.jobs.forEach((job, i) => {
      const name = `${String(i + 1).padStart(2, '0')}-${slugify(job.company.split('·')[0])}.md`;
      const lines = [
        `# ${job.role} @ ${job.company}`,
        `Period : ${job.period}`,
        `Scale  : ${job.scale}`,
        '',
        job.summary,
      ];
      if (job.highlights && job.highlights.length) {
        lines.push('', 'Highlights:');
        job.highlights.forEach((h) => lines.push(`  • ${h}`));
      }
      if (job.tags && job.tags.length) {
        lines.push('', `Tags: ${job.tags.join(', ')}`);
      }
      expDir[name] = lines.join('\n');
    });

    const systemsDir = {};
    DATA.archLayers.forEach((layer) => {
      const name = `${layer.id}.md`;
      systemsDir[name] = [
        `# ${layer.title} (${layer.badge})`,
        `${layer.sub}`,
        '',
        layer.detailTitle,
        layer.detailDesc,
        '',
        ...layer.bullets.map((b) => `  • ${b}`),
      ].join('\n');
    });

    systemsDir['ariadne.md'] = [
      '# Ariadne & Internal AI Tooling (SnappFood)',
      '',
      'Turns product docs (BRD/PRD) into ready-to-work Jira tickets — one core, three shells:',
      '',
      ...Object.values(DATA.ariadneShells).map(
        (s) => `  [${s.label}] ${s.pipeline.join(' -> ')}\n    ${s.summary}`
      ),
    ].join('\n');

    systemsDir['namespaced-storage.ts'] = DATA.storageTabs.api.code;

    const notesDir = {};
    DATA.thoughts.forEach((t, i) => {
      const name = `${String(i + 1).padStart(2, '0')}-${t.category}.txt`;
      notesDir[name] = [
        `[${t.label.toUpperCase()}]`,
        `"${t.quote}"`,
        '',
        t.body,
        '',
        `— ${t.context}`,
      ].join('\n');
    });

    const eduDir = {};
    (DATA.education || []).forEach((e) => {
      const name = `${slugify(e.degree.split(' ')[0])}.txt`;
      eduDir[name] = [
        `${e.degree} (${e.level})`,
        `${e.school}`,
        `${e.period}`,
      ].join('\n');
    });

    return {
      'about.txt': [
        `${DATA.profile.name} — Frontend Lead & Hands-on Architect`,
        '',
        DATA.lensCopy.overview.headline,
        '',
        DATA.lensCopy.overview.lead,
        '',
        'Current: Frontend Lead @ SnappFood (20M+ MAU · 500K+ daily orders)',
        'Status : Open to remote & relocation (Senior IC / Staff / Frontend Lead)',
      ].join('\n'),
      'skills.json': JSON.stringify(
        {
          frontend: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'Vue', 'React Native'],
          architecture: ['Clean Architecture', 'DDD', 'Turborepo', 'Node.js BFF', 'Module Federation'],
          performance: ['Core Web Vitals', 'Bundle Optimization', 'Caching', 'SSR'],
          ai_sdlc: ['Ariadne', 'Claude Code Plugins', 'Agent Skills', 'AI Workflows'],
          leadership: ['Mentoring (5 promoted)', 'Hiring & Calibration', 'Roadmaps', 'ADRs'],
          observability: ['Sentry', 'Elastic', 'RudderStack', 'GrowthBook'],
        },
        null,
        2
      ),
      'contact.txt': [
        `Email    : ${DATA.profile.email}`,
        `GitHub   : ${DATA.profile.links.github}`,
        `LinkedIn : ${DATA.profile.links.linkedin}`,
        `Dev.to   : ${DATA.profile.links.devto}`,
        `Medium   : ${DATA.profile.links.medium}`,
        `Virgool  : ${DATA.profile.links.virgool}`,
      ].join('\n'),
      'README.md': [
        '# Shayan Mirzaie — Portfolio (ADR-001)',
        '',
        'Built with zero frameworks, zero bundlers, and zero node_modules.',
        'Just HTML, CSS, Vanilla JS, a Service Worker, and now a built-in zsh terminal.',
        '',
        'Try running: neofetch, experience, systems, articles, or ls',
      ].join('\n'),
      experience: expDir,
      systems: systemsDir,
      notes: notesDir,
      education: eduDir,
    };
  }

  /* ---------- Path Helpers ---------- */
  function resolvePath(cwdParts, inputPath, root) {
    if (!inputPath || inputPath === '~') return { parts: [], node: root };
    let parts = inputPath.startsWith('~/')
      ? inputPath.slice(2).split('/')
      : inputPath.startsWith('/')
      ? inputPath.slice(1).split('/')
      : [...cwdParts, ...inputPath.split('/')];

    const stack = [];
    for (const seg of parts) {
      if (!seg || seg === '.') continue;
      if (seg === '..') stack.pop();
      else stack.push(seg);
    }

    let node = root;
    for (const seg of stack) {
      if (node && typeof node === 'object' && seg in node) {
        node = node[seg];
      } else {
        return { parts: stack, node: null };
      }
    }
    return { parts: stack, node };
  }

  function formatCwd(parts) {
    return parts.length ? `~/${parts.join('/')}` : '~';
  }

  /* ---------- Terminal Controller ---------- */
  function initTerminal() {
    const backdrop = $('#term-backdrop');
    const win = $('#term-window');
    const outputEl = $('#term-output');
    const inputEl = $('#term-input');
    const promptCwdEl = $('#term-prompt-cwd');
    const titleCwdEl = $('#term-title-cwd');
    const openBtn = $('#term-open');
    const closeBtn = $('#term-close');
    const minBtn = $('#term-minimize');
    const maxBtn = $('#term-maximize');
    const chipsEl = $('#term-chips');
    const bodyEl = $('#term-body');
    const inputRowEl = $('.term-input-row', win);

    if (!backdrop || !win || !outputEl || !inputEl) return;

    const fsRoot = buildFileSystem();
    let cwd = [];
    let history = [];
    let historyIdx = -1;
    let isBooted = false;
    let isOpen = false;

    /* ---------- Character-by-Character Typewriter Streamer ---------- */
    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let activeStream = null;

    function setBusy(busy) {
      if (inputRowEl) inputRowEl.classList.toggle('is-busy', busy);
      if (!busy && isOpen) {
        requestAnimationFrame(() => {
          inputEl.focus();
          scrollToBottom();
        });
      }
    }

    function finishActiveStream() {
      if (activeStream) {
        activeStream.flush();
      }
    }

    function streamAppend(html, className = 'term-line', options = {}) {
      finishActiveStream();

      const wrapper = document.createElement('div');
      wrapper.className = className;

      if (prefersReducedMotion || options.instant) {
        wrapper.innerHTML = html;
        outputEl.appendChild(wrapper);
        scrollToBottom();
        return Promise.resolve();
      }

      const template = document.createElement('div');
      template.innerHTML = html;

      // Measure total text length to pace typing naturally (visibly char-by-char)
      const totalChars = (template.textContent || '').length;
      const charsPerTick = totalChars > 900 ? 3 : totalChars > 350 ? 2 : 1;
      const delayMs = totalChars > 900 ? 10 : totalChars > 350 ? 12 : 16;

      // Build task queue of DOM nodes & text strings
      const ops = [];
      function collect(srcNode, targetParent) {
        Array.from(srcNode.childNodes).forEach((child) => {
          if (child.nodeType === Node.TEXT_NODE) {
            if (child.nodeValue) {
              ops.push({ type: 'text', parent: targetParent, text: child.nodeValue });
            }
          } else if (child.nodeType === Node.ELEMENT_NODE) {
            const clone = child.cloneNode(false);
            ops.push({ type: 'el', parent: targetParent, el: clone });
            collect(child, clone);
          }
        });
      }

      collect(template, wrapper);
      outputEl.appendChild(wrapper);

      const cursor = document.createElement('span');
      cursor.className = 'term-cursor';
      cursor.setAttribute('aria-hidden', 'true');
      wrapper.appendChild(cursor);

      setBusy(true);

      return new Promise((resolve) => {
        let opIdx = 0;
        let charIdx = 0;
        let activeTextNode = null;
        let timer = null;
        let done = false;

        function cleanup() {
          if (done) return;
          done = true;
          clearTimeout(timer);
          cursor.remove();
          activeStream = null;
          setBusy(false);
          scrollToBottom();
          resolve();
        }

        function flush() {
          if (done) return;
          clearTimeout(timer);
          // Finish remaining ops immediately
          while (opIdx < ops.length) {
            const op = ops[opIdx];
            if (op.type === 'el') {
              op.parent.appendChild(op.el);
            } else if (op.type === 'text') {
              if (!activeTextNode) {
                activeTextNode = document.createTextNode('');
                op.parent.appendChild(activeTextNode);
              }
              activeTextNode.nodeValue += op.text.slice(charIdx);
              activeTextNode = null;
              charIdx = 0;
            }
            opIdx++;
          }
          cleanup();
        }

        activeStream = { flush, startedAt: performance.now() };

        function step() {
          if (done) return;
          let budget = charsPerTick;

          while (budget > 0 && opIdx < ops.length) {
            const op = ops[opIdx];
            if (op.type === 'el') {
              op.parent.appendChild(op.el);
              opIdx++;
              continue;
            }
            if (op.type === 'text') {
              if (!activeTextNode) {
                activeTextNode = document.createTextNode('');
                op.parent.appendChild(activeTextNode);
              }
              const remaining = op.text.length - charIdx;
              const take = Math.min(budget, remaining);
              activeTextNode.nodeValue += op.text.slice(charIdx, charIdx + take);
              charIdx += take;
              budget -= take;

              // Move blinking cursor right after active text node
              if (activeTextNode.parentNode) {
                activeTextNode.parentNode.appendChild(cursor);
              }

              if (charIdx >= op.text.length) {
                activeTextNode = null;
                charIdx = 0;
                opIdx++;
              }
            }
          }

          scrollToBottom();

          if (opIdx >= ops.length) {
            cleanup();
          } else {
            timer = setTimeout(step, delayMs);
          }
        }

        step();
      });
    }

    const COMMAND_NAMES = [
      'help',
      'whoami',
      'about',
      'neofetch',
      'experience',
      'jobs',
      'systems',
      'projects',
      'education',
      'notes',
      'articles',
      'contact',
      'social',
      'open',
      'copy',
      'theme',
      'lens',
      'goto',
      'ls',
      'cd',
      'cat',
      'pwd',
      'tree',
      'echo',
      'date',
      'uname',
      'history',
      'clear',
      'exit',
    ];

    function updatePromptCwd() {
      const display = formatCwd(cwd);
      if (promptCwdEl) promptCwdEl.textContent = display;
      if (titleCwdEl) titleCwdEl.textContent = `shayan@portfolio: ${display} — zsh`;
    }

    function scrollToBottom() {
      requestAnimationFrame(() => {
        if (bodyEl) bodyEl.scrollTop = bodyEl.scrollHeight;
      });
    }

    function appendHtml(html, className = 'term-line', options = {}) {
      return streamAppend(html, className, options);
    }

    function appendText(text, className = 'term-line', options = {}) {
      return streamAppend(escapeHtml(text), className, options);
    }

    function appendCommandEcho(cmdStr) {
      finishActiveStream();
      const div = document.createElement('div');
      div.className = 'term-line term-echo';
      div.innerHTML = `<span class="t-user">shayan@portfolio</span> <span class="t-path">${escapeHtml(
        formatCwd(cwd)
      )}</span> <span class="t-sigil">%</span> <span class="t-cmd">${escapeHtml(cmdStr)}</span>`;
      outputEl.appendChild(div);
      scrollToBottom();
    }

    async function printBanner() {
      const now = new Date().toLocaleString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
      const bannerHtml =
        `<div><span class="t-muted">Last login: ${escapeHtml(now)} on ttys001</span></div>` +
        `<div><span class="t-accent">Shayan Mirzaie</span> <span class="t-muted">— Interactive Portfolio Shell (zsh)</span></div>` +
        `<div class="term-spacer"><span class="t-muted">Type</span> <span class="t-green">help</span> <span class="t-muted">for commands,</span> <span class="t-green">neofetch</span> <span class="t-muted">for system summary, or</span> <span class="t-green">ls</span> <span class="t-muted">to explore files. Press</span> <span class="t-amber">Tab</span> <span class="t-muted">to autocomplete,</span> <span class="t-amber">Esc</span> <span class="t-muted">to close.</span></div>`;
      await appendHtml(bannerHtml, 'term-block');
    }

    /* ---------- Command Implementations ---------- */
    function cmdHelp() {
      const rows = [
        ['whoami / about', 'Quick intro & current availability'],
        ['neofetch', 'System overview card'],
        ['experience', 'Work history & key impact'],
        ['systems', 'Architecture layers, Ariadne & namespaced-storage'],
        ['education', 'Academic background'],
        ['notes [topic]', 'Engineering & leadership notes (ai | leadership | architecture)'],
        ['articles [topic]', 'Latest synced Dev.to posts with links'],
        ['contact', 'Email & social profiles'],
        ['open <target>', 'Open github | linkedin | devto | medium | virgool | email'],
        ['copy email', 'Copy email address to clipboard'],
        ['theme [light|dark]', 'Switch portfolio appearance live'],
        ['lens <mode>', 'Switch hero perspective (overview | lead | architect)'],
        ['goto <section>', 'Jump to work | jobs | education | thoughts | articles | connect'],
        ['ls / cd / cat / tree', 'Browse virtual portfolio filesystem'],
        ['clear / exit', 'Clear terminal or close window'],
      ];
      appendHtml(
        `<div class="t-section-title">Available Commands</div>` +
          `<div class="t-grid">${rows
            .map(
              ([cmd, desc]) =>
                `<div class="t-grid-row"><span class="t-green">${escapeHtml(
                  cmd
                )}</span><span class="t-muted">${escapeHtml(desc)}</span></div>`
            )
            .join('')}</div>`,
        'term-block'
      );
    }

    function cmdWhoami() {
      appendHtml(
        `<div class="t-accent t-bold">${escapeHtml(DATA.profile.name)}</div>` +
          `<div>Frontend Lead @ SnappFood · 7+ years building high-traffic web products</div>` +
          `<div class="t-muted">${escapeHtml(DATA.lensCopy.overview.lead)}</div>` +
          `<div class="t-kv"><span class="t-amber">Availability:</span> Open to remote &amp; relocation (Senior IC, Staff, or Frontend Lead)</div>`,
        'term-block'
      );
    }

    function cmdNeofetch() {
      const theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'Titanium Dark' : 'Apple Daylight';
      const ascii = [
        '   ███████╗███╗   ███╗',
        '   ██╔════╝████╗ ████║',
        '   ███████╗██╔████╔██║',
        '   ╚════██║██║╚██╔╝██║',
        '   ███████║██║ ╚═╝ ██║',
        '   ╚══════╝╚═╝     ╚═╝',
      ].join('\n');

      const info = [
        ['shayan', '@portfolio', true],
        ['Role', 'Frontend Lead @ SnappFood'],
        ['Scale', '20M+ MAU · 500K+ daily orders'],
        ['Team', '6 frontend engineers (5 mentored to promotion)'],
        ['Stack', 'React · Next.js · TypeScript · Node.js · Turborepo'],
        ['AI Tools', 'Ariadne · Claude Code plugins · Agent skills'],
        ['Impact', '-40% JS bundle · ~40% CWV lift · -50% CI'],
        ['Theme', theme],
        ['Shell', 'zsh (zero frameworks, zero node_modules)'],
      ];

      const infoHtml = info
        .map(([k, v, isHead]) =>
          isHead
            ? `<div class="t-bold"><span class="t-accent">${escapeHtml(k)}</span><span class="t-muted">${escapeHtml(v)}</span></div><div class="t-muted">─────────────────────────────</div>`
            : `<div><span class="t-green">${escapeHtml(k)}:</span> ${escapeHtml(v)}</div>`
        )
        .join('');

      appendHtml(
        `<div class="t-fetch"><pre class="t-ascii">${escapeHtml(ascii)}</pre><div class="t-fetch-info">${infoHtml}</div></div>`,
        'term-block'
      );
    }

    function cmdExperience() {
      const html = DATA.jobs
        .map(
          (j) =>
            `<div class="t-card">` +
            `<div><span class="t-accent t-bold">${escapeHtml(j.role)}</span> <span class="t-muted">@</span> <span class="t-bold">${escapeHtml(j.company)}</span> <span class="t-amber">(${escapeHtml(j.period)})</span></div>` +
            `<div class="t-muted">${escapeHtml(j.scale)} — ${escapeHtml(j.summary)}</div>` +
            (j.highlights.length
              ? `<ul class="t-list">${j.highlights
                  .slice(0, 3)
                  .map((h) => `<li>${escapeHtml(h)}</li>`)
                  .join('')}</ul>`
              : '') +
            `</div>`
        )
        .join('');
      appendHtml(
        `<div class="t-section-title">Experience (${DATA.jobs.length} roles)</div>${html}<div class="t-muted">Tip: run <span class="t-green">ls experience</span> and <span class="t-green">cat experience/01-snappfood.md</span> for full details.</div>`,
        'term-block'
      );
    }

    function cmdSystems() {
      const layersHtml = DATA.archLayers
        .map(
          (l) =>
            `<div class="t-card">` +
            `<div><span class="t-green">${escapeHtml(l.title)}</span> <span class="t-muted">[${escapeHtml(l.badge)}]</span></div>` +
            `<div class="t-muted">${escapeHtml(l.sub)} — ${escapeHtml(l.detailTitle)}</div>` +
            `</div>`
        )
        .join('');

      appendHtml(
        `<div class="t-section-title">Systems &amp; Architecture</div>` +
          layersHtml +
          `<div class="t-card"><span class="t-purple">Ariadne &amp; AI Tooling</span> <span class="t-muted">— Turns product docs into Jira epics/stories via Agent Plugin, AI SDK, or Web UI.</span></div>` +
          `<div class="t-card"><span class="t-purple">namespaced-storage</span> <span class="t-muted">— Type-safe, SSR-safe browser storage + ESLint rule + CLI audit.</span></div>`,
        'term-block'
      );
    }

    function cmdEducation() {
      const html = (DATA.education || [])
        .map(
          (e) =>
            `<div class="t-card">` +
            `<div class="t-accent t-bold">${escapeHtml(e.degree)}</div>` +
            `<div>${escapeHtml(e.school)} <span class="t-amber">(${escapeHtml(e.period)})</span></div>` +
            `</div>`
        )
        .join('');
      appendHtml(`<div class="t-section-title">Education</div>${html}`, 'term-block');
    }

    function cmdNotes(filterArg) {
      const topic = (filterArg || 'all').toLowerCase();
      const list =
        topic === 'all'
          ? DATA.thoughts
          : DATA.thoughts.filter((t) => t.category.toLowerCase() === topic);

      if (!list.length) {
        appendHtml(
          `<span class="t-red">No notes found for "${escapeHtml(topic)}".</span> Try: <span class="t-green">notes ai</span>, <span class="t-green">notes leadership</span>, or <span class="t-green">notes architecture</span>.`,
          'term-line'
        );
        return;
      }

      const html = list
        .map(
          (t) =>
            `<div class="t-card">` +
            `<div><span class="t-amber">[${escapeHtml(t.label)}]</span> <span class="t-bold">“${escapeHtml(t.quote)}”</span></div>` +
            `<div class="t-muted">${escapeHtml(t.body)}</div>` +
            `</div>`
        )
        .join('');
      appendHtml(html, 'term-block');
    }

    function cmdArticles(filterArg) {
      const all = (window.PORTFOLIO_APP && window.PORTFOLIO_APP.getArticles()) || DATA.fallbackArticles;
      const topic = (filterArg || 'all').toLowerCase();
      const list = topic === 'all' ? all : all.filter((a) => a.category === topic);

      if (!list.length) {
        appendHtml(
          `<span class="t-red">No articles for "${escapeHtml(topic)}".</span> Try <span class="t-green">articles</span> without filters.`,
          'term-line'
        );
        return;
      }

      const html = list
        .slice(0, 6)
        .map(
          (a, i) =>
            `<div class="t-card">` +
            `<div><span class="t-muted">${i + 1}.</span> <a class="t-link" href="${escapeHtml(
              a.url
            )}" target="_blank" rel="noopener noreferrer">${escapeHtml(a.title)} ↗</a></div>` +
            `<div class="t-muted">${escapeHtml(a.publishedAt)} · ${escapeHtml(
              a.readingTime
            )} min read · #${escapeHtml(a.category || 'engineering')}</div>` +
            `</div>`
        )
        .join('');
      appendHtml(`<div class="t-section-title">Latest Writing (${list.length} posts)</div>${html}`, 'term-block');
    }

    function cmdContact() {
      const links = [
        ['Email', DATA.profile.email, `mailto:${DATA.profile.email}`],
        ['GitHub', DATA.profile.links.github, DATA.profile.links.github],
        ['LinkedIn', DATA.profile.links.linkedin, DATA.profile.links.linkedin],
        ['Dev.to', DATA.profile.links.devto, DATA.profile.links.devto],
        ['Medium', DATA.profile.links.medium, DATA.profile.links.medium],
        ['Virgool', DATA.profile.links.virgool, DATA.profile.links.virgool],
      ];
      appendHtml(
        `<div class="t-section-title">Contact &amp; Profiles</div>` +
          `<div class="t-grid">${links
            .map(
              ([label, text, href]) =>
                `<div class="t-grid-row"><span class="t-amber">${escapeHtml(
                  label
                )}</span><a class="t-link" href="${escapeHtml(
                  href
                )}" target="_blank" rel="noopener noreferrer">${escapeHtml(text)} ↗</a></div>`
            )
            .join('')}</div>` +
          `<div class="t-muted">Tip: run <span class="t-green">copy email</span> or <span class="t-green">open github</span>.</div>`,
        'term-block'
      );
    }

    function cmdOpen(target) {
      const key = (target || '').toLowerCase();
      if (!key) {
        appendHtml(
          `Usage: <span class="t-green">open</span> <span class="t-muted">&lt;github | linkedin | devto | medium | virgool | email&gt;</span>`
        );
        return;
      }
      if (key === 'email' || key === 'mail') {
        window.location.href = `mailto:${DATA.profile.email}`;
        appendHtml(`<span class="t-green">Opening mail client for ${escapeHtml(DATA.profile.email)}…</span>`);
        return;
      }
      const url = DATA.profile.links[key];
      if (!url) {
        appendHtml(`<span class="t-red">Unknown target:</span> ${escapeHtml(target)}. Try github, linkedin, devto, medium, virgool, or email.`);
        return;
      }
      window.open(url, '_blank', 'noopener,noreferrer');
      appendHtml(`<span class="t-green">Opened</span> <a class="t-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(url)}</a>`);
    }

    function cmdLs(args) {
      const showLong = args.some((a) => a.startsWith('-') && (a.includes('l') || a.includes('a')));
      const targetArg = args.find((a) => !a.startsWith('-')) || '';
      const { node } = resolvePath(cwd, targetArg, fsRoot);

      if (node === null) {
        appendHtml(`<span class="t-red">ls: ${escapeHtml(targetArg)}: No such file or directory</span>`);
        return;
      }
      if (typeof node === 'string') {
        appendText(targetArg);
        return;
      }

      const entries = Object.keys(node).sort((a, b) => {
        const aDir = typeof node[a] === 'object';
        const bDir = typeof node[b] === 'object';
        if (aDir !== bDir) return aDir ? -1 : 1;
        return a.localeCompare(b);
      });

      if (showLong) {
        const lines = entries
          .map((name) => {
            const isDir = typeof node[name] === 'object';
            const perms = isDir ? 'drwxr-xr-x' : '-rw-r--r--';
            const size = isDir ? Object.keys(node[name]).length * 64 : node[name].length;
            const cls = isDir ? 't-accent t-bold' : 't-file';
            return `<div class="t-ls-row"><span class="t-muted">${perms}  shayan  ${String(size).padStart(5, ' ')}B</span>  <span class="${cls}">${escapeHtml(name)}${isDir ? '/' : ''}</span></div>`;
          })
          .join('');
        appendHtml(lines, 'term-block');
      } else {
        const items = entries
          .map((name) => {
            const isDir = typeof node[name] === 'object';
            return `<span class="${isDir ? 't-accent t-bold' : 't-file'}">${escapeHtml(name)}${isDir ? '/' : ''}</span>`;
          })
          .join('');
        appendHtml(`<div class="t-ls-inline">${items}</div>`, 'term-line');
      }
    }

    function cmdCd(target) {
      const { parts, node } = resolvePath(cwd, target || '~', fsRoot);
      if (node === null) {
        appendHtml(`<span class="t-red">cd: no such file or directory: ${escapeHtml(target)}</span>`);
        return;
      }
      if (typeof node !== 'object') {
        appendHtml(`<span class="t-red">cd: not a directory: ${escapeHtml(target)}</span>`);
        return;
      }
      cwd = parts;
      updatePromptCwd();
    }

    function cmdCat(target) {
      if (!target) {
        appendHtml(`Usage: <span class="t-green">cat &lt;file&gt;</span> <span class="t-muted">(e.g. cat about.txt or cat skills.json)</span>`);
        return;
      }
      const { node } = resolvePath(cwd, target, fsRoot);
      if (node === null) {
        appendHtml(`<span class="t-red">cat: ${escapeHtml(target)}: No such file or directory</span>`);
        return;
      }
      if (typeof node === 'object') {
        appendHtml(`<span class="t-red">cat: ${escapeHtml(target)}: Is a directory</span>`);
        return;
      }
      appendHtml(`<pre class="t-pre">${escapeHtml(node)}</pre>`, 'term-block');
    }

    function cmdTree(target) {
      const { parts, node } = resolvePath(cwd, target || '', fsRoot);
      if (!node || typeof node !== 'object') {
        appendHtml(`<span class="t-red">tree: ${escapeHtml(target || '.')}: Not a directory</span>`);
        return;
      }
      const lines = [formatCwd(parts)];
      function walk(obj, prefix) {
        const keys = Object.keys(obj).sort();
        keys.forEach((key, idx) => {
          const isLast = idx === keys.length - 1;
          const isDir = typeof obj[key] === 'object';
          lines.push(`${prefix}${isLast ? '└── ' : '├── '}${key}${isDir ? '/' : ''}`);
          if (isDir) walk(obj[key], prefix + (isLast ? '    ' : '│   '));
        });
      }
      walk(node, '');
      appendHtml(`<pre class="t-pre">${escapeHtml(lines.join('\n'))}</pre>`, 'term-block');
    }

    function runCommand(raw) {
      const trimmed = raw.trim();
      appendCommandEcho(trimmed);
      if (!trimmed) return;

      history.push(trimmed);
      historyIdx = history.length;

      const tokens = trimmed.match(/(?:[^\s"]+|"[^"]*")+/g) || [];
      const cmd = (tokens[0] || '').toLowerCase();
      const args = tokens.slice(1).map((t) => t.replace(/^"|"$/g, ''));

      switch (cmd) {
        case 'help':
        case '?':
          cmdHelp();
          break;
        case 'whoami':
        case 'about':
          cmdWhoami();
          break;
        case 'neofetch':
        case 'fetch':
          cmdNeofetch();
          break;
        case 'experience':
        case 'jobs':
        case 'work':
          cmdExperience();
          break;
        case 'systems':
        case 'projects':
        case 'arch':
          cmdSystems();
          break;
        case 'education':
        case 'edu':
          cmdEducation();
          break;
        case 'notes':
        case 'thoughts':
          cmdNotes(args[0]);
          break;
        case 'articles':
        case 'blog':
        case 'writing':
          cmdArticles(args[0]);
          break;
        case 'contact':
        case 'social':
          cmdContact();
          break;
        case 'open':
          cmdOpen(args[0]);
          break;
        case 'copy':
          if ((args[0] || '').toLowerCase() === 'email') {
            window.PORTFOLIO_APP?.copyEmail();
            appendHtml(`<span class="t-green">Copied</span> ${escapeHtml(DATA.profile.email)} to clipboard.`);
          } else {
            appendHtml(`Usage: <span class="t-green">copy email</span>`);
          }
          break;
        case 'theme': {
          const mode = (args[0] || 'toggle').toLowerCase();
          if (['light', 'dark', 'toggle'].includes(mode)) {
            const applied = window.PORTFOLIO_APP?.setTheme(mode);
            appendHtml(`<span class="t-green">Appearance set to:</span> ${escapeHtml(applied || mode)}`);
          } else {
            appendHtml(`Usage: <span class="t-green">theme [light | dark | toggle]</span>`);
          }
          break;
        }
        case 'lens': {
          const mode = (args[0] || '').toLowerCase();
          if (['overview', 'lead', 'architect'].includes(mode)) {
            window.PORTFOLIO_APP?.setLens(mode);
            appendHtml(`<span class="t-green">Hero perspective switched to:</span> ${escapeHtml(mode)}`);
          } else {
            appendHtml(`Usage: <span class="t-green">lens &lt;overview | lead | architect&gt;</span>`);
          }
          break;
        }
        case 'goto': {
          const map = {
            top: '#top',
            work: '#work',
            systems: '#work',
            jobs: '#jobs',
            experience: '#jobs',
            education: '#education',
            thoughts: '#thoughts',
            notes: '#thoughts',
            articles: '#articles',
            writing: '#articles',
            connect: '#connect',
            contact: '#connect',
          };
          const dest = map[(args[0] || '').toLowerCase()];
          if (!dest) {
            appendHtml(`Usage: <span class="t-green">goto &lt;work | jobs | education | thoughts | articles | connect | top&gt;</span>`);
          } else {
            close();
            if (dest === '#top') window.scrollTo({ top: 0, behavior: 'smooth' });
            else location.assign(dest);
          }
          break;
        }
        case 'ls':
        case 'll':
          cmdLs(cmd === 'll' ? ['-la', ...args] : args);
          break;
        case 'cd':
          cmdCd(args[0]);
          break;
        case 'cat':
          cmdCat(args[0]);
          break;
        case 'pwd':
          appendText(`/Users/shayan/portfolio${cwd.length ? '/' + cwd.join('/') : ''}`);
          break;
        case 'tree':
          cmdTree(args[0]);
          break;
        case 'echo':
          appendText(args.join(' '));
          break;
        case 'date':
          appendText(new Date().toString());
          break;
        case 'uname':
          appendText(
            args.includes('-a')
              ? 'PortfolioOS 26.0 Shayan-Portfolio arm64 Zero-Framework-Kernel'
              : 'PortfolioOS'
          );
          break;
        case 'history':
          appendHtml(
            history
              .map((h, i) => `<div><span class="t-muted">${String(i + 1).padStart(3, ' ')}</span>  ${escapeHtml(h)}</div>`)
              .join(''),
            'term-block'
          );
          break;
        case 'clear':
        case 'cls':
          finishActiveStream();
          outputEl.innerHTML = '';
          break;
        case 'exit':
        case 'quit':
        case 'q':
          close();
          break;
        case 'sudo':
          appendHtml(`<span class="t-red">shayan is not in the sudoers file.</span> <span class="t-muted">This incident will be reported (just kidding).</span>`);
          break;
        case 'rm':
          appendHtml(`<span class="t-red">rm: permission denied:</span> 7+ years of engineering work is read-only.`);
          break;
        case 'vim':
        case 'vi':
        case 'nano':
          appendHtml(`<span class="t-amber">You are now trapped in ${escapeHtml(cmd)}…</span> just kidding. Type <span class="t-green">help</span>.`);
          break;
        case 'coffee':
          appendHtml(`<span class="t-amber">☕ Pour-over brewed.</span> Ready to ship.`);
          break;
        default:
          appendHtml(
            `<span class="t-red">zsh: command not found: ${escapeHtml(cmd)}</span> — type <span class="t-green">help</span> to see available commands.`
          );
      }
    }

    /* ---------- Tab Autocomplete ---------- */
    function handleTab() {
      const val = inputEl.value;
      const parts = val.split(/\s+/);
      const isFirst = parts.length <= 1;
      const current = parts[parts.length - 1] || '';

      if (isFirst) {
        const matches = COMMAND_NAMES.filter((c) => c.startsWith(current.toLowerCase()));
        if (matches.length === 1) {
          inputEl.value = matches[0] + ' ';
        } else if (matches.length > 1) {
          appendCommandEcho(val);
          appendHtml(`<div class="t-ls-inline">${matches.map((m) => `<span class="t-green">${escapeHtml(m)}</span>`).join('')}</div>`, 'term-line', { instant: true });
        }
        return;
      }

      const cmd = parts[0].toLowerCase();
      if (['ls', 'cd', 'cat', 'tree'].includes(cmd)) {
        const lastSlash = current.lastIndexOf('/');
        const dirPrefix = lastSlash >= 0 ? current.slice(0, lastSlash + 1) : '';
        const partial = lastSlash >= 0 ? current.slice(lastSlash + 1) : current;
        const { node } = resolvePath(cwd, dirPrefix, fsRoot);
        if (!node || typeof node !== 'object') return;

        const matches = Object.keys(node).filter((k) => k.startsWith(partial));
        if (matches.length === 1) {
          const hit = matches[0];
          const suffix = typeof node[hit] === 'object' ? '/' : '';
          parts[parts.length - 1] = dirPrefix + hit + suffix;
          inputEl.value = parts.join(' ');
        } else if (matches.length > 1) {
          appendCommandEcho(val);
          appendHtml(
            `<div class="t-ls-inline">${matches
              .map((m) => `<span class="${typeof node[m] === 'object' ? 't-accent' : 't-file'}">${escapeHtml(m)}</span>`)
              .join('')}</div>`
          );
        }
      }
    }

    /* ---------- Open / Close / Maximize ---------- */
    function open() {
      if (isOpen) return;
      isOpen = true;
      backdrop.classList.add('is-open');
      document.body.classList.add('term-open');

      if (!isBooted) {
        isBooted = true;
        updatePromptCwd();
        printBanner();
      }
      requestAnimationFrame(() => {
        inputEl.focus();
        scrollToBottom();
      });
    }

    function close() {
      if (!isOpen) return;
      finishActiveStream();
      isOpen = false;
      backdrop.classList.remove('is-open');
      win.classList.remove('is-maximized');
      document.body.classList.remove('term-open');
    }

    function toggle() {
      isOpen ? close() : open();
    }

    /* ---------- Event Bindings ---------- */
    if (openBtn) openBtn.addEventListener('click', toggle);
    document.querySelectorAll('[data-open-terminal]').forEach((el) => {
      el.addEventListener('click', open);
    });
    if (closeBtn) closeBtn.addEventListener('click', close);
    if (minBtn) minBtn.addEventListener('click', close);
    if (maxBtn) {
      maxBtn.addEventListener('click', () => {
        win.classList.toggle('is-maximized');
        inputEl.focus();
      });
    }

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) close();
    });

    if (bodyEl) {
      bodyEl.addEventListener('click', () => {
        if (window.getSelection && window.getSelection().toString()) return;
        inputEl.focus();
      });
    }

    if (chipsEl) {
      chipsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-term-cmd]');
        if (!btn) return;
        runCommand(btn.dataset.termCmd);
        inputEl.focus();
      });
    }

    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        const cmd = inputEl.value;
        inputEl.value = '';
        runCommand(cmd);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (!history.length) return;
        historyIdx = Math.max(0, historyIdx - 1);
        inputEl.value = history[historyIdx] || '';
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!history.length) return;
        historyIdx = Math.min(history.length, historyIdx + 1);
        inputEl.value = history[historyIdx] || '';
      } else if (e.key === 'Tab') {
        e.preventDefault();
        handleTab();
      } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        outputEl.innerHTML = '';
      } else if (e.ctrlKey && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        appendCommandEcho(`${inputEl.value}^C`);
        inputEl.value = '';
      }
    });

    document.addEventListener('keydown', (e) => {
      const spotlightOpen = $('#cmd-backdrop')?.classList.contains('is-open');

      // While streaming output, allow Enter / Space / Ctrl+C to finish immediately
      if (isOpen && activeStream && performance.now() - activeStream.startedAt > 120) {
        if (e.key === 'Enter' || e.key === ' ' || (e.ctrlKey && e.key.toLowerCase() === 'c')) {
          e.preventDefault();
          finishActiveStream();
          return;
        }
      }

      // ⌘J / Ctrl+J toggles terminal from anywhere
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j') {
        e.preventDefault();
        if (spotlightOpen) $('#cmd-backdrop')?.classList.remove('is-open');
        toggle();
        return;
      }

      // Backquote (`) toggles terminal when not typing in another input (works across keyboard layouts via e.code)
      if (e.code === 'Backquote' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const tag = document.activeElement?.tagName;
        const isTypingElsewhere =
          (tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.isContentEditable) &&
          document.activeElement !== inputEl;
        if (!isTypingElsewhere && !spotlightOpen) {
          e.preventDefault();
          toggle();
          return;
        }
      }

      if (isOpen && e.key === 'Escape') {
        e.preventDefault();
        close();
      }
    });

    // Expose to Spotlight / app.js
    window.PORTFOLIO_TERMINAL = { open, close, toggle };
  }

  document.addEventListener('DOMContentLoaded', initTerminal);
})();
