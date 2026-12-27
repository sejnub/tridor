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
    this.advance();
    return true;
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
