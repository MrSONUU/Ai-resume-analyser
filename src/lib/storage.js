const USERS_KEY = "resume-analyzer.users";
const CURRENT_USER_KEY = "resume-analyzer.current-user";
const DASHBOARD_PREFIX = "resume-analyzer.dashboard";
const AUTH_TOKEN_KEY = "resume-analyzer.auth-token";

function isBrowser() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadUsers(fallbackUsers = []) {
  if (!isBrowser()) {
    return fallbackUsers;
  }

  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    if (!raw) {
      return fallbackUsers;
    }

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallbackUsers;
  } catch {
    return fallbackUsers;
  }
}

export function saveUsers(users) {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function loadCurrentUser() {
  if (!isBrowser()) {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(CURRENT_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveCurrentUser(user) {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}

export function clearCurrentUser() {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.removeItem(CURRENT_USER_KEY);
}

export function loadAuthToken() {
  if (!isBrowser()) {
    return "";
  }

  return window.localStorage.getItem(AUTH_TOKEN_KEY) || "";
}

export function saveAuthToken(token) {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.setItem(AUTH_TOKEN_KEY, token);
}

export function clearAuthToken() {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.removeItem(AUTH_TOKEN_KEY);
}

function getDashboardKey(email) {
  return `${DASHBOARD_PREFIX}.${email.toLowerCase()}`;
}

export function loadDashboardState(email, fallbackState) {
  if (!isBrowser() || !email) {
    return fallbackState;
  }

  try {
    const raw = window.localStorage.getItem(getDashboardKey(email));
    if (!raw) {
      return fallbackState;
    }

    const parsed = JSON.parse(raw);
    return {
      ...fallbackState,
      ...parsed,
    };
  } catch {
    return fallbackState;
  }
}

export function saveDashboardState(email, state) {
  if (!isBrowser() || !email) {
    return;
  }

  window.localStorage.setItem(getDashboardKey(email), JSON.stringify(state));
}
