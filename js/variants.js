(function (global) {
  const colors = [
    { name: "Rot", adjective: "Roter", color: "#c44536", goalFill: "#efd2cb" },
    { name: "Gelb", adjective: "Gelber", color: "#c4922a", goalFill: "#efe0b8" },
    { name: "Blau", adjective: "Blauer", color: "#2a6f7f", goalFill: "#cfe0e3" },
    { name: "Grün", adjective: "Grüner", color: "#50912c", goalFill: "#d7eac4" },
  ];
  const seatNames = { top: "oben", right: "rechts", bottom: "unten", left: "links" };
  const common = { n: 9, nMin: 3, bMin: 0, bMax: 100 };
  const triangle = {
    ...common, variant: "triangle", nMax: 12, nStep: 1, b: 10,
    seats: ["top", "right", "left"], palette: [2, 1, 0],
  };
  const square = {
    ...common, variant: "square", nMax: 11, nStep: 2,
    seats: ["top", "right", "bottom", "left"], palette: [2, 1, 0, 3],
  };
  const configurations = new Map([
    [2, { ...square, b: 20 / 2 }],
    [3, triangle],
    [4, { ...square, b: 20 / 4 }],
  ]);

  function config(count) {
    return configurations.get(count);
  }

  function supportsChainJumps(count) {
    return count > 2;
  }

  function playersFor(count, firstSeat, preferred = []) {
    const { seats, palette } = config(count);
    const start = Math.max(0, seats.indexOf(firstSeat));
    // Reserve valid choices before filling gaps; a replacement must not displace a later player.
    const available = new Set(palette);
    const reserved = preferred.slice(0, count).map(color => available.delete(color) ? color : null);
    const replacements = available.values();
    return Array.from({ length: count }, (_, i) => {
      const seat = seats[(start + i * seats.length / count) % seats.length];
      return { seat, color: reserved[i] ?? replacements.next().value };
    });
  }

  function settingsError(settings) {
    const { variant, players, n, b, chainJumps } = settings || {};
    const rules = Array.isArray(players) && config(players.length);
    if (!rules || rules.variant !== variant) return "Ungültige Besetzung für diese Brettform.";
    if (typeof chainJumps !== "boolean" || (chainJumps && !supportsChainJumps(players.length))) {
      return "Ungültige Einstellung für Kettensprünge.";
    }
    if (!Number.isInteger(n) || n < rules.nMin || n > rules.nMax || (n - rules.nMin) % rules.nStep) {
      const kind = rules.nStep === 2 ? "ungerade" : "ganze";
      return `N muss eine ${kind} Zahl von ${rules.nMin} bis ${rules.nMax} sein.`;
    }
    if (!Number.isInteger(b) || b < rules.bMin || b > rules.bMax) {
      return `B muss eine ganze Zahl von ${rules.bMin} bis ${rules.bMax} sein.`;
    }
    const expected = playersFor(players.length, players[0]?.seat, players.map(p => p?.color));
    if (!expected.every((p, i) => p.seat === players[i]?.seat && p.color === players[i]?.color)) {
      return "Farben und Positionen müssen eindeutig sein und der Zugreihenfolge entsprechen.";
    }
    return null;
  }

  global.TridorVariants = {
    counts: [...configurations.keys()], colors, seatNames, config, playersFor, supportsChainJumps, settingsError,
  };
})(window);
