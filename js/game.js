(function (global) {
  const PLAYERS = [
    { seat: "links", goal: "rechten Seite", goalLabel: "rechte Seite", goalSide: "right" },
    { seat: "rechts", goal: "linken Seite", goalLabel: "linke Seite", goalSide: "left" },
    { seat: "oben", goal: "unteren Seite", goalLabel: "untere Seite", goalSide: "bottom" },
  ];
  const COLORS = [
    { name: "Rot", color: "#c44536", goalFill: "#efd2cb" },
    { name: "Gelb", color: "#c4922a", goalFill: "#efe0b8" },
    { name: "Blau", color: "#2a6f7f", goalFill: "#cfe0e3" },
  ];
  const NEXT = [2, 0, 1];
  const DEFAULTS = {
    n: 9,
    b: 10,
    first: 2,
    firstColor: 2,
    secondColor: 1,
    playForSecond: false,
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

  function Game(options) {
    const settings = options || {};
    const n = settings.n !== undefined ? settings.n : DEFAULTS.n;
    const b = settings.b !== undefined ? settings.b : DEFAULTS.b;
    const first = settings.first !== undefined ? settings.first : DEFAULTS.first;
    const firstColor = settings.firstColor !== undefined ? settings.firstColor : DEFAULTS.firstColor;
    const secondColor = settings.secondColor !== undefined ? settings.secondColor : DEFAULTS.secondColor;
    const playForSecond = settings.playForSecond !== undefined
      ? Boolean(settings.playForSecond)
      : DEFAULTS.playForSecond;

    if (!Number.isInteger(n) || n < LIMITS.nMin || n > LIMITS.nMax) {
      throw new Error(
        "N muss eine ganze Zahl von " + LIMITS.nMin + " bis " + LIMITS.nMax + " sein."
      );
    }
    if (!Number.isInteger(b) || b < LIMITS.bMin || b > LIMITS.bMax) {
      throw new Error(
        "B muss eine ganze Zahl von " + LIMITS.bMin + " bis " + LIMITS.bMax + " sein."
      );
    }
    if (!isIndex(first, PLAYERS)) {
      throw new Error("Position muss oben, rechts oder links sein.");
    }
    if (!isIndex(firstColor, COLORS) || !isIndex(secondColor, COLORS) || firstColor === secondColor) {
      throw new Error("Die Farben von 1. Spieler und 2. Spieler müssen verschieden sein.");
    }

    const second = NEXT[first];
    const third = NEXT[second];

    this.n = n;
    this.b = b;
    this.playForSecond = playForSecond;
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
    this.wallOwner = new Map();
    this.current = first;
    this.winner = null;
    this.finishOrder = [];
    this.places = PLAYERS.map(function () {
      return null;
    });
    this.stalemate = false;
    this.lastAction = null;
  }

  Game.prototype.actor = function (player) {
    return player === undefined ? this.current : player;
  };

  Game.prototype.isOver = function () {
    if (this.stalemate) return true;
    if (!this.finishOrder.length) return false;
    if (!this.playForSecond) return true;
    return this.finishOrder.length >= 2;
  };

  Game.prototype.canContinueForSecond = function () {
    return this.finishOrder.length === 1 && !this.playForSecond && !this.stalemate;
  };

  Game.prototype.continueForSecond = function () {
    if (!this.canContinueForSecond()) return false;
    this.playForSecond = true;
    this.advance();
    return true;
  };

  Game.prototype.isFinished = function (player) {
    return this.places[this.actor(player)] !== null;
  };

  Game.prototype.placeOf = function (player) {
    return this.places[this.actor(player)];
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

  Game.prototype.goalSideForCell = function (cell) {
    if (!cell || !cell.outerSides.length) return null;
    if (cell.outerSides.length === 1) return cell.outerSides[0];
    return this.board.sides.find(function (side) {
      return cell.outerSides.indexOf(side) === -1;
    }) || null;
  };

  Game.prototype.goalPlayerForCell = function (cell) {
    const side = this.goalSideForCell(cell);
    if (!side) return null;
    const player = this.playerForGoalSide(side);
    return player === -1 ? null : player;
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

  Game.prototype.contactFigures = function (from) {
    const figures = [];
    const seen = new Set();

    function add(cell) {
      if (seen.has(cell)) return;
      seen.add(cell);
      figures.push(cell);
    }

    const self = this;
    this.board.neighbors[from].forEach(function (next) {
      if (self.isBlocked(from, next) || self.playerAt(next) === null) return;
      add(next);
      self.board.neighbors[next].forEach(function (far) {
        if (far === from || self.isBlocked(next, far) || self.playerAt(far) === null) return;
        add(far);
      });
    });
    return figures;
  };

  Game.prototype.addFreeNeighbors = function (from, cell, moves) {
    this.board.neighbors[cell].forEach(function (land) {
      if (land === from) return;
      if (this.isBlocked(cell, land)) return;
      if (this.playerAt(land) !== null) return;
      moves.add(land);
    }, this);
  };

  Game.prototype.legalMoves = function (player) {
    if (this.isOver()) return [];
    const who = this.actor(player);
    if (this.isFinished(who)) return [];
    const from = this.positions[who];
    const moves = new Set();
    this.addFreeNeighbors(from, from, moves);
    this.contactFigures(from).forEach(function (figure) {
      this.addFreeNeighbors(from, figure, moves);
    }, this);
    return Array.from(moves);
  };

  Game.prototype.canPlaceBarricade = function (edgeKey, player) {
    const who = this.actor(player);
    if (this.isOver() || this.isFinished(who)) return false;
    if (this.barricadesLeft[who] <= 0) return false;
    if (!this.isInnerEdge(edgeKey)) return false;
    if (this.blocked.has(edgeKey)) return false;

    const nextBlocked = new Set(this.blocked);
    nextBlocked.add(edgeKey);
    return this.allHavePath(nextBlocked);
  };

  Game.prototype.legalBarricades = function (player) {
    const who = this.actor(player);
    if (this.isOver() || this.isFinished(who) || this.barricadesLeft[who] <= 0) return [];
    return this.board.innerEdges
      .filter(function (edge) {
        return this.canPlaceBarricade(edge.key, who);
      }, this)
      .map(function (edge) {
        return edge.key;
      });
  };

  Game.prototype.hasLegalAction = function (player) {
    const who = this.actor(player);
    if (this.isFinished(who)) return false;
    return this.legalMoves(who).length > 0 || this.legalBarricades(who).length > 0;
  };

  Game.prototype.advance = function () {
    this.current = NEXT[this.current];
    let guard = 0;
    while (this.isFinished(this.current) && guard < PLAYERS.length) {
      this.current = NEXT[this.current];
      guard += 1;
    }
  };

  Game.prototype.finishPlayer = function (player) {
    this.finishOrder.push(player);
    this.places[player] = this.finishOrder.length;
    this.winner = this.finishOrder[0];
    if (this.playForSecond && this.finishOrder.length >= 2) {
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
      this.lastAction.place = this.places[this.current];
      if (!this.isOver()) this.advance();
      return true;
    }

    this.advance();
    return true;
  };

  Game.prototype.placeBarricade = function (edgeKey) {
    if (!this.canPlaceBarricade(edgeKey)) return false;
    this.blocked.add(edgeKey);
    this.wallOwner.set(edgeKey, this.current);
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
  global.TridorGame = Game;
})(window);
