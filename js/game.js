(function (global) {
  const PLAYERS = [
    { seat: "links", goal: "rechten Seite", goalLabel: "rechte Seite", goalSide: "right" },
    { seat: "rechts", goal: "linken Seite", goalLabel: "linke Seite", goalSide: "left" },
    { seat: "oben", goal: "unteren Seite", goalLabel: "untere Seite", goalSide: "bottom" },
  ];
  const COLORS = [
    { name: "Rot", adjective: "Roter", color: "#c44536", goalFill: "#efd2cb" },
    { name: "Gelb", adjective: "Gelber", color: "#c4922a", goalFill: "#efe0b8" },
    { name: "Blau", adjective: "Blauer", color: "#2a6f7f", goalFill: "#cfe0e3" },
  ];
  const NEXT = [2, 0, 1];
  const DEFAULTS = {
    n: 9,
    b: 10,
    first: 2,
    firstColor: 2,
    secondColor: 1,
  };
  const LIMITS = {
    nMin: 3,
    nMax: 12,
    bMin: 0,
    bMax: 100,
  };

  function isIndex(value, list) {
    return Number.isInteger(value) && value >= 0 && value < list.length;
  }

  function remainingColor(firstColor, secondColor) {
    return COLORS.findIndex(function (_color, index) {
      return index !== firstColor && index !== secondColor;
    });
  }

  function otherColors(color) {
    return COLORS.map(function (_item, index) {
      return index;
    }).filter(function (index) {
      return index !== color;
    });
  }

  function setting(options, key) {
    return options[key] !== undefined ? options[key] : DEFAULTS[key];
  }

  function settingsError(options) {
    const settings = options || {};
    const n = setting(settings, "n");
    const b = setting(settings, "b");
    const first = setting(settings, "first");
    const firstColor = setting(settings, "firstColor");
    const secondColor = setting(settings, "secondColor");

    if (!Number.isInteger(n) || n < LIMITS.nMin || n > LIMITS.nMax) {
      return "N muss eine ganze Zahl von " + LIMITS.nMin + " bis " + LIMITS.nMax + " sein.";
    }
    if (!Number.isInteger(b) || b < LIMITS.bMin || b > LIMITS.bMax) {
      return "B muss eine ganze Zahl von " + LIMITS.bMin + " bis " + LIMITS.bMax + " sein.";
    }
    if (!isIndex(first, PLAYERS)) {
      return "Position muss oben, rechts oder links sein.";
    }
    if (!isIndex(firstColor, COLORS) || !isIndex(secondColor, COLORS) || firstColor === secondColor) {
      return "Die Farben von 1. Spieler und 2. Spieler müssen verschieden sein.";
    }
    return null;
  }

  function Game(options) {
    const settings = options || {};
    const error = settingsError(settings);
    if (error) throw new Error(error);

    const n = setting(settings, "n");
    const b = setting(settings, "b");
    const first = setting(settings, "first");
    const firstColor = setting(settings, "firstColor");
    const secondColor = setting(settings, "secondColor");
    const second = NEXT[first];
    const third = NEXT[second];

    this.n = n;
    this.b = b;
    this.board = global.TridorBoard.generateBoard(this.n);
    this.colors = PLAYERS.map(function () {
      return 0;
    });
    this.colors[first] = firstColor;
    this.colors[second] = secondColor;
    this.colors[third] = remainingColor(firstColor, secondColor);
    this.order = [first, second, third];
    this.positions = this.board.starts.slice();
    this.barricadesLeft = PLAYERS.map(function () {
      return b;
    });
    this.blocked = new Set();
    this.barricadeOwner = new Map();
    this.current = first;
    this.finishOrder = [];
    this.places = PLAYERS.map(function () {
      return null;
    });
    this.continuingForSecond = false;
    this.stalemate = false;
    this.lastAction = null;
    this.lastSettle = { passes: [], stalemate: false };
  }

  Game.prototype.firstFinisher = function () {
    return this.finishOrder.length ? this.finishOrder[0] : null;
  };

  Game.prototype.isOver = function () {
    if (this.stalemate) return true;
    if (!this.finishOrder.length) return false;
    if (!this.continuingForSecond) return true;
    return this.finishOrder.length >= 2;
  };

  Game.prototype.canContinueForSecond = function () {
    return this.finishOrder.length === 1 && !this.continuingForSecond && !this.stalemate;
  };

  Game.prototype.continueForSecond = function () {
    if (!this.canContinueForSecond()) return false;
    this.continuingForSecond = true;
    this.lastAction = { type: "continue", player: this.current };
    this.advance();
    return true;
  };

  Game.prototype.awaitingDecision = function () {
    return !this.isOver() || this.canContinueForSecond();
  };

  Game.prototype.isFinished = function (player) {
    return this.places[player] !== null;
  };

  Game.prototype.placeOf = function (player) {
    return this.places[player];
  };

  Game.prototype.unfinishedPlayers = function () {
    return PLAYERS.map(function (_player, index) {
      return index;
    }).filter(function (index) {
      return this.places[index] === null;
    }, this);
  };

  Game.prototype.isInnerEdge = function (edgeKey) {
    return this.board.innerEdgeKeys.has(edgeKey);
  };

  Game.prototype.playerAt = function (cellId) {
    const player = this.positions.indexOf(cellId);
    return player === -1 ? null : player;
  };

  Game.prototype.edgeBetween = function (cellA, cellB) {
    const links = this.board.edgeBetween[cellA];
    return links && links.has(cellB) ? links.get(cellB) : null;
  };

  Game.prototype.isBlocked = function (cellA, cellB, blocked) {
    const key = this.edgeBetween(cellA, cellB);
    if (!key) return true;
    return (blocked || this.blocked).has(key);
  };

  Game.prototype.isGoal = function (player, cellId) {
    return this.board.goals[player].indexOf(cellId) !== -1;
  };

  Game.prototype.playerForGoalSide = function (side) {
    return PLAYERS.findIndex(function (player) {
      return player.goalSide === side;
    });
  };

  Game.prototype.goalPlayersForCell = function (cellId) {
    return PLAYERS.map(function (_player, index) {
      return index;
    }).filter(function (player) {
      return this.isGoal(player, cellId);
    }, this);
  };

  Game.prototype.hasPath = function (player, blocked) {
    const start = this.positions[player];
    if (this.isGoal(player, start)) return true;

    const seen = new Set([start]);
    const queue = [start];
    let index = 0;

    while (index < queue.length) {
      const current = queue[index];
      index += 1;
      const nexts = this.board.neighbors[current];
      for (let i = 0; i < nexts.length; i += 1) {
        const next = nexts[i];
        if (seen.has(next)) continue;
        if (this.isBlocked(current, next, blocked)) continue;
        if (this.isGoal(player, next)) return true;
        seen.add(next);
        queue.push(next);
      }
    }
    return false;
  };

  Game.prototype.allHavePath = function (blocked) {
    return PLAYERS.every(function (_player, index) {
      return this.hasPath(index, blocked);
    }, this);
  };

  Game.prototype.jumpFigures = function (from) {
    const figures = [];
    const seen = new Set();
    const self = this;

    function addIfFigure(cell) {
      if (seen.has(cell) || self.playerAt(cell) === null) return;
      seen.add(cell);
      figures.push(cell);
    }

    this.board.neighbors[from].forEach(function (next) {
      if (self.isBlocked(from, next) || self.playerAt(next) === null) return;
      addIfFigure(next);
      self.board.neighbors[next].forEach(function (far) {
        if (far === from || self.isBlocked(next, far)) return;
        addIfFigure(far);
      });
    });
    return figures;
  };

  Game.prototype.addLandings = function (from, cell, moves) {
    this.board.neighbors[cell].forEach(function (land) {
      if (land === from) return;
      if (this.isBlocked(cell, land)) return;
      if (this.playerAt(land) !== null) return;
      moves.add(land);
    }, this);
  };

  Game.prototype.legalMoves = function (player) {
    if (this.isOver() || this.isFinished(player)) return [];
    const from = this.positions[player];
    const moves = new Set();
    this.addLandings(from, from, moves);
    this.jumpFigures(from).forEach(function (figure) {
      this.addLandings(from, figure, moves);
    }, this);
    return Array.from(moves);
  };

  Game.prototype.canPlaceBarricade = function (edgeKey, player) {
    if (this.isOver() || this.isFinished(player)) return false;
    if (this.barricadesLeft[player] <= 0) return false;
    if (!this.isInnerEdge(edgeKey)) return false;
    if (this.blocked.has(edgeKey)) return false;

    const nextBlocked = new Set(this.blocked);
    nextBlocked.add(edgeKey);
    return this.allHavePath(nextBlocked);
  };

  Game.prototype.legalBarricades = function (player) {
    if (this.isOver() || this.isFinished(player) || this.barricadesLeft[player] <= 0) return [];
    return this.board.innerEdges
      .filter(function (edge) {
        return this.canPlaceBarricade(edge.key, player);
      }, this)
      .map(function (edge) {
        return edge.key;
      });
  };

  Game.prototype.hasLegalBarricade = function (player) {
    if (this.isOver() || this.isFinished(player) || this.barricadesLeft[player] <= 0) return false;
    return this.board.innerEdges.some(function (edge) {
      return this.canPlaceBarricade(edge.key, player);
    }, this);
  };

  Game.prototype.hasLegalAction = function (player) {
    if (this.isOver() || this.isFinished(player)) return false;
    return this.legalMoves(player).length > 0 || this.hasLegalBarricade(player);
  };

  Game.prototype.advance = function () {
    for (let step = 0; step < PLAYERS.length; step += 1) {
      this.current = NEXT[this.current];
      if (!this.isFinished(this.current)) return;
    }
  };

  Game.prototype.finishPlayer = function (player) {
    this.finishOrder.push(player);
    this.places[player] = this.finishOrder.length;
    if (this.continuingForSecond && this.finishOrder.length >= 2) {
      this.unfinishedPlayers().forEach(function (index) {
        this.places[index] = 3;
      }, this);
    }
  };

  Game.prototype.moveTo = function (cellId) {
    if (this.isOver()) return false;
    if (this.legalMoves(this.current).indexOf(cellId) === -1) return false;

    this.positions[this.current] = cellId;
    this.lastAction = { type: "move", player: this.current, cellId: cellId };

    if (this.isGoal(this.current, cellId)) {
      this.finishPlayer(this.current);
      if (!this.isOver()) this.advance();
      return true;
    }

    this.advance();
    return true;
  };

  Game.prototype.placeBarricade = function (edgeKey) {
    if (!this.canPlaceBarricade(edgeKey, this.current)) return false;
    this.blocked.add(edgeKey);
    this.barricadeOwner.set(edgeKey, this.current);
    this.barricadesLeft[this.current] -= 1;
    this.lastAction = { type: "barricade", player: this.current, edgeKey: edgeKey };
    this.advance();
    return true;
  };

  Game.prototype.passIfStuck = function () {
    if (this.isOver() || this.hasLegalAction(this.current)) return false;
    this.lastAction = { type: "pass", player: this.current };
    this.advance();
    if (this.unfinishedPlayers().every(function (index) {
      return !this.hasLegalAction(index);
    }, this)) {
      this.stalemate = true;
    }
    return true;
  };

  Game.prototype.settle = function () {
    const passes = [];
    let guard = 0;
    while (guard < PLAYERS.length && this.passIfStuck()) {
      passes.push(this.lastAction.player);
      guard += 1;
    }
    this.lastSettle = {
      passes: passes,
      stalemate: this.stalemate,
    };
    return this.lastSettle;
  };

  Game.prototype.applyDecision = function (action) {
    if (!action || !this.awaitingDecision()) return null;
    if (action.type === "continue") {
      if (!this.continueForSecond()) return null;
    } else if (action.type === "move") {
      if (!this.moveTo(action.cellId)) return null;
    } else if (action.type === "barricade") {
      if (!this.placeBarricade(action.edgeKey)) return null;
    } else {
      return null;
    }
    return this.settle();
  };

  Game.prototype.snapshot = function () {
    return {
      n: this.n,
      b: this.b,
      colors: this.colors.slice(),
      order: this.order.slice(),
      positions: this.positions.slice(),
      blocked: Array.from(this.blocked),
      barricadeOwner: Array.from(this.barricadeOwner.entries()),
      barricadesLeft: this.barricadesLeft.slice(),
      current: this.current,
      finishOrder: this.finishOrder.slice(),
      places: this.places.slice(),
      continuingForSecond: this.continuingForSecond,
      stalemate: this.stalemate,
      lastAction: this.lastAction
        ? {
            type: this.lastAction.type,
            player: this.lastAction.player,
            cellId: this.lastAction.cellId,
            edgeKey: this.lastAction.edgeKey,
          }
        : null,
    };
  };

  function isPlayerIndex(value) {
    return isIndex(value, PLAYERS);
  }

  function snapshotError(snapshot) {
    if (!snapshot || typeof snapshot !== "object") return "Startstand fehlt.";
    if (!Number.isInteger(snapshot.n) || snapshot.n < LIMITS.nMin || snapshot.n > LIMITS.nMax) {
      return "Startstand hat ein ungültiges N.";
    }
    if (!Number.isInteger(snapshot.b) || snapshot.b < LIMITS.bMin || snapshot.b > LIMITS.bMax) {
      return "Startstand hat ein ungültiges B.";
    }
    if (!Array.isArray(snapshot.colors) || snapshot.colors.length !== PLAYERS.length) {
      return "Startstand hat ungültige Farben.";
    }
    if (!Array.isArray(snapshot.order) || snapshot.order.length !== PLAYERS.length) {
      return "Startstand hat eine ungültige Reihenfolge.";
    }
    if (!Array.isArray(snapshot.positions) || snapshot.positions.length !== PLAYERS.length) {
      return "Startstand hat ungültige Figuren.";
    }
    if (!Array.isArray(snapshot.blocked) || !Array.isArray(snapshot.barricadeOwner)) {
      return "Startstand hat ungültige Barrikaden.";
    }
    if (!Array.isArray(snapshot.barricadesLeft) || snapshot.barricadesLeft.length !== PLAYERS.length) {
      return "Startstand hat ungültige Restbarrikaden.";
    }
    if (!Array.isArray(snapshot.finishOrder) || !Array.isArray(snapshot.places) || snapshot.places.length !== PLAYERS.length) {
      return "Startstand hat ungültige Plätze.";
    }
    if (!isPlayerIndex(snapshot.current)) return "Startstand hat keinen gültigen Spieler am Zug.";
    if (typeof snapshot.continuingForSecond !== "boolean" || typeof snapshot.stalemate !== "boolean") {
      return "Startstand hat einen ungültigen Spielstand.";
    }
    const seenColors = {};
    const seenOrder = {};
    const seenPositions = {};
    const cellCount = snapshot.n * snapshot.n;
    let usedBarricades = 0;
    for (let i = 0; i < PLAYERS.length; i += 1) {
      if (!isIndex(snapshot.colors[i], COLORS) || seenColors[snapshot.colors[i]]) {
        return "Startstand hat ungültige Farben.";
      }
      seenColors[snapshot.colors[i]] = true;
      if (!isPlayerIndex(snapshot.order[i]) || seenOrder[snapshot.order[i]]) {
        return "Startstand hat eine ungültige Reihenfolge.";
      }
      seenOrder[snapshot.order[i]] = true;
    }
    if (
      snapshot.order[1] !== NEXT[snapshot.order[0]] ||
      snapshot.order[2] !== NEXT[snapshot.order[1]]
    ) {
      return "Startstand hat eine ungültige Reihenfolge.";
    }
    for (let i = 0; i < PLAYERS.length; i += 1) {
      if (
        !Number.isInteger(snapshot.positions[i]) ||
        snapshot.positions[i] < 0 ||
        snapshot.positions[i] >= cellCount ||
        seenPositions[snapshot.positions[i]]
      ) {
        return "Startstand hat ungültige Figuren.";
      }
      seenPositions[snapshot.positions[i]] = true;
      if (!Number.isInteger(snapshot.barricadesLeft[i]) || snapshot.barricadesLeft[i] < 0 || snapshot.barricadesLeft[i] > snapshot.b) {
        return "Startstand hat ungültige Restbarrikaden.";
      }
      usedBarricades += snapshot.b - snapshot.barricadesLeft[i];
      if (snapshot.places[i] !== null && (!Number.isInteger(snapshot.places[i]) || snapshot.places[i] < 1 || snapshot.places[i] > 3)) {
        return "Startstand hat ungültige Plätze.";
      }
    }
    if (usedBarricades !== snapshot.blocked.length) {
      return "Startstand hat ungültige Barrikaden.";
    }
    const placedByPlayer = PLAYERS.map(function () {
      return 0;
    });
    const seenBlocked = {};
    for (let i = 0; i < snapshot.blocked.length; i += 1) {
      const key = snapshot.blocked[i];
      if (typeof key !== "string" || !key || seenBlocked[key]) {
        return "Startstand hat ungültige Barrikaden.";
      }
      seenBlocked[key] = true;
    }
    if (snapshot.barricadeOwner.length !== snapshot.blocked.length) {
      return "Startstand hat ungültige Barrikaden.";
    }
    const seenOwners = {};
    for (let i = 0; i < snapshot.barricadeOwner.length; i += 1) {
      const entry = snapshot.barricadeOwner[i];
      if (
        !Array.isArray(entry) ||
        typeof entry[0] !== "string" ||
        !seenBlocked[entry[0]] ||
        seenOwners[entry[0]] ||
        !isPlayerIndex(entry[1])
      ) {
        return "Startstand hat ungültige Barrikaden.";
      }
      seenOwners[entry[0]] = true;
      placedByPlayer[entry[1]] += 1;
    }
    for (let i = 0; i < PLAYERS.length; i += 1) {
      if (placedByPlayer[i] !== snapshot.b - snapshot.barricadesLeft[i]) {
        return "Startstand hat ungültige Barrikaden.";
      }
    }
    const ranked = {};
    for (let i = 0; i < snapshot.finishOrder.length; i += 1) {
      const player = snapshot.finishOrder[i];
      if (!isPlayerIndex(player) || ranked[player] || snapshot.places[player] !== i + 1) {
        return "Startstand hat ungültige Plätze.";
      }
      ranked[player] = i + 1;
    }
    for (let i = 0; i < PLAYERS.length; i += 1) {
      const place = snapshot.places[i];
      if ((place === 1 || place === 2) && ranked[i] !== place) {
        return "Startstand hat ungültige Plätze.";
      }
      if (place === 3 && (snapshot.finishOrder.length < 2 || ranked[i])) {
        return "Startstand hat ungültige Plätze.";
      }
    }
    if (snapshot.continuingForSecond && snapshot.finishOrder.length < 1) {
      return "Startstand hat ungültige Plätze.";
    }
    if (snapshot.finishOrder.length >= 2 && !snapshot.continuingForSecond) {
      return "Startstand hat ungültige Plätze.";
    }
    if (snapshot.stalemate && snapshot.finishOrder.length >= 2) {
      return "Startstand hat ungültige Plätze.";
    }
    if (snapshot.finishOrder.length >= 2) {
      for (let i = 0; i < PLAYERS.length; i += 1) {
        if (!ranked[i] && snapshot.places[i] !== 3) {
          return "Startstand hat ungültige Plätze.";
        }
      }
    }
    if (snapshot.lastAction != null) {
      const action = snapshot.lastAction;
      if (!action || typeof action !== "object" || !isPlayerIndex(action.player)) {
        return "Startstand hat eine ungültige letzte Aktion.";
      }
      if (action.type === "move") {
        if (
          !Number.isInteger(action.cellId) ||
          action.cellId < 0 ||
          action.cellId >= cellCount ||
          snapshot.positions[action.player] !== action.cellId
        ) {
          return "Startstand hat eine ungültige letzte Aktion.";
        }
      } else if (action.type === "barricade") {
        const owner = snapshot.barricadeOwner.find(function (entry) {
          return Array.isArray(entry) && entry[0] === action.edgeKey;
        });
        if (
          typeof action.edgeKey !== "string" ||
          !action.edgeKey ||
          snapshot.blocked.indexOf(action.edgeKey) === -1 ||
          !owner ||
          owner[1] !== action.player
        ) {
          return "Startstand hat eine ungültige letzte Aktion.";
        }
      } else if (action.type === "continue") {
        if (!snapshot.continuingForSecond || snapshot.finishOrder[0] !== action.player) {
          return "Startstand hat eine ungültige letzte Aktion.";
        }
      } else if (action.type !== "pass") {
        return "Startstand hat eine ungültige letzte Aktion.";
      }
    }
    return null;
  }

  function cloneAction(action) {
    if (!action || typeof action !== "object") return null;
    let cloned = null;
    if (action.type === "move" && Number.isInteger(action.cellId)) {
      cloned = { type: "move", cellId: action.cellId };
    } else if (action.type === "barricade" && typeof action.edgeKey === "string") {
      cloned = { type: "barricade", edgeKey: action.edgeKey };
    } else if (action.type === "continue") {
      cloned = { type: "continue" };
    }
    if (!cloned) return null;
    if (Number.isFinite(action.playedAt)) cloned.playedAt = action.playedAt;
    return cloned;
  }

  Game.create = function (settings) {
    const game = new Game(settings);
    game.settle();
    return game;
  };

  Game.fromSnapshot = function (snapshot) {
    if (snapshotError(snapshot)) return null;
    const game = Object.create(Game.prototype);
    game.n = snapshot.n;
    game.b = snapshot.b;
    game.board = global.TridorBoard.generateBoard(game.n);
    game.colors = snapshot.colors.slice();
    game.order = snapshot.order.slice();
    game.positions = snapshot.positions.slice();
    game.blocked = new Set(snapshot.blocked);
    game.barricadeOwner = new Map(snapshot.barricadeOwner);
    game.barricadesLeft = snapshot.barricadesLeft.slice();
    game.current = snapshot.current;
    game.finishOrder = snapshot.finishOrder.slice();
    game.places = snapshot.places.slice();
    game.continuingForSecond = snapshot.continuingForSecond;
    game.stalemate = snapshot.stalemate;
    game.lastSettle = { passes: [], stalemate: game.stalemate };
    game.lastAction = snapshot.lastAction != null
      ? {
          type: snapshot.lastAction.type,
          player: snapshot.lastAction.player,
          cellId: snapshot.lastAction.cellId,
          edgeKey: snapshot.lastAction.edgeKey,
        }
      : null;
    if (!snapshot.blocked.every(function (key) {
      return game.isInnerEdge(key) && game.barricadeOwner.has(key);
    })) {
      return null;
    }
    if (!game.finishOrder.every(function (player) {
      return game.isGoal(player, game.positions[player]);
    })) {
      return null;
    }
    if (
      game.lastAction &&
      game.lastAction.type === "barricade" &&
      !game.isInnerEdge(game.lastAction.edgeKey)
    ) {
      return null;
    }
    if (!game.isOver() && game.isFinished(game.current)) return null;
    return game;
  };

  Game.gameAt = function (record, k) {
    if (!record || !record.startSnapshot || !Array.isArray(record.actions)) return null;
    const game = Game.fromSnapshot(record.startSnapshot);
    if (!game) return null;
    if (game.settle().passes.length) return null;
    const step = Number.isInteger(k) ? k : 0;
    const limit = Math.max(0, Math.min(step, record.actions.length));
    for (let i = 0; i < limit; i += 1) {
      const action = cloneAction(record.actions[i]);
      if (!action || !Number.isFinite(action.playedAt) || !game.applyDecision(action)) return null;
    }
    return game;
  };

  Game.cloneAction = cloneAction;
  Game.PLAYERS = PLAYERS;
  Game.COLORS = COLORS;
  Game.NEXT = NEXT;
  Game.DEFAULTS = DEFAULTS;
  Game.LIMITS = LIMITS;
  Game.otherColors = otherColors;
  Game.remainingColor = remainingColor;
  Game.settingsError = settingsError;
  global.TridorGame = Game;
})(window);
