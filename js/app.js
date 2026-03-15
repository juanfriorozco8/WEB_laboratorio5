const API_BASE = 'https://dummyjson.com';

// ── State ────────────────────────────────────────────────────
let currentView  = 'home';
let lastAction   = null; // for retry
let searchTimer  = null;

// ── View Router ──────────────────────────────────────────────
function showView(view) {
  currentView = view;

  document.getElementById('view-home').style.display   = view === 'home'   ? '' : 'none';
  document.getElementById('view-create').style.display = view === 'create' ? '' : 'none';

  document.getElementById('nav-home').classList.toggle('active',   view === 'home');
  document.getElementById('nav-create').classList.toggle('active', view === 'create');

  if (view === 'home') {
    // If posts haven't been loaded yet, stay at idle
    const success = document.getElementById('state-success');
    if (success.style.display === 'none') setHomeState('idle');
  }
}

// ── Home UI States ────────────────────────────────────────────
function setHomeState(state, extra) {
  const states = ['idle', 'loading', 'empty', 'error', 'success'];
  states.forEach(s => {
    const el = document.getElementById(`state-${s}`);
    if (el) el.style.display = 'none';
  });

  if (state === 'error' && extra) {
    document.getElementById('error-msg').textContent = extra;
  }
  if (state === 'empty' && extra) {
    document.getElementById('empty-query').textContent = `"${extra}"`;
  }

  const target = document.getElementById(`state-${state}`);
  if (target) target.style.display = state === 'success' ? '' : 'flex';
  // success div has no display:flex wrapper
  if (state === 'success') target.style.display = '';
}

// ── Load all posts (GET /posts) ───────────────────────────────
async function loadPosts() {
  lastAction = loadPosts;
  setHomeState('loading');
  try {
    const res = await fetch(`${API_BASE}/posts?limit=30`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    renderPosts(data.posts, null);
  } catch (err) {
    setHomeState('error', `Could not load posts. ${err.message}`);
  }
}

// ── Search posts (GET /posts/search?q=) ──────────────────────
async function searchPosts(query) {
  lastAction = () => searchPosts(query);
  setHomeState('loading');
  try {
    const res = await fetch(`${API_BASE}/posts/search?q=${encodeURIComponent(query)}&limit=30`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.posts.length === 0) {
      setHomeState('empty', query);
    } else {
      renderPosts(data.posts, query);
    }
  } catch (err) {
    setHomeState('error', `Search failed. ${err.message}`);
  }
}

// ── Render posts ──────────────────────────────────────────────
function renderPosts(posts, query) {
  setHomeState('success');

  const meta = document.getElementById('posts-meta');
  meta.textContent = query
    ? `${posts.length} result${posts.length !== 1 ? 's' : ''} for "${query}"`
    : `${posts.length} posts loaded`;

  const grid = document.getElementById('posts-grid');
  grid.innerHTML = '';

  posts.forEach((post, i) => {
    const card = document.createElement('div');
    card.className = 'post-card';
    card.style.animationDelay = `${i * 40}ms`;

    const tags = (post.tags || []).map(t => `<span class="tag">#${t}</span>`).join('');
    const reactions = post.reactions
      ? (typeof post.reactions === 'object'
          ? `👍 ${post.reactions.likes ?? 0}  👎 ${post.reactions.dislikes ?? 0}`
          : `❤️ ${post.reactions}`)
      : '';

    card.innerHTML = `
      <div class="post-card-header">
        <span class="post-id">#${post.id}</span>
      </div>
      <h3>${escHtml(post.title)}</h3>
      <p>${escHtml(post.body)}</p>
      ${tags ? `<div class="post-tags">${tags}</div>` : ''}
      ${reactions ? `<div class="post-stats"><span class="post-stat">${reactions}</span><span class="post-stat">👁 ${post.views ?? 0}</span></div>` : ''}
    `;
    grid.appendChild(card);
  });
}

// ── Search input handler (debounce 450ms) ─────────────────────
function handleSearch(value) {
  const clearBtn = document.getElementById('clear-btn');
  clearBtn.style.display = value ? '' : 'none';

  clearTimeout(searchTimer);
  if (!value.trim()) {
    loadPosts();
    return;
  }
  searchTimer = setTimeout(() => searchPosts(value.trim()), 450);
}

function clearSearch() {
  const input = document.getElementById('search-input');
  input.value = '';
  document.getElementById('clear-btn').style.display = 'none';
  loadPosts();
}

// ── Retry ─────────────────────────────────────────────────────
function retryLoad() {
  if (lastAction) lastAction();
  else loadPosts();
}

// ── Create post (POST /posts/add) ─────────────────────────────
async function submitPost() {
  const title = document.getElementById('post-title').value.trim();
  const body  = document.getElementById('post-body').value.trim();
  const tags  = document.getElementById('post-tags').value
    .split(',').map(t => t.trim()).filter(Boolean);

  if (!title || !body) {
    alert('Please fill in both title and body.');
    return;
  }

  setFormState('loading');

  const payload = { title, body, tags, userId: 5 };

  try {
    const res = await fetch(`${API_BASE}/posts/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    setFormState('success', data);
  } catch (err) {
    setFormState('error', `Failed to publish. ${err.message}`);
  }
}

// ── Form UI States ────────────────────────────────────────────
function setFormState(state, data) {
  ['idle', 'loading', 'success', 'error'].forEach(s => {
    document.getElementById(`form-${s}`).style.display = 'none';
  });

  if (state === 'success' && data) {
    const preview = document.getElementById('form-success-preview');
    const tags = (data.tags || []).map(t => `#${t}`).join(', ');
    preview.innerHTML = `
      <strong>${escHtml(data.title)}</strong>
      ${escHtml(data.body)}
      ${tags ? `<br/><span style="color:var(--accent);font-size:0.78rem">${tags}</span>` : ''}
      <br/><span style="font-size:0.75rem;opacity:0.6">Post ID: ${data.id}</span>
    `;
  }

  if (state === 'error' && data) {
    document.getElementById('form-error-msg').textContent = data;
  }

  document.getElementById(`form-${state}`).style.display = '';
}

function resetForm() {
  document.getElementById('post-title').value = '';
  document.getElementById('post-body').value  = '';
  document.getElementById('post-tags').value  = '';
  setFormState('idle');
}

function resetFormError() {
  setFormState('idle');
}

// ── Utility ───────────────────────────────────────────────────
function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── Init ──────────────────────────────────────────────────────
(function init() {
  setHomeState('idle');
})();
