(function (global) {
  const PLAYER_META = [
    { id: 0, name: "Spieler 1", corner: "unten links", goal: "rechten Seite", goalLabel: "rechte Seite", color: "#c44536" },
    { id: 1, name: "Spieler 2", corner: "unten rechts", goal: "linken Seite", goalLabel: "linke Seite", color: "#2a6f7f" },
    { id: 2, name: "Spieler 3", corner: "oben", goal: "unteren Seite", goalLabel: "untere Seite", color: "#c4922a" },
  ];

  function cloneSet(set) {
    return new Set(set);
  }

  function Game(options) {
    const n = options && options.n;
    const b = options && options.b;
    const startPlayer = options && options.startPlayer;
    if (!Number.isInteger(n) || n < 3 || n > 12) {
      throw new Error("N muss eine ganze Zahl von 3 bis 12 sein.");
    }
    if (!Number.isInteger(b) || b < 0 || b > 20) {
      throw new Error("B muss eine ganze Zahl von 0 bis 20 sein.");
    }
    if (startPlayer !== 0 && startPlayer !== 1 && startPlayer !== 2) {
      throw new Error("Startspieler muss 0, 1 oder 2 sein.");
    }

    this.n = n;
    this.b = b;
    this.board = global.TritorBoard.generateBoard(this.n);
    this.positions = this.board.starts.slice();
    this.barricadesLeft = [this.b, this.b, this.b];
    this.blocked = new Set();
    this.wallOwner = new Map();
    this.current = startPlayer;
    this.winner = null;
    this.stalemate = false;
    this.lastAction = null;
  }

  Game.prototype.isInnerEdge = function (edgeKey) {
    return this.board.innerEdgeKeys.has(edgeKey);
  };

  Game.prototype.playerAt = function (cellId) {
    for (let p = 0; p < 3; p += 1) {
      if (this.positions[p] === cellId) return p;
    }
    return null;
  };

  Game.prototype.sharedEdge = function (cellA, cellB) {
    const cell = this.board.cells[cellA];
    const other = this.board.cells[cellB];
    if (!cell || !other) return null;
    for (let i = 0; i < 3; i += 1) {
      const key = global.TritorBoard.edgeKey(cell.verts[i], cell.verts[(i + 1) % 3]);
      for (let j = 0; j < 3; j += 1) {
        if (key === global.TritorBoard.edgeKey(other.verts[j], other.verts[(j + 1) % 3])) {
          return key;
        }
      }
    }
    return null;
  };

  Game.prototype.edgeBetween = function (cellA, cellB) {
    return this.sharedEdge(cellA, cellB);
  };

  Game.prototype.isBlocked = function (cellA, cellB, blocked) {
    const key = this.sharedEdge(cellA, cellB);
    if (!key) return true;
    return (blocked || this.blocked).has(key);
  };

  Game.prototype.isGoal = function (player, cellId) {
    return this.board.goals[player].indexOf(cellId) !== -1;
  };

  Game.prototype.hasPath = function (player, blocked) {
    const goals = this.board.goals[player];
    const start = this.positions[player];
    if (goals.indexOf(start) !== -1) return true;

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
        if (goals.indexOf(next) !== -1) return true;
        seen.add(next);
        queue.push(next);
      }
    }
    return false;
  };

  Game.prototype.allHavePath = function (blocked) {
    return this.hasPath(0, blocked) && this.hasPath(1, blocked) && this.hasPath(2, blocked);
  };

  Game.prototype.addJumpLands = function (from, via, moves) {
    const lands = this.board.neighbors[via];
    for (let i = 0; i < lands.length; i += 1) {
      const land = lands[i];
      if (land === from) continue;
      if (this.isBlocked(via, land)) continue;
      if (this.playerAt(land) !== null) continue;
      moves.add(land);
    }
  };

  Game.prototype.legalMoves = function (player) {
    if (this.winner !== null || this.stalemate) return [];
    const from = this.positions[player];
    const moves = new Set();
    const neighbors = this.board.neighbors[from];

    for (let i = 0; i < neighbors.length; i += 1) {
      const next = neighbors[i];
      if (this.isBlocked(from, next)) continue;
      const occupant = this.playerAt(next);
      if (occupant === null) {
        moves.add(next);
        continue;
      }

      this.addJumpLands(from, next, moves);

      const beyond = this.board.neighbors[next];
      for (let j = 0; j < beyond.length; j += 1) {
        const far = beyond[j];
        if (far === from) continue;
        if (this.isBlocked(next, far)) continue;
        if (this.playerAt(far) === null) continue;
        this.addJumpLands(from, far, moves);
      }
    }

    return Array.from(moves);
  };

  Game.prototype.canPlaceBarricade = function (edgeKey, player) {
    const who = player === undefined ? this.current : player;
    if (this.winner !== null || this.stalemate) return false;
    if (this.barricadesLeft[who] <= 0) return false;
    if (!this.isInnerEdge(edgeKey)) return false;
    if (this.blocked.has(edgeKey)) return false;

    const nextBlocked = cloneSet(this.blocked);
    nextBlocked.add(edgeKey);
    return this.allHavePath(nextBlocked);
  };

  Game.prototype.legalBarricades = function (player) {
    const who = player === undefined ? this.current : player;
    if (this.winner !== null || this.stalemate) return [];
    if (this.barricadesLeft[who] <= 0) return [];

    const legal = [];
    const edges = this.board.innerEdges;
    for (let i = 0; i < edges.length; i += 1) {
      if (this.canPlaceBarricade(edges[i].key, who)) {
        legal.push(edges[i].key);
      }
    }
    return legal;
  };

  Game.prototype.hasLegalAction = function (player) {
    const who = player === undefined ? this.current : player;
    if (this.legalMoves(who).length > 0) return true;
    return this.legalBarricades(who).length > 0;
  };

  Game.prototype.advance = function () {
    this.current = (this.current + 1) % 3;
  };

  Game.prototype.moveTo = function (cellId) {
    if (this.winner !== null || this.stalemate) return false;
    const moves = this.legalMoves(this.current);
    if (moves.indexOf(cellId) === -1) return false;

    this.positions[this.current] = cellId;
    this.lastAction = { type: "move", player: this.current, cellId: cellId };

    if (this.isGoal(this.current, cellId)) {
      this.winner = this.current;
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
    if (this.winner !== null || this.stalemate) return false;
    if (this.hasLegalAction(this.current)) return false;
    this.lastAction = { type: "pass", player: this.current };
    this.advance();
    if (!this.hasLegalAction(0) && !this.hasLegalAction(1) && !this.hasLegalAction(2)) {
      this.stalemate = true;
    }
    return true;
  };

  Game.PLAYER_META = PLAYER_META;
  global.TritorGame = Game;
})(window);
