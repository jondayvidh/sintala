(function () {
'use strict';
const form = document.getElementById('loginForm');
const roleInputs = Array.from(document.querySelectorAll('input[name="role"]'));
const role = {
  get value() { const checked = roleInputs.find(input => input.checked); return checked ? checked.value : 'student'; },
  addEventListener: (type, listener) => roleInputs.forEach(input => input.addEventListener(type, listener))
};
const username = document.getElementById('username');
const password = document.getElementById('password');
const message = document.getElementById('loginMessage');
role.addEventListener('change', () => { username.value = role.value === 'teacher' ? 'teacher' : 'student'; message.textContent = ''; });
document.getElementById('togglePassword').addEventListener('click', event => {
  const visible = password.type === 'password';
  password.type = visible ? 'text' : 'password';
  event.currentTarget.textContent = visible ? 'Hide' : 'Show';
  event.currentTarget.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
});
form.addEventListener('submit', event => {
  event.preventDefault();
  const selectedRole = role.value;
  const expectedUsername = selectedRole === 'teacher' ? 'teacher' : 'student';
  let expectedPassword = 'demo123';
  try { expectedPassword = localStorage.getItem(`sintala-password-${selectedRole}`) || 'demo123'; } catch (_) {}
  if (username.value.trim().toLowerCase() !== expectedUsername || password.value !== expectedPassword) {
    message.className = 'msg error-text';
    message.textContent = 'The username or password is incorrect. Use the demonstration credentials shown below.';
    password.focus();
    return;
  }
  const session = { sintalaRole: selectedRole, sintalaUser: selectedRole === 'teacher' ? 'TCH-0001' : 'STU-2023-00123' };
  let sessionSaved = false;
  try {
    sessionStorage.setItem('sintalaRole', session.sintalaRole);
    sessionStorage.setItem('sintalaUser', session.sintalaUser);
    sessionSaved = true;
  } catch (error) { console.warn('Session storage is unavailable; using a local demo-session fallback.', error); }
  if (!sessionSaved) {
    try { localStorage.setItem('sintala-fallback-session', JSON.stringify(session)); }
    catch (error) {
      message.className = 'msg error-text';
      message.textContent = 'Browser storage is blocked, so a session cannot be started. Enable browser storage and try again.';
      return;
    }
  } else { try { localStorage.removeItem('sintala-fallback-session'); } catch (_) {} }
  window.location.href = 'index.html';
});
})();
