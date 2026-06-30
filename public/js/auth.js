// AUTH
function toggleAuthForm() {
    appState.isLoginMode = !appState.isLoginMode;
    if (appState.isLoginMode) {
        document.getElementById('loginForm').style.display = 'block';
        document.getElementById('signupForm').style.display = 'none';
        document.getElementById('authTitle').textContent = 'Welcome Back';
        document.getElementById('authToggleText').textContent = "Don't have an account? ";
        document.getElementById('authToggleLink').textContent = 'Sign Up';
    } else {
        document.getElementById('loginForm').style.display = 'none';
        document.getElementById('signupForm').style.display = 'block';
        document.getElementById('authTitle').textContent = 'Create Account';
        document.getElementById('authToggleText').textContent = "Already have an account? ";
        document.getElementById('authToggleLink').textContent = 'Login';
    }
    document.getElementById('loginError').style.display = 'none';
    document.getElementById('signupError').style.display = 'none';
}

function validateEmail(email) {
    const re = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
    return re.test(email);
}

function validateName(name) {
    // Only letters and spaces, at least 2 chars
    const re = /^[A-Za-z\s]{2,}$/;
    return re.test(name);
}

async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const errorEl = document.getElementById('loginError');

    if (!email || !password) {
        errorEl.textContent = 'Please fill in all fields';
        errorEl.style.display = 'block';
        return;
    }

    if (!validateEmail(email)) {
        errorEl.textContent = 'Please enter a valid email address';
        errorEl.style.display = 'block';
        return;
    }

    try {
        const result = await api.login(email, password);

        if (result.ok) {
            appState.currentUser = result.data.user;
            updateUIForLoggedInUser();
            showToast(`Welcome back, ${result.data.user.name}!`, 'success');
            window.location.href = 'diary.html';
        } else {
            document.getElementById('loginError').textContent = result.data.msg || 'Invalid email or password';
            document.getElementById('loginError').style.display = 'block';
        }
    } catch (err) {
        console.error(err);
        document.getElementById('loginError').textContent = 'Server connection error';
        document.getElementById('loginError').style.display = 'block';
    }
}

async function handleSignup(e) {
    e.preventDefault();
    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('signupConfirmPassword').value;
    const errorEl = document.getElementById('signupError');

    if (!name || !email || !password || !confirmPassword) {
        errorEl.textContent = 'Please fill in all fields';
        errorEl.style.display = 'block';
        return;
    }

    if (!validateName(name)) {
        errorEl.textContent = 'Name should only contain letters and be at least 2 characters';
        errorEl.style.display = 'block';
        return;
    }

    if (!validateEmail(email)) {
        errorEl.textContent = 'Please enter a valid email address';
        errorEl.style.display = 'block';
        return;
    }

    if (password.length < 6) {
        errorEl.textContent = 'Password must be at least 6 characters';
        errorEl.style.display = 'block';
        return;
    }

    if (password !== confirmPassword) {
        errorEl.textContent = 'Passwords do not match';
        errorEl.style.display = 'block';
        return;
    }

    try {
        const result = await api.register(name, email, password);

        if (result.ok) {
            appState.currentUser = result.data.user;
            updateUIForLoggedInUser();
            showToast(`Welcome, ${name}!`, 'success');
            window.location.href = 'diary.html';
        } else {
            errorEl.textContent = result.data.msg || 'Registration failed';
            errorEl.style.display = 'block';
        }
    } catch (err) {
        console.error(err);
        errorEl.textContent = 'Server connection error';
        errorEl.style.display = 'block';
    }
}

function togglePasswordVisibility(inputId, iconId) {
    const input = document.getElementById(inputId);
    const icon = document.getElementById(iconId);
    if (input.type === 'password') {
        input.type = 'text';
        icon.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-eye-off"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>';
    } else {
        input.type = 'password';
        icon.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-eye"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>';
    }
}

window.toggleAuthForm = toggleAuthForm;
window.handleLogin = handleLogin;
window.handleSignup = handleSignup;
window.togglePasswordVisibility = togglePasswordVisibility;
