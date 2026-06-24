// ===== DATA GLOBAL =====
let posts = [];
let currentUser = {
    name: 'Railfan_Jogja',
    bio: '📷 Railfans | Pecinta kereta api | Jogja 🚂',
    avatar: '🚂'
};
let searchResults = [];

// ===== LOAD DATA =====
function loadPosts() {
    const saved = localStorage.getItem('railfans_posts');
    if (saved) {
        try {
            posts = JSON.parse(saved);
        } catch(e) {
            posts = [];
        }
    } else {
        posts = [
            {
                id: Date.now() - 100000,
                username: 'Railfan_Jogja',
                initial: 'R',
                location: '📍 Stasiun Tugu',
                time: '2 jam lalu',
                image: null,
                emoji: '🚆',
                caption: 'CC206 13 61 melintas di sore hari 🌅',
                likes: 24,
                comments: [
                    { id: 1, username: 'solo_rail', text: 'Keren banget!', likes: 2, replies: [] },
                    { id: 2, username: 'argo_fan', text: 'CC206 emang juara 🚂', likes: 1, replies: [] }
                ]
            },
            {
                id: Date.now() - 50000,
                username: 'Bang_Rail',
                initial: 'B',
                location: '📍 Stasiun Gambir',
                time: '5 jam lalu',
                image: null,
                emoji: '🚅',
                caption: 'Whoosh! Kereta cepat pertama di Indonesia 🇮🇩',
                likes: 45,
                comments: [
                    { id: 3, username: 'bekasi_fan', text: 'Cepet banget sampe keburaman!', likes: 3, replies: [] },
                    { id: 4, username: 'jakarta_rail', text: 'Wajib naik nih 🚀', likes: 0, replies: [] }
                ]
            }
        ];
        savePosts();
    }
    loadUserProfile();
    renderFeed();
    updatePostCount();
    updateProfileStats();
}

function savePosts() {
    localStorage.setItem('railfans_posts', JSON.stringify(posts));
}

function loadUserProfile() {
    const saved = localStorage.getItem('railfans_user');
    if (saved) {
        try {
            currentUser = JSON.parse(saved);
        } catch(e) {}
    }
    updateProfileUI();
}

function saveUserProfile() {
    localStorage.setItem('railfans_user', JSON.stringify(currentUser));
    updateProfileUI();
}

// ===== RENDER FEED =====
function renderFeed() {
    const container = document.getElementById('feedContainer');
    if (!container) return;
    container.innerHTML = '';
    const sorted = [...posts].reverse();
    sorted.forEach(post => {
        const card = createCardFromPost(post);
        container.appendChild(card);
    });
}

// ===== BUAT CARD =====
function createCardFromPost(post) {
    const card = document.createElement('article');
    card.className = 'card';
    card.dataset.id = post.id;
    
    const isImage = post.image && post.image.startsWith('data:image');
    
    card.innerHTML = `
        <div class="card-header">
            <div class="card-avatar" style="${post.initial === 'B' ? 'background:#3498db;' : ''}">${post.initial}</div>
            <div class="card-user">
                <span class="name">${post.username}</span>
                <span class="location">${post.location} • ${post.time}</span>
            </div>
            <span class="card-menu" onclick="deletePost(${post.id})">🗑️</span>
        </div>
        <div class="card-image" style="${isImage ? 'background:#2c3e50; padding:0; height:auto; min-height:250px;' : ''}">
            ${isImage ? `<img src="${post.image}" alt="Momen kereta">` : `<span class="train-emoji">${post.emoji || '🚂'}</span>`}
            <div class="caption-overlay">
                <strong>${post.caption || 'Momen kereta'}</strong>
            </div>
        </div>
        <div class="card-actions">
            <button onclick="toggleLike(${post.id}, this)">❤️ <span class="like-count">${post.likes || 0}</span></button>
            <button onclick="toggleCommentSection(${post.id})">💬 <span>${(post.comments || []).length}</span></button>
            <button onclick="alert('↗️ Bagikan ke railfans lain!')">↗️</button>
            <button style="margin-left:auto; color:#999;" onclick="alert('📌 Simpan momen ini')">🔖</button>
        </div>
        <div class="card-comments" id="commentSection_${post.id}">
            ${renderComments(post)}
            <div class="comment-input">
                <input type="text" placeholder="Tulis komentar..." id="commentInput_${post.id}">
                <button class="send-btn" onclick="addComment(${post.id})">Kirim</button>
            </div>
        </div>
    `;
    return card;
}

// ===== RENDER KOMENTAR =====
function renderComments(post) {
    if (!post.comments || post.comments.length === 0) {
        return '<p><em>Belum ada komentar. Jadi yang pertama!</em></p>';
    }
    let html = '';
    post.comments.forEach(comment => {
        html += `
            <div class="comment-item">
                <div class="avatar">${comment.username.charAt(0).toUpperCase()}</div>
                <div class="content">
                    <div class="name">${comment.username}</div>
                    <div class="text">${comment.text}</div>
                    <div class="actions">
                        <button onclick="toggleCommentLike(${post.id}, ${comment.id}, this)">${comment.likes > 0 ? '❤️' : '🤍'} ${comment.likes || 0}</button>
                        <button onclick="showReplyInput(${post.id}, ${comment.id})">💬 Balas</button>
                    </div>
                    ${comment.replies && comment.replies.length > 0 ? renderReplies(post.id, comment) : ''}
                    <div id="replyContainer_${post.id}_${comment.id}"></div>
                </div>
            </div>
        `;
    });
    return html;
}

function renderReplies(postId, comment) {
    let html = '<div class="comment-reply">';
    comment.replies.forEach(reply => {
        html += `
            <div class="comment-item">
                <div class="avatar">${reply.username.charAt(0).toUpperCase()}</div>
                <div class="content">
                    <div class="name">${reply.username}</div>
                    <div class="text">${reply.text}</div>
                    <div class="actions">
                        <button onclick="toggleCommentLike(${postId}, ${reply.id}, this)">${reply.likes > 0 ? '❤️' : '🤍'} ${reply.likes || 0}</button>
                    </div>
                </div>
            </div>
        `;
    });
    html += '</div>';
    return html;
}

// ===== TOGGLE KOMENTAR =====
function toggleCommentSection(postId) {
    const section = document.getElementById(`commentSection_${postId}`);
    if (section) {
        section.style.display = section.style.display === 'none' ? 'block' : 'none';
    }
}

// ===== SHOW REPLY INPUT =====
function showReplyInput(postId, commentId) {
    const container = document.getElementById(`replyContainer_${postId}_${commentId}`);
    if (!container) return;
    container.innerHTML = `
        <div class="comment-input-reply">
            <input type="text" placeholder="Balas komentar..." id="replyInput_${postId}_${commentId}">
            <button onclick="addReply(${postId}, ${commentId})">Kirim</button>
        </div>
    `;
}

// ===== TAMBAH KOMENTAR =====
function addComment(postId) {
    const input = document.getElementById(`commentInput_${postId}`);
    if (!input) return;
    const text = input.value.trim();
    if (!text) {
        alert('✏️ Tulis komentar dulu ya!');
        return;
    }
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    const newComment = {
        id: Date.now() + Math.random(),
        username: currentUser.name || 'Railfan_Jogja',
        text: text,
        likes: 0,
        replies: []
    };
    if (!post.comments) post.comments = [];
    post.comments.push(newComment);
    savePosts();
    renderFeed();
    input.value = '';
}

// ===== TAMBAH BALASAN =====
function addReply(postId, commentId) {
    const input = document.getElementById(`replyInput_${postId}_${commentId}`);
    if (!input) return;
    const text = input.value.trim();
    if (!text) {
        alert('✏️ Tulis balasan dulu ya!');
        return;
    }
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    const comment = post.comments.find(c => c.id === commentId);
    if (!comment) return;
    const newReply = {
        id: Date.now() + Math.random(),
        username: currentUser.name || 'Railfan_Jogja',
        text: text,
        likes: 0
    };
    if (!comment.replies) comment.replies = [];
    comment.replies.push(newReply);
    savePosts();
    renderFeed();
}

// ===== LIKE KOMENTAR =====
function toggleCommentLike(postId, commentId, btn) {
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    let target = null;
    let parent = null;
    // Cari di comments
    post.comments.forEach(c => {
        if (c.id === commentId) { target = c; parent = 'comment'; }
        if (c.replies) {
            c.replies.forEach(r => {
                if (r.id === commentId) { target = r; parent = 'reply'; }
            });
        }
    });
    if (!target) return;
    if (btn.textContent.includes('❤️')) {
        target.likes = (target.likes || 0) - 1;
        btn.innerHTML = `🤍 ${target.likes || 0}`;
    } else {
        target.likes = (target.likes || 0) + 1;
        btn.innerHTML = `❤️ ${target.likes || 0}`;
    }
    savePosts();
    renderFeed();
}

// ===== LIKE POSTINGAN =====
function toggleLike(postId, btn) {
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    const countSpan = btn.querySelector('.like-count');
    let count = parseInt(countSpan.textContent);
    if (btn.style.color === 'rgb(231, 76, 60)') {
        btn.style.color = '#555';
        countSpan.textContent = count - 1;
        post.likes = count - 1;
    } else {
        btn.style.color = '#e74c3c';
        countSpan.textContent = count + 1;
        post.likes = count + 1;
    }
    savePosts();
}

// ===== POSTING MOMEN =====
let uploadedImageData = null;

document.addEventListener('DOMContentLoaded', function() {
    loadPosts();
    loadTheme();
    const fileInput = document.getElementById('fileInput');
    if (fileInput) {
        fileInput.addEventListener('change', function(e) {
            const file = this.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = function(event) {
                uploadedImageData = event.target.result;
                const container = document.getElementById('previewContainer');
                container.innerHTML = `<img src="${uploadedImageData}" alt="Preview">`;
            };
            reader.readAsDataURL(file);
        });
    }
});

function postMoment() {
    const caption = document.getElementById('captionInput').value.trim();
    if (!uploadedImageData) {
        alert('📸 Pilih foto dulu bang!');
        return;
    }
    if (!caption) {
        alert('✏️ Kasih caption biar momennya lebih bermakna!');
        return;
    }
    const newPost = {
        id: Date.now(),
        username: currentUser.name || 'Railfan_Jogja',
        initial: currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'R',
        location: '📍 Stasiun',
        time: new Date().toLocaleString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        image: uploadedImageData,
        emoji: null,
        caption: caption,
        likes: 0,
        comments: []
    };
    posts.push(newPost);
    savePosts();
    document.getElementById('fileInput').value = '';
    document.getElementById('captionInput').value = '';
    document.getElementById('previewContainer').innerHTML = '<span class="placeholder">🖼️ Belum ada foto dipilih</span>';
    uploadedImageData = null;
    renderFeed();
    updatePostCount();
    updateProfileStats();
    const feedNav = document.querySelector('.nav-item[onclick*="page-feed"]');
    if (feedNav) {
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        feedNav.classList.add('active');
        switchPage('page-feed', feedNav);
    }
    alert('🚂 Momen kereta berhasil diunggah!');
}

function cancelUpload() {
    document.getElementById('fileInput').value = '';
    document.getElementById('captionInput').value = '';
    document.getElementById('previewContainer').innerHTML = '<span class="placeholder">🖼️ Belum ada foto dipilih</span>';
    uploadedImageData = null;
    const feedNav = document.querySelector('.nav-item[onclick*="page-feed"]');
    if (feedNav) {
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        feedNav.classList.add('active');
        switchPage('page-feed', feedNav);
    }
}

// ===== HAPUS POSTINGAN =====
function deletePost(postId) {
    if (!confirm('🗑️ Yakin mau hapus momen ini?')) return;
    posts = posts.filter(p => p.id !== postId);
    savePosts();
    renderFeed();
    updatePostCount();
    updateProfileStats();
}

// ===== HAPUS SEMUA =====
function clearAllPosts() {
    if (!confirm('🗑️ Yakin mau hapus SEMUA postingan? (Tidak bisa dibatalkan!)')) return;
    posts = [];
    savePosts();
    renderFeed();
    updatePostCount();
    updateProfileStats();
    alert('✅ Semua postingan telah dihapus.');
}

// ===== UPDATE POST COUNT =====
function updatePostCount() {
    const badge = document.getElementById('postCount');
    if (badge) badge.textContent = posts.length;
}

function updateProfileStats() {
    const count = document.getElementById('postCountProfile');
    if (count) count.textContent = posts.length;
}

// ===== EDIT PROFIL =====
function openEditProfile() {
    document.getElementById('editName').value = currentUser.name || '';
    document.getElementById('editBio').value = currentUser.bio || '';
    document.getElementById('editAvatar').value = currentUser.avatar || '🚂';
    switchPage('page-editprofile', null);
}

function saveProfile() {
    const name = document.getElementById('editName').value.trim() || 'Railfan_Jogja';
    const bio = document.getElementById('editBio').value.trim() || '📷 Railfans | Pecinta kereta api';
    const avatar = document.getElementById('editAvatar').value.trim() || '🚂';
    currentUser.name = name;
    currentUser.bio = bio;
    currentUser.avatar = avatar;
    saveUserProfile();
    alert('✅ Profil berhasil diperbarui!');
    switchPage('page-profile', document.querySelector('.nav-item[onclick*="page-profile"]'));
}

function cancelEditProfile() {
    switchPage('page-profile', document.querySelector('.nav-item[onclick*="page-profile"]'));
}

function updateProfileUI() {
    const nameEl = document.getElementById('profileName');
    const bioEl = document.getElementById('profileBio');
    const avatarEl = document.getElementById('profileAvatar');
    if (nameEl) nameEl.textContent = currentUser.name || 'Railfan_Jogja';
    if (bioEl) bioEl.textContent = currentUser.bio || '📷 Railfans | Pecinta kereta api';
    if (avatarEl) avatarEl.textContent = currentUser.avatar || '🚂';
}

// ===== SEARCH =====
const dummyUsers = [
    { name: 'Railfan_Jogja', bio: '📷 Railfans | Jogja 🚂', avatar: '🚂' },
    { name: 'Bang_Rail', bio: 'Pecinta kereta api | Jakarta', avatar: '🚆' },
    { name: 'Solo_Fan', bio: 'Railfans Solo | CC206 lover', avatar: '🔥' },
    { name: 'Argo_Fan', bio: 'Argo fanboy | Bandung', avatar: '🚅' },
    { name: 'Bekasi_Rail', bio: 'Railfans Bekasi | Whoosh!', avatar: '💨' },
    { name: 'Jakarta_Rail', bio: 'KRL commuter | Jakarta', avatar: '🚇' },
    { name: 'Bandung_Rail', bio: 'Pecinta lokomotif tua', avatar: '📸' },
    { name: 'Surabaya_Rail', bio: 'Railfans Surabaya | Gubeng', avatar: '⚓' },
    { name: 'Medan_Rail', bio: 'Railfans Medan | Sumut', avatar: '🌴' },
    { name: 'Makassar_Rail', bio: 'Railfans Sulawesi', avatar: '⛰️' }
];

function searchUsers() {
    const query = document.getElementById('searchInput').value.trim().toLowerCase();
    const results = document.getElementById('searchResults');
    if (!query) {
        results.innerHTML = '<p style="color:#999; text-align:center;">🔎 Ketik nama railfans yang dicari</p>';
        return;
    }
    const filtered = dummyUsers.filter(u => u.name.toLowerCase().includes(query));
    if (filtered.length === 0) {
        results.innerHTML = '<p style="color:#999; text-align:center;">❌ Railfans tidak ditemukan</p>';
        return;
    }
    let html = '';
    filtered.forEach(u => {
        html += `
            <div class="search-result-item" onclick="alert('👤 Profil ${u.name}')">
                <div class="avatar">${u.avatar}</div>
                <div class="info">
                    <div class="name">${u.name}</div>
                    <div class="bio">${u.bio}</div>
                </div>
                <button class="follow-btn" onclick="event.stopPropagation(); alert('✅ Follow ${u.name}')">Follow</button>
            </div>
        `;
    });
    results.innerHTML = html;
}

// ===== NAVIGASI =====
function switchPage(pageId, navBtn) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
    if (navBtn) {
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        navBtn.classList.add('active');
    }
}

// ===== TEMA GELAP =====
function toggleDarkMode(isDark) {
    document.body.classList.toggle('dark-theme', isDark);
    localStorage.setItem('railfans_theme', isDark ? 'dark' : 'light');
}

function loadTheme() {
    const theme = localStorage.getItem('railfans_theme');
    if (theme === 'dark') {
        document.body.classList.add('dark-theme');
        const toggle = document.getElementById('darkModeToggle');
        if (toggle) toggle.checked = true;
    }
}

// ===== BUKA PENGATURAN =====
function openSettings() {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('page-settings').classList.add('active');
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
}

// ===== SAMBUTAN =====
setTimeout(() => {
    alert('🚂 Railfans.id v2.0\n\n✨ Fitur Baru:\n- Edit Profil (nama, bio, avatar)\n- Cari Railfans\n- Like & Balas Komentar\n\nSelamat menikmati!');
}, 500);