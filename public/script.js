// Helper function to make authenticated requests
async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {})
        }
    });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error || 'request failed');
    }
    return data;
}

// Show and hide sections
function showAuth() {
    document.getElementById('authSection').style.display = 'block';
    document.getElementById('postSection').style.display = 'none';
}

function showPosts() {
    document.getElementById('authSection').style.display = 'none';
    document.getElementById('postSection').style.display = 'block';
    loadSavedPosts();
}

// Authentication functions
async function register(username, email, password) {
    await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ username, email, password })
    });
    showPosts();
}

// Add the missing login function
async function login(username, password) {
    await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
    });
    showPosts();
}

async function logout() {
    await apiRequest('/api/auth/logout', { method: 'POST' });
    showAuth();
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('registerForm').style.display = 'none';
    document.getElementById('loginUsername').value = '';
    document.getElementById('loginPassword').value = '';
}

// Event listeners for auth buttons
document.getElementById('loginBtn').addEventListener('click', async () => {
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    if (!username || !password) {
        alert('Please fill all fields');
        return;
    }
    try {
        await login(username, password);
    } catch (err) {
        alert(err.message);
    }
});

document.getElementById('registerBtn').addEventListener('click', async () => {
    const username = document.getElementById('regUsername').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    if (!username || !email || !password) {
        alert('All fields required');
        return;
    }
    try {
        await register(username, email, password);
    } catch (err) {
        alert(err.message);
    }
});

document.getElementById('logoutBtn').addEventListener('click', async () => {
    await logout();
});

// Toggle between login and register forms
document.getElementById('showRegister').addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('registerForm').style.display = 'block';
});

document.getElementById('showLogin').addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('registerForm').style.display = 'none';
});

// Check if already logged in on page load
window.addEventListener('load', async () => {
    try {
        const user = await apiRequest('/api/auth/me');
        if (user) {
            showPosts();
        } else {
            showAuth();
        }
    } catch (err) {
        showAuth();
    }
});

// AI generation
async function generatePost(topic) {
    const resultDiv = document.getElementById('generatedContent');
    resultDiv.innerHTML = 'Generating...';
    try {
        const data = await apiRequest('/api/ai/generate', {
            method: 'POST',
            body: JSON.stringify({ topic })
        });
        resultDiv.innerHTML = data.content;
        document.getElementById('generationResult').style.display = 'block';
        document.getElementById('postTitle').value = topic;
        return data.content;
    } catch (err) {
        // If the server returned a 429 error, show the message
        resultDiv.innerHTML = `<span class="error">${err.message}</span>`;
        throw err;
    }
}

// Handle generate form submission
document.getElementById('generateForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const topic = document.getElementById('topicInput').value.trim();
    if (!topic) return;
    await generatePost(topic);
});

async function savePost(title, content, topic) {
    await apiRequest('/api/posts', {
        method: 'POST',
        body: JSON.stringify({ title, content, topic })
    });
    loadSavedPosts();
}

document.getElementById('savePostBtn').addEventListener('click', async () => {
    const title = document.getElementById('postTitle').value.trim();
    const content = document.getElementById('generatedContent').innerText.trim(); // added .trim()
    const topic = document.getElementById('topicInput').value.trim();

    if (!title || !content) {   // now content trimmed
        alert('Please generate content and provide a title first.');
        return;
    }

    try {
        await savePost(title, content, topic);
        alert('Post saved');
        document.getElementById('generationResult').style.display = 'none';
        document.getElementById('topicInput').value = '';
    } catch (err) {
        alert('Failed to save: ' + err.message);
    }
});

async function loadSavedPosts() {
    try {
        const posts = await apiRequest('/api/posts');
        renderPosts(posts);
    } catch (err) {
        console.error('Failed to load posts', err);
        document.getElementById('postsList').innerHTML = '<p class="error">Failed to load saved posts.</p>';
    }
}

function renderPosts(posts) {
    const postsList = document.getElementById('postsList');
    postsList.innerHTML = '';
    if (posts.length === 0) {
        postsList.innerHTML = '<p>No saved posts yet. Generate and save one!</p>';
        return;
    }
    posts.forEach(post => {
        const li = document.createElement('li');
        li.className = 'post-item';
        li.innerHTML = `
            <h3>${escapeHtml(post.title)}</h3>
            <p>${escapeHtml(post.content.substring(0, 200))}...</p>
            <small>Topic: ${escapeHtml(post.topic)}</small>
            <small>Created: ${new Date(post.createdAt).toLocaleDateString()}</small>
            <div class="post-actions">
                <button class="edit-btn" data-id="${post._id}">Edit</button>
                <button class="delete-btn" data-id="${post._id}">Delete</button>
            </div>
        `;
        postsList.appendChild(li);
    });

    // Attach event listeners for edit/delete buttons
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', () => editPost(btn.dataset.id));
    });
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', () => deletePost(btn.dataset.id));
    });
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// For editing and deleting posts
async function editPost(postId) {
    const newTitle = prompt('Enter new title: ');
    if (!newTitle) return;
    let newContent = prompt('Enter new content (or keep existing):', '');
    if (newContent === null) return; // cancelled
    if (newContent.trim() === '') {
        alert('Content cannot be empty.');
        return;
    }
    try {
        await apiRequest(`/api/posts/${postId}`, {
            method: 'PUT',
            body: JSON.stringify({ title: newTitle, content: newContent })
        });
        loadSavedPosts();
    } catch (err) {
        alert('Failed to update: ' + err.message);
    }
}

async function deletePost(postId) {
    if (confirm('Are you sure you want to delete this post?')) {
        try {
            await apiRequest(`/api/posts/${postId}`, { method: 'DELETE' });
            loadSavedPosts();
        } catch (err) {
            alert('Failed to delete: ' + err.message);
        }
    }
}