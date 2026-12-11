(function (S) {
  'use strict';
  const P = 'sbac:';

  function get(key, def) {
    try {
      const v = localStorage.getItem(P + key);
      return v == null ? def : JSON.parse(v);
    } catch (e) { return def; }
  }
  function set(key, val) {
    let ok = true;
    try { localStorage.setItem(P + key, JSON.stringify(val)); } catch (e) { ok = false; }
    if (store.onSet) { try { store.onSet(key, val); } catch (e) {  } }
    return ok;
  }
  function remove(key) { try { localStorage.removeItem(P + key); } catch (e) {  } }

  const DEFAULT_SETTINGS = { fontSize: 15, wrap: false, autocomplete: true, runMode: 'persist' };

  const store = {
    get, set, remove,

    settings() { return Object.assign({}, DEFAULT_SETTINGS, get('settings', {})); },
    setSettings(patch) { const s = Object.assign(store.settings(), patch); set('settings', s); return s; },

    loadWorkspace() { return get('workspace', null); },
    saveWorkspace(ws) { return set('workspace', ws); },

    saveDb(bytes) {
      if (!bytes) { remove('db'); return true; }
      if (bytes.length > 3.5 * 1024 * 1024) return false;
      return set('db', S.util.bytesToB64(bytes));
    },
    loadDb() {
      const b = get('db', null);
      if (!b) return null;
      try { return S.util.b64ToBytes(b); } catch (e) { return null; }
    },

    projects() { return get('projects', []); },
    saveProject(p) {
      const list = store.projects();
      const i = list.findIndex((x) => x.id === p.id);
      p.savedAt = Date.now();
      if (i >= 0) list[i] = p; else list.unshift(p);
      set('projects', list);
      return p;
    },
    deleteProject(id) { set('projects', store.projects().filter((p) => p.id !== id)); },

    progress() { return Object.assign({ lessons: {}, exercises: {} }, get('progress', {})); },
    markLesson(id, done) {
      const p = store.progress();
      if (done === false) delete p.lessons[id]; else p.lessons[id] = Date.now();
      set('progress', p);
    },
    exerciseState(id) { return store.progress().exercises[id] || {}; },
    saveExercise(id, patch) {
      const p = store.progress();
      p.exercises[id] = Object.assign({}, p.exercises[id] || {}, patch);
      set('progress', p);
    },
    resetProgress() { remove('progress'); },

    history() { return get('history', []); },
    addHistory(entry) {
      const list = store.history();
      list.unshift(entry);
      set('history', list.slice(0, 40));
    },
    clearHistory() { remove('history'); },
  };

  S.store = store;
})(window.SBAC);
