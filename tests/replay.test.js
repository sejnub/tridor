const assert = require("node:assert/strict");
const test = require("node:test");
global.window = global;
require("../js/variants.js");
require("../js/board.js");
require("../js/game.js");
require("../js/store.js");

function create(count, n = 3, b = TridorVariants.config(count).b) {
  const { variant } = TridorVariants.config(count);
  return TridorGame.create({ variant, players: TridorVariants.playersFor(count, "top"), n, b });
}

test("Dreieck: jeder Stand mit Barrikade, Sprüngen und Weiterspielen", () => {
  const game = create(3, 3, 1);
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

test("Tridor-Sprung: seitliche Landung auch bei freiem Feld dahinter, keine Kette im Quadrat", () => {
  const game = create(4, 5);
  game.positions = [17, 12, 11, 5];
  assert.deepEqual(game.legalMoves(0).sort((a, b) => a - b), [7, 13, 16, 18, 22]);
  game.positions = [7, 2, 11, 5];
  assert.ok(game.legalMoves(0).includes(1));
  assert.ok(game.legalMoves(0).includes(3));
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
});

test("Ungültige Startstände und Entscheidungen werden nicht geladen", () => {
  const startSnapshot = create(2, 5, 1).snapshot();
  const { players } = startSnapshot;
  for (const changes of [
    { variant: undefined }, { variant: "triangle" }, { variant: "unknown" }, { n: 4 },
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

test("Gemischte Partienliste, Dubletten und Speicherfehler", () => {
  const data = new Map([["tridor.games", "unverändert"]]);
  global.localStorage = {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key),
  };
  const records = [2, 3, 4].map(count => {
    const game = create(count);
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
  assert.deepEqual(TridorStore.loadSession(), session);
  global.localStorage.setItem = () => { throw new Error("Speicher voll"); };
  assert.equal(TridorStore.saveArchive([]).ok, false);
  const archive = TridorStore.loadArchive().records;
  assert.deepEqual(archive, records.reverse());
  for (const record of archive) assert.ok(TridorGame.gameAt(record, 1));
  assert.equal(data.get("tridor.games"), "unverändert");
  delete global.localStorage;
});
