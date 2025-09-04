// src/services/storage.js
// Adapter de persistência: usa localStorage quando disponível,
// senão cai para memória (Map) — útil em dev / SSR.

const mem = new Map();

function hasLocalStorage() {
  try {
    if (typeof window === 'undefined') return false;
    const k = '__probe__';
    window.localStorage.setItem(k, '1');
    window.localStorage.removeItem(k);
    return true;
  } catch {
    return false;
  }
}

const useLS = hasLocalStorage();

export function getJSON(key, defVal = null) {
  try {
    if (useLS) {
      const raw = window.localStorage.getItem(key);
      return raw == null ? defVal : JSON.parse(raw);
    } else {
      return mem.has(key) ? mem.get(key) : defVal;
    }
  } catch {
    return defVal;
  }
}

export function setJSON(key, val) {
  try {
    if (useLS) {
      window.localStorage.setItem(key, JSON.stringify(val));
    } else {
      mem.set(key, val);
    }
  } catch {
    // fail silent
  }
}

export function remove(key) {
  try {
    if (useLS) {
      window.localStorage.removeItem(key);
    } else {
      mem.delete(key);
    }
  } catch {
    // noop
  }
}

export function clearNamespace(prefix) {
  try {
    if (useLS) {
      const keys = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith(prefix)) keys.push(k);
      }
      keys.forEach(k => window.localStorage.removeItem(k));
    } else {
      for (const k of mem.keys()) {
        if (String(k).startsWith(prefix)) mem.delete(k);
      }
    }
  } catch {
    // noop
  }
}
