const DEFAULT_DATA = {
  users: [
    { id: 1, username: 'admin', password: 'admin123', fullName: 'Admin Manager', email: 'admin@mitsgwalior.in', role: 'ROLE_ADMIN' },
    { id: 2, username: 'devesh', password: '1234', fullName: 'Devesh Sharma', email: 'devesh@mitsgwalior.in', role: 'ROLE_EMPLOYEE' },
    { id: 3, username: 'pranshu', password: '1234', fullName: 'Pranshu Patel', email: 'pranshu@mitsgwalior.in', role: 'ROLE_EMPLOYEE' },
    { id: 4, username: 'abhishek', password: '1234', fullName: 'Abhishek Verma', email: 'abhishek@mitsgwalior.in', role: 'ROLE_EMPLOYEE' }
  ],
  balances: {
    devesh: { casualTotal: 10, casualUsed: 2, sickTotal: 8, sickUsed: 1, annualTotal: 15, annualUsed: 0 },
    pranshu: { casualTotal: 10, casualUsed: 3, sickTotal: 8, sickUsed: 2, annualTotal: 15, annualUsed: 4 },
    abhishek: { casualTotal: 10, casualUsed: 0, sickTotal: 8, sickUsed: 0, annualTotal: 15, annualUsed: 0 }
  },
  leaveRequests: [
    { id: 9, username: 'devesh', leaveType: 'CASUAL', startDate: '2026-04-28', endDate: '2026-04-29', totalDays: 2, reason: 'Wedding in home', status: 'APPROVED', remarks: 'Enjoy!' },
    { id: 10, username: 'pranshu', leaveType: 'ANNUAL', startDate: '2026-05-04', endDate: '2026-05-07', totalDays: 4, reason: 'Picnic jana hai', status: 'REJECTED', remarks: 'Not now, too much work...' },
    { id: 11, username: 'pranshu', leaveType: 'CASUAL', startDate: '2026-05-19', endDate: '2026-05-22', totalDays: 4, reason: 'Travelling', status: 'REJECTED', remarks: 'Not now!' },
    { id: 12, username: 'devesh', leaveType: 'SICK', startDate: '2026-04-22', endDate: '2026-04-23', totalDays: 2, reason: 'Fever', status: 'REJECTED', remarks: 'Not now' },
    { id: 13, username: 'devesh', leaveType: 'SICK', startDate: '2026-04-24', endDate: '2026-04-24', totalDays: 1, reason: 'Fever', status: 'APPROVED', remarks: 'ok take care' },
    { id: 14, username: 'devesh', leaveType: 'CASUAL', startDate: '2026-04-29', endDate: '2026-04-30', totalDays: 2, reason: 'Marriage at home', status: 'PENDING', remarks: '-' }
  ]
};

function safeGetStorage(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}

function safeSetStorage(key, val) {
  try { localStorage.setItem(key, val); } catch (e) {}
}

function getAppState() {
  const saved = safeGetStorage('lms_app_state_v1');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      return {
        users: parsed.users || structuredClone(DEFAULT_DATA.users),
        balances: parsed.balances || structuredClone(DEFAULT_DATA.balances),
        leaveRequests: parsed.leaveRequests || structuredClone(DEFAULT_DATA.leaveRequests)
      };
    } catch (e) {}
  }
  const initial = structuredClone(DEFAULT_DATA);
  saveAppState(initial);
  return initial;
}

function saveAppState(appState) {
  safeSetStorage('lms_app_state_v1', JSON.stringify(appState));
}

function getCurrentUser() {
  const raw = safeGetStorage('lms_current_user');
  if (!raw) return null;
  try { return JSON.parse(raw); } catch (e) { return null; }
}

function setCurrentUser(user) {
  safeSetStorage('lms_current_user', user ? JSON.stringify(user) : '');
}

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[m]);
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const colors = {
    success: 'bg-emerald-600 text-white',
    error: 'bg-rose-600 text-white',
    info: 'bg-slate-800 dark:bg-slate-700 text-white'
  };
  const el = document.createElement('div');
  el.className = `pointer-events-auto px-4 py-3 rounded-xl shadow-lg text-sm font-medium flex items-center justify-between gap-3 fade-in ${colors[type] || colors.info}`;
  el.innerHTML = `<span>${escapeHtml(message)}</span>`;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s';
    setTimeout(() => el.remove(), 250);
  }, 3000);
}

function applyDarkMode(onDarkChange) {
  const isDark = safeGetStorage('lms_dark') === 'true';
  document.documentElement.classList.toggle('dark', isDark);
  document.querySelectorAll('.dark-icon').forEach(el => {
    el.textContent = isDark ? '☀️' : '🌙';
  });
  if (typeof onDarkChange === 'function') onDarkChange(isDark);
}

function initDarkToggle(btnId, onDarkChange) {
  applyDarkMode(onDarkChange);
  const btn = document.getElementById(btnId);
  if (btn) {
    btn.addEventListener('click', () => {
      const next = !(safeGetStorage('lms_dark') === 'true');
      safeSetStorage('lms_dark', String(next));
      applyDarkMode(onDarkChange);
    });
  }
}

function statusBadge(status) {
  const map = {
    APPROVED: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
    REJECTED: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
    PENDING: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
  };
  return `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${map[status] || ''}">${escapeHtml(status)}</span>`;
}

function calcDays(startStr, endStr) {
  if (!startStr || !endStr) return 0;
  const s = new Date(startStr + 'T00:00:00');
  const e = new Date(endStr + 'T00:00:00');
  return Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1;
}

function logout() {
  setCurrentUser(null);
  window.location.href = 'login.html';
}
