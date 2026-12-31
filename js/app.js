(function () {
  const boardSvg = document.getElementById("board");
  const boardPanel = boardSvg.parentElement;
  const boardMenu = document.getElementById("board-menu");
  const btnUndo = document.getElementById("btn-undo");
  const touchUndo = document.getElementById("touch-undo");
  const turnBox = document.getElementById("turn-box");
  const statusLine = document.getElementById("status-line");
  const playerList = document.getElementById("player-list");
  const modeHint = document.getElementById("mode-hint");
  const barricadeTray = document.getElementById("barricade-tray");
  const dragGhost = document.getElementById("drag-ghost");
  const setupOverlay = document.getElementById("setup-overlay");
  const rulesOverlay = document.getElementById("rules-overlay");
  const endOverlay = document.getElementById("end-overlay");
  const setupForm = document.getElementById("setup-form");
  const setupError = document.getElementById("setup-error");
  const setupCancel = document.getElementById("setup-cancel");
  const endText = document.getElementById("end-text");
  const endTitle = document.getElementById("end-title");
  const endPodium = document.getElementById("end-podium");
  const rulesClose = document.getElementById("rules-close");
  const endContinue = document.getElementById("end-continue");
  const endNew = document.getElementById("end-new");
  const continueChoice = document.getElementById("btn-continue");
  const gamesEmpty = document.getElementById("games-empty");
  const gamesNote = document.getElementById("games-note");
  const gameList = document.getElementById("game-list");
  const btnExport = document.getElementById("btn-export");
  const btnImport = document.getElementById("btn-import");
  const importFile = document.getElementById("import-file");
  const analysisPanel = document.getElementById("analysis-panel");
  const analysisStep = document.getElementById("analysis-step");
  const analysisProgress = document.getElementById("analysis-progress");
  const analysisProgressTrack = document.getElementById("analysis-progress-track");
  const analysisProgressFill = document.getElementById("analysis-progress-fill");
  const analysisProgressThumb = document.getElementById("analysis-progress-thumb");
  const btnFirst = document.getElementById("btn-first");
  const btnPrev = document.getElementById("btn-prev");
  const btnNext = document.getElementById("btn-next");
  const btnLast = document.getElementById("btn-last");
  const btnFork = document.getElementById("btn-fork");
  const gamesCard = document.querySelector(".card-games");
  const gamesToggle = document.getElementById("games-toggle");
  const { colors, seatNames } = TridorVariants;

  const DROP_RADIUS = 0.36;
  const RIGHT_CLICK_RADIUS = 0.12;
  const EDGE_END_GAP = 0.2;
  const CELL_CENTER_GAP = 0.16;
  const DRAG_THRESHOLD = 5;
  const TOUCH_THRESHOLD = 10;
  const HOLD_MS = 500;
  const TOUCH_EDGE_RADIUS = 0.18;
  const TOUCH_DRAG_OFFSET = 180;
  const PHONE_DRAG_OFFSET = 88;
  const PHONE_LAYOUT = "(max-width: 700px)";
  const GOAL_STROKE = 0.16;
  const CELL_STROKE = 0.026;
  const PAD = 0.24;

  let record = null;
  let ply = 0;
  let live = false;
  let game = null;
  let archive = [];
  let gesture = null;
  let touchMode = window.matchMedia("(pointer: coarse)").matches;
  let directInput = touchMode;
  let consumed = false;
  document.body.classList.toggle("touch", touchMode);
  let selectedBarricade = false;
  let lastFocus = null;
  let endDismissed = false;
  let undoFloor = 0;
  let analysisSeekId = null;
  const summaries = new WeakMap();
  boardPanel.style.setProperty("--drag-offset", `${TOUCH_DRAG_OFFSET}px`);

  function hexToRgb(hex) {
    const value = hex.replace("#", "");
    return {
      r: parseInt(value.slice(0, 2), 16),
      g: parseInt(value.slice(2, 4), 16),
      b: parseInt(value.slice(4, 6), 16),
    };
  }

  function mutedBarricadeColor(hex) {
    const src = hexToRgb(hex);
    const mix = { r: 243, g: 234, b: 215 };
    const amount = 0.32;
    const r = Math.round(src.r * (1 - amount) + mix.r * amount);
    const g = Math.round(src.g * (1 - amount) + mix.g * amount);
    const b = Math.round(src.b * (1 - amount) + mix.b * amount);
    return "rgb(" + r + ", " + g + ", " + b + ")";
  }

  function show(el) {
    el.hidden = false;
  }

  function hide(el) {
    el.hidden = true;
  }

  function overlayOpen(el) {
    return !el.hidden;
  }

  function topOverlay() {
    if (overlayOpen(rulesOverlay)) return rulesOverlay;
    if (overlayOpen(setupOverlay)) return setupOverlay;
    if (overlayOpen(endOverlay)) return endOverlay;
    return null;
  }

  function focusableIn(root) {
    return Array.prototype.slice.call(
      root.querySelectorAll(
        'button:not([hidden]), input:not([hidden]), select:not([hidden]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter(function (el) {
      return !el.disabled && el.getClientRects().length && (el.type !== "radio" || el.checked);
    });
  }

  function restoreFocus() {
    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
    }
    lastFocus = null;
  }

  function openRules() {
    cancelGesture();
    setBarricadeSelection(false);
    hideBoardMenu();
    lastFocus = document.activeElement;
    TridorSetup.showRules(game);
    show(rulesOverlay);
    rulesClose.focus();
  }

  function closeRules() {
    hide(rulesOverlay);
    restoreFocus();
  }

  function svgPoint(point, board) {
    return {
      x: point.x + PAD,
      y: board.height - point.y + PAD,
    };
  }

  function polygonPoints(cell, board) {
    return cell.points
      .map(function (point) {
        const p = svgPoint(point, board);
        return p.x + "," + p.y;
      })
      .join(" ");
  }

  function currentPlayer() {
    return game.current;
  }

  function atEnd() {
    return Boolean(record && ply === record.actions.length);
  }

  function canPlay() {
    return Boolean(live && game && atEnd() && game.awaitingDecision());
  }

  function canPlayMove() {
    return canPlay() && !game.canContinue();
  }

  function canAnalyze() {
    return Boolean(record && game && !canPlay());
  }

  function canUseBarricade() {
    return canPlayMove() && game.hasLegalBarricade(currentPlayer());
  }

  function storageError(text) {
    if (overlayOpen(setupOverlay)) {
      setupError.textContent = text;
      show(setupError);
    } else {
      setGamesNote(text);
    }
    return false;
  }

  function saveSession(item, k, playing) {
    const session = item ? { record: item, k, live: playing } : null;
    return TridorStore.saveSession(session).ok || storageError("Die Partie konnte nicht gespeichert werden.");
  }

  function saveArchive(next) {
    if (!TridorStore.saveArchive(next).ok) return storageError("Die Partienliste konnte nicht gespeichert werden.");
    archive = next;
    renderGames();
    return true;
  }

  function archiveRecord(item) {
    return !item.actions.length || saveArchive(TridorStore.upsertGame(archive, item));
  }

  // Records are immutable. A changed history gets a new object and a new summary.
  function summary(item) {
    if (!TridorStore.isRecordShape(item)) return null;
    if (summaries.has(item)) return summaries.get(item);
    const end = TridorGame.gameAt(item, item.actions.length);
    if (!end) return null;
    const result = {
      count: end.players.length,
      moves: zugCountUntil(item, item.actions.length),
      status: end.isOver() ? end.ranking.map((_, i) => `${i + 1}.`).join("") || "ohne Sieger" : "...",
    };
    summaries.set(item, result);
    return result;
  }

  function recordedAction(action, playedAt) {
    const type = action?.type;
    if (type === "move") return { type, cellId: action.cellId, playedAt };
    if (type === "barricade") return { type, placement: action.placement, playedAt };
    if (type === "continue") return { type, playedAt };
    return null;
  }

  function importRecord(item) {
    if (!TridorStore.isRecordShape(item)) return null;
    const start = TridorGame.fromSnapshot(item.startSnapshot);
    if (!start) return null;
    const copy = {
      id: item.id, savedAt: item.savedAt, startSnapshot: start.snapshot(),
      actions: item.actions.map(action => recordedAction(action, action?.playedAt)),
    };
    return summary(copy) ? copy : null;
  }

  function exportGames() {
    const blob = new Blob([JSON.stringify(archive)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "tridor-partien.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  function setGamesNote(text) {
    gamesNote.hidden = !text;
    gamesNote.textContent = text || "";
  }

  function importMessage(added, skipped) {
    if (!added && !skipped) return "Die Datei enthält keine neuen Partien.";
    const parts = [];
    if (added === 1) parts.push("1 Partie übernommen");
    else if (added) parts.push(added + " Partien übernommen");
    if (skipped === 1) parts.push("1 ausgelassen");
    else if (skipped) parts.push(skipped + " ausgelassen");
    return parts.join(", ") + ".";
  }

  function mergeImported(incoming) {
    const usable = incoming.map(importRecord).filter(Boolean);
    const { records, added } = TridorStore.mergeGames(archive, usable, record);
    if (added.length && !saveArchive(records)) return;

    requestAnimationFrame(fitBoardToHud);
    setGamesNote(importMessage(added.length, incoming.length - added.length) +
      (usable.length < incoming.length ? " Beschädigte oder nicht unterstützte Partien wurden ausgelassen." : ""));
  }

  function importGames(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function () {
      let parsed;
      try {
        parsed = JSON.parse(String(reader.result || ""));
      } catch (error) {
        setGamesNote("Die Partienliste konnte nicht gelesen werden.");
        return;
      }
      if (!Array.isArray(parsed)) {
        setGamesNote("Die Partienliste konnte nicht gelesen werden.");
        return;
      }
      mergeImported(parsed);
    };
    reader.onerror = function () {
      setGamesNote("Die Partienliste konnte nicht gelesen werden.");
    };
    reader.readAsText(file);
  }

  function aimingBarricade() {
    return selectedBarricade || Boolean(gesture && gesture.token && (!gesture.direct || gesture.moved));
  }

  function setBarricadeSelection(selected) {
    if (selectedBarricade === selected) return;
    selectedBarricade = selected;
    if (game) {
      renderTray();
      updateHint();
      renderBoard();
    }
  }

  function updateHint() {
    const moveHint = touchMode ? "Tippe auf ein Feld mit Punkt." : "Klicke ein Feld mit Punkt.";
    const placeHint = touchMode
      ? "Drücke lange auf eine innere Kante oder ziehe eine Barrikade dorthin."
      : "Setze eine Barrikade per Rechtsklick auf eine innere Kante.";
    if (!game) {
      modeHint.textContent = "";
      return;
    }
    if (canAnalyze()) {
      modeHint.textContent = "Analyse: Der Stand kann betrachtet, aber nicht gespielt werden.";
      return;
    }
    if (game.canContinue()) {
      modeHint.textContent = `Wähle, ob um den ${game.nextPlace}. Platz weitergespielt wird.`;
      return;
    }
    if (selectedBarricade) {
      modeHint.textContent = touchMode
        ? "Tippe auf eine innere Kante. Zum Abwählen tippe erneut auf die Barrikade."
        : "Klicke eine innere Kante, um die Barrikade zu setzen.";
      return;
    }
    const canMove = game.legalMoves(currentPlayer()).length > 0;
    const canBarricade = canUseBarricade();
    const hasBarricades = game.remaining(currentPlayer()) > 0;
    if (canMove && canBarricade) {
      modeHint.textContent = touchMode
        ? "Tippe auf ein Feld mit Punkt oder drücke lange auf eine innere Kante."
        : "Klicke ein Feld mit Punkt oder setze eine Barrikade per Rechtsklick auf eine innere Kante.";
    } else if (canMove) {
      modeHint.textContent = moveHint + (hasBarricades ? " Derzeit ist keine Barrikade setzbar." : "");
    } else {
      modeHint.textContent = placeHint;
    }
  }

  function colorOf(player) {
    return colors[game.players[player].color];
  }

  function turnName(player) {
    return `${player + 1}. Spieler`;
  }

  function goalColor(side) {
    const player = game.board.goalSides.indexOf(side);
    return player < 0 ? null : colorOf(player);
  }

  function isZug(action) {
    return Boolean(action && (action.type === "move" || action.type === "barricade"));
  }

  function zugCountUntil(item, limit) {
    let count = 0;
    const end = Math.max(0, Math.min(limit, item.actions.length));
    for (let i = 0; i < end; i += 1) {
      if (isZug(item.actions[i])) count += 1;
    }
    return count;
  }

  function currentZugNumber() {
    if (!record || !game || game.isOver()) return 0;
    return zugCountUntil(record, ply) + 1;
  }

  function zugLabel() {
    const number = currentZugNumber();
    return number ? number + ". Zug" : "";
  }

  function standLabel() {
    const total = record ? record.actions.length : 0;
    return "Stand " + ply + " von " + total;
  }

  function choosingStand() {
    return analysisSeekId !== null;
  }

  function setTurnStatus() {
    if (!game) return;
    if (canAnalyze()) {
      const zug = zugLabel();
      statusLine.textContent =
        "Analyse · " + standLabel() + (zug ? " · " + zug : "") + ".";
      return;
    }
    if (game.isOver()) {
      statusLine.textContent = resultText();
      return;
    }
    const passes = game.passes.map(player => `${turnName(player)} setzt aus. `).join("");
    const place = game.finishOrder.length ? ` · Spiel um den ${game.nextPlace}. Platz` : "";
    statusLine.textContent = `${passes}N = ${game.n} · ${zugLabel()} · ${turnName(game.current)} ist am Zug${place}.`;
  }

  function switchRecord(next, k, playing) {
    const state = TridorGame.gameAt(next, k);
    if (!state) return false;
    if (live && !archiveRecord(record)) return false;
    const nextLive = playing && state.awaitingDecision();
    if (!saveSession(next, k, nextLive)) return false;
    cancelGesture();
    selectedBarricade = false;
    endDismissed = false;
    undoFloor = 0;
    record = next;
    ply = k;
    live = nextLive;
    game = state;
    for (const button of gameList.querySelectorAll(".game-load")) {
      button.classList.toggle("is-current", button.dataset.id === record.id);
    }
    hideBoardMenu();
    hide(setupOverlay);
    hide(endOverlay);
    presentStand();
    return true;
  }

  function startRecord(startSnapshot) {
    const next = { id: TridorStore.newId(), savedAt: Date.now(), startSnapshot, actions: [] };
    return switchRecord(next, 0, true);
  }

  function startFromStand() {
    if (canAnalyze()) startRecord(game.snapshot());
  }

  function rankingPlaces() {
    return game.ranking.map((player, index) => ({ player, place: index + 1, color: colorOf(player) }));
  }

  function resultText() {
    if (game.stalemate) {
      return game.finishOrder.length
        ? `Niemand kann mehr ziehen. Der ${game.nextPlace}. Platz bleibt offen.`
        : "Niemand kann ziehen. Die Partie endet ohne Sieger.";
    }
    const last = game.finishOrder.at(-1);
    if (game.finishOrder.length === 1) return `${colorOf(last).adjective} Spieler gewinnt.`;
    return `${turnName(last)} erreicht den ${game.finishOrder.length}. Platz.`;
  }

  function showEnd() {
    hideBoardMenu();
    const canContinue = canPlay() && game.canContinue();
    endTitle.textContent = game.stalemate ? "Partie beendet" : resultText();
    endText.textContent = game.stalemate ? resultText() :
      `${turnName(game.current)} hat ein Zielfeld erreicht.`;
    endPodium.replaceChildren();
    endPodium.hidden = game.ranking.length < 2;
    for (const { player, place, color } of rankingPlaces()) {
      const entry = document.createElement("div");
      entry.className = "podium-place";
      const piece = document.createElement("span");
      piece.className = "podium-piece";
      piece.style.background = color.color;
      piece.setAttribute("role", "img");
      piece.setAttribute("aria-label", `${place}. Platz: ${color.name}, ${turnName(player)}`);
      const number = document.createElement("span");
      number.className = "podium-number";
      number.textContent = `${place}.`;
      entry.append(piece, number);
      endPodium.append(entry);
    }
    endContinue.hidden = !canContinue;
    endNew.classList.toggle("btn-primary", !canContinue);
    endNew.classList.toggle("btn-ghost", canContinue);
    show(endOverlay);
    (canContinue ? endContinue : endNew).focus();
  }

  function dismissEnd() {
    hide(endOverlay);
    endDismissed = true;
    renderTray();
    updateHint();
  }

  function presentStand() {
    if (!game) return;
    render();
    setTurnStatus();
    const showContinue = canPlay() && game.canContinue();
    const showFinished = atEnd() && !game.awaitingDecision();
    const showEndOverlay = showContinue || showFinished;
    if (
      showEndOverlay &&
      !choosingStand() &&
      !endDismissed &&
      !overlayOpen(setupOverlay) &&
      !overlayOpen(rulesOverlay)
    ) {
      showEnd();
    } else if (choosingStand() || !showEndOverlay) {
      hide(endOverlay);
    }
  }

  function renderPlayers() {
    playerList.innerHTML = game.players.map(function (meta, player) {
      const classes = [];
      if (!game.isOver() && game.current === player) classes.push("is-current");
      if (game.isFinished(player)) classes.push("is-finished");
      const current = classes.length ? ' class="' + classes.join(" ") + '"' : "";
      const color = colorOf(player);
      const place = game.placeOf(player);
      const extra = place !== null ? " · " + place + ". Platz" : "";
      return (
        "<li" +
        current +
        ">" +
        '<span class="player-swatch" style="background:' +
        color.color +
        '"></span>' +
        "<span><strong>" +
        turnName(player) +
        "</strong><small>" +
        color.name +
        " · Start " +
        seatNames[meta.seat] +
        " · Ziel " +
        seatNames[game.board.goalSides[player]] +
        extra +
        '</small><span class="player-brief">' +
        color.name +
        extra +
        "</span></span>" +
        "<span>" +
        game.remaining(player) +
        " B</span>" +
        "</li>"
      );
    }).join("");
  }

  function rankingMarkup(places) {
    return places
      .map(function (entry) {
        return (
          '<span class="turn-rank">' +
          '<span class="turn-rank-place">' +
          entry.place +
          ".</span>" +
          '<span class="swatch" style="background:' +
          entry.color.color +
          '"></span>' +
          "<span>" +
          turnName(entry.player) +
          "</span>" +
          "</span>"
        );
      })
      .join("");
  }

  function renderTurn() {
    turnBox.classList.remove("is-ranking");
    if (!game.isOver()) {
      const color = colorOf(game.current);
      turnBox.innerHTML =
        '<span class="swatch" style="background:' +
        color.color +
        '"></span><span>' +
        turnName(game.current) +
        "</span>";
      return;
    }
    const places = rankingPlaces();
    turnBox.classList.toggle("is-ranking", places.length > 0);
    turnBox.innerHTML = places.length ? rankingMarkup(places) : "<span>Kein Sieger</span>";
  }

  function renderTray() {
    barricadeTray.innerHTML = "";
    if (!game) return;
    const label = `Um den ${game.nextPlace}. Platz weiterspielen`;
    endContinue.textContent = label;
    continueChoice.textContent = label;

    touchUndo.hidden = !touchMode || !canPlay();
    touchUndo.disabled = !canUndoLastZug();
    if (!canPlayMove()) {
      continueChoice.hidden = !(canPlay() && game.canContinue() && endDismissed);
      return;
    }
    continueChoice.hidden = true;
    const left = game.remaining(currentPlayer());
    if (left <= 0) {
      const empty = document.createElement("p");
      empty.className = "tray-empty";
      empty.textContent = "Keine Barrikaden mehr.";
      barricadeTray.appendChild(empty);
      return;
    }
    const color = mutedBarricadeColor(colorOf(currentPlayer()).color);
    const canPlace = canUseBarricade();
    const count = touchMode ? 1 : left;
    for (let i = 0; i < count; i += 1) {
      const token = document.createElement("button");
      token.type = "button";
      token.className = "barricade-token" + (selectedBarricade ? " is-selected" : "");
      token.style.setProperty("--barricade-color", color);
      if (touchMode) token.textContent = "× " + left;
      token.disabled = !canPlace;
      token.setAttribute(
        "aria-label",
        (canPlace ? "Barrikade setzen" : "Derzeit keine Barrikade setzbar") +
          (touchMode ? ", verbleibend: " + left : "")
      );
      token.setAttribute("aria-pressed", selectedBarricade ? "true" : "false");
      barricadeTray.appendChild(token);
    }
  }

  function clientToSvg(clientX, clientY) {
    const matrix = boardSvg.getScreenCTM();
    if (!matrix) return null;
    return new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
  }

  function edgeHit(point, a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const length2 = dx * dx + dy * dy;
    if (length2 === 0) return null;
    let t = ((point.x - a.x) * dx + (point.y - a.y) * dy) / length2;
    t = Math.max(0, Math.min(1, t));
    return {
      t: t,
      dist: Math.hypot(point.x - (a.x + t * dx), point.y - (a.y + t * dy)),
    };
  }

  function nearCellCenter(svgPt) {
    return game.board.cells.some(function (cell) {
      const center = svgPoint(cell.center, game.board);
      return Math.hypot(svgPt.x - center.x, svgPt.y - center.y) < CELL_CENTER_GAP;
    });
  }

  function placementAt(svgPt, radius = DROP_RADIUS) {
    if (!game || !svgPt || nearCellCenter(svgPt)) return null;
    let best = null;
    let distance = Infinity;
    let centerDistance = Infinity;
    const epsilon = 1e-6;
    for (const placement of game.board.placements.values()) {
      const [a, b] = placement.points.map(p => svgPoint(p, game.board));
      const hit = edgeHit(svgPt, a, b);
      const along = hit.t * placement.edges.length;
      if (hit.dist > radius || Math.abs(along - Math.round(along)) < EDGE_END_GAP) continue;
      const offset = Math.abs(along - placement.edges.length / 2);
      const sameDistance = Math.abs(hit.dist - distance) <= epsilon;
      if (hit.dist < distance - epsilon || (sameDistance && offset < centerDistance - epsilon)) {
        best = placement;
        distance = hit.dist;
        centerDistance = offset;
      } else if (sameDistance && Math.abs(offset - centerDistance) <= epsilon) {
        best = null;
      }
    }
    return best;
  }

  function drawLine(placement, className, stroke, gap = 0) {
    const [a, b] = placement.points.map(p => svgPoint(p, game.board));
    const line = svgEl("line");
    line.setAttribute("x1", a.x + (b.x - a.x) * gap);
    line.setAttribute("y1", a.y + (b.y - a.y) * gap);
    line.setAttribute("x2", b.x - (b.x - a.x) * gap);
    line.setAttribute("y2", b.y - (b.y - a.y) * gap);
    line.setAttribute("class", className);
    if (stroke) line.setAttribute("stroke", stroke);
    boardSvg.appendChild(line);
  }

  function clearDragPreview() {
    boardSvg.querySelectorAll(".edge-preview").forEach(function (node) {
      node.remove();
    });
  }

  function showDropPreview(placement) {
    clearDragPreview();
    if (!placement) return;
    if (game.placementError(placement.key, currentPlayer())) {
      drawLine(placement, "edge-preview is-illegal");
    } else {
      drawLine(placement, "edge-preview", mutedBarricadeColor(colorOf(currentPlayer()).color));
    }
  }

  function isDirect(event) {
    return event.pointerType === "touch" || event.pointerType === "pen";
  }

  function phoneLayout() {
    return touchMode && window.matchMedia(PHONE_LAYOUT).matches;
  }

  function touchDragDelta() {
    return phoneLayout() ? { x: 0, y: -PHONE_DRAG_OFFSET } : { x: TOUCH_DRAG_OFFSET, y: 0 };
  }

  function setGamesOpen(open) {
    gamesCard.classList.toggle("is-open", open);
    gamesToggle.setAttribute("aria-expanded", open ? "true" : "false");
  }

  // A change of input must not move the board under an active pointer.
  function syncInputMode() {
    if (gesture || choosingStand() || directInput === touchMode) return;
    touchMode = directInput;
    document.body.classList.toggle("touch", touchMode);
    renderTray();
    updateHint();
    requestAnimationFrame(fitBoardToHud);
  }

  function finishGesture() {
    const current = gesture;
    gesture = null;
    clearTimeout(current.timer);
    if (current.token) {
      if (current.token.hasPointerCapture(current.id)) current.token.releasePointerCapture(current.id);
      document.body.classList.remove("is-dragging-barricade");
      hide(dragGhost);
      clearDragPreview();
    }
    return current;
  }

  function cancelGesture() {
    if (!gesture) return;
    consumed = true;
    const current = finishGesture();
    if (current.token && game) renderBoard();
  }

  function showDrag(event) {
    const delta = gesture.direct ? touchDragDelta() : { x: 0, y: 0 };
    const x = event.clientX + delta.x;
    const y = event.clientY + delta.y;
    dragGhost.style.left = x + "px";
    dragGhost.style.top = y + "px";
    const placement = placementAt(clientToSvg(x, y));
    if (placement !== gesture.placement) {
      gesture.placement = placement;
      showDropPreview(placement);
    }
    dragGhost.hidden = Boolean(placement);
  }

  function startDrag(event) {
    document.body.classList.add("is-dragging-barricade");
    dragGhost.style.background = mutedBarricadeColor(colorOf(currentPlayer()).color);
    renderBoard();
    showDrag(event);
  }

  function onBoardPointerDown(event) {
    if (gesture || !event.isPrimary || event.button !== 0 || topOverlay() || !canPlay()) return;
    const token = event.target.closest(".barricade-token");
    const direct = isDirect(event);
    if (token) {
      if (token.disabled || !canUseBarricade()) return;
    } else if (!direct || isOnHudCard(event.clientX, event.clientY, event.target)) {
      return;
    }
    gesture = {
      id: event.pointerId, direct, token,
      x: event.clientX, y: event.clientY,
      moved: false, placement: null,
    };
    if (token) {
      event.preventDefault();
      token.setPointerCapture(event.pointerId);
      if (!direct) startDrag(event);
    } else {
      gesture.timer = window.setTimeout(function () {
        consumed = true;
        const press = finishGesture();
        if (canPlay() && !topOverlay()) secondaryAction(press.x, press.y, TOUCH_EDGE_RADIUS);
      }, HOLD_MS);
    }
  }

  function onPointerMove(event) {
    if (!gesture || event.pointerId !== gesture.id) return;
    const distance = Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y);
    if (!gesture.moved && distance >= (gesture.direct ? TOUCH_THRESHOLD : DRAG_THRESHOLD)) {
      if (!gesture.token) {
        cancelGesture();
        return;
      }
      gesture.moved = true;
      if (gesture.direct) {
        startDrag(event);
        return;
      }
    }
    if (gesture.token && (!gesture.direct || gesture.moved)) showDrag(event);
  }

  function tryPlace(placement) {
    if (!canPlayMove() || gesture) return;
    const error = placement ? game.placementError(placement.key, currentPlayer()) :
      "Bitte eine eindeutige Position auf einer inneren Kante wählen.";
    if (error) {
      statusLine.textContent = error;
      renderBoard();
      return;
    }
    applyDecision({ type: "barricade", placement: placement.key });
  }

  function onPointerUp(event) {
    if (!gesture || event.pointerId !== gesture.id) return;
    const current = finishGesture();
    if (!current.token) return; // A short press is handled by the ordinary click.
    consumed = true;
    if (current.placement) {
      tryPlace(current.placement);
    } else if (!current.moved) {
      setBarricadeSelection(!selectedBarricade);
    } else {
      renderBoard();
    }
  }

  function onBoardClick(event) {
    if (gesture || !canPlayMove() || !selectedBarricade) return;
    tryPlace(placementAt(clientToSvg(event.clientX, event.clientY)));
  }

  function canUndoLastZug() {
    if (!canPlay() || record.actions.length <= undoFloor) return false;
    return isZug(record.actions[record.actions.length - 1]);
  }

  function hideBoardMenu() {
    hide(boardMenu);
  }

  function inset(rect, gap) {
    return {
      left: rect.left + gap, top: rect.top + gap,
      right: rect.right - gap, bottom: rect.bottom - gap,
    };
  }

  function hudCardRects(gap = 0) {
    return Array.from(boardPanel.querySelectorAll(".board-hud .card"),
      card => inset(card.getBoundingClientRect(), -gap));
  }

  function rectsOverlap(a, b) {
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  }

  function pointInRect(point, rect) {
    return (
      point.x >= rect.left &&
      point.x <= rect.right &&
      point.y >= rect.top &&
      point.y <= rect.bottom
    );
  }

  function playingFieldMarginPx() {
    const matrix = boardSvg.getScreenCTM();
    if (!matrix) return 10;
    return GOAL_STROKE * Math.hypot(matrix.a, matrix.b) + 4;
  }

  function isOnPlayingField(clientX, clientY) {
    const outline = boardCorners();
    if (!outline) return false;
    const point = { x: clientX, y: clientY };
    const margin = playingFieldMarginPx();
    return pointInPolygon(point, outline) || outline.some((a, i) =>
      edgeHit(point, a, outline[(i + 1) % outline.length]).dist <= margin);
  }

  function isOnHudCard(clientX, clientY, target) {
    if (target && target.closest && target.closest(".board-hud .card")) return true;
    const point = { x: clientX, y: clientY };
    return hudCardRects().some(rect => pointInRect(point, rect));
  }

  function clampMenuPosition(left, top, width, height) {
    const margin = 8;
    return {
      left: Math.max(margin, Math.min(left, window.innerWidth - width - margin)),
      top: Math.max(margin, Math.min(top, window.innerHeight - height - margin)),
    };
  }

  function boardMenuFits(left, top, layout) {
    const { width, height, outline, fieldPad, cards } = layout;
    const margin = 8;
    if (left < margin || top < margin) return false;
    if (left + width > window.innerWidth - margin) return false;
    if (top + height > window.innerHeight - margin) return false;
    const rect = {
      left: left,
      top: top,
      right: left + width,
      bottom: top + height,
    };
    if (outline && rectHitsBoard(inset(rect, -fieldPad), outline)) return false;
    return !cards.some(card => rectsOverlap(rect, card));
  }

  function setBoardMenuPosition(left, top) {
    boardMenu.style.left = left + "px";
    boardMenu.style.top = top + "px";
  }

  function nearestMenuFit(clientX, clientY, layout, step) {
    const { width, height } = layout;
    let best = null;
    let bestDist = Infinity;
    const maxTop = window.innerHeight - height - 8;
    const maxLeft = window.innerWidth - width - 8;

    function consider(left, top) {
      const dist = (left - clientX) * (left - clientX) + (top - clientY) * (top - clientY);
      if (dist < bestDist && boardMenuFits(left, top, layout)) {
        bestDist = dist;
        best = { left: left, top: top };
      }
    }

    if (maxLeft < 8 || maxTop < 8) return null;
    for (let top = 8; top < maxTop; top += step) {
      for (let left = 8; left < maxLeft; left += step) {
        consider(left, top);
      }
      consider(maxLeft, top);
    }
    for (let left = 8; left < maxLeft; left += step) {
      consider(left, maxTop);
    }
    consider(maxLeft, maxTop);
    return best;
  }

  function placeBoardMenu(clientX, clientY) {
    const { width, height } = boardMenu.getBoundingClientRect();
    const layout = {
      width, height, outline: boardCorners(),
      fieldPad: playingFieldMarginPx(), cards: hudCardRects(HUD_BOARD_GAP),
    };
    const candidates = [
      { left: clientX, top: clientY },
      { left: clientX - width, top: clientY },
      { left: clientX, top: clientY - height },
      { left: clientX - width, top: clientY - height },
    ];
    for (let i = 0; i < candidates.length; i += 1) {
      const clamped = clampMenuPosition(candidates[i].left, candidates[i].top, width, height);
      if (boardMenuFits(clamped.left, clamped.top, layout)) {
        setBoardMenuPosition(clamped.left, clamped.top);
        return true;
      }
    }
    const fit = nearestMenuFit(clientX, clientY, layout, 12) ||
      nearestMenuFit(clientX, clientY, layout, 4);
    if (!fit) return false;
    setBoardMenuPosition(fit.left, fit.top);
    return true;
  }

  function showBoardMenu(clientX, clientY) {
    btnUndo.disabled = !canUndoLastZug();
    show(boardMenu);
    if (!placeBoardMenu(clientX, clientY)) {
      hideBoardMenu();
      return;
    }
    if (!btnUndo.disabled) btnUndo.focus();
  }

  function undoLastZug() {
    if (!canUndoLastZug()) return false;
    cancelGesture();
    selectedBarricade = false;
    const next = { ...record, actions: record.actions.slice(0, -1) };
    const nextGame = TridorGame.gameAt(next, next.actions.length);
    if (!nextGame || !saveSession(next, next.actions.length, true)) return false;
    record = next;
    ply = record.actions.length;
    game = nextGame;

    undoFloor = record.actions.length;
    endDismissed = false;
    hide(endOverlay);
    hideBoardMenu();
    presentStand();
    return true;
  }

  function onBoardContextMenu(event) {
    if (event.target.closest(".board-hud .card") && !event.target.closest(".barricade-token")) return;
    if (!directInput && !boardSvg.contains(event.target)) return;
    event.preventDefault();
    if (gesture || directInput || isDirect(event) || topOverlay()) return;
    secondaryAction(event.clientX, event.clientY, RIGHT_CLICK_RADIUS);
    if (touchMode) requestAnimationFrame(syncInputMode);
  }

  function secondaryAction(x, y, radius) {
    if (isOnHudCard(x, y)) return;
    if (isOnPlayingField(x, y)) {
      if (!canPlayMove()) return;
      if (game.remaining(currentPlayer()) <= 0) {
        statusLine.textContent = "Du hast keine Barrikaden mehr.";
        return;
      }
      tryPlace(placementAt(clientToSvg(x, y), radius));
      return;
    }
    showBoardMenu(x, y);
  }

  function tryMove(cellId) {
    if (gesture || !canPlayMove() || selectedBarricade) return;
    applyDecision({ type: "move", cellId: cellId });
  }

  function svgEl(name) {
    return document.createElementNS("http://www.w3.org/2000/svg", name);
  }

  function goalPaint(cell, defs) {
    const paints = cell.outerEdges.map(edge => goalColor(edge.side)).filter(Boolean);
    if (!paints.length) return null;
    if (paints.length === 1) return paints[0].goalFill;
    const from = svgPoint(cell.outerEdges[0].mid, game.board);
    const to = svgPoint(cell.outerEdges[1].mid, game.board);
    const gradient = svgEl("linearGradient");
    const id = "goal-split-" + cell.id;
    gradient.setAttribute("id", id);
    gradient.setAttribute("gradientUnits", "userSpaceOnUse");
    gradient.setAttribute("x1", from.x);
    gradient.setAttribute("y1", from.y);
    gradient.setAttribute("x2", to.x);
    gradient.setAttribute("y2", to.y);
    paints.forEach(function (paint, index) {
      const stop = svgEl("stop");
      stop.setAttribute("offset", index === 0 ? "0%" : "100%");
      stop.setAttribute("stop-color", paint.goalFill);
      gradient.appendChild(stop);
    });
    defs.appendChild(gradient);
    return "url(#" + id + ")";
  }

  function renderBoard() {
    if (!game) return;
    const board = game.board;
    boardPanel.dataset.variant = game.variant;
    const width = board.width + PAD * 2;
    const height = board.height + PAD * 2;
    boardSvg.setAttribute("viewBox", "0 0 " + width + " " + height);
    boardSvg.style.aspectRatio = width + " / " + height;
    boardSvg.innerHTML = "";

    const defs = svgEl("defs");
    boardSvg.appendChild(defs);

    const legalMoves = !canPlayMove() || aimingBarricade() ? [] : game.legalMoves(currentPlayer());
    board.cells.forEach(function (cell) {
      const polygon = svgEl("polygon");
      polygon.setAttribute("points", polygonPoints(cell, board));
      polygon.setAttribute("class", "cell");
      polygon.dataset.cell = String(cell.id);

      const fill = goalPaint(cell, defs);
      if (fill) {
        polygon.classList.add("is-goal");
        polygon.style.setProperty("--goal-fill", fill);
      }

      if (legalMoves.indexOf(cell.id) !== -1) {
        polygon.classList.add("is-legal");
        polygon.setAttribute("tabindex", "0");
        polygon.setAttribute("role", "button");
        polygon.setAttribute("aria-label", "Auf Feld " + (cell.id + 1) + " ziehen");
        polygon.addEventListener("click", function () {
          tryMove(cell.id);
        });
        polygon.addEventListener("keydown", function (event) {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            tryMove(cell.id);
          }
        });
      }

      boardSvg.appendChild(polygon);
    });

    legalMoves.forEach(function (cellId) {
      const cell = board.cells[cellId];
      const center = svgPoint(cell.center, board);
      const dot = svgEl("circle");
      dot.setAttribute("cx", center.x);
      dot.setAttribute("cy", center.y);
      dot.setAttribute("r", 0.075);
      dot.setAttribute("class", "move-dot");
      boardSvg.appendChild(dot);
    });

    board.sides.forEach(function (side) {
      const points = board.offsetSidePoints(
        side,
        GOAL_STROKE / 2 - CELL_STROKE / 2
      );
      const line = svgEl("polyline");
      line.setAttribute(
        "points",
        points
          .map(function (point) {
            const p = svgPoint(point, board);
            return p.x + "," + p.y;
          })
          .join(" ")
      );
      line.setAttribute("class", "side-goal");
      line.setAttribute("stroke", goalColor(side)?.color ?? "var(--line)");
      boardSvg.appendChild(line);
    });

    if (aimingBarricade() && canPlayMove()) {
      for (const key of game.legalBarricades(currentPlayer())) {
        drawLine(board.placements.get(key), "edge-legal", null, EDGE_END_GAP);
      }
    }
    for (const [key, owner] of game.barricades) {
      drawLine(board.placements.get(key), "edge-barricade", mutedBarricadeColor(colorOf(owner).color));
    }

    game.positions.forEach(function (cellId, player) {
      const cell = board.cells[cellId];
      const center = svgPoint(cell.center, board);
      const figure = svgEl("circle");
      figure.setAttribute("cx", center.x);
      figure.setAttribute("cy", center.y);
      figure.setAttribute("r", 0.22);
      figure.setAttribute(
        "class",
        "figure" + (!game.isOver() && player === game.current ? " is-current" : "")
      );
      figure.setAttribute("fill", colorOf(player).color);
      boardSvg.appendChild(figure);
    });
  }

  function applyDecision(action) {
    if (!canPlay()) return;
    if (!game.applyDecision(action)) return;
    const next = { ...record, actions: [...record.actions, recordedAction(action, Date.now())] };
    if (!saveSession(next, next.actions.length, true)) {
      game = TridorGame.gameAt(record, ply);
      render();
      return;
    }
    record = next;
    ply = next.actions.length;
    selectedBarricade = false;
    endDismissed = false;
    if (!game.awaitingDecision() && archiveRecord(record)) {
      live = false;
      saveSession(record, ply, false);
    }
    presentStand();
  }

  function continuePlaying() {
    applyDecision({ type: "continue" });
  }

  function boardCorners() {
    if (!game) return null;
    const matrix = boardSvg.getScreenCTM();
    if (!matrix) return null;
    return game.board.outerCorners.map(function (point) {
      const { x, y } = svgPoint(point, game.board);
      return new DOMPoint(x, y).matrixTransform(matrix);
    });
  }

  function pointInPolygon(point, polygon) {
    let positive = false;
    let negative = false;
    for (let i = 0; i < polygon.length; i++) {
      const a = polygon[i];
      const b = polygon[(i + 1) % polygon.length];
      const cross = (b.x - a.x) * (point.y - a.y) - (b.y - a.y) * (point.x - a.x);
      if (cross < 0) negative = true;
      if (cross > 0) positive = true;
    }
    return !(positive && negative);
  }

  function segmentsCross(a, b, c, d) {
    function orient(p, q, r) {
      return (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
    }
    const o1 = orient(a, b, c);
    const o2 = orient(a, b, d);
    const o3 = orient(c, d, a);
    const o4 = orient(c, d, b);
    return o1 * o2 < 0 && o3 * o4 < 0;
  }

  function rectHitsBoard(rect, outline) {
    const corners = [
      { x: rect.left, y: rect.top },
      { x: rect.right, y: rect.top },
      { x: rect.right, y: rect.bottom },
      { x: rect.left, y: rect.bottom },
    ];
    return corners.some(point => pointInPolygon(point, outline)) ||
      outline.some(point => pointInRect(point, rect)) ||
      outline.some((a, i) => corners.some((c, j) =>
        segmentsCross(a, outline[(i + 1) % outline.length], c, corners[(j + 1) % corners.length])));
  }

  const BOARD_EDGE_GAP = 8;
  const HUD_BOARD_GAP = 8;

  // Test candidate transforms in screen coordinates without forcing layout
  // for every step of the search.
  function bestBoardShift(layout, scale) {
    const { corners, center, panel, cards } = layout;
    const scaled = corners.map(function (point) {
      return {
        x: center.x + (point.x - center.x) * scale,
        y: center.y + (point.y - center.y) * scale,
      };
    });
    let best = null;
    function consider(x, y) {
      const dist = x * x + y * y;
      if (best && best.dist <= dist) return;
      if (!scaled.every(point => pointInRect({ x: point.x + x, y: point.y + y }, panel))) return;
      const outline = scaled.map(point => ({ x: point.x + x, y: point.y + y }));
      if (cards.some(rect => rectHitsBoard(rect, outline))) return;
      best = { x, y, dist };
    }
    consider(0, 0);
    if (best) return best;
    for (let y = -160; y <= 160; y += 8) {
      for (let x = -160; x <= 160; x += 8) consider(x, y);
    }
    if (!best) return null;
    const origin = best;
    for (let y = origin.y - 8; y <= origin.y + 8; y += 2) {
      for (let x = origin.x - 8; x <= origin.x + 8; x += 2) consider(x, y);
    }
    return best;
  }

  function fitBoardToHud() {
    if (!game || gesture) return;
    boardSvg.style.transform = "";
    if (getComputedStyle(boardPanel.querySelector(".board-hud")).position !== "absolute") return;
    const corners = boardCorners();
    if (!corners) return;
    const box = boardSvg.getBoundingClientRect();
    const layout = {
      corners,
      center: { x: box.left + box.width / 2, y: box.top + box.height / 2 },
      panel: inset(boardPanel.getBoundingClientRect(), BOARD_EDGE_GAP),
      cards: hudCardRects(HUD_BOARD_GAP),
    };
    if (corners.every(point => pointInRect(point, layout.panel)) &&
        !layout.cards.some(rect => rectHitsBoard(rect, corners))) return;
    let low = 0.55;
    let high = 1;
    let best = null;
    for (let i = 0; i < 12; i += 1) {
      const mid = (low + high) / 2;
      const shift = bestBoardShift(layout, mid);
      if (shift) {
        best = { scale: mid, x: shift.x, y: shift.y };
        low = mid;
      } else {
        high = mid;
      }
    }
    boardSvg.style.transform = best
      ? `translate(${best.x}px, ${best.y}px) scale(${best.scale})`
      : "scale(0.55)";
  }

  function pad2(value) {
    return String(value).padStart(2, "0");
  }

  function formatSavedAt(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return (
      date.getFullYear() +
      "-" +
      pad2(date.getMonth() + 1) +
      "-" +
      pad2(date.getDate()) +
      ", " +
      pad2(date.getHours()) +
      ":" +
      pad2(date.getMinutes())
    );
  }

  function renderGames() {
    gamesEmpty.hidden = archive.length > 0;
    gameList.hidden = archive.length === 0;

    const html = archive
      .map(function (item) {
        const current = record && record.id === item.id ? " is-current" : "";
        const { moves: zuege, status, count } = summary(item);
        return (
          "<li>" +
          '<button type="button" class="game-load' +
          current +
          '" data-id="' +
          item.id +
          '"><strong>' +
          formatSavedAt(item.savedAt) +
          `</strong><small>${count} Spieler · N = ` +
          item.startSnapshot.n +
          " · " +
          zuege +
          (zuege === 1 ? " Zug" : " Züge") +
          (status ? " · " + status : "") +
          "</small></button>" +
          '<button type="button" class="icon-btn game-delete" data-id="' +
          item.id +
          '" aria-label="Partie löschen" title="Partie löschen">' +
          '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"></path></svg>' +
          "</button>" +
          "</li>"
        );
      })
      .join("");
    const scrollTop = gameList.scrollTop;
    gameList.innerHTML = html;
    gameList.scrollTop = scrollTop;
  }

  function renderAnalysis() {
    const analyzing = canAnalyze();
    analysisPanel.hidden = !analyzing;
    if (!analyzing) {
      analysisSeekId = null;
      return;
    }
    setGamesOpen(true);
    const total = record.actions.length;
    const ratio = total === 0 ? 0 : ply / total;
    const label = standLabel();
    analysisStep.textContent = label;
    analysisProgress.setAttribute("aria-valuemax", String(total));
    analysisProgress.setAttribute("aria-valuenow", String(ply));
    analysisProgress.setAttribute("aria-valuetext", label);
    analysisProgressFill.style.width = ratio * 100 + "%";
    analysisProgressThumb.style.left = ratio * 100 + "%";
    btnFirst.disabled = ply <= 0;
    btnPrev.disabled = ply <= 0;
    btnNext.disabled = ply >= total;
    btnLast.disabled = ply >= total;
  }

  function render() {
    if (!game) {
      analysisPanel.hidden = true;
      analysisSeekId = null;
      continueChoice.hidden = true;
      boardSvg.innerHTML = "";
      boardSvg.style.transform = "";
      turnBox.innerHTML = "";
      turnBox.classList.remove("is-ranking");
      playerList.innerHTML = "";
      barricadeTray.innerHTML = "";
      statusLine.textContent = "";
      touchUndo.hidden = true;
      updateHint();
      return;
    }
    renderTurn();
    renderPlayers();
    renderTray();
    renderAnalysis();
    updateHint();
    renderBoard();
    requestAnimationFrame(fitBoardToHud);
  }

  function setPly(next) {
    if (!canAnalyze()) return;
    const target = Math.max(0, Math.min(record.actions.length, next));
    if (target === ply) return;
    const state = TridorGame.gameAt(record, target);
    if (!state) return;
    game = state;
    ply = target;
    endDismissed = false;
    if (!choosingStand()) saveSession(record, ply, live);
    presentStand();
  }

  function plyFromProgressX(clientX) {
    const total = record ? record.actions.length : 0;
    const rect = analysisProgressTrack.getBoundingClientRect();
    if (total <= 0 || rect.width <= 0) return 0;
    const ratio = (clientX - rect.left) / rect.width;
    return Math.round(Math.max(0, Math.min(1, ratio)) * total);
  }

  function seekAnalysis(event) {
    if (analysisSeekId !== event.pointerId) return;
    setPly(plyFromProgressX(event.clientX));
  }

  function stopAnalysisSeek(event) {
    if (!choosingStand() || analysisSeekId !== event.pointerId) return;
    analysisSeekId = null;
    if (!canAnalyze()) return;
    saveSession(record, ply, live);
    presentStand();
  }

  function loadSaved(id) {
    const item = archive.find(entry => entry.id === id);
    if (item) switchRecord(item, item.actions.length, false);
  }

  function deleteSaved(id) {
    if (!window.confirm("Diese gespeicherte Partie löschen?")) return;
    if (!saveArchive(TridorStore.removeGame(archive, id))) return;
    if (record?.id === id) {
      cancelGesture();
      hideBoardMenu();
      hide(endOverlay);
      record = null;
      game = null;
      ply = 0;
      live = false;
      saveSession(null);
      render();
      openSetup();
    }
    requestAnimationFrame(fitBoardToHud);
  }

  function closeSetup() {
    if (!game) return;
    hide(setupOverlay);
    setupError.hidden = true;
    setupError.textContent = "";
    presentStand();
  }

  function openSetup() {
    cancelGesture();
    selectedBarricade = false;
    hideBoardMenu();
    hide(endOverlay);
    setupCancel.hidden = !game;
    show(setupOverlay);
    hide(setupError);
    TridorSetup.open();
  }

  function closeTopOverlay() {
    if (overlayOpen(rulesOverlay)) {
      closeRules();
      return true;
    }
    if (overlayOpen(setupOverlay)) {
      closeSetup();
      return true;
    }
    if (overlayOpen(endOverlay)) {
      dismissEnd();
      return true;
    }
    if (!boardMenu.hidden) {
      hideBoardMenu();
      return true;
    }
    return false;
  }

  document.getElementById("btn-rules").addEventListener("click", openRules);
  document.getElementById("setup-rules").addEventListener("click", openRules);
  document.getElementById("end-rules").addEventListener("click", openRules);
  rulesClose.addEventListener("click", closeRules);
  document.getElementById("btn-new").addEventListener("click", openSetup);
  endNew.addEventListener("click", openSetup);
  endContinue.addEventListener("click", continuePlaying);
  continueChoice.addEventListener("click", continuePlaying);
  setupCancel.addEventListener("click", closeSetup);
  document.getElementById("end-board").addEventListener("click", dismissEnd);
  endOverlay.addEventListener("click", function (event) {
    if (event.target === endOverlay) dismissEnd();
  });
  btnFirst.addEventListener("click", function () {
    setPly(0);
  });
  btnPrev.addEventListener("click", function () {
    setPly(ply - 1);
  });
  btnNext.addEventListener("click", function () {
    setPly(ply + 1);
  });
  btnLast.addEventListener("click", function () {
    setPly(record ? record.actions.length : 0);
  });
  analysisProgress.addEventListener("pointerdown", function (event) {
    if (!canAnalyze() || event.button !== 0 || choosingStand()) return;
    event.preventDefault();
    analysisSeekId = event.pointerId;
    analysisProgress.focus();
    analysisProgress.setPointerCapture(event.pointerId);
    seekAnalysis(event);
  });
  analysisProgress.addEventListener("pointermove", seekAnalysis);
  analysisProgress.addEventListener("pointerup", stopAnalysisSeek);
  analysisProgress.addEventListener("pointercancel", stopAnalysisSeek);
  analysisProgress.addEventListener("lostpointercapture", stopAnalysisSeek);
  btnExport.addEventListener("click", exportGames);
  btnImport.addEventListener("click", function () {
    importFile.click();
  });
  importFile.addEventListener("change", function () {
    const file = importFile.files && importFile.files[0];
    importFile.value = "";
    importGames(file);
  });
  btnFork.addEventListener("click", startFromStand);
  gamesToggle.addEventListener("click", function () {
    setGamesOpen(!gamesCard.classList.contains("is-open"));
  });
  gameList.addEventListener("click", function (event) {
    const load = event.target.closest(".game-load");
    const remove = event.target.closest(".game-delete");
    if (load) loadSaved(load.getAttribute("data-id"));
    if (remove) deleteSaved(remove.getAttribute("data-id"));
  });

  boardPanel.addEventListener("pointerdown", onBoardPointerDown);
  boardPanel.addEventListener("contextmenu", onBoardContextMenu);
  boardSvg.addEventListener("click", onBoardClick);
  barricadeTray.addEventListener("click", function (event) {
    if (event.target.closest(".barricade-token:enabled")) setBarricadeSelection(!selectedBarricade);
  });
  btnUndo.addEventListener("click", undoLastZug);
  touchUndo.addEventListener("click", undoLastZug);
  document.addEventListener("pointerdown", function (event) {
    if (gesture || !event.isPrimary) {
      cancelGesture();
      consumed = true;
      event.stopPropagation();
      return;
    }
    consumed = false;
    directInput = isDirect(event);
    if (!boardMenu.hidden && !boardMenu.contains(event.target)) hideBoardMenu();
  }, true);
  // A delayed compatibility click belongs to this gesture until the next
  // pointerdown. Keyboard and assistive clicks have no pointer click count.
  document.addEventListener("click", function (event) {
    if (consumed && (event.detail !== 0 || isDirect(event))) {
      event.preventDefault();
      event.stopPropagation();
    }
    if (directInput !== touchMode) requestAnimationFrame(syncInputMode);
  }, true);
  window.addEventListener("resize", function () {
    cancelGesture();
    hideBoardMenu();
    requestAnimationFrame(fitBoardToHud);
  });
  window.addEventListener("blur", cancelGesture);
  window.addEventListener("scroll", function () {
    cancelGesture();
    hideBoardMenu();
  }, true);
  document.addEventListener("pointermove", onPointerMove);
  document.addEventListener("pointerup", function (event) {
    onPointerUp(event);
    if (consumed) syncInputMode();
  });
  function onPointerLost(event) {
    if (gesture && gesture.id === event.pointerId) cancelGesture();
  }
  document.addEventListener("pointercancel", onPointerLost);
  document.addEventListener("lostpointercapture", onPointerLost);

  setupForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const settings = TridorSetup.read();
    let start;
    try {
      start = TridorGame.create(settings);
    } catch (error) {
      if (!(error instanceof RangeError)) throw error;
      setupError.textContent = error.message;
      show(setupError);
      return;
    }
    hide(setupError);
    if (!startRecord(start.snapshot())) return;
    if (!TridorStore.saveLastSetup(settings).ok) {
      storageError("Die letzte Startwahl konnte nicht gespeichert werden.");
    }
  });

  rulesOverlay.addEventListener("click", function (event) {
    if (event.target === rulesOverlay) closeRules();
  });
  setupOverlay.addEventListener("click", function (event) {
    if (event.target === setupOverlay) closeSetup();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (closeTopOverlay()) return;
      cancelGesture();
      setBarricadeSelection(false);
      return;
    }
    if (!topOverlay() && canAnalyze()) {
      if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
        event.preventDefault();
        setPly(ply - 1);
        return;
      }
      if (event.key === "ArrowRight" || event.key === "ArrowUp") {
        event.preventDefault();
        setPly(ply + 1);
        return;
      }
      if (event.key === "Home") {
        event.preventDefault();
        setPly(0);
        return;
      }
      if (event.key === "End") {
        event.preventDefault();
        setPly(record.actions.length);
        return;
      }
    }
    if (event.key !== "Tab") return;
    const overlay = topOverlay();
    if (!overlay) return;
    const items = focusableIn(overlay);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  function restoreSession() {
    const loaded = TridorStore.loadArchive();
    archive = loaded.records.filter(summary);
    if (!loaded.ok || archive.length !== loaded.storedCount) {
      setGamesNote("Nicht lesbare Partien wurden ausgelassen.");
    }
    renderGames();
    const session = TridorStore.loadSession();
    if (session && summary(session.record)) {
      const item = session.record;
      if (!session.live) {
        if (switchRecord(item, session.k, false)) return;
      } else if (item.actions.length) {
        // A failed archive write must not discard the last persisted session.
        const archived = archiveRecord(item);
        if (switchRecord(item, item.actions.length, !archived)) return;
      } else saveSession(null);
    }
    render();
    openSetup();
  }

  restoreSession();
})();
