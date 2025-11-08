// Função para redirecionar
function goToPage(page) {
    window.location.href = page;
}

// Verifica se o usuário está logado
function checkLogin() {
    const user = localStorage.getItem('user');
    if (!user) {
        goToPage('index.html');
    } else {
        document.getElementById('currentUser').textContent = JSON.parse(user).username;
    }
}

// Carregar mensagens do servidor
function loadMessages() {
    fetch('/api/messages')
        .then(res => res.json())
        .then(messages => {
            const messagesList = document.getElementById('messagesList');
            messagesList.innerHTML = '';

            messages.forEach(msg => {
                const div = document.createElement('div');
                div.className = 'message';
                div.innerHTML = `
                    <div class="author">${msg.username}</div>
                    <p>${msg.text}</p>
                `;
                messagesList.appendChild(div);
            });
        });
}

// Login
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const postBtn = document.getElementById('postBtn');
    const logoutBtn = document.getElementById('logoutBtn');

    // Login
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value;
            localStorage.setItem('user', JSON.stringify({ username }));
            goToPage('dashboard.html');
        });
    }

    // Registro
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('newUsername').value;
            const password = document.getElementById('newPassword').value;
            localStorage.setItem('user', JSON.stringify({ username, password }));
            goToPage('dashboard.html');
        });
    }

    // Dashboard
    if (postBtn) {
        checkLogin();

        // Carregar mensagens ao entrar
        loadMessages();

        // Publicar mensagem
        postBtn.addEventListener('click', () => {
            const text = document.getElementById('messageInput').value;
            if (!text) return;

            const user = JSON.parse(localStorage.getItem('user'));

            fetch('/api/messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: user.username, text })
            })
            .then(res => res.json())
            .then(() => {
                document.getElementById('messageInput').value = '';
                loadMessages(); // Atualiza a lista
            });
        });

        // Logout
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('user');
            goToPage('index.html');
        });
    }
});