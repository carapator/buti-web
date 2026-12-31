// === CONFIGURACIÓN ===
const SUPABASE_URL = 'https://jlkofgkjadwxuzysofel.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Impsa29mZ2tqYWR3eHV6eXNvZmVsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg2NjkyMzAsImV4cCI6MjExNDI0NTIzMH0.EwoHrDp6Dv1t3r9eZRogAZPQl9jHx8lsKVCPaa1wJ0A';

const db = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, storage: window.localStorage }
});

const ADMIN_USERS = ['Carapa'];
const AUTH_DOMAIN = '@butiteam.local';
const REMEMBER_KEY = 'buti_remember_user';
const GUEST_KEY = 'buti_guest_mode';
const OTHERS_LABEL = 'Otros';
const NEW_OPTION_VALUE = '__NEW__';

const BASE_CATEGORIES = ['God', 'Bot', 'Muerte más absurda', 'Susto', 'Clutch'];

const MEMBERS = [
  'Carapa', 'Covenan', 'Mabalo', 'Razorremera',
  'Marta', 'Yate', 'Flowkinga',
  'Moguissss', 'Eric', 'Samu', 'Mochibenson'
];

// Opciones para "¿De quién es?" y filtros (incluye "Otros" para gente externa o varios miembros)
const SUBJECT_OPTIONS = [...MEMBERS, OTHERS_LABEL];

const MEMBER_IMAGES = {
  'Carapa': 'img/miembros/carapa.JPG',
  'Covenan': 'img/miembros/covenan.JPG',
  'Mabalo': 'img/miembros/mabalo.jpg',
  'Razorremera': 'img/miembros/javi.JPG',
  'Marta': '',
  'Yate': 'img/miembros/yate.jpg',
  'Flowkinga': '',
  'Moguissss': 'img/miembros/moguis.jpg',
  'Eric': '',
  'Samu': '',
  'Mochibenson': 'img/miembros/mochi.jpg'
};

const GAMES = [
  'Valorant', 'TheFinals', 'Shift At Midnight', 'Rust', 'Rocket League', 'Repo', 'Raft', 'R6',
  'Pico Park', 'PEAK', 'Minecraft', 'Mimic Party', 'Mimesis', 'Mecha Chameleon', 'Mage arena',
  'Lethal company', 'Grounded', 'Golf It', 'Garry´s Mod', 'Fortnite', 'Fears to fathom',
  'Escape the backrooms', 'Dark and Darker', 'CS2', 'Chained together', 'Bombanana',
  'Bogos Binted', 'Big Walk', 'Battlefield 6', 'Backrooms Together', 'Arc Raiders', 'Sea of thieves'
];

const GAME_IMAGES = {
  'Valorant': 'img/juegos/valorant.webp',
  'TheFinals': 'img/juegos/theFinals.webp',
  'Shift At Midnight': 'img/juegos/shiftAtMidnight.webp',
  'Rust': 'img/juegos/rust.webp',
  'Rocket League': 'img/juegos/rocket.webp',
  'Repo': 'img/juegos/repo.webp',
  'Raft': 'img/juegos/raft.webp',
  'R6': 'img/juegos/r6.webp',
  'Pico Park': 'img/juegos/picoPark.webp',
  'PEAK': 'img/juegos/peak.webp',
  'Minecraft': 'img/juegos/mc.webp',
  'Mimic Party': 'img/juegos/mimic APrty.webp',
  'Mimesis': 'img/juegos/mimesis.webp',
  'Mecha Chameleon': 'img/juegos/mecha.webp',
  'Mage arena': 'img/juegos/mageArena.webp',
  'Lethal company': 'img/juegos/lethal.webp',
  'Grounded': 'img/juegos/grounded.webp',
  'Golf It': 'img/juegos/golfIt.webp',
  'Garry´s Mod': 'img/juegos/gm.webp',
  'Fortnite': 'img/juegos/fortnite.webp',
  'Fears to fathom': 'img/juegos/f2f.webp',
  'Escape the backrooms': 'img/juegos/escapeBackrooms.webp',
  'Dark and Darker': 'img/juegos/darkAndDarker.webp',
  'CS2': 'img/juegos/cs2.webp',
  'Chained together': 'img/juegos/chained2gether.webp',
  'Bombanana': 'img/juegos/bombanana.webp',
  'Bogos Binted': 'img/juegos/bogosBinted.webp',
  'Big Walk': 'img/juegos/bigWalk.webp',
  'Battlefield 6': 'img/juegos/btf6.webp',
  'Backrooms Together': 'img/juegos/backrooms2gether.webp',
  'Arc Raiders': 'img/juegos/arcRaiders.webp',
  'Sea Of Thieves': 'img/juegos/sot.webp'
};

// === ESTADO ===
const state = {
  clips: [],
  commentsByClip: {},
  customGames: [],
  customCategories: [],
  selectedGame: null,
  feedIndex: 0,
  user: null,
  isAdmin: false,
  isGuest: false,
  loading: true,
  spinTimer: null,
  onConfirm: null,
  swipedOnce: false
};

const $ = (id) => document.getElementById(id);
const isMobileViewport = () => window.matchMedia('(max-width: 780px)').matches;

// === HELPERS ===
const usernameToEmail = (u) => u.trim().toLowerCase().replace(/\s+/g, '') + AUTH_DOMAIN;
const emailToUsername = (email) => {
  if (!email) return null;
  const local = email.split('@')[0].toLowerCase();
  return MEMBERS.find(m => m.toLowerCase().replace(/\s+/g, '') === local) || local;
};
const totalVotes = (c) => (c.votes_jugada || 0) + (c.votes_fail || 0) + (c.votes_muerte || 0) + (c.votes_susto || 0);

function getCategoryClass(cat) {
  const v = (cat || '').toLowerCase();
  if (v.includes('god') || v.includes('jugada')) return 'cat-god';
  if (v.includes('bot') || v.includes('fail')) return 'cat-bot';
  if (v.includes('susto')) return 'cat-susto';
  if (v.includes('clutch')) return 'cat-clutch';
  return 'cat-absurda';
}

function getAvatarHTML(name, sizeClass = 'avatar-sm') {
  if (name === OTHERS_LABEL) {
    return `<span class="avatar ${sizeClass} avatar-fallback avatar-others" aria-hidden="true">👥</span>`;
  }
  const src = MEMBER_IMAGES[name];
  const initials = (name || '?').slice(0, 2).toUpperCase();
  if (src) return `<img src="${src}" alt="${name}" class="avatar ${sizeClass}" loading="lazy" decoding="async" />`;
  return `<span class="avatar ${sizeClass} avatar-fallback" aria-hidden="true">${initials}</span>`;
}

function getEmbedUrl(url) {
  const drive = url.match(/drive\.google\.com\/file\/d\/([^\/]+)/);
  if (drive) return `https://drive.google.com/file/d/${drive[1]}/preview`;
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([^&?\/]+)/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  return url;
}

function emptyStateHTML(icon, title, subtitle, cta = '') {
  return `<div class="empty-state"><span class="empty-state-icon">${icon}</span><h3>${title}</h3><p>${subtitle}</p>${cta}</div>`;
}

function showToast(msg, type = 'info') {
  const icon = type === 'success' ? '✅' : type === 'error' ? '⚠️' : 'ℹ️';
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span>${icon}</span><span>${msg}</span>`;
  $('toastContainer').appendChild(el);
  const ttl = isMobileViewport() ? 2500 : 3200;
  setTimeout(() => { el.remove(); }, ttl);
}

function openConfirm(title, msg, callback) {
  $('confirmTitle').textContent = title;
  $('confirmMessage').textContent = msg;
  state.onConfirm = callback;
  $('confirmModal').classList.remove('hidden');
}

function closePlayerModal() {
  $('playerModal').classList.add('hidden');
  $('playerContainer').innerHTML = '';
}

function memberStats(name) {
  const about = state.clips.filter(c => (c.subject || c.author) === name);
  const uploaded = state.clips.filter(c => c.author === name);
  return {
    aboutCount: about.length,
    uploadedCount: uploaded.length,
    gods: about.reduce((s, c) => s + (c.votes_jugada || 0), 0),
    bots: about.reduce((s, c) => s + (c.votes_fail || 0), 0),
    clips: about
  };
}

function getAllGames() {
  return [...new Set([...GAMES, ...state.customGames])];
}

function getAllCategories() {
  return [...new Set([...BASE_CATEGORIES, ...state.customCategories])];
}

function populateDynamicSelects() {
  const allGames = getAllGames();
  const allCats = getAllCategories();

  const gameOpts = allGames.map(g => `<option value="${g}">${g}</option>`).join('');
  const gameOptsWithNew = gameOpts + (state.isGuest ? '' : `<option value="${NEW_OPTION_VALUE}">➕ Nuevo...</option>`);
  const catOpts = allCats.map(c => `<option value="${c}">${c}</option>`).join('');
  const catOptsWithNew = catOpts + (state.isGuest ? '' : `<option value="${NEW_OPTION_VALUE}">➕ Nuevo...</option>`);

  if ($('clipGame')) $('clipGame').innerHTML = gameOptsWithNew;
  if ($('editGame')) $('editGame').innerHTML = gameOptsWithNew;
  if ($('clipCategory')) $('clipCategory').innerHTML = catOptsWithNew;
  if ($('editCategory')) $('editCategory').innerHTML = catOptsWithNew;

  if ($('rouletteGame')) {
    const prev = $('rouletteGame').value;
    $('rouletteGame').innerHTML = `<option value="ALL">Todos los juegos</option>` + gameOpts;
    if (prev && [...$('rouletteGame').options].some(o => o.value === prev)) $('rouletteGame').value = prev;
  }
}

async function ensureCustomGame(name) {
  const clean = name.trim();
  if (!clean) return null;
  const exists = getAllGames().find(g => g.toLowerCase() === clean.toLowerCase());
  if (exists) return exists;
  const { error } = await db.from('custom_games').insert([{ name: clean, created_by: state.user }]);
  if (!error) {
    state.customGames.push(clean);
    populateDynamicSelects();
  }
  return clean;
}

async function ensureCustomCategory(name) {
  const clean = name.trim();
  if (!clean) return null;
  const exists = getAllCategories().find(c => c.toLowerCase() === clean.toLowerCase());
  if (exists) return exists;
  const { error } = await db.from('custom_categories').insert([{ name: clean, created_by: state.user }]);
  if (!error) {
    state.customCategories.push(clean);
    populateDynamicSelects();
  }
  return clean;
}

// === DATOS ===
async function loadData() {
  if (!state.user && !state.isGuest) return;
  if (state.loading) {
    const sk = Array(4).fill('<div class="skeleton card-skeleton"></div>').join('');
    ['rowRecent', 'rowValorant', 'rowFails'].forEach(id => { $(id).innerHTML = sk; });
    $('gamesSquares').innerHTML = Array(6).fill('<div class="skeleton game-skeleton"></div>').join('');
  }

  const { data: clipsData, error } = await db.from('clips').select('*').order('created_at', { ascending: false });
  state.loading = false;

  if (error) {
    showToast('Error al cargar los clips', 'error');
    return;
  }

  const [{ data: commentsData }, { data: cgData }, { data: ccData }] = await Promise.all([
    db.from('comments').select('*').order('created_at', { ascending: true }),
    db.from('custom_games').select('name'),
    db.from('custom_categories').select('name')
  ]);

  state.clips = clipsData || [];
  state.commentsByClip = {};
  (commentsData || []).forEach(c => {
    (state.commentsByClip[c.clip_id] ||= []).push(c);
  });

  state.customGames = (cgData || []).map(x => x.name);
  state.customCategories = (ccData || []).map(x => x.name);
  populateDynamicSelects();

  renderAll();
}

// === NAVEGACIÓN ===
function updateNavPill() {
  if (isMobileViewport()) return;
  const activeBtn = document.querySelector('.nav-btn.active');
  const pill = $('navPill');
  if (!activeBtn || !pill) return;
  pill.style.width = `${activeBtn.offsetWidth}px`;
  pill.style.transform = `translateX(${activeBtn.offsetLeft - 4}px)`;
}

function switchView(viewName) {
  document.querySelectorAll('.nav-btn').forEach(b => {
    const active = b.dataset.view === viewName;
    b.classList.toggle('active', active);
    b.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  document.querySelectorAll('.bottom-nav-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.view === viewName);
  });
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  $(`view-${viewName}`)?.classList.add('active');
  if (viewName === 'games') { state.selectedGame = null; renderGames(); }
  updateNavPill();
  document.body.classList.remove('menu-open');
  window.scrollTo({ top: 0, behavior: 'instant' });
}

window.jumpToGame = (name) => {
  switchView('games');
  state.selectedGame = name;
  renderGames();
};

// === RENDERIZADO ===
function renderAll() {
  renderHome();
  renderGames();
  renderFeed();
  renderProfiles();
  updateMyProfileCard();
}

function clipCardHTML(c) {
  const thumb = GAME_IMAGES[c.game];
  const star = c.subject || c.author;
  return `
    <article class="clip-card" onclick="openPlayer('${c.id}')" tabindex="0" role="button" aria-label="Ver clip ${c.title}">
      <div class="clip-thumb">
        ${thumb ? `<img src="${thumb}" alt="${c.game}" loading="lazy" decoding="async" />` : ''}
        <div class="clip-thumb-overlay"></div>
        <span class="clip-game-tag">${c.game}</span>
        <span class="cat-chip ${getCategoryClass(c.category)}">${c.category}</span>
        <div class="clip-play-btn"><span class="clip-play-circle">▶</span></div>
      </div>
      <div class="clip-body">
        <div class="clip-title">${c.title}</div>
        <div class="clip-meta">
          <span class="member-badge">${getAvatarHTML(star)} <span class="member-name-truncate">${star}</span></span>
          <span class="vote-count-pill">🔥 ${totalVotes(c)}</span>
        </div>
      </div>
    </article>
  `;
}

function renderHome() {
  const addCta = state.isGuest ? '' : `<button class="btn-primary" onclick="openAddClipModal()">+ Añadir Clip</button>`;
  const hero = $('heroBanner');

  if (state.clips.length === 0) {
    hero.innerHTML = `
      <div class="hero-overlay"></div>
      <div class="hero-content">
        <span class="badge badge-glow">🎬 BUTI TEAM</span>
        <h1>El salón de la fama de vuestros clips</h1>
        <p class="hero-meta">Todavía no hay clips subidos.</p>
        <div class="hero-actions">${addCta}<button class="btn-secondary" onclick="switchView('games')">Explorar juegos</button></div>
      </div>
    `;
  } else {
    const mvp = [...state.clips].sort((a, b) => totalVotes(b) - totalVotes(a))[0];
    const bg = GAME_IMAGES[mvp.game];
    const star = mvp.subject || mvp.author;
    hero.innerHTML = `
      ${bg ? `<img src="${bg}" alt="${mvp.game}" class="hero-bg" decoding="async" />` : ''}
      <div class="hero-overlay"></div>
      <div class="hero-content">
        <span class="badge badge-glow">🏆 MVP DE LA SEMANA</span>
        <h1>${mvp.title}</h1>
        <div class="hero-meta">
          <span class="member-badge">${getAvatarHTML(star)} <strong>${star}</strong></span>
          <span>•</span><span>${mvp.game}</span>
          <span>•</span><span>🔥 ${totalVotes(mvp)} votos</span>
        </div>
        <div class="hero-actions">
          <button class="btn-primary" onclick="openPlayer('${mvp.id}')">▶ Ver Clip</button>
          <button class="btn-secondary" onclick="switchView('games')">Explorar juegos</button>
        </div>
      </div>
    `;
  }

  $('rowRecent').innerHTML = state.clips.slice(0, 10).map(clipCardHTML).join('') ||
    emptyStateHTML('🎞️', 'Sin clips recientes', 'Aún no se ha subido ningún clip.', addCta);
  $('rowValorant').innerHTML = state.clips.filter(c => c.game === 'Valorant').map(clipCardHTML).join('') ||
    emptyStateHTML('🎯', 'Sin clips de Valorant', '¿Nadie se ha sacado un Ace todavía?', addCta);
  $('rowFails').innerHTML = state.clips.filter(c => ['Bot', 'Peor Fail', 'Muerte más absurda'].includes(c.category)).map(clipCardHTML).join('') ||
    emptyStateHTML('🤖', 'Sin momentos Bot aún', 'Todavía no hay fails subidos.', addCta);
}

function renderGames() {
  const catalog = $('gamesCatalog');
  const detail = $('gameDetail');
  const allGames = getAllGames();
  $('gamesCountLabel').textContent = `${allGames.length} juegos en la biblioteca`;

  if (!state.selectedGame) {
    catalog.style.display = 'block';
    detail.style.display = 'none';
    const mode = $('gameSortSelect').value;
    const list = allGames.map(name => ({ name, count: state.clips.filter(c => c.game === name).length }));

    if (mode === 'az') list.sort((a, b) => a.name.localeCompare(b.name));
    else if (mode === 'za') list.sort((a, b) => b.name.localeCompare(a.name));
    else if (mode === 'least') list.sort((a, b) => a.count - b.count || a.name.localeCompare(b.name));
    else list.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

    const addCardHTML = state.isGuest ? '' : `
      <button type="button" class="game-add-card" onclick="openAddGameModal()" aria-label="Añadir nuevo juego">
        <span class="game-add-plus">+</span>
        <span class="game-add-label">Añadir juego</span>
      </button>
    `;

    $('gamesSquares').innerHTML = list.map(g => `
      <div class="game-square" onclick="openGame(decodeURIComponent('${encodeURIComponent(g.name)}'))" tabindex="0" role="button">
        ${GAME_IMAGES[g.name] ? `<img src="${GAME_IMAGES[g.name]}" alt="${g.name}" class="game-square-bg" loading="lazy" decoding="async" />` : ''}
        <div class="game-square-overlay"></div>
        <div class="game-square-content">
          <h3>${g.name}</h3>
          <span class="pill-count">${g.count} ${g.count === 1 ? 'clip' : 'clips'}</span>
        </div>
      </div>
    `).join('') + addCardHTML;
    return;
  }

  catalog.style.display = 'none';
  detail.style.display = 'block';
  $('selectedGameTitle').textContent = state.selectedGame;
  const bannerImg = $('gameBannerImg');
  bannerImg.src = GAME_IMAGES[state.selectedGame] || '';
  bannerImg.style.display = GAME_IMAGES[state.selectedGame] ? 'block' : 'none';

  const filtered = state.clips.filter(c => c.game === state.selectedGame);
  $('selectedGameCount').textContent = `${filtered.length} ${filtered.length === 1 ? 'clip' : 'clips'}`;
  const sort = $('sortSelect').value;

  if (sort === 'oldest') filtered.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  else if (sort === 'votes') filtered.sort((a, b) => totalVotes(b) - totalVotes(a));
  else if (sort === 'jugada') filtered.sort((a, b) => (b.votes_jugada || 0) - (a.votes_jugada || 0));
  else if (sort === 'fail') filtered.sort((a, b) => (b.votes_fail || 0) - (a.votes_fail || 0));
  else if (sort === 'comments') filtered.sort((a, b) => (state.commentsByClip[b.id]?.length || 0) - (state.commentsByClip[a.id]?.length || 0));

  const addCta = state.isGuest ? '' : `<button class="btn-primary" onclick="openAddClipModal()">+ Subir clip</button>`;
  $('gamesGrid').innerHTML = filtered.map(clipCardHTML).join('') ||
    emptyStateHTML('🎮', `Aún no hay clips de ${state.selectedGame}`, 'Todavía no se ha estrenado este juego.', addCta);
}

window.openGame = (name) => {
  state.selectedGame = name;
  renderGames();
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

function renderFeed() {
  const container = $('feedContainer');
  if (state.clips.length === 0) {
    container.innerHTML = emptyStateHTML('📱', 'El Feed está vacío', 'Aún no hay clips para mostrar.');
    $('feedCounter').textContent = '0 / 0';
    return;
  }
  state.feedIndex = (state.feedIndex + state.clips.length) % state.clips.length;
  const c = state.clips[state.feedIndex];
  const next = state.clips[(state.feedIndex + 1) % state.clips.length];
  const star = c.subject || c.author;

  $('feedCounter').textContent = `${state.feedIndex + 1} / ${state.clips.length}`;
  container.innerHTML = `
    <div class="feed-video-wrap">
      <iframe src="${getEmbedUrl(c.url)}" allowfullscreen allow="autoplay; encrypted-media"></iframe>
    </div>
    <div class="feed-overlay-info">
      <div class="feed-info-left">
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <span class="pill-count">${c.game}</span>
          <span class="cat-chip ${getCategoryClass(c.category)}" style="position:static;">${c.category}</span>
        </div>
        <h2>${c.title}</h2>
        <span class="member-badge">${getAvatarHTML(star)} <span class="member-name-truncate">${star} · Subido por ${c.author} · 🔥 ${totalVotes(c)}</span></span>
      </div>
      <button class="btn-primary" onclick="openPlayer('${c.id}')">${state.isGuest ? '▶ Ver detalles' : '💬 Votar y comentar'}</button>
    </div>
  `;
  if ($('feedPreload') && next && next.id !== c.id && !isMobileViewport()) {
    $('feedPreload').innerHTML = `<iframe src="${getEmbedUrl(next.url)}" tabindex="-1"></iframe>`;
  }
}

function renderProfiles() {
  const maxAbout = Math.max(1, ...MEMBERS.map(m => memberStats(m).aboutCount));
  $('profilesGrid').innerHTML = MEMBERS.map(m => {
    const s = memberStats(m);
    const pct = Math.round((s.aboutCount / maxAbout) * 100);
    return `
      <div class="profile-card" onclick="openMemberClips('${m}')" tabindex="0" role="button">
        <div class="avatar-ring">${getAvatarHTML(m, 'avatar-lg')}</div>
        <div class="profile-info">
          <h3>${m}</h3>
          <div class="profile-stats">
            <span class="stat-pill about">🎬 Sobre él: ${s.aboutCount}</span>
            <span class="stat-pill uploaded">📤 Subidos: ${s.uploadedCount}</span>
            <span class="stat-pill" style="color:#4ade80">🔥 ${s.gods} God</span>
            <span class="stat-pill" style="color:#f87171">🤖 ${s.bots} Bot</span>
          </div>
          <div class="activity-bar"><div class="activity-fill" style="width:${pct}%"></div></div>
        </div>
      </div>
    `;
  }).join('');
}

window.openMemberClips = (name) => {
  const s = memberStats(name);
  $('memberModalHeader').innerHTML = `
    <div style="display:flex; align-items:center; gap:14px;">
      <div class="avatar-ring">${getAvatarHTML(name, 'avatar-lg')}</div>
      <div>
        <h2 id="memberModalTitle">${name}</h2>
        <p class="modal-sub">🎬 Sobre él: <strong>${s.aboutCount}</strong> · 📤 Subidos: <strong>${s.uploadedCount}</strong></p>
      </div>
    </div>
  `;
  $('memberModalGrid').innerHTML = s.clips.map(clipCardHTML).join('') ||
    emptyStateHTML('🎬', `${name} aún no sale en ningún clip`, 'Cuando aparezca en alguno saldrá aquí.');
  $('memberClipsModal').classList.remove('hidden');
};

function updateMyProfileCard() {
  if (state.isGuest) {
    $('myProfileCard').innerHTML = `
      <div class="profile-info">
        <h3>Modo Invitado 👀</h3>
        <p class="modal-sub">Solo tienes permiso para ver clips. Inicia sesión con tu usuario para subir, votar y comentar.</p>
      </div>
    `;
    return;
  }
  if (!state.user) return;
  const s = memberStats(state.user);
  $('myProfileCard').innerHTML = `
    <div class="avatar-ring">${getAvatarHTML(state.user, 'avatar-lg')}</div>
    <div class="profile-info">
      <h3>${state.user} ${state.isAdmin ? '<span class="badge" style="margin:0; font-size:0.65rem;">ADMIN</span>' : ''}</h3>
      <div class="profile-stats" style="margin:6px 0 0;">
        <span class="stat-pill about">🎬 Sobre ti: ${s.aboutCount}</span>
        <span class="stat-pill uploaded">📤 Subidos: ${s.uploadedCount}</span>
        <span class="stat-pill" style="color:#4ade80">🔥 ${s.gods} God</span>
        <span class="stat-pill" style="color:#f87171">🤖 ${s.bots} Bot</span>
      </div>
    </div>
  `;
}

// === MODALES DE CLIPS Y JUEGOS ===
window.openAddClipModal = () => {
  if (state.isGuest) return showToast('Los invitados no pueden añadir clips', 'info');
  $('adminAuthorRow').style.display = state.isAdmin ? 'grid' : 'none';
  if (state.isAdmin) $('clipAuthorAdmin').value = state.user;
  $('addModalSubtitle').textContent = state.isAdmin
    ? 'Modo Admin: puedes subir el clip con el nombre de cualquier miembro'
    : `Subiendo como ${state.user}`;
  $('addModal').classList.remove('hidden');
};

window.openAddGameModal = () => {
  if (state.isGuest) return showToast('Los invitados no pueden añadir juegos', 'info');
  $('addGameModal').classList.remove('hidden');
  setTimeout(() => $('newGameNameInput')?.focus(), 100);
};

window.openEditClip = (id) => {
  const c = state.clips.find(x => x.id === id);
  if (!c || !state.isAdmin) return;
  $('editClipId').value = c.id;
  $('editTitle').value = c.title;
  $('editAuthor').value = c.author;
  $('editSubject').value = c.subject || c.author;
  $('editGame').value = c.game;
  $('editGameNew').classList.add('hidden');
  $('editGameNew').required = false;
  $('editGameNew').value = '';
  $('editCategory').value = c.category;
  $('editCategoryNew').classList.add('hidden');
  $('editCategoryNew').required = false;
  $('editCategoryNew').value = '';
  $('editUrl').value = c.url;
  closePlayerModal();
  $('editModal').classList.remove('hidden');
};

window.openPlayer = (id) => {
  const c = state.clips.find(x => x.id === id);
  if (!c) return;
  const list = state.commentsByClip[id] || [];
  const star = c.subject || c.author;
  const disabledAttr = state.isGuest ? 'disabled' : '';

  $('playerContainer').innerHTML = `
    <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:8px; padding-right:42px;">
      <span class="pill-count">${c.game}</span>
      <span class="cat-chip ${getCategoryClass(c.category)}" style="position:static;">${c.category}</span>
      <span class="member-badge" style="color:var(--text-secondary); font-size:0.86rem;">${getAvatarHTML(star)} <strong>${star}</strong></span>
      <span style="color:var(--muted); font-size:0.8rem;">· Subido por ${c.author}</span>
    </div>
    <h2 id="playerModalTitle" style="font-size:clamp(1.2rem, 4.5vw, 1.55rem); margin-bottom:8px;">${c.title}</h2>
    ${state.isAdmin ? `
      <div class="action-row">
        <button class="btn-secondary" onclick="openEditClip('${c.id}')">✏️ Editar Clip</button>
        <button class="btn-add" onclick="deleteClip('${c.id}')">🗑️ Borrar Clip</button>
      </div>
    ` : ''}
    <div class="video-wrap"><iframe src="${getEmbedUrl(c.url)}" allowfullscreen allow="autoplay; encrypted-media"></iframe></div>
    <p style="font-size:0.8rem; color:var(--muted); font-weight:600; text-transform:uppercase;">Votos</p>
    <div class="action-row">
      <button class="chip" ${disabledAttr} onclick="incrementField('${c.id}', 'votes_jugada')">🔥 God (${c.votes_jugada || 0})</button>
      <button class="chip" ${disabledAttr} onclick="incrementField('${c.id}', 'votes_fail')">🤖 Bot (${c.votes_fail || 0})</button>
      <button class="chip" ${disabledAttr} onclick="incrementField('${c.id}', 'votes_muerte')">🤡 Absurda (${c.votes_muerte || 0})</button>
      <button class="chip" ${disabledAttr} onclick="incrementField('${c.id}', 'votes_susto')">😱 Susto (${c.votes_susto || 0})</button>
    </div>
    <p style="font-size:0.8rem; color:var(--muted); font-weight:600; text-transform:uppercase;">Reacciones</p>
    <div class="action-row">
      <button class="chip" ${disabledAttr} onclick="incrementField('${c.id}', 'react_f')">F (${c.react_f || 0})</button>
      <button class="chip" ${disabledAttr} onclick="incrementField('${c.id}', 'react_skill')">Skill Issue (${c.react_skill || 0})</button>
      <button class="chip" ${disabledAttr} onclick="incrementField('${c.id}', 'react_report')">Reportado (${c.react_report || 0})</button>
      <button class="chip" ${disabledAttr} onclick="incrementField('${c.id}', 'react_lag')">Lag (${c.react_lag || 0})</button>
      <button class="chip" ${disabledAttr} onclick="incrementField('${c.id}', 'react_god')">GOD (${c.react_god || 0})</button>
    </div>
    <div class="comment-box">
      <h3>Comentarios (${list.length})</h3>
      <div class="comment-list">
        ${list.map(cm => `
          <div class="comment-item">
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; min-width:0;">
              ${getAvatarHTML(cm.author)}
              <span class="cm-author">${cm.author}</span>
              ${cm.timestamp_sec ? `<span class="cm-time">${cm.timestamp_sec}</span>` : ''}
              <span style="word-break:break-word;">${cm.body}</span>
            </div>
            ${state.isAdmin ? `<button class="chip" style="padding:4px 9px; flex:0 0 auto;" onclick="deleteComment('${cm.id}', '${c.id}')">🗑️</button>` : ''}
          </div>
        `).join('') || '<p style="color:var(--muted); font-size:0.9rem;">Sin comentarios todavía.</p>'}
      </div>
      ${state.isGuest
        ? `<p style="font-size:0.85rem; color:var(--muted);">Estás en modo invitado (solo lectura). Inicia sesión para votar o comentar.</p>`
        : `
          <form class="form-stack" onsubmit="addComment(event, '${c.id}')">
            <div class="form-row">
              <label for="cmTime">Segundo:</label>
              <input id="cmTime" class="input-dark" placeholder="Opcional (ej: 0:15)" />
            </div>
            <div class="form-row">
              <label for="cmBody">Comentario:</label>
              <input id="cmBody" class="input-dark" placeholder="Escribe un comentario..." required />
            </div>
            <button class="btn-primary" type="submit">Comentar</button>
          </form>
        `
      }
    </div>
  `;
  $('playerModal').classList.remove('hidden');
};

window.incrementField = async (id, field) => {
  if (state.isGuest) return;
  const clip = state.clips.find(c => c.id === id);
  if (!clip) return;
  const newVal = (clip[field] || 0) + 1;
  const { error } = await db.from('clips').update({ [field]: newVal }).eq('id', id);
  if (!error) {
    navigator.vibrate?.(10);
    clip[field] = newVal;
    openPlayer(id);
    renderAll();
  } else {
    showToast('No se pudo guardar el voto', 'error');
  }
};

window.addComment = async (e, clipId) => {
  e.preventDefault();
  if (state.isGuest) return;
  const timestamp_sec = $('cmTime').value.trim();
  const body = $('cmBody').value.trim();
  const { error } = await db.from('comments').insert([{ clip_id: clipId, author: state.user, timestamp_sec, body }]);
  if (!error) {
    showToast('Comentario añadido', 'success');
    await loadData();
    openPlayer(clipId);
  } else {
    showToast('Error al añadir comentario', 'error');
  }
};

window.deleteClip = (id) => {
  openConfirm('¿Borrar este clip?', 'Se eliminará permanentemente.', async () => {
    const { error } = await db.from('clips').delete().eq('id', id);
    if (!error) {
      closePlayerModal();
      showToast('Clip eliminado', 'success');
      await loadData();
    } else {
      showToast('No tienes permisos para borrar este clip', 'error');
    }
  });
};

window.deleteComment = (commentId, clipId) => {
  openConfirm('¿Borrar comentario?', 'Se eliminará permanentemente.', async () => {
    const { error } = await db.from('comments').delete().eq('id', commentId);
    if (!error) {
      showToast('Comentario eliminado', 'success');
      await loadData();
      openPlayer(clipId);
    } else {
      showToast('Error al borrar comentario', 'error');
    }
  });
};

// === SESIÓN / INVITADO ===
async function applySessionUI() {
  const { data: { session } } = await db.auth.getSession();
  const gate = $('authGate');
  const shell = $('appShell');
  const addBtn = $('openAddModal');
  const accBtn = $('openAccountModal');
  const viewMyBtn = $('viewMyClipsBtn');

  accBtn.classList.remove('btn-admin-active', 'btn-user-active', 'btn-guest-active');

  if (session?.user) {
    localStorage.removeItem(GUEST_KEY);
    state.isGuest = false;
    state.user = emailToUsername(session.user.email);
    state.isAdmin = ADMIN_USERS.some(u => u.toLowerCase() === (state.user || '').toLowerCase());

    gate.classList.add('hidden');
    shell.classList.remove('hidden');
    addBtn.classList.remove('hidden');
    viewMyBtn.classList.remove('hidden');

    accBtn.classList.add(state.isAdmin ? 'btn-admin-active' : 'btn-user-active');
    $('accountNavIcon').textContent = state.isAdmin ? '🛡️' : '👤';
    $('accountNavText').textContent = state.user;
    $('accountModalTitle').textContent = `Hola, ${state.user}`;
    $('accountModalSub').textContent = state.isAdmin ? 'Tienes permisos de administrador' : 'Sesión activa en Buti Team';
    $('logoutBtn').textContent = 'Cerrar sesión';

    updateNavPill();
    await loadData();
  } else if (localStorage.getItem(GUEST_KEY) === '1') {
    state.isGuest = true;
    state.user = null;
    state.isAdmin = false;

    gate.classList.add('hidden');
    shell.classList.remove('hidden');
    addBtn.classList.add('hidden');
    viewMyBtn.classList.add('hidden');

    accBtn.classList.add('btn-guest-active');
    $('accountNavIcon').textContent = '👀';
    $('accountNavText').textContent = 'Invitado';
    $('accountModalTitle').textContent = 'Modo Invitado';
    $('accountModalSub').textContent = 'Solo lectura: no puedes añadir clips';
    $('logoutBtn').textContent = 'Iniciar sesión';

    updateNavPill();
    await loadData();
  } else {
    state.isGuest = false;
    state.user = null;
    state.isAdmin = false;
    shell.classList.add('hidden');
    gate.classList.remove('hidden');
    const saved = localStorage.getItem(REMEMBER_KEY);
    if (saved) $('gateUsername').value = saved;
  }
}

window.addEventListener('beforeunload', () => {
  if (sessionStorage.getItem('buti_temp_session') === '1') db.auth.signOut();
});

// === INICIALIZACIÓN ===
function init() {
  $('footerYear').textContent = new Date().getFullYear();

  const membersOpts = MEMBERS.map(m => `<option>${m}</option>`).join('');
  const subjectOpts = SUBJECT_OPTIONS.map(m => `<option value="${m}">${m === OTHERS_LABEL ? 'Otros (fuera del equipo / varios)' : m}</option>`).join('');

  ['clipAuthorAdmin', 'editAuthor'].forEach(id => { $(id).innerHTML = membersOpts; });
  ['clipSubject', 'editSubject'].forEach(id => { $(id).innerHTML = subjectOpts; });
  $('rouletteAuthor').innerHTML += subjectOpts;
  populateDynamicSelects();

  // Mostrar/ocultar campo de texto cuando se elige "➕ Nuevo..."
  const bindNewToggle = (selectId, inputId) => {
    const sel = $(selectId);
    const inp = $(inputId);
    if (!sel || !inp) return;
    sel.addEventListener('change', () => {
      const isNew = sel.value === NEW_OPTION_VALUE;
      inp.classList.toggle('hidden', !isNew);
      inp.required = isNew;
      if (isNew) inp.focus();
      else inp.value = '';
    });
  };
  bindNewToggle('clipGame', 'clipGameNew');
  bindNewToggle('clipCategory', 'clipCategoryNew');
  bindNewToggle('editGame', 'editGameNew');
  bindNewToggle('editCategory', 'editCategoryNew');

  // Login usuario
  $('gateLoginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('gateLoginBtn');
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner"></span> Entrando...`;

    const username = $('gateUsername').value.trim();
    const password = $('gatePassword').value;
    const remember = $('gateRemember').checked;
    const { error } = await db.auth.signInWithPassword({ email: usernameToEmail(username), password });

    btn.disabled = false;
    btn.textContent = 'Entrar';
    if (error) return showToast('Usuario o contraseña incorrectos', 'error');

    if (remember) {
      localStorage.setItem(REMEMBER_KEY, username);
      sessionStorage.removeItem('buti_temp_session');
    } else {
      localStorage.removeItem(REMEMBER_KEY);
      sessionStorage.setItem('buti_temp_session', '1');
    }
    e.target.reset();
    await applySessionUI();
    showToast(`¡Bienvenido, ${state.user}!`, 'success');
  });

  // Login invitado
  $('guestLoginBtn').addEventListener('click', async () => {
    localStorage.setItem(GUEST_KEY, '1');
    await applySessionUI();
    showToast('Has entrado como Invitado (solo lectura)', 'info');
  });

  // Navbar y vistas
  window.addEventListener('scroll', () => $('navbar').classList.toggle('scrolled', window.scrollY > 12), { passive: true });
  window.addEventListener('resize', updateNavPill);
  $('brandHome').addEventListener('click', (e) => { e.preventDefault(); switchView('home'); });
  document.querySelectorAll('.nav-btn, .bottom-nav-btn').forEach(b => {
    b.addEventListener('click', () => {
      navigator.vibrate?.(6);
      switchView(b.dataset.view);
    });
  });
  document.querySelectorAll('[data-go-view]').forEach(b => b.addEventListener('click', () => switchView(b.dataset.goView)));

  // Carruseles y juegos
  document.querySelectorAll('.carousel-arrow').forEach(a => {
    a.addEventListener('click', () => {
      $(a.dataset.target)?.scrollBy({ left: (a.classList.contains('left') ? -1 : 1) * 320, behavior: 'smooth' });
    });
  });
  $('gameSortSelect').addEventListener('change', renderGames);
  $('sortSelect').addEventListener('change', renderGames);
  $('backToGames').addEventListener('click', () => { state.selectedGame = null; renderGames(); });

  // Feed, swipe móvil y vibración háptica
  const changeFeed = (delta) => {
    state.feedIndex += delta;
    navigator.vibrate?.(10);
    if (!state.swipedOnce) {
      state.swipedOnce = true;
      $('feedSwipeHint')?.classList.add('dismissed');
    }
    renderFeed();
  };
  $('feedPrev').addEventListener('click', () => changeFeed(-1));
  $('feedNext').addEventListener('click', () => changeFeed(1));

  let touchX = 0;
  let touchY = 0;
  $('feedContainer').addEventListener('touchstart', (e) => {
    touchX = e.changedTouches[0].screenX;
    touchY = e.changedTouches[0].screenY;
  }, { passive: true });
  $('feedContainer').addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].screenX - touchX;
    const dy = e.changedTouches[0].screenY - touchY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) {
      changeFeed(dx < 0 ? 1 : -1);
    }
  }, { passive: true });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal:not(.hidden)').forEach(m => m.id === 'playerModal' ? closePlayerModal() : m.classList.add('hidden'));
      return;
    }
    if (!$('view-feed').classList.contains('active') || document.querySelector('.modal:not(.hidden)')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') changeFeed(1);
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') changeFeed(-1);
  });

  document.addEventListener('focusin', (e) => {
    if (isMobileViewport() && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) {
      setTimeout(() => e.target.scrollIntoView({ behavior: 'smooth', block: 'center' }), 260);
    }
  });

  // Ruleta
  $('spinBtn').addEventListener('click', () => {
    const g = $('rouletteGame').value;
    const a = $('rouletteAuthor').value;
    const pool = state.clips.filter(c => (g === 'ALL' || c.game === g) && (a === 'ALL' || (c.subject || c.author) === a));
    const display = $('rouletteResult');
    if (pool.length === 0) {
      display.classList.remove('winner');
      display.innerHTML = `<div class="roulette-placeholder"><span>😕</span><p>No hay clips con esos filtros.</p></div>`;
      return;
    }
    clearInterval(state.spinTimer);
    display.classList.remove('winner');
    navigator.vibrate?.(12);
    let ticks = 0;
    state.spinTimer = setInterval(() => {
      const rnd = pool[Math.floor(Math.random() * pool.length)];
      display.innerHTML = `<div class="roulette-spinning-text">🎲 ${rnd.title}</div>`;
      if (++ticks >= 14) {
        clearInterval(state.spinTimer);
        const w = pool[Math.floor(Math.random() * pool.length)];
        display.classList.add('winner');
        navigator.vibrate?.([15, 40, 20]);
        display.innerHTML = `
          <span class="badge badge-glow">🎉 ¡HA TOCADO!</span>
          <h3 class="roulette-winner-title">${w.title}</h3>
          <p style="color:var(--muted); margin-bottom:14px;">${w.game} · ${w.subject || w.author}</p>
          <button class="btn-primary" onclick="openPlayer('${w.id}')">▶ Reproducir ahora</button>
        `;
      }
    }, 85);
  });

  // Modales
  const bindClose = (id, btnId) => {
    const m = $(id);
    const close = () => id === 'playerModal' ? closePlayerModal() : m.classList.add('hidden');
    if (btnId) $(btnId).addEventListener('click', close);
    m.addEventListener('click', (e) => { if (e.target === m) close(); });
  };
  $('openAddModal').addEventListener('click', openAddClipModal);
  $('openAccountModal').addEventListener('click', () => $('accountModal').classList.remove('hidden'));
  bindClose('addModal', 'closeAdd');
  bindClose('editModal', 'closeEdit');
  bindClose('addGameModal', 'closeAddGame');
  bindClose('playerModal', 'closePlayer');
  bindClose('accountModal', 'closeAccount');
  bindClose('memberClipsModal', 'closeMemberModal');
  bindClose('confirmModal', 'confirmCancel');

  $('viewMyClipsBtn').addEventListener('click', () => {
    if (!state.user) return;
    $('accountModal').classList.add('hidden');
    openMemberClips(state.user);
  });

  $('logoutBtn').addEventListener('click', async () => {
    localStorage.removeItem(GUEST_KEY);
    sessionStorage.removeItem('buti_temp_session');
    if (!state.isGuest) await db.auth.signOut();
    $('accountModal').classList.add('hidden');
    await applySessionUI();
  });

  $('confirmOk').addEventListener('click', async () => {
    $('confirmModal').classList.add('hidden');
    if (state.onConfirm) { await state.onConfirm(); state.onConfirm = null; }
  });

  // Guardar nuevo juego desde el botón "+"
  $('addGameForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (state.isGuest) return;
    const raw = $('newGameNameInput').value.trim();
    if (!raw) return;
    const btn = $('saveGameBtn');
    btn.disabled = true;
    await ensureCustomGame(raw);
    btn.disabled = false;
    e.target.reset();
    $('addGameModal').classList.add('hidden');
    showToast(`Juego "${raw}" añadido`, 'success');
    renderGames();
  });

  // Guardar nuevo clip
  $('addClipForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (state.isGuest) return;
    const btn = $('saveClipBtn');
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner"></span> Guardando...`;

    const selectedGame = $('clipGame').value === NEW_OPTION_VALUE
      ? await ensureCustomGame($('clipGameNew').value)
      : $('clipGame').value;
    const selectedCat = $('clipCategory').value === NEW_OPTION_VALUE
      ? await ensureCustomCategory($('clipCategoryNew').value)
      : $('clipCategory').value;

    const newClip = {
      title: $('clipTitle').value.trim(),
      author: state.isAdmin ? $('clipAuthorAdmin').value : state.user,
      subject: $('clipSubject').value,
      game: selectedGame,
      category: selectedCat,
      url: $('clipUrl').value.trim()
    };
    const { error } = await db.from('clips').insert([newClip]);
    btn.disabled = false;
    btn.textContent = 'Guardar Clip';

    if (!error) {
      e.target.reset();
      $('clipGameNew').classList.add('hidden');
      $('clipGameNew').required = false;
      $('clipCategoryNew').classList.add('hidden');
      $('clipCategoryNew').required = false;
      $('addModal').classList.add('hidden');
      showToast('¡Clip añadido!', 'success');
      await loadData();
    } else {
      showToast('Error al guardar el clip', 'error');
    }
  });

  // Guardar edición (Admin)
  $('editClipForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!state.isAdmin) return;
    const btn = $('saveEditBtn');
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner"></span> Guardando...`;

    const selectedGame = $('editGame').value === NEW_OPTION_VALUE
      ? await ensureCustomGame($('editGameNew').value)
      : $('editGame').value;
    const selectedCat = $('editCategory').value === NEW_OPTION_VALUE
      ? await ensureCustomCategory($('editCategoryNew').value)
      : $('editCategory').value;

    const updates = {
      title: $('editTitle').value.trim(),
      author: $('editAuthor').value,
      subject: $('editSubject').value,
      game: selectedGame,
      category: selectedCat,
      url: $('editUrl').value.trim()
    };
    const { error } = await db.from('clips').update(updates).eq('id', $('editClipId').value);
    btn.disabled = false;
    btn.textContent = 'Guardar cambios';

    if (!error) {
      $('editModal').classList.add('hidden');
      showToast('Clip actualizado', 'success');
      await loadData();
    } else {
      showToast('Error al actualizar el clip', 'error');
    }
  });

  applySessionUI();
}

init();
