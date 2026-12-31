// === CONFIGURACIÓN DE SUPABASE ===
const SUPABASE_URL = 'https://jlkofgkjadwxuzysofel.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Impsa29mZ2tqYWR3eHV6eXNvZmVsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg2NjkyMzAsImV4cCI6MjExNDI0NTIzMH0.EwoHrDp6Dv1t3r9eZRogAZPQl9jHx8lsKVCPaa1wJ0A';

// Sesión persistente para siempre en localStorage (si no marcan recordar, se borra al cerrar pestaña)
const db = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    storage: window.localStorage
  }
});

// === USUARIOS ADMIN Y DOMINIO INTERNO ===
const ADMIN_USERS = ['Carapa'];
const AUTH_DOMAIN = '@butiteam.local';

// === MIEMBROS (10) Y JUEGOS ===
const MEMBERS = [
  'Carapa', 'Covenan', 'Mabalo', 'Razorremera',
  'Marta', 'Yate', 'Flowkinga',
  'Moguissss', 'Eric', 'Samu', 'Mochibenson'
];

const GAMES = [
  'Valorant', 'TheFinals', 'Shift At Midnight', 'Rust', 'Rocket League', 'Repo', 'Raft', 'R6',
  'Pico Park', 'PEAK', 'Minecraft', 'Mimic Party', 'Mimesis', 'Mecha Chameleon', 'Mage arena',
  'Lethal company', 'Grounded', 'Golf It', 'Garry´s Mod', 'Fortnite', 'Fears to fathom',
  'Escape the backrooms', 'Dark and Darker', 'CS2', 'Chained together', 'Bombanana',
  'Bogos Binted', 'Big Walk', 'Battlefield 6', 'Backrooms Together', 'Arc Raiders'
];

// === FOTOS DE LOS MIEMBROS ===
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
  'Mochibenson': 'img/miembros/mochi.jpg' // Si tienes foto, pon 'img/miembros/mochibenson.jpg'
};

// === FOTOS DE LOS JUEGOS ===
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
  'Arc Raiders': 'img/juegos/arcRaiders.webp'
};

let clips = [];
let commentsByClip = {};
let selectedGame = null;
let feedIndex = 0;
let currentUser = null;
let isAdmin = false;
let isLoading = true;
let spinInterval = null;
let confirmCallback = null;

// === CONVERSIÓN USUARIO <-> EMAIL INTERNO ===
function usernameToEmail(username) {
  return username.trim().toLowerCase().replace(/\s+/g, '') + AUTH_DOMAIN;
}

function emailToUsername(email) {
  if (!email) return null;
  const local = email.split('@')[0].toLowerCase();
  const match = MEMBERS.find(m => m.toLowerCase().replace(/\s+/g, '') === local);
  return match || local;
}

// === RECORDAR USUARIO Y CREDENCIALES EN ESTE DISPOSITIVO ===
const REMEMBER_KEY = 'buti_remember_user';
function applySavedCredentials() {
  const saved = localStorage.getItem(REMEMBER_KEY);
  if (saved) {
    document.getElementById('gateUsername').value = saved;
    document.getElementById('gateRemember').checked = true;
  }
}

// Si el usuario NO marcó "Recordar sesión", cerrar sesión al cerrar la pestaña
window.addEventListener('beforeunload', () => {
  if (sessionStorage.getItem('buti_temp_session') === '1') {
    db.auth.signOut();
  }
});

// === UTILIDADES VISUALES ===
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  const el = document.createElement('div');
  const icon = type === 'success' ? '✅' : type === 'error' ? '⚠️' : 'ℹ️';
  el.className = `toast ${type}`;
  el.innerHTML = `<span>${icon}</span><span>${message}</span>`;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateX(20px)';
    el.style.transition = 'all 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, 3200);
}

function openConfirm(title, message, onConfirm) {
  document.getElementById('confirmTitle').textContent = title;
  document.getElementById('confirmMessage').textContent = message;
  confirmCallback = onConfirm;
  document.getElementById('confirmModal').classList.remove('hidden');
}

function getCategoryClass(cat) {
  const v = (cat || '').toLowerCase();
  if (v.includes('god') || v.includes('jugada')) return 'cat-god';
  if (v.includes('bot') || v.includes('fail')) return 'cat-bot';
  if (v.includes('susto')) return 'cat-susto';
  if (v.includes('clutch')) return 'cat-clutch';
  return 'cat-absurda';
}

function getAvatarHTML(name, sizeClass = 'avatar-sm') {
  const src = MEMBER_IMAGES[name];
  const initials = (name || '?').slice(0, 2).toUpperCase();
  if (src) return `<img src="${src}" alt="${name}" class="avatar ${sizeClass}" loading="lazy" />`;
  return `<span class="avatar ${sizeClass} avatar-fallback" aria-hidden="true">${initials}</span>`;
}

function getEmbedUrl(url) {
  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([^\/]+)/);
  if (driveMatch) return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;
  const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([^&?\/]+)/);
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
  return url;
}

function emptyStateHTML(icon, title, subtitle, ctaHTML = '') {
  return `
    <div class="empty-state">
      <span class="empty-state-icon">${icon}</span>
      <h3>${title}</h3>
      <p>${subtitle}</p>
      ${ctaHTML}
    </div>
  `;
}

function renderSkeletons() {
  const cardSk = Array(4).fill('<div class="skeleton card-skeleton"></div>').join('');
  ['rowRecent', 'rowValorant', 'rowFails'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = cardSk;
  });
  const sq = document.getElementById('gamesSquares');
  if (sq) sq.innerHTML = Array(8).fill('<div class="skeleton game-skeleton"></div>').join('');
}

// === CARGAR DATOS DE SUPABASE ===
async function loadData() {
  if (!currentUser) return;
  if (isLoading) renderSkeletons();
  const { data: clipsData, error: clipsErr } = await db
    .from('clips')
    .select('*')
    .order('created_at', { ascending: false });

  isLoading = false;
  if (clipsErr) {
    console.error('Error cargando clips:', clipsErr);
    showToast('Error al cargar los clips desde Supabase', 'error');
    return;
  }

  const { data: commentsData } = await db
    .from('comments')
    .select('*')
    .order('created_at', { ascending: true });

  clips = clipsData || [];
  commentsByClip = {};
  (commentsData || []).forEach(c => {
    if (!commentsByClip[c.clip_id]) commentsByClip[c.clip_id] = [];
    commentsByClip[c.clip_id].push(c);
  });

  renderAll();
}

function totalVotes(c) {
  return (c.votes_jugada || 0) + (c.votes_fail || 0) + (c.votes_muerte || 0) + (c.votes_susto || 0);
}

// === INDICADOR DESLIZANTE DEL NAVBAR ===
function updateNavPill() {
  const activeBtn = document.querySelector('.nav-btn.active');
  const pill = document.getElementById('navPill');
  if (!activeBtn || !pill) return;
  pill.style.width = `${activeBtn.offsetWidth}px`;
  pill.style.transform = `translateX(${activeBtn.offsetLeft - 4}px)`;
}

function switchView(viewName) {
  const doSwitch = () => {
    document.querySelectorAll('.nav-btn').forEach(b => {
      const isAct = b.dataset.view === viewName;
      b.classList.toggle('active', isAct);
      b.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.add('active');
    if (viewName === 'games') {
      selectedGame = null;
      renderGames();
      observeReveals();
    }
    updateNavPill();
    document.getElementById('navLinks').classList.remove('open');
    document.getElementById('menuToggle').setAttribute('aria-expanded', 'false');
  };

  if (document.startViewTransition) document.startViewTransition(doSwitch);
  else doSwitch();
}

window.jumpToGame = (gameName) => {
  switchView('games');
  selectedGame = gameName;
  renderGames();
  observeReveals();
};

// === RENDERIZADO PRINCIPAL ===
function renderAll() {
  renderHome();
  renderGames();
  renderFeed();
  renderProfiles();
  if (currentUser) updateMyProfileCard();
  observeReveals();
}

function clipCardHTML(c) {
  const thumb = GAME_IMAGES[c.game];
  const catCls = getCategoryClass(c.category);
  const star = c.subject || c.author;
  return `
    <article class="clip-card reveal" onclick="openPlayer('${c.id}')" tabindex="0" role="button" aria-label="Ver clip ${c.title}">
      <div class="clip-thumb">
        ${thumb ? `<img src="${thumb}" alt="${c.game}" loading="lazy" />` : ''}
        <div class="clip-thumb-overlay"></div>
        <span class="clip-game-tag">${c.game}</span>
        <span class="cat-chip ${catCls}">${c.category}</span>
        <div class="clip-play-btn"><span class="clip-play-circle">▶</span></div>
      </div>
      <div class="clip-body">
        <div class="clip-title">${c.title}</div>
        <div class="clip-meta">
          <span class="member-badge" title="Protagonista">${getAvatarHTML(star, 'avatar-sm')} ${star}</span>
          <span class="vote-count-pill">🔥 ${totalVotes(c)}</span>
        </div>
      </div>
    </article>
  `;
}

function renderHome() {
  const hero = document.getElementById('heroBanner');
  if (clips.length === 0) {
    hero.innerHTML = `
      <div class="hero-overlay"></div>
      <div class="hero-content">
        <span class="badge badge-glow">🎬 BUTI TEAM</span>
        <h1>El salón de la fama de vuestros clips</h1>
        <p class="hero-meta">Sube el primer clip desde Google Drive o YouTube y estrenad la colección.</p>
        <div class="hero-actions">
          <button class="btn-primary" onclick="openAddClipModal()">+ Añadir primer clip</button>
          <button class="btn-secondary" onclick="switchView('games')">Explorar juegos</button>
        </div>
      </div>
    `;
  } else {
    const mvp = [...clips].sort((a, b) => totalVotes(b) - totalVotes(a))[0];
    const bg = GAME_IMAGES[mvp.game];
    const star = mvp.subject || mvp.author;
    hero.innerHTML = `
      ${bg ? `<img src="${bg}" alt="${mvp.game}" class="hero-bg" />` : ''}
      <div class="hero-overlay"></div>
      <div class="hero-content">
        <span class="badge badge-glow">🏆 MVP DE LA SEMANA</span>
        <h1>${mvp.title}</h1>
        <div class="hero-meta">
          <span class="member-badge">${getAvatarHTML(star, 'avatar-sm')} <strong>${star}</strong></span>
          <span>•</span>
          <span>${mvp.game}</span>
          <span>•</span>
          <span>🔥 ${totalVotes(mvp)} votos</span>
        </div>
        <div class="hero-actions">
          <button class="btn-primary" onclick="openPlayer('${mvp.id}')">▶ Ver Clip</button>
          <button class="btn-secondary" onclick="switchView('games')">Explorar juegos</button>
        </div>
      </div>
    `;
  }

  const addCta = `<button class="btn-primary" onclick="openAddClipModal()">+ Añadir Clip</button>`;
  document.getElementById('rowRecent').innerHTML =
    clips.slice(0, 10).map(clipCardHTML).join('') ||
    emptyStateHTML('🎞️', 'Sin clips recientes', 'Aún no se ha subido ningún clip.', addCta);

  document.getElementById('rowValorant').innerHTML =
    clips.filter(c => c.game === 'Valorant').map(clipCardHTML).join('') ||
    emptyStateHTML('🎯', 'Sin clips de Valorant', '¿Nadie se ha sacado un Ace todavía?', addCta);

  document.getElementById('rowFails').innerHTML =
    clips.filter(c => c.category === 'Bot' || c.category === 'Peor Fail' || c.category === 'Muerte más absurda').map(clipCardHTML).join('') ||
    emptyStateHTML('🤖', 'Sin momentos Bot aún', 'Que no os dé vergüenza subir los fails.', addCta);
}

function renderGames() {
  const catalog = document.getElementById('gamesCatalog');
  const detail = document.getElementById('gameDetail');
  document.getElementById('gamesCountLabel').textContent = `${GAMES.length} juegos en la biblioteca`;

  if (!selectedGame) {
    catalog.style.display = 'block';
    detail.style.display = 'none';

    const sortMode = document.getElementById('gameSortSelect').value;
    let gameList = GAMES.map(g => ({ name: g, count: clips.filter(c => c.game === g).length }));

    if (sortMode === 'az') gameList.sort((a, b) => a.name.localeCompare(b.name));
    else if (sortMode === 'za') gameList.sort((a, b) => b.name.localeCompare(a.name));
    else if (sortMode === 'most') gameList.sort((a, b) => b.count - a.count);
    else if (sortMode === 'least') gameList.sort((a, b) => a.count - b.count);

    document.getElementById('gamesSquares').innerHTML = gameList.map(g => {
      const imgUrl = GAME_IMAGES[g.name];
      return `
        <div class="game-square reveal" onclick="openGame(decodeURIComponent('${encodeURIComponent(g.name)}'))" tabindex="0" role="button" aria-label="Abrir ${g.name}">
          ${imgUrl ? `<img src="${imgUrl}" alt="${g.name}" class="game-square-bg" loading="lazy" />` : ''}
          <div class="game-square-overlay"></div>
          <div class="game-square-content">
            <h3>${g.name}</h3>
            <span class="pill-count">${g.count} ${g.count === 1 ? 'clip' : 'clips'}</span>
          </div>
        </div>
      `;
    }).join('');
  } else {
    catalog.style.display = 'none';
    detail.style.display = 'block';
    document.getElementById('selectedGameTitle').textContent = selectedGame;
    const bannerImg = document.getElementById('gameBannerImg');
    if (GAME_IMAGES[selectedGame]) {
      bannerImg.src = GAME_IMAGES[selectedGame];
      bannerImg.style.display = 'block';
    } else {
      bannerImg.style.display = 'none';
    }

    let filtered = clips.filter(c => c.game === selectedGame);
    document.getElementById('selectedGameCount').textContent = `${filtered.length} ${filtered.length === 1 ? 'clip' : 'clips'}`;
    const sort = document.getElementById('sortSelect').value;

    if (sort === 'oldest') filtered.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    else if (sort === 'votes') filtered.sort((a, b) => totalVotes(b) - totalVotes(a));
    else if (sort === 'jugada') filtered.sort((a, b) => (b.votes_jugada || 0) - (a.votes_jugada || 0));
    else if (sort === 'fail') filtered.sort((a, b) => (b.votes_fail || 0) - (a.votes_fail || 0));
    else if (sort === 'comments') filtered.sort((a, b) => (commentsByClip[b.id]?.length || 0) - (commentsByClip[a.id]?.length || 0));

    document.getElementById('gamesGrid').innerHTML =
      filtered.map(clipCardHTML).join('') ||
      emptyStateHTML(
        '🎮',
        `Aún no hay clips de ${selectedGame}`,
        'Sé el primero en inaugurar la carpeta de este juego.',
        `<button class="btn-primary" onclick="openAddClipModal()">+ Subir clip</button>`
      );
  }
}

window.openGame = (gameName) => {
  selectedGame = gameName;
  renderGames();
  observeReveals();
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

function renderFeed() {
  const container = document.getElementById('feedContainer');
  const counter = document.getElementById('feedCounter');
  const preload = document.getElementById('feedPreload');
  if (clips.length === 0) {
    container.innerHTML = emptyStateHTML('📱', 'El Feed está vacío', 'Añade algún clip para empezar a hacer scroll.', `<button class="btn-primary" onclick="openAddClipModal()">+ Añadir Clip</button>`);
    counter.textContent = '0 / 0';
    return;
  }
  if (feedIndex >= clips.length) feedIndex = 0;
  if (feedIndex < 0) feedIndex = clips.length - 1;
  const c = clips[feedIndex];
  const next = clips[(feedIndex + 1) % clips.length];
  const star = c.subject || c.author;
  counter.textContent = `${feedIndex + 1} / ${clips.length}`;

  container.classList.remove('feed-anim');
  void container.offsetWidth;
  container.classList.add('feed-anim');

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
        <span class="member-badge">${getAvatarHTML(star, 'avatar-sm')} ${star} · Subido por ${c.author} · 🔥 ${totalVotes(c)} votos</span>
      </div>
      <button class="btn-primary" onclick="openPlayer('${c.id}')">💬 Votar y comentar</button>
    </div>
  `;

  if (preload && next && next.id !== c.id) {
    preload.innerHTML = `<iframe src="${getEmbedUrl(next.url)}" tabindex="-1"></iframe>`;
  }
}

function renderProfiles() {
  const maxClips = Math.max(1, ...MEMBERS.map(m => clips.filter(c => (c.subject || c.author) === m).length));
  document.getElementById('profilesGrid').innerHTML = MEMBERS.map(m => {
    const starClips = clips.filter(c => (c.subject || c.author) === m);
    const gods = starClips.reduce((s, c) => s + (c.votes_jugada || 0), 0);
    const bots = starClips.reduce((s, c) => s + (c.votes_fail || 0), 0);
    const pct = Math.round((starClips.length / maxClips) * 100);
    return `
      <div class="profile-card reveal" onclick="openMemberClips('${m}')" tabindex="0" role="button" aria-label="Ver clips de ${m}">
        <div class="avatar-ring">${getAvatarHTML(m, 'avatar-lg')}</div>
        <div class="profile-info">
          <h3>${m}</h3>
          <div class="profile-stats">
            <span class="stat-pill">🎬 ${starClips.length}</span>
            <span class="stat-pill" style="color:#4ade80">🔥 ${gods} God</span>
            <span class="stat-pill" style="color:#f87171">🤖 ${bots} Bot</span>
          </div>
          <div class="activity-bar" title="Actividad relativa">
            <div class="activity-fill" style="width:${pct}%"></div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

window.openMemberClips = (memberName) => {
  const starClips = clips.filter(c => (c.subject || c.author) === memberName);
  document.getElementById('memberModalHeader').innerHTML = `
    <div style="display:flex; align-items:center; gap:16px;">
      <div class="avatar-ring">${getAvatarHTML(memberName, 'avatar-lg')}</div>
      <div>
        <h2 id="memberModalTitle">${memberName}</h2>
        <p class="modal-sub">${starClips.length} ${starClips.length === 1 ? 'clip protagonizado' : 'clips protagonizados'}</p>
      </div>
    </div>
  `;
  document.getElementById('memberModalGrid').innerHTML =
    starClips.map(clipCardHTML).join('') ||
    emptyStateHTML('🎬', `${memberName} no tiene clips todavía`, 'Cuando salga en alguno aparecerá aquí.');
  document.getElementById('memberClipsModal').classList.remove('hidden');
  observeReveals();
};

function updateMyProfileCard() {
  if (!currentUser) return;
  const starClips = clips.filter(c => (c.subject || c.author) === currentUser);
  const uploaded = clips.filter(c => c.author === currentUser);
  const gods = starClips.reduce((s, c) => s + (c.votes_jugada || 0), 0);
  const bots = starClips.reduce((s, c) => s + (c.votes_fail || 0), 0);
  document.getElementById('myProfileCard').innerHTML = `
    <div class="avatar-ring">${getAvatarHTML(currentUser, 'avatar-lg')}</div>
    <div class="profile-info">
      <h3 style="margin-bottom:4px;">${currentUser} ${isAdmin ? '<span class="badge" style="margin:0; font-size:0.65rem;">ADMIN</span>' : ''}</h3>
      <p style="font-size:0.85rem; color:var(--muted); margin-bottom:8px;">Subidos por ti: ${uploaded.length} · Protagonizados: ${starClips.length}</p>
      <div class="profile-stats" style="margin:0;">
        <span class="stat-pill" style="color:#4ade80">🔥 ${gods} God</span>
        <span class="stat-pill" style="color:#f87171">🤖 ${bots} Bot</span>
      </div>
    </div>
  `;
}

// === ABRIR MODAL AÑADIR CLIP ===
window.openAddClipModal = () => {
  const adminRow = document.getElementById('adminAuthorRow');
  if (isAdmin) {
    adminRow.style.display = 'grid';
    document.getElementById('clipAuthorAdmin').value = currentUser;
    document.getElementById('addModalSubtitle').textContent = 'Modo Admin: puedes subir el clip con el nombre de cualquier miembro';
  } else {
    adminRow.style.display = 'none';
    document.getElementById('addModalSubtitle').textContent = `Subiendo como ${currentUser}`;
  }
  document.getElementById('addModal').classList.remove('hidden');
};

// === ABRIR MODAL EDITAR CLIP (SOLO ADMIN) ===
window.openEditClip = (id) => {
  const c = clips.find(x => x.id === id);
  if (!c || !isAdmin) return;
  document.getElementById('editClipId').value = c.id;
  document.getElementById('editTitle').value = c.title;
  document.getElementById('editAuthor').value = c.author;
  document.getElementById('editSubject').value = c.subject || c.author;
  document.getElementById('editGame').value = c.game;
  document.getElementById('editCategory').value = c.category;
  document.getElementById('editUrl').value = c.url;
  document.getElementById('playerModal').classList.add('hidden');
  document.getElementById('editModal').classList.remove('hidden');
};

// === MODAL REPRODUCTOR ===
window.openPlayer = (id) => {
  const c = clips.find(x => x.id === id);
  if (!c) return;
  const list = commentsByClip[id] || [];
  const star = c.subject || c.author;

  document.getElementById('playerContainer').innerHTML = `
    <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:8px;">
      <span class="pill-count">${c.game}</span>
      <span class="cat-chip ${getCategoryClass(c.category)}" style="position:static;">${c.category}</span>
      <span class="member-badge" style="color:var(--text-secondary); font-size:0.88rem;">${getAvatarHTML(star, 'avatar-sm')} <strong>${star}</strong></span>
      <span style="color:var(--muted); font-size:0.82rem;">· Subido por ${c.author}</span>
    </div>
    <h2 id="playerModalTitle" style="font-size:1.55rem; margin-bottom:8px;">${c.title}</h2>
    ${isAdmin ? `
      <div class="action-row">
        <button class="btn-secondary" onclick="openEditClip('${c.id}')">✏️ Editar Clip</button>
        <button class="btn-add" onclick="deleteClip('${c.id}')">🗑️ Borrar Clip</button>
      </div>
    ` : ''}
    <div class="video-wrap"><iframe src="${getEmbedUrl(c.url)}" allowfullscreen allow="autoplay; encrypted-media"></iframe></div>
    <p style="font-size:0.85rem; color:var(--muted); font-weight:600; text-transform:uppercase; letter-spacing:0.05em;">Votar categoría</p>
    <div class="action-row">
      <button class="chip" onclick="incrementField('${c.id}', 'votes_jugada', this)">🔥 God (${c.votes_jugada || 0})</button>
      <button class="chip" onclick="incrementField('${c.id}', 'votes_fail', this)">🤖 Bot (${c.votes_fail || 0})</button>
      <button class="chip" onclick="incrementField('${c.id}', 'votes_muerte', this)">🤡 Absurda (${c.votes_muerte || 0})</button>
      <button class="chip" onclick="incrementField('${c.id}', 'votes_susto', this)">😱 Susto (${c.votes_susto || 0})</button>
    </div>
    <p style="font-size:0.85rem; color:var(--muted); font-weight:600; text-transform:uppercase; letter-spacing:0.05em;">Reacciones rápidas</p>
    <div class="action-row">
      <button class="chip" onclick="incrementField('${c.id}', 'react_f', this)">F (${c.react_f || 0})</button>
      <button class="chip" onclick="incrementField('${c.id}', 'react_skill', this)">Skill Issue (${c.react_skill || 0})</button>
      <button class="chip" onclick="incrementField('${c.id}', 'react_report', this)">Reportado (${c.react_report || 0})</button>
      <button class="chip" onclick="incrementField('${c.id}', 'react_lag', this)">Lag (${c.react_lag || 0})</button>
      <button class="chip" onclick="incrementField('${c.id}', 'react_god', this)">GOD (${c.react_god || 0})</button>
    </div>
    <div class="comment-box">
      <h3>Comentarios (${list.length})</h3>
      <div class="comment-list">
        ${list.map(cm => `
          <div class="comment-item">
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              ${getAvatarHTML(cm.author, 'avatar-sm')}
              <span class="cm-author">${cm.author}</span>
              ${cm.timestamp_sec ? `<span class="cm-time">${cm.timestamp_sec}</span>` : ''}
              <span>${cm.body}</span>
            </div>
            ${isAdmin ? `<button class="chip" style="padding:4px 9px;" onclick="deleteComment('${cm.id}', '${c.id}')" aria-label="Borrar comentario">🗑️</button>` : ''}
          </div>
        `).join('') || '<p style="color:var(--muted); font-size:0.9rem;">Sin comentarios todavía. ¡Abre el melón!</p>'}
      </div>
      <form class="form-stack" onsubmit="addComment(event, '${c.id}')">
        <p style="font-size:0.84rem; color:var(--muted);">Comentando como <strong style="color:var(--text)">${currentUser}</strong></p>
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
    </div>
  `;
  document.getElementById('playerModal').classList.remove('hidden');
};

window.incrementField = async (id, field, btnEl) => {
  const clip = clips.find(c => c.id === id);
  if (!clip) return;
  if (btnEl) {
    btnEl.classList.remove('popped');
    void btnEl.offsetWidth;
    btnEl.classList.add('popped');
  }
  const newVal = (clip[field] || 0) + 1;
  const { error } = await db.from('clips').update({ [field]: newVal }).eq('id', id);
  if (!error) {
    clip[field] = newVal;
    openPlayer(id);
    renderAll();
  } else {
    showToast('No se pudo guardar el voto', 'error');
  }
};

window.addComment = async (e, clipId) => {
  e.preventDefault();
  const timestamp_sec = document.getElementById('cmTime').value.trim();
  const body = document.getElementById('cmBody').value.trim();
  const { error } = await db.from('comments').insert([{ clip_id: clipId, author: currentUser, timestamp_sec, body }]);
  if (!error) {
    showToast('Comentario añadido', 'success');
    await loadData();
    openPlayer(clipId);
  } else {
    showToast('Error al añadir comentario', 'error');
  }
};

window.deleteClip = async (id) => {
  openConfirm('¿Borrar este clip?', 'El clip y sus votos se eliminarán de forma permanente.', async () => {
    const { error } = await db.from('clips').delete().eq('id', id);
    if (!error) {
      document.getElementById('playerModal').classList.add('hidden');
      showToast('Clip eliminado', 'success');
      await loadData();
    } else {
      showToast('No tienes permisos para borrar este clip', 'error');
    }
  });
};

window.deleteComment = async (commentId, clipId) => {
  openConfirm('¿Borrar comentario?', 'Se eliminará este comentario permanentemente.', async () => {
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

// === CONTROL DE ACCESO (GATE) ===
async function applySessionUI() {
  const { data: { session } } = await db.auth.getSession();
  const gate = document.getElementById('authGate');
  const shell = document.getElementById('appShell');

  if (session && session.user) {
    currentUser = emailToUsername(session.user.email);
    isAdmin = ADMIN_USERS.map(u => u.toLowerCase()).includes((currentUser || '').toLowerCase());

    gate.classList.add('hidden');
    shell.classList.remove('hidden');

    const btn = document.getElementById('openAccountModal');
    const icon = document.getElementById('accountNavIcon');
    const text = document.getElementById('accountNavText');
    btn.classList.remove('btn-admin-active', 'btn-user-active');
    btn.classList.add(isAdmin ? 'btn-admin-active' : 'btn-user-active');
    icon.textContent = isAdmin ? '🛡️' : '👤';
    text.textContent = currentUser;
    document.getElementById('accountModalTitle').textContent = `Hola, ${currentUser}`;
    document.getElementById('accountModalSub').textContent = isAdmin ? 'Tienes permisos de administrador' : 'Sesión activa en Buti Team';

    updateNavPill();
    await loadData();
  } else {
    currentUser = null;
    isAdmin = false;
    shell.classList.add('hidden');
    gate.classList.remove('hidden');
    applySavedCredentials();
  }
}

// === ANIMACIONES DE ENTRADA ===
function observeReveals() {
  const els = document.querySelectorAll('.reveal:not(.in-view)');
  if (!('IntersectionObserver' in window)) {
    els.forEach(e => e.classList.add('in-view'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry, idx) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('in-view'), Math.min(idx * 40, 240));
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  els.forEach(e => io.observe(e));
}

// === INICIALIZACIÓN ===
function init() {
  document.getElementById('footerYear').textContent = new Date().getFullYear();

  const membersOptions = MEMBERS.map(m => `<option>${m}</option>`).join('');
  const gamesOptions = GAMES.map(g => `<option>${g}</option>`).join('');

  document.getElementById('clipAuthorAdmin').innerHTML = membersOptions;
  document.getElementById('clipSubject').innerHTML = membersOptions;
  document.getElementById('clipGame').innerHTML = gamesOptions;
  document.getElementById('editAuthor').innerHTML = membersOptions;
  document.getElementById('editSubject').innerHTML = membersOptions;
  document.getElementById('editGame').innerHTML = gamesOptions;
  document.getElementById('rouletteGame').innerHTML += gamesOptions;
  document.getElementById('rouletteAuthor').innerHTML += membersOptions;

  // Login desde la pantalla de bloqueo
  document.getElementById('gateLoginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('gateLoginBtn');
    const orig = btn.innerHTML;
    btn.innerHTML = `<span class="spinner"></span> Entrando...`;
    btn.disabled = true;

    const username = document.getElementById('gateUsername').value.trim();
    const password = document.getElementById('gatePassword').value;
    const remember = document.getElementById('gateRemember').checked;
    const email = usernameToEmail(username);

    const { error } = await db.auth.signInWithPassword({ email, password });

    btn.innerHTML = orig;
    btn.disabled = false;

    if (error) {
      showToast('Usuario o contraseña incorrectos', 'error');
      return;
    }

    if (remember) {
      localStorage.setItem(REMEMBER_KEY, username);
      sessionStorage.removeItem('buti_temp_session');
    } else {
      localStorage.removeItem(REMEMBER_KEY);
      sessionStorage.setItem('buti_temp_session', '1');
    }

    e.target.reset();
    await applySessionUI();
    showToast(`¡Bienvenido, ${currentUser}!`, 'success');
  });

  window.addEventListener('scroll', () => {
    document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 12);
  }, { passive: true });
  window.addEventListener('resize', updateNavPill);

  document.getElementById('brandHome').addEventListener('click', (e) => { e.preventDefault(); switchView('home'); });
  document.getElementById('menuToggle').addEventListener('click', (e) => {
    const nav = document.getElementById('navLinks');
    const isOpen = nav.classList.toggle('open');
    e.currentTarget.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  document.querySelectorAll('.nav-btn').forEach(btn => btn.addEventListener('click', () => switchView(btn.dataset.view)));
  document.querySelectorAll('[data-go-view]').forEach(btn => btn.addEventListener('click', () => switchView(btn.dataset.goView)));

  document.querySelectorAll('.carousel-arrow').forEach(arrow => {
    arrow.addEventListener('click', () => {
      const target = document.getElementById(arrow.dataset.target);
      if (target) target.scrollBy({ left: (arrow.classList.contains('left') ? -1 : 1) * 320, behavior: 'smooth' });
    });
  });

  document.getElementById('gameSortSelect').addEventListener('change', () => { renderGames(); observeReveals(); });
  document.getElementById('sortSelect').addEventListener('change', () => { renderGames(); observeReveals(); });
  document.getElementById('backToGames').addEventListener('click', () => { selectedGame = null; renderGames(); observeReveals(); });

  document.getElementById('feedPrev').addEventListener('click', () => { feedIndex--; renderFeed(); });
  document.getElementById('feedNext').addEventListener('click', () => { feedIndex++; renderFeed(); });

  let touchStartX = 0;
  const feedEl = document.getElementById('feedContainer');
  feedEl.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
  feedEl.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(diff) > 55) { feedIndex += diff < 0 ? 1 : -1; renderFeed(); }
  }, { passive: true });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal:not(.hidden)').forEach(m => m.classList.add('hidden'));
      return;
    }
    if (!document.getElementById('view-feed').classList.contains('active')) return;
    if (document.querySelector('.modal:not(.hidden)')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { feedIndex++; renderFeed(); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { feedIndex--; renderFeed(); }
  });

  document.getElementById('spinBtn').addEventListener('click', () => {
    const g = document.getElementById('rouletteGame').value;
    const a = document.getElementById('rouletteAuthor').value;
    const pool = clips.filter(c => (g === 'ALL' || c.game === g) && (a === 'ALL' || (c.subject || c.author) === a));
    const display = document.getElementById('rouletteResult');
    if (pool.length === 0) {
      display.classList.remove('winner');
      display.innerHTML = `<div class="roulette-placeholder"><span>😕</span><p>No hay clips con esos filtros.</p></div>`;
      return;
    }
    if (spinInterval) clearInterval(spinInterval);
    display.classList.remove('winner');
    let ticks = 0;
    spinInterval = setInterval(() => {
      const rnd = pool[Math.floor(Math.random() * pool.length)];
      display.innerHTML = `<div class="roulette-spinning-text">🎲 ${rnd.title}</div>`;
      if (++ticks >= 16) {
        clearInterval(spinInterval);
        const winner = pool[Math.floor(Math.random() * pool.length)];
        const star = winner.subject || winner.author;
        display.classList.add('winner');
        display.innerHTML = `
          <span class="badge badge-glow">🎉 ¡HA TOCADO!</span>
          <h3 style="font-size:1.4rem; margin:6px 0 8px;">${winner.title}</h3>
          <p style="color:var(--muted); margin-bottom:16px;">${winner.game} · ${star}</p>
          <button class="btn-primary" onclick="openPlayer('${winner.id}')">▶ Reproducir ahora</button>
        `;
      }
    }, 85);
  });

  const bindModalClose = (modalId, closeBtnId) => {
    const modal = document.getElementById(modalId);
    if (closeBtnId) document.getElementById(closeBtnId).addEventListener('click', () => modal.classList.add('hidden'));
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.add('hidden'); });
  };

  document.getElementById('openAddModal').addEventListener('click', openAddClipModal);
  document.getElementById('openAccountModal').addEventListener('click', () => document.getElementById('accountModal').classList.remove('hidden'));
  bindModalClose('addModal', 'closeAdd');
  bindModalClose('editModal', 'closeEdit');
  bindModalClose('playerModal', 'closePlayer');
  bindModalClose('accountModal', 'closeAccount');
  bindModalClose('memberClipsModal', 'closeMemberModal');
  bindModalClose('confirmModal', 'confirmCancel');

  document.getElementById('viewMyClipsBtn').addEventListener('click', () => {
    if (!currentUser) return;
    document.getElementById('accountModal').classList.add('hidden');
    openMemberClips(currentUser);
  });

  document.getElementById('logoutBtn').addEventListener('click', async () => {
    sessionStorage.removeItem('buti_temp_session');
    await db.auth.signOut();
    document.getElementById('accountModal').classList.add('hidden');
    await applySessionUI();
    showToast('Sesión cerrada', 'info');
  });

  document.getElementById('confirmOk').addEventListener('click', async () => {
    document.getElementById('confirmModal').classList.add('hidden');
    if (confirmCallback) { await confirmCallback(); confirmCallback = null; }
  });

  // Subir nuevo clip
  document.getElementById('addClipForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('saveClipBtn');
    const orig = btn.innerHTML;
    btn.innerHTML = `<span class="spinner"></span> Guardando...`;
    btn.disabled = true;

    const chosenAuthor = isAdmin ? document.getElementById('clipAuthorAdmin').value : currentUser;
    const newClip = {
      title: document.getElementById('clipTitle').value.trim(),
      author: chosenAuthor,
      subject: document.getElementById('clipSubject').value,
      game: document.getElementById('clipGame').value,
      category: document.getElementById('clipCategory').value,
      url: document.getElementById('clipUrl').value.trim()
    };
    const { error } = await db.from('clips').insert([newClip]);

    btn.innerHTML = orig;
    btn.disabled = false;

    if (!error) {
      e.target.reset();
      document.getElementById('addModal').classList.add('hidden');
      showToast('¡Clip añadido correctamente!', 'success');
      await loadData();
    } else {
      showToast('Error al guardar el clip.', 'error');
    }
  });

  // Guardar edición de clip (solo Admin)
  document.getElementById('editClipForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const btn = document.getElementById('saveEditBtn');
    const orig = btn.innerHTML;
    btn.innerHTML = `<span class="spinner"></span> Guardando...`;
    btn.disabled = true;

    const id = document.getElementById('editClipId').value;
    const updates = {
      title: document.getElementById('editTitle').value.trim(),
      author: document.getElementById('editAuthor').value,
      subject: document.getElementById('editSubject').value,
      game: document.getElementById('editGame').value,
      category: document.getElementById('editCategory').value,
      url: document.getElementById('editUrl').value.trim()
    };
    const { error } = await db.from('clips').update(updates).eq('id', id);

    btn.innerHTML = orig;
    btn.disabled = false;

    if (!error) {
      document.getElementById('editModal').classList.add('hidden');
      showToast('Clip actualizado correctamente', 'success');
      await loadData();
    } else {
      showToast('Error al actualizar el clip', 'error');
    }
  });

  applySessionUI();
}

init();
