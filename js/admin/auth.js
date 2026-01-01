/**
 * SoftMax - Admin Authentication
 */

// Check if already logged in
document.addEventListener('DOMContentLoaded', () => {
    if (Storage.isLoggedIn() && !window.location.pathname.includes('index.html')) {
        // Already logged in, stay on current page
    } else if (Storage.isLoggedIn() && window.location.pathname.includes('admin/index.html')) {
        // Logged in and on login page, redirect to dashboard
        window.location.href = 'dashboard.html';
    }

    setupLoginForm();
});

// Toggle password visibility
function togglePassword() {
    const passwordInput = document.getElementById('password');
    const eyeIcon = document.getElementById('eyeIcon');

    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        eyeIcon.innerHTML = `
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
            <line x1="1" y1="1" x2="23" y2="23"/>
        `;
    } else {
        passwordInput.type = 'password';
        eyeIcon.innerHTML = `
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
        `;
    }
}

// Setup login form
function setupLoginForm() {
    const loginForm = document.getElementById('loginForm');

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const username = document.getElementById('username').value.trim();
            const password = document.getElementById('password').value;
            const loginError = document.getElementById('loginError');
            const loginBtn = document.getElementById('loginBtn');
            const loginBtnText = document.getElementById('loginBtnText');

            // Clear previous error
            loginError.textContent = '';

            // Show loading
            loginBtn.disabled = true;
            loginBtnText.innerHTML = '<span class="spinner"></span> Giriş yapılıyor...';

            // Add spinner styles
            if (!document.getElementById('spinner-styles')) {
                const style = document.createElement('style');
                style.id = 'spinner-styles';
                style.textContent = `
                    .spinner {
                        display: inline-block;
                        width: 16px;
                        height: 16px;
                        border: 2px solid rgba(255,255,255,0.3);
                        border-radius: 50%;
                        border-top-color: white;
                        animation: spin 1s ease-in-out infinite;
                        margin-right: 8px;
                    }
                    @keyframes spin {
                        to { transform: rotate(360deg); }
                    }
                `;
                document.head.appendChild(style);
            }

            // Simulate API call
            setTimeout(() => {
                if (Storage.validateAdmin(username, password)) {
                    Storage.setSession(true);
                    window.location.href = 'dashboard.html';
                } else {
                    loginError.textContent = 'Kullanıcı adı veya şifre hatalı!';
                    loginBtn.disabled = false;
                    loginBtnText.textContent = 'Giriş Yap';

                    // Shake animation
                    loginForm.classList.add('shake');
                    setTimeout(() => loginForm.classList.remove('shake'), 500);
                }
            }, 1000);
        });
    }
}

// Add shake animation styles
document.head.insertAdjacentHTML('beforeend', `
    <style>
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
            20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
        .shake {
            animation: shake 0.5s ease-in-out;
        }
    </style>
`);

// Logout function
function logout() {
    Storage.logout();
    window.location.href = 'index.html';
}

// Check auth on protected pages
function checkAuth() {
    if (!Storage.isLoggedIn()) {
        window.location.href = 'index.html';
        return false;
    }
    return true;
}

// Export functions
window.togglePassword = togglePassword;
window.logout = logout;
window.checkAuth = checkAuth;
