/* =============================================
   GHPC Mod Manager – app.js
   ============================================= */

// ---- State ----
let currentLang = 'zh';
let currentTheme = 'dark';
let allMods = [];
let allModsRaw = [];
let activeTags = new Set();
let searchQuery = '';
let tagColorMap = {};
let modI18n = null; // loaded once from mod_i18n.json

// ---- Tag color palettes per theme (bg, fg) ----
const TAG_PALETTES_BY_THEME = {
  dark: [
    ['#2d5a3d','#d0eeda'], ['#1e3a5f','#c0d8f5'], ['#5a2d3d','#f5c0d0'],
    ['#3d4a1a','#d8e0a0'], ['#2a1f5a','#c8c0f5'], ['#5a3a1a','#f5d8a0'],
    ['#1a4a4a','#a0e8e8'], ['#4a1a5a','#e8a0f5'],
  ],
  light: [
    ['#c8f0d8','#1a5c30'], ['#c0d8f8','#1a3a6a'], ['#f8c8d8','#6a1a30'],
    ['#e0ecc0','#3a4a0a'], ['#d0c8f8','#2e1a6a'], ['#f8e0c0','#6a3a0a'],
    ['#c0edf0','#0a4a50'], ['#ecc0f8','#4a0a6a'],
  ],
  endfield: [
    ['#fff5b0','#6a5800'], ['#b0d4f8','#0a3070'], ['#f8b0c0','#700a28'],
    ['#d4f0b0','#205a0a'], ['#d4b0f8','#3a0a70'], ['#f8d4a0','#6a3a00'],
    ['#b0eef8','#0a5060'], ['#f8b0f0','#600a60'],
  ],
};

function hashTagKey(key) {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) & 0xffff;
  return h % 8;
}

// ---- Bootstrap ----
document.addEventListener('DOMContentLoaded', function () {
  initTheme();
  initLang();
  initDetailModal();
  initConfigModal();
  loadMods();
  loadModI18n();
  initAnnouncement();
  initModal();
});

// Load mod_i18n.json once (for config preview in detail modal)
async function loadModI18n() {
  try {
    const res = await fetch('/config/mod_i18n.json');
    if (!res.ok) return;
    modI18n = await res.json();
  } catch (e) {
    // Config preview simply stays hidden if the file can't be fetched
  }
}

// ============================================
// THEME
// ============================================
function initTheme() {
  try {
    const saved = localStorage.getItem('ghpcmm-theme');
    if (saved === 'dark' || saved === 'light' || saved === 'endfield') {
      currentTheme = saved;
    }
  } catch (e) { /* private mode */ }

  document.documentElement.setAttribute('data-theme', currentTheme);
  updateThemeBtns();

  document.querySelectorAll('.theme-btn').forEach(btn => {
    btn.addEventListener('click', function () {
      const val = this.getAttribute('data-theme-value');
      setTheme(val);
    });
  });
}

function setTheme(theme) {
  currentTheme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  try { localStorage.setItem('ghpcmm-theme', theme); } catch (e) { /* */ }
  updateThemeBtns();
  // Refresh tag chip + mod tag colors
  refreshTagColors();
}

function updateThemeBtns() {
  document.querySelectorAll('.theme-btn').forEach(btn => {
    btn.classList.toggle('is-active', btn.getAttribute('data-theme-value') === currentTheme);
  });
}

function refreshTagColors() {
  document.querySelectorAll('.tag-chip[data-color-idx]').forEach(el => {
    const colors = getComputedTagColors(parseInt(el.dataset.colorIdx, 10));
    el.style.background = colors.bg;
    el.style.color = colors.fg;
  });
  document.querySelectorAll('.mod-tag').forEach(el => {
    const idx = hashTagKey(el.dataset.tagKey || '');
    const colors = getComputedTagColors(idx);
    el.style.background = colors.bg;
    el.style.color = colors.fg;
  });
}

// ============================================
// LANGUAGE
// ============================================
function initLang() {
  const urlLang = new URLSearchParams(window.location.search).get('lang');
  currentLang = (urlLang === 'en') ? 'en' : 'zh';

  updateLanguage(currentLang);
  updateLangBtn();

  document.getElementById('langToggle').addEventListener('click', function () {
    currentLang = currentLang === 'zh' ? 'en' : 'zh';
    updateLanguage(currentLang);
    updateLangBtn();

    const url = new URL(window.location);
    if (currentLang === 'en') url.searchParams.set('lang', 'en');
    else url.searchParams.delete('lang');
    window.history.pushState({}, '', url);

    // Re-render mod cards (names/descriptions are language-specific)
    if (allMods.length) renderModCards();
    // Re-render tag chips
    buildTagChips();
    // Update search placeholder
    updateSearchPlaceholder();
    // Update modal title
    updateI18nNodes(document.querySelector('#announceModal'));
    // If detail modal is open, re-render it
    const detailModal = document.getElementById('detailModal');
    if (detailModal && !detailModal.hidden) {
      const titleEl = document.getElementById('detailTitle');
      if (titleEl && titleEl.dataset.nameZh) {
        // Find mod by name match — stored modId would be cleaner; use dataset
        const modId = document.getElementById('detailInstall')?.dataset.modId;
        if (modId) {
          const mod = allMods.find(m => m.Id === modId);
          if (mod) renderDetailPage(mod);
        }
      }
    }
  });
}

function updateLangBtn() {
  document.querySelector('.lang-text').textContent = currentLang === 'zh' ? 'EN' : '中文';
}

function updateLanguage(lang) {
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en-US';
  updateI18nNodes(document);
  updateI18nAttribs(lang);
  updateLangOnlyEls(lang);
  updateTitle(lang);
}

function updateI18nNodes(root) {
  if (!root) return;
  const lang = currentLang;
  root.querySelectorAll('[data-zh],[data-en]').forEach(el => {
    const val = lang === 'zh' ? el.dataset.zh : el.dataset.en;
    if (val !== undefined) el.textContent = val;
  });
}

function updateI18nAttribs(lang) {
  document.querySelectorAll('[data-zh-src],[data-en-src]').forEach(el => {
    const src = lang === 'zh' ? el.dataset.zhSrc : el.dataset.enSrc;
    if (src) el.src = src;
  });
  document.querySelectorAll('[data-zh-alt],[data-en-alt]').forEach(el => {
    const alt = lang === 'zh' ? el.dataset.zhAlt : el.dataset.enAlt;
    if (alt) el.alt = alt;
  });
}

function updateLangOnlyEls(lang) {
  document.querySelectorAll('[data-lang-only]').forEach(el => {
    el.classList.toggle('is-hidden', el.dataset.langOnly !== lang);
  });
}

function updateTitle(lang) {
  document.title = lang === 'zh'
    ? 'GHPC Mod Manager - 专业的 Gunner HEAT PC 模组管理工具'
    : 'GHPC Mod Manager - Professional Mod Management for Gunner HEAT PC';
}

function updateSearchPlaceholder() {
  const inp = document.getElementById('modSearch');
  if (!inp) return;
  inp.placeholder = currentLang === 'zh'
    ? (inp.dataset.zhPlaceholder || '搜索模组名称或描述…')
    : (inp.dataset.enPlaceholder || 'Search mods by name or description…');
}

// ============================================
// MODS
// ============================================
async function loadMods() {
  const grid = document.getElementById('modsGrid');
  // Show 6 skeletons while loading
  grid.innerHTML = Array(6).fill('<div class="mod-skeleton"></div>').join('');

  try {
    const res = await fetch('/config/modconfig.json');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    allMods = data.filter(m => !m.Delisted);
    allModsRaw = data; // keep full list for dep/conflict name lookup
  } catch (e) {
    grid.innerHTML = `<p style="color:var(--text-muted);text-align:center;grid-column:1/-1;padding:40px 0">
      ${currentLang === 'zh' ? '无法加载模组列表，请刷新重试' : 'Failed to load mod list, please refresh'}</p>`;
    return;
  }

  buildTagChips();
  renderModCards();
  updateSearchPlaceholder();
  initSearch();
}

// ---- Tag chips ----
function buildTagChips() {
  const container = document.getElementById('tagChips');
  if (!container) return;

  // Gather all unique tags across non-delisted mods
  const tagMap = {}; // key → { zh: string, en: string }
  allMods.forEach(mod => {
    if (!mod.Tags) return;
    Object.entries(mod.Tags).forEach(([key, names]) => {
      if (!tagMap[key]) tagMap[key] = names;
    });
  });

  container.innerHTML = '';

  // "All" chip first
  const allChip = document.createElement('button');
  allChip.className = 'tag-chip is-active';
  allChip.dataset.tagKey = '__all__';
  allChip.style.cssText = 'background:var(--accent);color:var(--text-on-accent);border-color:var(--accent)';
  allChip.textContent = currentLang === 'zh' ? '全部' : 'All';
  allChip.addEventListener('click', () => { activeTags.clear(); applyFilters(); updateTagChipState(); });
  container.appendChild(allChip);

  Object.entries(tagMap).forEach(([key, names]) => {
    const idx = hashTagKey(key);
    const chip = document.createElement('button');
    chip.className = 'tag-chip' + (activeTags.has(key) ? ' is-active' : '');
    chip.dataset.tagKey = key;
    chip.dataset.colorIdx = idx;

    const bgColors = getComputedTagColors(idx);
    chip.style.background = bgColors.bg;
    chip.style.color = bgColors.fg;

    chip.textContent = currentLang === 'zh' ? (names['zh-CN'] || key) : (names['en-US'] || key);
    chip.addEventListener('click', () => { toggleTag(key); });
    container.appendChild(chip);
  });
}

function getComputedTagColors(idx) {
  const palette = TAG_PALETTES_BY_THEME[currentTheme] || TAG_PALETTES_BY_THEME.dark;
  return { bg: palette[idx][0], fg: palette[idx][1] };
}

function toggleTag(key) {
  if (activeTags.has(key)) activeTags.delete(key);
  else activeTags.add(key);
  applyFilters();
  updateTagChipState();
}

function updateTagChipState() {
  document.querySelectorAll('.tag-chip').forEach(chip => {
    const k = chip.dataset.tagKey;
    if (k === '__all__') {
      chip.classList.toggle('is-active', activeTags.size === 0);
    } else {
      chip.classList.toggle('is-active', activeTags.has(k));
    }
  });
}

// ---- Search ----
function initSearch() {
  const inp = document.getElementById('modSearch');
  if (!inp) return;
  inp.addEventListener('input', function () {
    searchQuery = this.value.trim().toLowerCase();
    applyFilters();
  });
}

// ---- Filter + count ----
function applyFilters() {
  let visible = 0;
  document.querySelectorAll('.mod-card').forEach(card => {
    const show = cardMatches(card);
    card.classList.toggle('is-hidden', !show);
    if (show) visible++;
  });

  const emptyEl = document.getElementById('modsEmpty');
  if (emptyEl) emptyEl.hidden = visible > 0;

  updateModCount(visible);
}

function cardMatches(card) {
  // Tag filter
  if (activeTags.size > 0) {
    const cardTags = JSON.parse(card.dataset.tags || '[]');
    if (!cardTags.some(t => activeTags.has(t))) return false;
  }
  // Search
  if (searchQuery) {
    const haystack = (card.dataset.searchZh || '') + ' ' + (card.dataset.searchEn || '');
    if (!haystack.toLowerCase().includes(searchQuery)) return false;
  }
  return true;
}

function updateModCount(visible) {
  const el = document.getElementById('modCount');
  if (!el) return;
  const total = allMods.length;
  el.textContent = currentLang === 'zh'
    ? `${visible} / ${total} 个模组`
    : `${visible} / ${total} mods`;
}

// ---- Render cards ----
function renderModCards() {
  const grid = document.getElementById('modsGrid');
  if (!grid) return;
  grid.innerHTML = '';

  allMods.forEach(mod => {
    const card = buildModCard(mod);
    grid.appendChild(card);
  });

  updateModCount(allMods.length);
  applyFilters();
}

function buildModCard(mod) {
  const card = document.createElement('div');
  card.className = 'mod-card';
  card.style.cursor = 'pointer';
  const tagKeys = mod.Tags ? Object.keys(mod.Tags) : [];
  card.dataset.tags = JSON.stringify(tagKeys);

  const nameZh = (mod.Name && mod.Name['zh-CN']) || (mod.Name && mod.Name['en-US']) || mod.Id;
  const nameEn = (mod.Name && mod.Name['en-US']) || (mod.Name && mod.Name['zh-CN']) || mod.Id;
  const descZh = (mod.Description && mod.Description['zh-CN']) || '';
  const descEn = (mod.Description && mod.Description['en-US']) || '';

  card.dataset.searchZh = nameZh + ' ' + descZh;
  card.dataset.searchEn = nameEn + ' ' + descEn;

  const name = currentLang === 'zh' ? nameZh : nameEn;
  const desc = currentLang === 'zh' ? descZh : descEn;

  const latestVer = mod.SupportedGameVersions && mod.SupportedGameVersions.length
    ? mod.SupportedGameVersions[mod.SupportedGameVersions.length - 1]
    : null;

  const ghUrl = repoUrl(mod.ReleaseUrl || '');

  // Header row
  const header = document.createElement('div');
  header.className = 'mod-card-header';

  // Name as a button to open detail modal
  const nameEl = document.createElement('button');
  nameEl.className = 'mod-name';
  nameEl.type = 'button';
  nameEl.textContent = name;
  nameEl.dataset.nameZh = nameZh;
  nameEl.dataset.nameEn = nameEn;
  nameEl.addEventListener('click', e => { e.stopPropagation(); openDetailModal(mod.Id); });
  header.appendChild(nameEl);

  if (latestVer) {
    const badge = document.createElement('span');
    badge.className = 'mod-version-badge';
    badge.textContent = latestVer;
    header.appendChild(badge);
  }

  card.appendChild(header);

  if (mod.Author) {
    const auth = document.createElement('div');
    auth.className = 'mod-author';
    auth.textContent = 'by ' + mod.Author;
    card.appendChild(auth);
  }

  // Description
  if (desc) {
    const descEl = document.createElement('div');
    descEl.className = 'mod-desc';
    descEl.textContent = desc;
    descEl.dataset.descZh = descZh;
    descEl.dataset.descEn = descEn;
    card.appendChild(descEl);

    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'mod-desc-toggle';
    toggleBtn.dataset.zh = '展开';
    toggleBtn.dataset.en = 'Show more';
    toggleBtn.textContent = currentLang === 'zh' ? '展开' : 'Show more';
    toggleBtn.addEventListener('click', function () {
      const isExp = descEl.classList.toggle('is-expanded');
      this.textContent = currentLang === 'zh'
        ? (isExp ? '收起' : '展开')
        : (isExp ? 'Show less' : 'Show more');
    });
    card.appendChild(toggleBtn);
  }

  // Tags
  if (tagKeys.length) {
    const tagsRow = document.createElement('div');
    tagsRow.className = 'mod-tags';
    tagKeys.forEach(key => {
      const tagEl = document.createElement('span');
      tagEl.className = 'mod-tag';
      const idx = hashTagKey(key);
      const colors = getComputedTagColors(idx);
      tagEl.style.background = colors.bg;
      tagEl.style.color = colors.fg;
      const tagNames = mod.Tags[key];
      tagEl.dataset.tagKey = key;
      tagEl.dataset.tagZh = (tagNames && tagNames['zh-CN']) || key;
      tagEl.dataset.tagEn = (tagNames && tagNames['en-US']) || key;
      tagEl.textContent = currentLang === 'zh' ? tagEl.dataset.tagZh : tagEl.dataset.tagEn;
      tagsRow.appendChild(tagEl);
    });
    card.appendChild(tagsRow);
  }

  // Actions
  const actions = document.createElement('div');
  actions.className = 'mod-actions';

  if (mod.Id) {
    const installBtn = document.createElement('a');
    installBtn.className = 'mod-btn mod-btn--install';
    installBtn.href = 'ghpcmm://mod/install/' + encodeURIComponent(mod.Id);
    installBtn.dataset.modId = mod.Id;
    installBtn.dataset.zh = '⬇ 安装';
    installBtn.dataset.en = '⬇ Install';
    installBtn.textContent = currentLang === 'zh' ? '⬇ 安装' : '⬇ Install';
    installBtn.addEventListener('click', handleProtocolClick);
    actions.appendChild(installBtn);
  }

  if (ghUrl) {
    const ghBtn = document.createElement('a');
    ghBtn.className = 'mod-btn mod-btn--github';
    ghBtn.href = ghUrl;
    ghBtn.target = '_blank';
    ghBtn.rel = 'noopener';
    ghBtn.dataset.zh = '↗ GitHub';
    ghBtn.dataset.en = '↗ GitHub';
    ghBtn.textContent = '↗ GitHub';
    actions.appendChild(ghBtn);
  }

  card.appendChild(actions);

  // Whole card click → detail modal
  card.addEventListener('click', function (e) {
    if (e.target.closest('a[target="_blank"], button')) return; // let install/github buttons work
    openDetailModal(mod.Id);
  });

  return card;
}

function repoUrl(releaseApiUrl) {
  if (!releaseApiUrl) return '';
  return releaseApiUrl
    .replace('https://api.github.com/repos/', 'https://github.com/')
    .replace(/\/releases\/latest$/, '');
}

// ============================================
// PROTOCOL FALLBACK
// ============================================
function handleProtocolClick(e) {
  const btn = e.currentTarget;
  let focused = document.hasFocus ? document.hasFocus() : true;

  // After a short timeout, if the page is still focused → client not installed
  setTimeout(() => {
    if (!document.hidden && (document.hasFocus ? document.hasFocus() : true)) {
      showToast();
    }
  }, 600);
}

function showToast() {
  const toast = document.getElementById('toast');
  const msg = document.getElementById('toastMsg');
  const link = document.getElementById('toastLink');
  if (!toast) return;

  msg.textContent = currentLang === 'zh'
    ? '请先下载并安装 GHPC Mod Manager 客户端  '
    : 'Please download and install the GHPC Mod Manager client  ';
  link.textContent = currentLang === 'zh' ? '下载客户端' : 'Get the client';

  toast.hidden = false;
  setTimeout(() => { toast.hidden = true; }, 5000);
}

// ============================================
// ANNOUNCEMENT
// ============================================
async function initAnnouncement() {
  const bar = document.getElementById('announceBar');
  const latestEl = document.getElementById('announceLatest');
  if (!bar || !latestEl) return;

  try {
    const lang = currentLang === 'zh' ? 'zh-CN' : 'en-US';
    const res = await fetch('/announce/' + lang + '.md');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const text = await res.text();

    // Extract first heading after "## 公告" / "## Announcement" and the first date entry
    const lines = text.split('\n');
    let latestLine = '';
    let inAnnounce = false;
    for (const line of lines) {
      if (/^##\s+(公告|Announcement)/i.test(line)) { inAnnounce = true; continue; }
      if (inAnnounce && /^###\s+\d{4}/.test(line)) {
        const date = line.replace(/^###\s+/, '').trim();
        // Find next non-empty non-heading line for the blurb
        const idx = lines.indexOf(line);
        for (let i = idx + 1; i < Math.min(idx + 5, lines.length); i++) {
          const l = lines[i].trim();
          if (l && !l.startsWith('#')) {
            latestLine = date + ' — ' + l.replace(/^[-*]\s*/, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
            break;
          }
        }
        break;
      }
    }

    if (latestLine) {
      latestEl.textContent = latestLine.length > 120 ? latestLine.slice(0, 118) + '…' : latestLine;
      bar.hidden = false;
    }
  } catch (e) {
    // Silently hide announce bar if fetch fails
  }

  document.getElementById('announceBtn').addEventListener('click', openAnnouncement);
  document.getElementById('announceMore').addEventListener('click', openAnnouncement);
}

async function openAnnouncement() {
  const modal = document.getElementById('announceModal');
  const body = document.getElementById('announceBody');
  if (!modal) return;

  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  body.innerHTML = `<div class="modal-loading">${currentLang === 'zh' ? '加载中…' : 'Loading…'}</div>`;

  // Update modal title language
  updateI18nNodes(modal);

  try {
    const lang = currentLang === 'zh' ? 'zh-CN' : 'en-US';
    const res = await fetch('/announce/' + lang + '.md');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const text = await res.text();
    if (typeof marked !== 'undefined') {
      body.innerHTML = marked.parse(text);
    } else {
      // Fallback: pre-formatted text
      const pre = document.createElement('pre');
      pre.style.cssText = 'white-space:pre-wrap;font-family:inherit;font-size:0.85rem';
      pre.textContent = text;
      body.innerHTML = '';
      body.appendChild(pre);
    }
  } catch (e) {
    const link = `https://github.com/RoyZ-iwnl/GHPC-Mod-Manager-Web/blob/main/announce/${currentLang === 'zh' ? 'zh-CN' : 'en-US'}.md`;
    body.innerHTML = `<p style="text-align:center;padding:20px">
      <a href="${link}" target="_blank" rel="noopener" style="color:var(--accent)">
        ${currentLang === 'zh' ? '在 GitHub 上查看' : 'View on GitHub'}
      </a></p>`;
  }

  // Fix in-modal anchor links: intercept #fragment clicks and scroll within modal body
  body.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      const targetId = this.getAttribute('href').slice(1);
      const target = body.querySelector('#' + CSS.escape(targetId));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Focus the close button
  const closeBtn = modal.querySelector('.modal-close');
  if (closeBtn) closeBtn.focus();
}

function closeAnnouncement() {
  const modal = document.getElementById('announceModal');
  if (modal) modal.hidden = true;
  document.body.style.overflow = '';
}

// ============================================
// MODAL
// ============================================
function initModal() {
  const modal = document.getElementById('announceModal');
  if (!modal) return;

  // Close via backdrop or close button
  modal.addEventListener('click', function (e) {
    if (e.target.hasAttribute('data-close')) closeAnnouncement();
  });

  // Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) closeAnnouncement();
  });
}

// ============================================
// MOD DETAIL MODAL
// ============================================

function initDetailModal() {
  const modal = document.getElementById('detailModal');
  if (!modal) return;

  // Close via backdrop or ×
  modal.addEventListener('click', function (e) {
    if (e.target.hasAttribute('data-close')) closeDetailModal();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) closeDetailModal();
  });
}

function openDetailModal(modId) {
  const mod = allMods.find(m => m.Id === modId);
  if (!mod) return;

  renderDetailPage(mod);

  const modal = document.getElementById('detailModal');
  modal.hidden = false;
  document.body.style.overflow = 'hidden';

  // Reset scroll inside modal body
  const body = modal.querySelector('.detail-body');
  if (body) body.scrollTop = 0;

  // Focus close button
  const closeBtn = modal.querySelector('.modal-close');
  if (closeBtn) closeBtn.focus();
}

function closeDetailModal() {
  const modal = document.getElementById('detailModal');
  if (modal) modal.hidden = true;
  document.body.style.overflow = '';
}

// ============================================
// DETAIL PAGE RENDERING
// ============================================

function renderDetailPage(mod) {
  const lang = currentLang;
  const nameZh = (mod.Name && mod.Name['zh-CN']) || mod.Id;
  const nameEn = (mod.Name && mod.Name['en-US']) || mod.Id;
  const descZh = (mod.Description && mod.Description['zh-CN']) || '';
  const descEn = (mod.Description && mod.Description['en-US']) || '';

  // Title
  const titleEl = document.getElementById('detailTitle');
  titleEl.textContent = lang === 'zh' ? nameZh : nameEn;
  titleEl.dataset.nameZh = nameZh;
  titleEl.dataset.nameEn = nameEn;

  // Author
  const authEl = document.getElementById('detailAuthor');
  authEl.textContent = mod.Author ? 'by ' + mod.Author : '';

  // Badges: tags
  const badgesEl = document.getElementById('detailBadges');
  badgesEl.innerHTML = '';
  if (mod.Tags) {
    Object.entries(mod.Tags).forEach(([key, names]) => {
      const idx = hashTagKey(key);
      const colors = getComputedTagColors(idx);
      const b = document.createElement('span');
      b.className = 'detail-badge';
      b.style.background = colors.bg;
      b.style.color = colors.fg;
      b.dataset.tagKey = key;
      b.dataset.nameZh = (names && names['zh-CN']) || key;
      b.dataset.nameEn = (names && names['en-US']) || key;
      b.textContent = lang === 'zh' ? b.dataset.nameZh : b.dataset.nameEn;
      badgesEl.appendChild(b);
    });
  }

  // Description
  const descEl = document.getElementById('detailDesc');
  const desc = lang === 'zh' ? descZh : descEn;
  descEl.textContent = desc || (lang === 'zh' ? '暂无描述' : 'No description available.');
  descEl.dataset.descZh = descZh;
  descEl.dataset.descEn = descEn;

  // Tags card
  const tagsCard = document.getElementById('detailTagsCard');
  const tagsEl = document.getElementById('detailTags');
  if (mod.Tags && Object.keys(mod.Tags).length) {
    tagsEl.innerHTML = badgesEl.innerHTML;
    tagsCard.hidden = false;
  } else {
    tagsCard.hidden = true;
  }

  // Versions
  const versCard = document.getElementById('detailVersionsCard');
  const versEl = document.getElementById('detailVersions');
  if (mod.SupportedGameVersions && mod.SupportedGameVersions.length) {
    versEl.innerHTML = '';
    mod.SupportedGameVersions.forEach(v => {
      const badge = document.createElement('span');
      badge.className = 'detail-badge';
      badge.style.borderColor = 'var(--accent)';
      badge.style.color = 'var(--accent)';
      badge.style.background = 'var(--accent-glow)';
      badge.textContent = v;
      versEl.appendChild(badge);
    });
    versCard.hidden = false;
  } else {
    versCard.hidden = true;
  }

  // Main file
  const fileCode = document.getElementById('detailFileCode');
  fileCode.textContent = mod.MainBinaryFileName || '—';
  document.getElementById('detailMainFile').hidden = !mod.MainBinaryFileName;

  // Config
  const configRow = document.getElementById('detailConfigRow');
  const configBtn = document.getElementById('detailConfigBtn');
  const configState = document.getElementById('detailConfigState');
  if (mod.ConfigSectionName) {
    configState.textContent = '[' + mod.ConfigSectionName + ']';
    configBtn.onclick = () => openConfigModal(mod);
    configRow.hidden = false;
  } else {
    configRow.hidden = true;
  }

  // Install button
  const installBtn = document.getElementById('detailInstall');
  installBtn.href = 'ghpcmm://mod/install/' + encodeURIComponent(mod.Id);
  installBtn.dataset.modId = mod.Id;
  installBtn.textContent = lang === 'zh' ? '⬇ 安装' : '⬇ Install';
  installBtn.onclick = handleProtocolClick;

  // GitHub button
  const ghBtn = document.getElementById('detailGithub');
  const ghUrl = repoUrl(mod.ReleaseUrl || '');
  ghBtn.href = ghUrl || '#';
  ghBtn.hidden = !ghUrl;

  // Dependencies — skip delisted
  renderRelatedList(
    (mod.Requirements || []).filter(id => !isDelisted(id)),
    document.getElementById('detailDepsCard'),
    document.getElementById('detailDeps'),
    'dep'
  );

  // Conflicts — skip delisted
  renderRelatedList(
    (mod.Conflicts || []).filter(id => !isDelisted(id)),
    document.getElementById('detailConflictsCard'),
    document.getElementById('detailConflicts'),
    'conflict'
  );

  // Config options modal — opened via button click
  // (see openConfigModal)
}

// ============================================
// CONFIG MODAL
// ============================================

function initConfigModal() {
  const modal = document.getElementById('configModal');
  if (!modal) return;
  modal.addEventListener('click', e => {
    if (e.target.hasAttribute('data-close-config')) closeConfigModal();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !modal.hidden) closeConfigModal();
  });
}

function openConfigModal(mod) {
  const modal = document.getElementById('configModal');
  const body = document.getElementById('configModalBody');
  const title = document.getElementById('configModalTitle');
  if (!modal || !body) return;

  const lang = currentLang;
  const nameZh = (mod.Name && mod.Name['zh-CN']) || mod.Id;
  const nameEn = (mod.Name && mod.Name['en-US']) || mod.Id;
  title.textContent = (lang === 'zh' ? nameZh : nameEn) + ' — ' + mod.ConfigSectionName;

  body.innerHTML = '';

  if (!modI18n) {
    body.innerHTML = `<p style="color:var(--text-muted);text-align:center;padding:24px">${lang === 'zh' ? '配置翻译文件加载中…' : 'Loading config data…'}</p>`;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    return;
  }

  const entry = modI18n.ModConfigs && (
    modI18n.ModConfigs[mod.Id] ||
    Object.values(modI18n.ModConfigs).find(e => e.ModId === mod.ConfigSectionName)
  );

  if (!entry || !Object.keys(entry.ConfigLabels || {}).length) {
    body.innerHTML = `<p style="color:var(--text-muted);text-align:center;padding:24px">${lang === 'zh' ? '暂无配置项翻译数据' : 'No config translation data available'}</p>`;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    return;
  }

  const labels = entry.ConfigLabels || {};
  const comments = entry.ConfigComments || {};
  const single = entry.singlechoice || {};
  const multi = entry.multiplechoice || {};

  // Build choices map: configKey → { type, values[] }
  const choicesMap = {};
  for (const [rawKey, values] of Object.entries(single)) {
    rawKey.split(',').map(k => k.trim()).forEach(k => { choicesMap[k] = { type: 'single', values }; });
  }
  for (const [rawKey, values] of Object.entries(multi)) {
    rawKey.split(',').map(k => k.trim()).forEach(k => { choicesMap[k] = { type: 'multi', values }; });
  }

  // Build comment lookup by partial key match — comments keyed by comment text
  // We show all comments as a summary section, then per-item choices below label
  for (const [key, nameObj] of Object.entries(labels)) {
    const zh = (nameObj && nameObj['zh-CN']) || key;
    const en = (nameObj && nameObj['en-US']) || key;

    // Find a comment that might be associated (best effort: comment text contains key or key contains comment fragment)
    let commentZh = '';
    let commentEn = '';
    for (const [commentEn_key, commentObj] of Object.entries(comments)) {
      // comments are indexed by EN text; associate if comment key is referenced near the config key
      // Since there's no direct link, we match by seeing if the en config label appears in comment key
      if (commentEn_key.length > 0 && (en.includes(commentEn_key.slice(0, 20)) || commentEn_key.includes(en.slice(0, 20)))) {
        commentZh = (commentObj && commentObj['zh-CN']) || '';
        commentEn = (commentObj && commentObj['en-US']) || commentEn_key;
        break;
      }
    }

    const item = document.createElement('div');
    item.className = 'config-item';

    const header = document.createElement('div');
    header.className = 'config-item-header';

    const nameEl = document.createElement('div');
    nameEl.className = 'config-item-name';

    const zhEl = document.createElement('span');
    zhEl.className = 'config-item-zh';
    zhEl.textContent = lang === 'zh' ? zh : en;

    const enEl = document.createElement('span');
    enEl.className = 'config-item-en';
    enEl.textContent = lang === 'zh' ? en : zh;

    nameEl.appendChild(zhEl);
    nameEl.appendChild(enEl);
    header.appendChild(nameEl);
    item.appendChild(header);

    // Choices
    const choices = choicesMap[key];
    if (choices && choices.values && choices.values.length) {
      const choicesEl = document.createElement('div');
      choicesEl.className = 'config-item-choices';
      const typeLabel = document.createElement('span');
      typeLabel.className = 'config-choice-label';
      typeLabel.textContent = choices.type === 'multi'
        ? (lang === 'zh' ? '多选' : 'multi')
        : (lang === 'zh' ? '单选' : 'single');
      choicesEl.appendChild(typeLabel);
      choices.values.forEach(val => {
        const badge = document.createElement('span');
        badge.className = 'config-choice-badge';
        badge.textContent = val;
        choicesEl.appendChild(badge);
      });
      item.appendChild(choicesEl);
    }

    body.appendChild(item);
  }

  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  modal.querySelector('.modal-close').focus();
}

function closeConfigModal() {
  const modal = document.getElementById('configModal');
  if (modal) modal.hidden = true;
  // Don't restore overflow — detail modal may still be open
}

function isDelisted(modId) {
  const m = allMods.find(x => x.Id === modId);
  // Also count IDs that appear only in the raw full list (need to check all mods including delisted)
  return m ? !!m.Delisted : false;
}

function renderRelatedList(ids, cardEl, listEl, type) {
  if (!ids || !ids.length) {
    cardEl.hidden = true;
    return;
  }

  listEl.innerHTML = '';
  ids.forEach(id => {
    const related = allModsRaw.find(m => m.Id === id);
    const nameZh = related ? ((related.Name && related.Name['zh-CN']) || id) : id;
    const nameEn = related ? ((related.Name && related.Name['en-US']) || id) : id;
    const displayName = currentLang === 'zh' ? nameZh : nameEn;

    const item = document.createElement('div');
    item.className = 'related-item';

    // Clickable name button opens that mod's detail modal
    const btn = document.createElement('button');
    btn.className = 'related-name';
    btn.textContent = displayName;
    btn.dataset.nameZh = nameZh;
    btn.dataset.nameEn = nameEn;
    if (related && !related.Delisted) {
      btn.addEventListener('click', () => openDetailModal(id));
    } else {
      btn.disabled = true;
      btn.style.opacity = '0.5';
      btn.style.cursor = 'default';
    }
    item.appendChild(btn);

    listEl.appendChild(item);
  });

  cardEl.hidden = false;
}

// ============================================
// UTILITY
// ============================================
window.addEventListener('load', () => {
  document.body.classList.add('loaded');
});

