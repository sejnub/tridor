(function (global) {
  const { config, settingsError } = global.TridorVariants;

  function isIndex(i, list) {
    return Number.isInteger(i) && i >= 0 && i < list.length;
  }

  function cloneAction(action) {
    if (!action || typeof action !== "object") return null;
    let copy;
    if (action.type === "move" && Number.isInteger(action.cellId)) {
      copy = { type: "move", cellId: action.cellId };
    } else if (action.type === "barricade" && typeof action.placement === "string") {
      copy = { type: "barricade", placement: action.placement };
    } else if (action.type === "continue") {
      copy = { type: "continue" };
    } else return null;
    if (Number.isFinite(action.playedAt)) copy.playedAt = action.playedAt;
    return copy;
  }

  class Game {
    constructor({ variant, players, n, b }) {
      this.variant = variant;
      this.players = players.map(({ seat, color }) => ({ seat, color }));
      this.n = n;
      this.b = b;
      this.board = global.TridorBoard.generateBoard(this);
      this.positions = this.board.starts.slice();
      this.current = 0;
      this.finishOrder = [];
      this.barricades = new Map();
      this.blocked = new Set();
      this.stalemate = false;
      this.passes = [];
    }

    static create(settings) {
      const error = settingsError(settings);
      if (error) throw new Error(error);
      return new Game(settings);
    }

    get ranking() {
      const ranking = this.finishOrder.slice();
      if (ranking.length === this.players.length - 1) {
        ranking.push(this.players.findIndex((_, i) => !ranking.includes(i)));
      }
      return ranking;
    }

    placeOf(player) {
      const index = this.ranking.indexOf(player);
      return index < 0 ? null : index + 1;
    }

    isFinished(player) {
      return this.placeOf(player) !== null;
    }

    // A finisher keeps the turn until the players choose to continue.
    isOver() {
      return this.stalemate || this.finishOrder.includes(this.current);
    }

    canContinue() {
      return this.isOver() && !this.stalemate && this.finishOrder.length < this.players.length - 1;
    }

    awaitingDecision() {
      return !this.isOver() || this.canContinue();
    }

    get nextPlace() {
      return this.finishOrder.length + 1;
    }

    goalPlayersForCell(cell) {
      return this.board.goals.flatMap((goals, i) => goals.has(cell) ? [i] : []);
    }

    hasPath(player, blocked) {
      const goals = this.board.goals[player];
      const seen = new Set([this.positions[player]]);
      for (const cell of seen) {
        if (goals.has(cell)) return true;
        for (const [next, key] of this.board.links[cell]) {
          if (!blocked.has(key)) seen.add(next);
        }
      }
      return false;
    }

    allHavePath(blocked) {
      return this.players.every((_, i) => this.hasPath(i, blocked));
    }

    legalMoves(player) {
      if (this.isFinished(player)) return [];
      const moves = new Set();
      const visited = new Set();
      const explore = (cell, remaining) => {
        visited.add(cell);
        for (const [next, key] of this.board.links[cell]) {
          if (visited.has(next) || this.blocked.has(key)) continue;
          if (!this.positions.includes(next)) moves.add(next);
          else if (remaining) explore(next, remaining - 1);
        }
        visited.delete(cell);
      };
      explore(this.positions[player], config(this.players.length).jumpDepth);
      return [...moves];
    }

    remaining(player) {
      let count = this.b;
      for (const owner of this.barricades.values()) if (owner === player) count--;
      return count;
    }

    placementError(key, player) {
      const placement = this.board.placements.get(key);
      if (!placement) return "Bitte eine vollständige Barrikade innerhalb des Spielfelds wählen.";
      if (!this.remaining(player)) return "Du hast keine Barrikaden mehr.";
      if (placement.edges.some(edge => this.blocked.has(edge))) {
        return "Hier liegt bereits eine Barrikade.";
      }
      if (placement.crossing) {
        for (const other of this.barricades.keys()) {
          if (this.board.placements.get(other).crossing === placement.crossing) {
            return "Barrikaden dürfen sich nicht kreuzen.";
          }
        }
      }
      const blocked = new Set(this.blocked);
      for (const edge of placement.edges) blocked.add(edge);
      return this.allHavePath(blocked) ? null : "Jeder Spieler muss einen Weg zum Ziel behalten.";
    }

    *legalBarricades(player) {
      if (this.isFinished(player) || !this.remaining(player)) return;
      for (const key of this.board.placements.keys()) {
        if (!this.placementError(key, player)) yield key;
      }
    }

    hasLegalBarricade(player) {
      return !this.legalBarricades(player).next().done;
    }

    place(key, player) {
      if (this.placementError(key, player)) return false;
      this.barricades.set(key, player);
      for (const edge of this.board.placements.get(key).edges) this.blocked.add(edge);
      return true;
    }

    hasLegalAction(player) {
      return this.legalMoves(player).length > 0 || this.hasLegalBarricade(player);
    }

    advance() {
      for (let i = 0; i < this.players.length; i++) {
        this.current = (this.current + 1) % this.players.length;
        if (this.isFinished(this.current)) continue;
        if (this.hasLegalAction(this.current)) return;
        this.passes.push(this.current);
      }
      this.stalemate = true;
    }

    applyDecision(action) {
      if (!action || !this.awaitingDecision()) return false;
      if (this.canContinue()) {
        if (action.type !== "continue") return false;
      } else if (action.type === "move") {
        if (!this.legalMoves(this.current).includes(action.cellId)) return false;
        this.positions[this.current] = action.cellId;
        if (this.board.goals[this.current].has(action.cellId)) {
          this.finishOrder.push(this.current);
          this.passes = [];
          this.stalemate = this.canContinue() && !this.players.some((_, p) => this.hasLegalAction(p));
          return true;
        }
      } else if (action.type === "barricade") {
        if (!this.place(action.placement, this.current)) return false;
      } else return false;
      this.passes = [];
      this.advance();
      return true;
    }

    snapshot() {
      return {
        variant: this.variant, n: this.n, b: this.b, players: this.players.map(p => ({ ...p })),
        positions: this.positions.slice(), current: this.current, finishOrder: this.finishOrder.slice(),
        barricades: [...this.barricades],
      };
    }

    static fromSnapshot(snapshot) {
      if (settingsError(snapshot)) return null;
      const { players, current, positions, finishOrder, barricades } = snapshot;
      if (!isIndex(current, players) || !Array.isArray(positions) || positions.length !== players.length ||
          new Set(positions).size !== players.length || !Array.isArray(finishOrder) ||
          finishOrder.length >= players.length || new Set(finishOrder).size !== finishOrder.length ||
          !finishOrder.every(p => isIndex(p, players)) || !Array.isArray(barricades)) return null;
      const game = new Game(snapshot);
      if (!positions.every((cell, p) => isIndex(cell, game.board.cells) &&
          game.board.goals[p].has(cell) === finishOrder.includes(p))) return null;
      game.positions = positions.slice();
      game.current = current;
      game.finishOrder = finishOrder.slice();
      if ((game.isOver() || game.ranking.length === players.length) &&
          current !== finishOrder[finishOrder.length - 1]) return null;
      for (const entry of barricades) {
        if (!Array.isArray(entry) || entry.length !== 2 || !isIndex(entry[1], players) ||
            !game.place(entry[0], entry[1])) return null;
      }
      if (game.ranking.length < players.length) {
        game.stalemate = !players.some((_, p) => game.hasLegalAction(p));
        if (!game.isOver() && !game.hasLegalAction(current)) return null;
      }
      return game;
    }

    static gameAt(record, k) {
      if (!Array.isArray(record?.actions) || !Number.isInteger(k) || k < 0 || k > record.actions.length) return null;
      const game = Game.fromSnapshot(record.startSnapshot);
      if (!game) return null;
      for (let i = 0; i < k; i++) {
        const action = cloneAction(record.actions[i]);
        if (!action || !Number.isFinite(action.playedAt) || !game.applyDecision(action)) return null;
      }
      return game;
    }
  }

  Game.cloneAction = cloneAction;
  Game.settingsError = settingsError;
  global.TridorGame = Game;
})(window);
