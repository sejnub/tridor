const assert = require("node:assert/strict");
const test = require("node:test");
global.window = global;
require("../js/variants.js");
require("../js/board.js");
require("../js/game.js");
require("../js/store.js");

function create(count, n = 3, b = TridorVariants.config(count).b, chainJumps = false) {
  const { variant } = TridorVariants.config(count);
  return TridorGame.create({ variant, players: TridorVariants.playersFor(count, "top"), n, b, chainJumps });
}

test("Dreieck: jeder Stand mit Barrikade, Sprüngen und Weiterspielen", () => {
  const game = create(3, 3, 1, true);
  const actions = [{ type: "barricade", placement: "1,1|2,0" },
    ...[4, 3, 7, 2, 0, 5, 4, 3, 0].map(cellId => ({ type: "move", cellId })),
    { type: "continue" },
    ...[6, 5, 7, 6].map(cellId => ({ type: "move", cellId })),
  ].map((action, i) => ({ ...action, playedAt: 1000 + i }));
  const record = { startSnapshot: game.snapshot(), actions };
  const positions = [
    "820", "820", "840", "843", "743", "723", "720", "520", "540", "543",
    "043", "043", "063", "065", "075", "076",
  ];
  const turns = "0120120120012122";
  for (let k = 0; k <= actions.length; k++) {
    const stand = TridorGame.gameAt(record, k);
    assert.ok(stand, `Stand ${k}`);
    assert.equal(stand.positions.join(""), positions[k]);
    assert.equal(stand.current, Number(turns[k]));
    assert.deepEqual(stand.players.map((_, p) => stand.remaining(p)), [k ? 0 : 1, 1, 1]);
    assert.deepEqual(stand.players.map((_, p) => stand.placeOf(p)),
      k < 10 ? [null, null, null] : k < 15 ? [1, null, null] : [1, 3, 2]);
  }
});

test("Farbwechsel und kleinere Besetzung erhalten alle weiterhin gültigen Farben", () => {
  const assigned = (count, preferred) =>
    TridorVariants.playersFor(count, "top", preferred).map(player => player.color);
  assert.deepEqual(assigned(4, [1, 1, 2, 0]), [1, 3, 2, 0]);
  assert.deepEqual(assigned(3, [3, 2, 0, 1]), [1, 2, 0]);
  assert.deepEqual(assigned(2, [1, 1, 2, 0]), [1, 2]);
});

test("Alle Besetzungen: Grenzen, Positionen, Farben und veränderter Vorrat", () => {
  for (const count of [2, 3, 4]) {
    const rules = TridorVariants.config(count);
    assert.equal(rules.b, count === 4 ? 5 : 10);
    for (const first of rules.seats) {
      const players = TridorVariants.playersFor(count, first, [0, 0, 1, 3]);
      assert.equal(players[0].seat, first);
      assert.equal(new Set(players.map(p => p.color)).size, count);
      for (let n = 2; n <= 13; n++) {
        const options = { variant: rules.variant, players, n, b: 0 };
        if (n < 3 || n > 12 || (count !== 3 && !(n % 2))) {
          assert.throws(() => TridorGame.create(options));
          continue;
        }
        const game = TridorGame.create(options);
        assert.equal(game.chainJumps, false);
        assert.equal(game.board.cells.length, n * n);
        assert.equal(game.board.placements.size, count === 3 ? 3 * n * (n - 1) / 2 : 2 * (n - 1) ** 2);
        assert.equal(new Set(game.positions).size, count);
        assert.equal(game.hasLegalBarricade(0), false);
        for (const goals of game.board.goals) assert.equal(goals.size, n);
        assert.deepEqual(TridorGame.fromSnapshot(game.snapshot()).snapshot(), game.snapshot());
      }
    }
  }
});

test("Quadrat: beide Übergänge als eine Barrikade, Überlappung und Kreuzung", () => {
  for (const count of [2, 4]) {
    const game = create(count, 5);
    const record = { startSnapshot: game.snapshot(), actions: [
      { type: "barricade", placement: "h:1,1", playedAt: 1 },
      { type: "barricade", placement: "v:3,2", playedAt: 2 },
    ] };
    for (let k = 2; k >= 0; k--) {
      const state = TridorGame.gameAt(record, k);
      assert.equal(state.blocked.size, 2 * k);
      assert.equal(state.remaining(0), game.b - Number(k > 0));
      assert.equal(state.remaining(1), game.b - Number(k > 1));
      assert.deepEqual(TridorGame.fromSnapshot(state.snapshot()).snapshot(), state.snapshot());
    }
    assert.ok(game.applyDecision(record.actions[0]));
    const before = game.snapshot();
    for (const placement of ["h:0,1", "h:1,1", "h:2,1", "v:1,1"]) {
      assert.equal(game.applyDecision({ type: "barricade", placement }), false);
      assert.deepEqual(game.snapshot(), before);
    }
    assert.ok(game.applyDecision({ type: "barricade", placement: "h:3,1" }));
  }
});

test("Tridor-Sprung: seitliche Landung auch bei freiem Feld dahinter, standardmäßig keine Kette", () => {
  const game = create(4, 5);
  game.positions = [17, 12, 11, 5];
  assert.deepEqual(game.legalMoves(0).sort((a, b) => a - b), [7, 13, 16, 18, 22]);
  game.positions = [7, 2, 11, 5];
  assert.ok(game.legalMoves(0).includes(1));
  assert.ok(game.legalMoves(0).includes(3));
});

test("Kettensprünge sind optional, zählen als ein Zug und bleiben bei der Wiedergabe erhalten", () => {
  for (const { n, positions, single, chain } of [
    { n: 3, positions: [8, 7, 5], single: 6, chain: [3] },
    { n: 5, positions: [22, 17, 12, 7], single: 16, chain: [11, 2] },
  ]) {
    const count = positions.length;
    for (const enabled of [false, true]) {
      const game = create(count, n, 1, enabled);
      game.positions = positions.slice();
      const startSnapshot = game.snapshot();
      assert.equal(startSnapshot.chainJumps, enabled);
      assert.ok(game.legalMoves(0).includes(single));
      assert.ok(!game.legalMoves(0).some(cell => positions.includes(cell)));
      for (const cellId of chain) {
        const actions = [{ type: "move", cellId, playedAt: 1 }];
        const replay = TridorGame.gameAt({ startSnapshot, actions }, 1);
        if (!enabled) {
          assert.equal(replay, null);
          assert.equal(game.applyDecision(actions[0]), false);
          continue;
        }
        assert.deepEqual(replay.positions, [cellId, ...positions.slice(1)]);
        assert.equal(replay.current, cellId === 2 ? 0 : 1);
        assert.deepEqual(replay.finishOrder, cellId === 2 ? [0] : []);
        const fork = TridorGame.fromSnapshot(replay.snapshot());
        assert.equal(fork.chainJumps, true);
        assert.deepEqual(fork.snapshot(), replay.snapshot());
        assert.deepEqual(TridorGame.gameAt({ startSnapshot, actions }, 0).snapshot(), startSnapshot);
      }
    }
  }
});

test("Eine Barrikade zwischen zwei Figuren unterbricht die Kette, nicht den einfachen Sprung", () => {
  const game = create(4, 5, 1, true);
  game.positions = [22, 17, 12, 7];
  assert.ok(game.place("h:2,3", 1));
  assert.deepEqual(game.legalMoves(0).sort((a, b) => a - b), [16, 18, 21, 23]);
});

test("Gespeicherte Partien erfordern eine eindeutige Kettensprungregel", () => {
  for (const count of [2, 3, 4]) {
    const snapshot = create(count).snapshot();
    delete snapshot.chainJumps;
    assert.equal(TridorGame.fromSnapshot(snapshot), null);
    for (const chainJumps of [null, 0, 1, "false", "true"]) {
      assert.equal(TridorGame.fromSnapshot({ ...snapshot, chainJumps }), null);
    }
  }
  assert.throws(() => create(2, 5, 1, true), /Kettensprünge/);
});

test("Eine Kette darf abbiegen, aber weder eine Lücke noch eine gesperrte Landekante überqueren", () => {
  const game = create(4, 5, 1, true);
  game.positions = [22, 17, 12, 11];
  assert.ok(game.legalMoves(0).includes(10));
  assert.ok(game.place("v:1,2", 1));
  assert.ok(!game.legalMoves(0).includes(10));
  assert.ok(game.legalMoves(0).includes(6));
  game.positions = [22, 17, 7, 6];
  assert.ok(game.legalMoves(0).includes(12));
  assert.ok(!game.legalMoves(0).includes(2));
});

test("Zweierspiel endet ohne Fortsetzung; im Viererspiel zwei unabhängige Entscheidungen", () => {
  const duel = create(2);
  assert.ok(duel.applyDecision({ type: "move", cellId: 4 }));
  assert.ok(duel.applyDecision({ type: "move", cellId: 7 }));
  assert.deepEqual(duel.ranking, [1, 0]);
  assert.equal(duel.awaitingDecision(), false);
  const record = { startSnapshot: create(4).snapshot(), actions: [
    { type: "move", cellId: 4 }, { type: "move", cellId: 2 }, { type: "move", cellId: 7 },
    { type: "continue" }, { type: "move", cellId: 5 }, { type: "continue" }, { type: "move", cellId: 1 },
  ].map((action, playedAt) => ({ ...action, playedAt })) };
  const expected = [[], [], [], [2], [2], [2, 3], [2, 3], [2, 3, 0, 1]];
  for (const [k, ranking] of expected.entries()) {
    const state = TridorGame.gameAt(record, k);
    assert.ok(state, `Stand ${k}`);
    assert.equal(state.canContinue(), k === 3 || k === 5);
    assert.deepEqual(state.ranking, ranking);
    const fork = { startSnapshot: state.snapshot(), actions: record.actions.slice(k) };
    assert.deepEqual(TridorGame.gameAt(fork, fork.actions.length).ranking, expected.at(-1));
  }
});

test("Wegregel prüft beide Übergänge gemeinsam und lässt den Stand bei Ablehnung unverändert", () => {
  const game = create(2, 5);
  for (const placement of ["h:1,1", "v:4,1"]) {
    assert.ok(game.applyDecision({ type: "barricade", placement }));
  }
  const before = game.snapshot();
  const placement = "h:3,1";
  for (const edge of game.board.placements.get(placement).edges) {
    assert.ok(game.allHavePath(new Set([...game.blocked, edge])));
  }
  assert.match(game.placementError(placement, 0), /Weg/);
  assert.equal(game.applyDecision({ type: "barricade", placement }), false);
  assert.deepEqual(game.snapshot(), before);
});

test("Aussetzen überspringt einen blockierten Spieler, ohne den Verlauf zu verlängern", () => {
  const startSnapshot = {
    ...create(4, 5, 1).snapshot(), positions: [20, 22, 2, 21], current: 3,
    barricades: [["h:4,2", 0]],
  };
  const actions = [{ type: "barricade", placement: "h:1,4", playedAt: 123 }];
  const game = TridorGame.gameAt({ startSnapshot, actions }, 1);
  assert.deepEqual(game.passes, [0]);
  assert.equal(game.current, 1);
  assert.deepEqual(TridorGame.fromSnapshot(game.snapshot()).snapshot(), game.snapshot());
  assert.equal(actions.length, 1);
  const withChains = TridorGame.gameAt({ startSnapshot: { ...startSnapshot, chainJumps: true }, actions }, 1);
  assert.deepEqual(withChains.passes, []);
  assert.equal(withChains.current, 0);
  assert.deepEqual(withChains.legalMoves(0).sort((a, b) => a - b), [17, 23]);
});

test("Ungültige Startstände und Entscheidungen werden nicht geladen", () => {
  const startSnapshot = create(2, 5, 1).snapshot();
  const { players } = startSnapshot;
  for (const changes of [
    { variant: undefined }, { variant: "triangle" }, { variant: "unknown" }, { n: 4 },
    { chainJumps: true },
    { positions: [12, 12] }, { players: [players[0], players[0]] }, { players: [null, null] },
    { finishOrder: [0] }, { barricades: [["h:1,1", 2]] },
    { barricades: [["h:1,1", 0], ["h:3,3", 0]] },
    { barricades: [["h:1,1", 0], ["v:1,1", 1]] },
  ]) assert.equal(TridorGame.fromSnapshot({ ...startSnapshot, ...changes }), null);
  for (const action of [null, { type: "move", cellId: 17 }, { type: "continue", playedAt: 1 },
    { type: "move", cellId: 0, playedAt: 1 }, { type: "barricade", placement: "v:0,0", playedAt: 2 }]) {
    assert.equal(TridorGame.gameAt({ startSnapshot, actions: [action] }, 1), null);
  }
});

test("Import schützt die Identität laufender und archivierter Partien", () => {
  const startSnapshot = create(3).snapshot();
  const current = { id: "live", savedAt: 1, startSnapshot, actions: [] };
  const archived = { ...current, id: "saved", savedAt: 2 };
  const incoming = [
    { ...current, id: "duplicate" }, { ...archived, id: "duplicate" },
    { ...current, savedAt: 3 }, { ...archived, savedAt: 4 }, { ...archived, savedAt: 5 },
  ];
  const { records, added } = TridorStore.mergeGames([archived], incoming, current);
  assert.deepEqual(records.map(r => r.savedAt), [5, 4, 3, 2]);
  assert.equal(added.length, 3);
  assert.equal(new Set([current, ...records].map(r => r.id)).size, 5);
  assert.deepEqual(incoming.slice(2).map(r => r.id), ["live", "saved", "saved"]);
});

test("Gemischte Partienliste, Dubletten und Speicherfehler", () => {
  const data = new Map([["tridor.games.v2", "Archiv"], ["tridor.session.v2", "Sitzung"]]);
  global.localStorage = {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key),
  };
  const records = [2, 3, 4].map(count => {
    const game = create(count, 3, 1, count === 4);
    return {
      id: `game-${count}`, savedAt: count, startSnapshot: game.snapshot(),
      actions: [{ type: "move", cellId: game.legalMoves(0)[0], playedAt: 5 }],
    };
  });
  const merged = TridorStore.mergeGames([records[0]], [...records, records[1]]);
  assert.equal(merged.added.length, 2);
  assert.ok(TridorStore.saveArchive(merged.records).ok);
  const session = { record: records[0], k: 1, live: true };
  assert.ok(TridorStore.saveSession(session).ok);
  assert.equal(TridorStore.saveSession({ ...session, k: 0 }).ok, false);
  assert.deepEqual(TridorStore.loadSession(), session);
  assert.ok(TridorStore.saveSession(null).ok);
  assert.equal(TridorStore.loadSession(), null);
  global.localStorage.setItem = () => { throw new Error("Speicher voll"); };
  assert.equal(TridorStore.saveArchive([]).ok, false);
  const archive = TridorStore.loadArchive().records;
  assert.deepEqual(archive, records.reverse());
  for (const record of archive) assert.ok(TridorGame.gameAt(record, 1));
  assert.equal(data.get("tridor.games.v2"), "Archiv");
  assert.equal(data.get("tridor.session.v2"), "Sitzung");
  delete global.localStorage;
});

test("Letzte Startwahl bleibt unabhängig von Sitzung und Archiv", () => {
  const data = new Map();
  global.localStorage = {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key),
  };
  const four = {
    variant: "square", n: 7, b: 8, chainJumps: true,
    players: TridorVariants.playersFor(4, "left"),
  };
  const two = {
    variant: "square", n: 5, b: 3, chainJumps: false,
    players: TridorVariants.playersFor(2, "top"),
  };
  assert.equal(TridorStore.loadLastSetup(4), null);
  assert.equal(TridorStore.loadLastCount(), null);
  assert.ok(TridorStore.saveLastSetup(four).ok);
  assert.ok(TridorStore.saveLastSetup(two).ok);
  assert.deepEqual(TridorStore.loadLastSetup(4), four);
  assert.deepEqual(TridorStore.loadLastSetup(2), two);
  assert.equal(TridorStore.loadLastSetup(3), null);
  assert.equal(TridorStore.loadLastCount(), 2);
  assert.equal(TridorStore.saveLastSetup({ ...four, players: [] }).ok, false);
  assert.deepEqual(TridorStore.loadLastSetup(4), four);
  data.set("tridor.lastSetup.v3", JSON.stringify(two));
  assert.equal(TridorStore.loadLastSetup(2), null);
  assert.equal(TridorStore.loadLastCount(), null);
  data.set("tridor.lastSetup.v3", JSON.stringify({
    lastCount: 3,
    byCount: { 2: two, 3: { ...four, players: four.players }, 4: four },
  }));
  assert.deepEqual(TridorStore.loadLastSetup(2), two);
  assert.equal(TridorStore.loadLastSetup(3), null);
  assert.deepEqual(TridorStore.loadLastSetup(4), four);
  assert.equal(TridorStore.loadLastCount(), null);
  data.set("tridor.lastSetup.v3", "{");
  assert.equal(TridorStore.loadLastSetup(2), null);
  assert.equal(TridorStore.loadLastCount(), null);
  delete global.localStorage;
});
