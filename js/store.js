(function (global) {
  const ARCHIVE_KEY = "tridor.games.v2";
  const SESSION_KEY = "tridor.session.v2";

  function readJson(key) {
    try {
      const raw = global.localStorage.getItem(key);
      if (raw === null || raw === "") return { ok: true, value: null };
      return { ok: true, value: JSON.parse(raw) };
    } catch (error) {
      return { ok: false, value: null, error: error };
    }
  }

  function writeJson(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error };
    }
  }

  function isRecordShape(record) {
    return Boolean(
      record &&
        typeof record === "object" &&
        typeof record.id === "string" &&
        /^[a-zA-Z0-9_-]{1,128}$/.test(record.id) &&
        Number.isFinite(record.savedAt) && Number.isFinite(new Date(record.savedAt).getTime()) &&
        record.startSnapshot &&
        typeof record.startSnapshot === "object" &&
        Array.isArray(record.actions)
    );
  }

  function isSessionShape(session) {
    return Boolean(
      session &&
        typeof session === "object" &&
        isRecordShape(session.record) &&
        Number.isInteger(session.k) &&
        session.k >= 0 && session.k <= session.record.actions.length &&
        typeof session.live === "boolean"
    );
  }

  function newestFirst(records) {
    return records.slice().sort(function (a, b) {
      return b.savedAt - a.savedAt;
    });
  }

  function loadArchive() {
    const parsed = readJson(ARCHIVE_KEY);
    if (!parsed.ok) return { ok: false, records: [], storedCount: 0 };
    if (parsed.value === null) return { ok: true, records: [], storedCount: 0 };
    if (!Array.isArray(parsed.value)) return { ok: false, records: [], storedCount: 0 };
    return {
      ok: true,
      records: newestFirst(parsed.value.filter(isRecordShape)),
      storedCount: parsed.value.length,
    };
  }

  function saveArchive(records) {
    return writeJson(ARCHIVE_KEY, records);
  }

  function loadSession() {
    const parsed = readJson(SESSION_KEY);
    if (parsed.value === null && parsed.ok) return null;
    if (!parsed.ok || !isSessionShape(parsed.value)) {
      saveSession(null);
      return null;
    }
    return parsed.value;
  }

  function saveSession(session) {
    if (session === null) {
      try {
        global.localStorage.removeItem(SESSION_KEY);
        return { ok: true };
      } catch (error) {
        return { ok: false, error: error };
      }
    }
    if (!isSessionShape(session)) return { ok: false };
    return writeJson(SESSION_KEY, session);
  }

  function upsertGame(records, record) {
    const next = records.filter(function (item) {
      return item.id !== record.id;
    });
    next.push(record);
    return newestFirst(next);
  }

  function removeGame(records, id) {
    return records.filter(function (item) {
      return item.id !== id;
    });
  }

  function mergeGames(records, incoming) {
    const seen = new Set(records.map(item => item.savedAt));
    const added = [];
    incoming.forEach(function (item) {
      if (!isRecordShape(item) || seen.has(item.savedAt)) return;
      seen.add(item.savedAt);
      added.push(item);
    });
    return {
      records: newestFirst(added.concat(records)),
      added: added,
    };
  }

  global.TridorStore = {
    isRecordShape: isRecordShape,
    loadArchive: loadArchive,
    saveArchive: saveArchive,
    loadSession: loadSession,
    saveSession: saveSession,
    upsertGame: upsertGame,
    removeGame: removeGame,
    mergeGames: mergeGames,
  };
})(window);
