(function (global) {
  const VERSION = "v3";
  const ARCHIVE_KEY = `tridor.games.${VERSION}`;
  const SESSION_KEY = `tridor.session.${VERSION}`;
  const LAST_SETUP_KEY = `tridor.lastSetup.${VERSION}`;

  function newId() {
    return Date.now() + "-" + Math.random().toString(16).slice(2);
  }

  function readJson(key) {
    try {
      const raw = global.localStorage.getItem(key);
      if (raw === null || raw === "") return { ok: true, value: null };
      return { ok: true, value: JSON.parse(raw) };
    } catch {
      return { ok: false, value: null };
    }
  }

  function writeJson(key, value) {
    try {
      if (value === null) global.localStorage.removeItem(key);
      else global.localStorage.setItem(key, JSON.stringify(value));
      return { ok: true };
    } catch {
      return { ok: false };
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
        typeof session.live === "boolean" &&
        (!session.live || session.k === session.record.actions.length)
    );
  }

  function isLastSetupShape(settings) {
    return Boolean(
      settings &&
        typeof settings === "object" &&
        typeof settings.variant === "string" &&
        Number.isInteger(settings.n) &&
        Number.isInteger(settings.b) &&
        typeof settings.chainJumps === "boolean" &&
        Array.isArray(settings.players) &&
        settings.players.every(player => player && typeof player.seat === "string" && Number.isInteger(player.color))
    );
  }

  function newestFirst(records) {
    return records.slice().sort((a, b) => b.savedAt - a.savedAt);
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
    const { value } = readJson(SESSION_KEY);
    return isSessionShape(value) ? value : null;
  }

  function saveSession(session) {
    if (session !== null && !isSessionShape(session)) return { ok: false };
    return writeJson(SESSION_KEY, session);
  }

  function lastSetupsFrom(value) {
    const byCount = {};
    if (value && typeof value === "object" && value.byCount && typeof value.byCount === "object") {
      for (const count of [2, 3, 4]) {
        const settings = value.byCount[count];
        if (isLastSetupShape(settings) && settings.players.length === count) byCount[count] = settings;
      }
    }
    return {
      lastCount: byCount[value?.lastCount] ? value.lastCount : null,
      byCount,
    };
  }

  function loadLastSetups() {
    return lastSetupsFrom(readJson(LAST_SETUP_KEY).value);
  }

  function loadLastSetup(count) {
    return loadLastSetups().byCount[count] || null;
  }

  function loadLastCount() {
    return loadLastSetups().lastCount;
  }

  function saveLastSetup(settings) {
    if (!isLastSetupShape(settings) || ![2, 3, 4].includes(settings.players.length)) return { ok: false };
    const current = loadLastSetups();
    current.byCount[settings.players.length] = settings;
    current.lastCount = settings.players.length;
    return writeJson(LAST_SETUP_KEY, current);
  }

  function upsertGame(records, record) {
    return newestFirst([...removeGame(records, record.id), record]);
  }

  function removeGame(records, id) {
    return records.filter(item => item.id !== id);
  }

  function mergeGames(records, incoming, current) {
    const seen = new Set(records.map(item => item.savedAt));
    const ids = new Set(records.map(item => item.id));
    if (current) {
      seen.add(current.savedAt);
      ids.add(current.id);
    }
    const added = [];
    for (const item of incoming) {
      if (!isRecordShape(item) || seen.has(item.savedAt)) continue;
      let id = item.id;
      while (ids.has(id)) id = newId();
      ids.add(id);
      seen.add(item.savedAt);
      added.push(id === item.id ? item : { ...item, id });
    }
    return { records: newestFirst(added.concat(records)), added };
  }

  global.TridorStore = {
    newId, isRecordShape, loadArchive, saveArchive, loadSession, saveSession,
    loadLastSetup, loadLastCount, saveLastSetup, upsertGame, removeGame, mergeGames,
  };
})(window);
