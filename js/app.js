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
  const inputN = document.getElementById("input-n");
  const inputB = document.getElementById("input-b");
  const inputFirstColor = document.getElementById("input-first-color");
  const inputFirstSeat = document.getElementById("input-first-seat");
  const inputSecondColor = document.getElementById("input-second-color");
  const setupSecondSeat = document.getElementById("setup-second-seat");
  const setupThirdColor = document.getElementById("setup-third-color");
  const setupThirdSeat = document.getElementById("setup-third-seat");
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
  const PLAYERS = TridorGame.PLAYERS;
  const COLORS = TridorGame.COLORS;
  const NEXT = TridorGame.NEXT;
  const DEFAULTS = TridorGame.DEFAULTS;
  const LIMITS = TridorGame.LIMITS;
  const DROP_RADIUS = 0.36;
  const RIGHT_CLICK_RADIUS = 0.12;
  const EDGE_END_GAP = 0.2;
  const CELL_CENTER_GAP = 0.16;
  const DRAG_THRESHOLD = 5;
  const TOUCH_THRESHOLD = 10;
  const HOLD_MS = 500;
  const TOUCH_EDGE_RADIUS = 0.18;
  const TOUCH_DRAG_OFFSET = 180;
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
  let renderedGamesHtml = null;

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
      return !el.disabled;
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
    return canPlay() && !game.canContinueForSecond();
  }

  function canAnalyze() {
    return Boolean(record && game && !canPlay());
  }

  function canUseBarricade() {
    return canPlayMove() && game.hasLegalBarricade(currentPlayer());
  }

  function newId() {
    return String(Date.now()) + "-" + Math.random().toString(16).slice(2);
  }

  function cloneRecord(source) {
    return {
      id: source.id,
      savedAt: source.savedAt,
      startSnapshot: JSON.parse(JSON.stringify(source.startSnapshot)),
      actions: source.actions.map(function (action) {
        return TridorGame.cloneAction(action);
      }),
    };
  }

  function syncView() {
    game = record ? TridorGame.gameAt(record, ply) : null;
    return Boolean(game);
  }

  function persistSession() {
    if (!record) {
      TridorStore.saveSession(null);
      return;
    }
    const result = TridorStore.saveSession({
      record: record,
      k: ply,
      live: live,
    });
    if (!result.ok) {
      statusLine.textContent = "Die Partie konnte nicht gespeichert werden.";
    }
  }

  function persistArchive() {
    return TridorStore.saveArchive(archive).ok;
  }

  function persistArchiveOrStatus() {
    if (persistArchive()) return true;
    statusLine.textContent = "Die Partienliste konnte nicht gespeichert werden.";
    return false;
  }

  function archiveRecord(source) {
    if (!source || !source.actions.length) return;
    archive = TridorStore.upsertGame(archive, cloneRecord(source));
    persistArchiveOrStatus();
  }

  function playableRecord(item) {
    return TridorStore.isRecordShape(item) && Boolean(TridorGame.gameAt(item, item.actions.length));
  }

  function takenIds() {
    const ids = {};
    if (record) ids[record.id] = true;
    archive.forEach(function (item) {
      ids[item.id] = true;
    });
    return ids;
  }

  function exportGames() {
    const blob = new Blob([JSON.stringify(archive.filter(playableRecord))], {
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
    const usable = incoming
      .filter(function (item) {
        return playableRecord(item) && (!record || item.savedAt !== record.savedAt);
      })
      .map(cloneRecord);
    const merged = TridorStore.mergeGames(archive, usable);
    const added = merged.added;
    const ids = takenIds();
    added.forEach(function (item) {
      if (ids[item.id]) item.id = newId();
      ids[item.id] = true;
    });
    const previous = archive;
    archive = merged.records;
    if (!persistArchive()) {
      archive = previous;
      setGamesNote("Die Partienliste konnte nicht gespeichert werden.");
      return;
    }
    renderGames();
    requestAnimationFrame(fitBoardToHud);
    setGamesNote(importMessage(added.length, incoming.length - added.length));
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

  function endSession() {
    if (!live) return;
    archiveRecord(record);
    live = false;
    persistSession();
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
    if (game.canContinueForSecond()) {
      modeHint.textContent = "Wähle, ob um den 2. Platz weitergespielt wird.";
      return;
    }
    if (!game.awaitingDecision()) {
      modeHint.textContent = "Die Partie ist beendet.";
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
    const hasBarricades = game.barricadesLeft[currentPlayer()] > 0;
    if (canMove && canBarricade) {
      modeHint.textContent = touchMode
        ? "Tippe auf ein Feld mit Punkt oder drücke lange auf eine innere Kante."
        : "Klicke ein Feld mit Punkt oder setze eine Barrikade per Rechtsklick auf eine innere Kante.";
    } else if (canMove) {
      modeHint.textContent = moveHint + (hasBarricades ? " Derzeit ist keine Barrikade setzbar." : "");
    } else if (canBarricade) {
      modeHint.textContent = placeHint;
    } else {
      modeHint.textContent = "Keine legale Aktion.";
    }
  }

  function colorOf(player) {
    return COLORS[game.colors[player]];
  }

  function turnName(player) {
    return game.order.indexOf(player) + 1 + ". Spieler";
  }

  function sideColor(side) {
    return colorOf(game.playerForGoalSide(side)).color;
  }

  function fillSelect(select, items, selected) {
    select.innerHTML = items
      .map(function (item) {
        return (
          '<option value="' +
          item.value +
          '"' +
          (item.value === selected ? " selected" : "") +
          ">" +
          item.label +
          "</option>"
        );
      })
      .join("");
  }

  function fillColorSelect(select, colors, selected) {
    fillSelect(
      select,
      colors.map(function (color) {
        return { value: color, label: COLORS[color].name };
      }),
      selected
    );
  }

  function fillSeatSelect(select, selected) {
    fillSelect(
      select,
      PLAYERS.map(function (player, index) {
        return { value: index, label: player.seat };
      }),
      selected
    );
  }

  function syncSecondColor() {
    const firstColor = Number(inputFirstColor.value);
    const previous = Number(inputSecondColor.value);
    const choices = TridorGame.otherColors(firstColor);
    const selected = choices.indexOf(previous) !== -1 ? previous : choices[0];
    fillColorSelect(inputSecondColor, choices, selected);
    updateSetupPlayers();
  }

  function updateSetupPlayers() {
    const first = Number(inputFirstSeat.value);
    const second = NEXT[first];
    const third = NEXT[second];
    const thirdColor = TridorGame.remainingColor(
      Number(inputFirstColor.value),
      Number(inputSecondColor.value)
    );
    setupSecondSeat.textContent = PLAYERS[second].seat;
    setupThirdColor.textContent = COLORS[thirdColor].name;
    setupThirdSeat.textContent = PLAYERS[third].seat;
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

  function zugCount(item) {
    return zugCountUntil(item, item.actions.length);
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
    if (game.canContinueForSecond()) {
      statusLine.textContent = winnerHeadline(game.firstFinisher()) + ".";
      return;
    }
    if (!game.awaitingDecision()) return;
    if (game.lastSettle && game.lastSettle.passes.length) {
      statusLine.textContent = passNotes(game.lastSettle);
      return;
    }
    statusLine.textContent =
      "N = " +
      game.n +
      " · " +
      zugLabel() +
      " · " +
      turnName(game.current) +
      " ist am Zug.";
  }

  function passNotes(result) {
    if (!result || !result.passes.length) return "";
    const notes = result.passes.map(function (player, index) {
      let text =
        turnName(player) + " konnte weder ziehen noch eine Barrikade setzen und setzt aus.";
      if (!(result.stalemate && index === result.passes.length - 1)) {
        const zug = zugLabel();
        text += " " + (zug ? zug + " · " : "") + turnName(game.current) + " ist am Zug.";
      }
      return text;
    });
    if (result.stalemate) notes.push(stalemateText());
    return notes.join(" ");
  }

  function startRecord(startSnapshot) {
    cancelGesture();
    selectedBarricade = false;
    endDismissed = false;
    record = {
      id: newId(),
      savedAt: Date.now(),
      startSnapshot: startSnapshot,
      actions: [],
    };
    ply = 0;
    live = true;
    undoFloor = 0;
    hideBoardMenu();
    if (!syncView()) {
      record = null;
      live = false;
      game = null;
      persistSession();
      render();
      return false;
    }
    hide(setupOverlay);
    hide(endOverlay);
    persistSession();
    if (!game.awaitingDecision()) endSession();
    presentStand("");
    return true;
  }

  function startFromSettings(settings) {
    endSession();
    const started = TridorGame.create(settings);
    if (!startRecord(started.snapshot())) openSetup();
  }

  function startFromStand() {
    if (!canAnalyze() || !game) return;
    const snapshot = game.snapshot();
    endSession();
    if (!startRecord(snapshot)) openSetup();
  }

  function playerForPlace(place) {
    return game.order.find(function (player) {
      return game.placeOf(player) === place;
    });
  }

  function rankingComplete() {
    return Boolean(game && game.continuingForSecond && game.finishOrder.length >= 2);
  }

  function rankingPlaces() {
    if (!rankingComplete()) return [];
    const places = [];
    for (let place = 1; place <= 3; place += 1) {
      const player = playerForPlace(place);
      if (player === undefined) return [];
      places.push({
        place: place,
        player: player,
        color: colorOf(player),
      });
    }
    return places;
  }

  function fillPodiumPlace(entry, pieceId) {
    const piece = document.getElementById(pieceId);
    piece.style.background = entry.color.color;
    piece.setAttribute(
      "aria-label",
      entry.place + ". Platz: " + entry.color.name + ", " + turnName(entry.player)
    );
  }

  function renderPodium() {
    const places = rankingPlaces();
    const showPodium = places.length === 3;
    endPodium.hidden = !showPodium;
    endText.hidden = showPodium;
    if (!showPodium) return;
    fillPodiumPlace(places[0], "podium-first-piece");
    fillPodiumPlace(places[1], "podium-second-piece");
    fillPodiumPlace(places[2], "podium-third-piece");
  }

  function winnerHeadline(player) {
    return colorOf(player).adjective + " Spieler gewinnt";
  }

  function winText(player) {
    return (
      turnName(player) +
      " hat ein Zielfeld der " +
      PLAYERS[player].goal +
      " erreicht."
    );
  }

  function stalemateText() {
    const first = game.firstFinisher();
    if (first !== null) {
      return (
        turnName(first) +
        " hat den 1. Platz. Die übrigen Spieler können nicht mehr ziehen. Der 2. Platz bleibt offen."
      );
    }
    return "Niemand kann ziehen. Die Partie endet ohne Sieger.";
  }

  function firstPlaceText() {
    const zug = zugLabel();
    return (
      turnName(game.firstFinisher()) +
      " hat den 1. Platz. " +
      (zug ? zug + " · " : "") +
      turnName(game.current) +
      " ist am Zug. Es geht um den 2. Platz."
    );
  }

  function endPresentation() {
    if (game.stalemate) {
      return {
        title: "Partie beendet",
        text: stalemateText(),
        status: stalemateText(),
      };
    }
    if (rankingPlaces().length === 3) {
      return {
        title: "Partie beendet",
        text: "",
        status: "Partie beendet.",
      };
    }
    const first = game.firstFinisher();
    return {
      title: winnerHeadline(first),
      text: winText(first),
      status: winnerHeadline(first) + ".",
    };
  }

  function showEnd() {
    hideBoardMenu();
    const view = endPresentation();
    const canContinue = canPlay() && game.canContinueForSecond();
    endTitle.textContent = view.title;
    endText.textContent = view.text;
    renderPodium();
    endContinue.hidden = !canContinue;
    endNew.classList.toggle("btn-primary", !canContinue);
    endNew.classList.toggle("btn-ghost", canContinue);
    show(endOverlay);
    if (canContinue) endContinue.focus();
  }

  function dismissEnd() {
    hide(endOverlay);
    endDismissed = true;
    renderTray();
    updateHint();
  }

  function presentStand(notes) {
    if (!game) return;
    render();
    if (notes) statusLine.textContent = notes;
    else setTurnStatus();
    const showContinue = canPlay() && game.canContinueForSecond();
    const showFinished = atEnd() && !game.awaitingDecision();
    const showEndOverlay = showContinue || showFinished;
    if (
      showEndOverlay &&
      !choosingStand() &&
      !endDismissed &&
      !overlayOpen(setupOverlay) &&
      !overlayOpen(rulesOverlay)
    ) {
      const view = endPresentation();
      if (!notes) statusLine.textContent = view.status;
      showEnd();
    } else if (choosingStand() || !showEndOverlay) {
      hide(endOverlay);
    }
  }

  function renderPlayers() {
    playerList.innerHTML = game.order.map(function (player) {
      const classes = [];
      if (!game.isOver() && game.current === player) classes.push("is-current");
      if (game.isFinished(player)) classes.push("is-finished");
      const current = classes.length ? ' class="' + classes.join(" ") + '"' : "";
      const color = colorOf(player);
      const meta = PLAYERS[player];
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
        meta.seat +
        " · Ziel " +
        meta.goalLabel +
        extra +
        "</small></span>" +
        "<span>" +
        game.barricadesLeft[player] +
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
    if (places.length === 3) {
      turnBox.classList.add("is-ranking");
      turnBox.innerHTML = rankingMarkup(places);
      return;
    }
    const first = game.firstFinisher();
    if (first === null) {
      turnBox.innerHTML = "<span>Kein Sieger</span>";
      return;
    }
    const color = colorOf(first);
    const continued = game.continuingForSecond || game.finishOrder.length >= 2;
    turnBox.innerHTML =
      '<span class="swatch" style="background:' +
      color.color +
      '"></span><span>' +
      turnName(first) +
      (continued ? " hat den 1. Platz" : " gewinnt") +
      "</span>";
  }

  function renderTray() {
    barricadeTray.innerHTML = "";
    touchUndo.hidden = !touchMode || !canPlay();
    touchUndo.disabled = !canUndoLastZug();
    if (!game || !canPlayMove()) {
      continueChoice.hidden = !(game && canPlay() && game.canContinueForSecond() && endDismissed);
      return;
    }
    continueChoice.hidden = true;
    const left = game.barricadesLeft[currentPlayer()];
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

  function nearestInnerEdge(svgPt, radius = DROP_RADIUS) {
    if (!game || !svgPt) return null;
    if (nearCellCenter(svgPt)) return null;
    let best = null;
    let bestDist = Infinity;
    game.board.innerEdges.forEach(function (edge) {
      const a = svgPoint(edge.points[0], game.board);
      const b = svgPoint(edge.points[1], game.board);
      const hit = edgeHit(svgPt, a, b);
      if (!hit || hit.t < EDGE_END_GAP || hit.t > 1 - EDGE_END_GAP) return;
      if (hit.dist < bestDist) {
        bestDist = hit.dist;
        best = edge;
      }
    });
    return bestDist <= radius ? best : null;
  }

  function clearDragPreview() {
    boardSvg.querySelectorAll(".edge-preview").forEach(function (node) {
      node.remove();
    });
  }

  function showDropPreview(edge) {
    clearDragPreview();
    if (!edge || !game) return;
    const a = svgPoint(edge.points[0], game.board);
    const b = svgPoint(edge.points[1], game.board);
    const preview = svgEl("line");
    preview.setAttribute("x1", a.x);
    preview.setAttribute("y1", a.y);
    preview.setAttribute("x2", b.x);
    preview.setAttribute("y2", b.y);
    preview.setAttribute("class", "edge-preview");
    if (game.canPlaceBarricade(edge.key, currentPlayer())) {
      preview.setAttribute(
        "stroke",
        mutedBarricadeColor(colorOf(currentPlayer()).color)
      );
    } else {
      preview.classList.add("is-illegal");
    }
    boardSvg.appendChild(preview);
  }

  function isDirect(event) {
    return event.pointerType === "touch" || event.pointerType === "pen";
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
    const x = event.clientX + (gesture.direct ? TOUCH_DRAG_OFFSET : 0);
    const y = event.clientY;
    dragGhost.style.left = x + "px";
    dragGhost.style.top = y + "px";
    const edge = nearestInnerEdge(clientToSvg(x, y));
    if (edge !== gesture.edge) {
      gesture.edge = edge;
      showDropPreview(edge);
    }
    // On touch the snapped line itself is the preview, including illegal edges.
    dragGhost.hidden = gesture.direct && Boolean(edge);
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
      moved: false, edge: null,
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

  function rejectBarricade(edgeKey) {
    if (game.blocked.has(edgeKey)) {
      statusLine.textContent = "Auf dieser Kante liegt bereits eine Barrikade.";
    } else if (game.barricadesLeft[currentPlayer()] <= 0) {
      statusLine.textContent = "Du hast keine Barrikaden mehr.";
    } else if (!game.isInnerEdge(edgeKey)) {
      statusLine.textContent = "Barrikaden dürfen nur auf innere Kanten.";
    } else {
      statusLine.textContent =
        "Diese Barrikade ist nicht erlaubt. Jeder Spieler muss einen Weg zum Ziel behalten.";
    }
  }

  function tryPlaceEdge(edgeKey) {
    if (!canPlayMove() || gesture) return false;
    if (applyDecision({ type: "barricade", edgeKey })) return true;
    rejectBarricade(edgeKey);
    renderBoard();
    return false;
  }

  function tryPlaceAt(clientX, clientY) {
    const edge = nearestInnerEdge(clientToSvg(clientX, clientY));
    if (!edge) {
      statusLine.textContent = "Bitte eine innere Kante wählen.";
      renderBoard();
      return false;
    }
    return tryPlaceEdge(edge.key);
  }

  function onPointerUp(event) {
    if (!gesture || event.pointerId !== gesture.id) return;
    const current = finishGesture();
    if (!current.token) return; // A short press is handled by the ordinary click.
    consumed = true;
    const edge = current.direct ? current.edge : nearestInnerEdge(clientToSvg(event.clientX, event.clientY));
    if (edge) {
      tryPlaceEdge(edge.key);
    } else if (!current.moved) {
      setBarricadeSelection(!selectedBarricade);
    } else {
      renderBoard();
    }
  }

  function onBoardClick(event) {
    if (gesture || !canPlayMove() || !selectedBarricade) return;
    tryPlaceAt(event.clientX, event.clientY);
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
    const triangle = triangleCorners();
    if (!triangle) return false;
    const point = { x: clientX, y: clientY };
    if (pointInTriangle(point, triangle[0], triangle[1], triangle[2])) return true;
    const margin = playingFieldMarginPx();
    const sides = [
      [triangle[0], triangle[1]],
      [triangle[1], triangle[2]],
      [triangle[2], triangle[0]],
    ];
    for (let i = 0; i < sides.length; i += 1) {
      const hit = edgeHit(point, sides[i][0], sides[i][1]);
      if (hit && hit.dist <= margin) return true;
    }
    return false;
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
    const { width, height, triangle, fieldPad, cards } = layout;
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
    if (triangle && rectHitsTriangle(inset(rect, -fieldPad), triangle)) return false;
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
      width, height, triangle: triangleCorners(),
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
    const next = cloneRecord(record);
    next.actions.pop();
    const nextGame = TridorGame.gameAt(next, next.actions.length);
    if (!nextGame) return false;
    record = next;
    ply = record.actions.length;
    game = nextGame;
    undoFloor = record.actions.length;
    endDismissed = false;
    hide(endOverlay);
    hideBoardMenu();
    persistSession();
    presentStand("");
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
      if (game.barricadesLeft[currentPlayer()] <= 0) {
        statusLine.textContent = "Du hast keine Barrikaden mehr.";
        return;
      }
      const edge = nearestInnerEdge(clientToSvg(x, y), radius);
      if (!edge) return;
      tryPlaceEdge(edge.key);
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
    const owners = game.goalPlayersForCell(cell.id);
    if (owners.length === 1) {
      return colorOf(owners[0]).goalFill;
    }
    if (owners.length !== 2 || cell.outerEdges.length !== 2) {
      return null;
    }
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
    [
      colorOf(game.playerForGoalSide(cell.outerEdges[0].side)).goalFill,
      colorOf(game.playerForGoalSide(cell.outerEdges[1].side)).goalFill,
    ].forEach(function (fill, index) {
      const stop = svgEl("stop");
      stop.setAttribute("offset", index === 0 ? "0%" : "100%");
      stop.setAttribute("stop-color", fill);
      gradient.appendChild(stop);
    });
    defs.appendChild(gradient);
    return "url(#" + id + ")";
  }

  function renderBoard() {
    if (!game) return;
    const board = game.board;
    const width = board.width + PAD * 2;
    const height = board.height + PAD * 2;
    boardSvg.setAttribute("viewBox", "0 0 " + width + " " + height);
    boardSvg.style.aspectRatio = width + " / " + height;
    boardSvg.innerHTML = "";

    const defs = svgEl("defs");
    boardSvg.appendChild(defs);

    const legalMoves = !canPlayMove() || selectedBarricade ? [] : game.legalMoves(currentPlayer());
    const legalBarricades = aimingBarricade() && canUseBarricade()
      ? new Set(game.legalBarricades(currentPlayer()))
      : new Set();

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
      if (points.length < 2) return;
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
      line.setAttribute("stroke", sideColor(side));
      boardSvg.appendChild(line);
    });

    board.innerEdges.forEach(function (edge) {
      const a = svgPoint(edge.points[0], board);
      const b = svgPoint(edge.points[1], board);

      if (game.blocked.has(edge.key)) {
        const barricade = svgEl("line");
        const owner = game.barricadeOwner.get(edge.key);
        barricade.setAttribute("x1", a.x);
        barricade.setAttribute("y1", a.y);
        barricade.setAttribute("x2", b.x);
        barricade.setAttribute("y2", b.y);
        barricade.setAttribute("class", "edge-barricade");
        barricade.setAttribute("stroke", mutedBarricadeColor(colorOf(owner).color));
        boardSvg.appendChild(barricade);
      } else if (legalBarricades.has(edge.key)) {
        const mark = svgEl("line");
        mark.setAttribute("x1", a.x + (b.x - a.x) * EDGE_END_GAP);
        mark.setAttribute("y1", a.y + (b.y - a.y) * EDGE_END_GAP);
        mark.setAttribute("x2", a.x + (b.x - a.x) * (1 - EDGE_END_GAP));
        mark.setAttribute("y2", a.y + (b.y - a.y) * (1 - EDGE_END_GAP));
        mark.setAttribute("class", "edge-legal");
        boardSvg.appendChild(mark);
      }
    });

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
    if (!canPlay()) return false;
    const next = cloneRecord(record);
    const cloned = TridorGame.cloneAction(action);
    if (!cloned) return false;
    cloned.playedAt = Date.now();
    next.actions.push(cloned);
    const nextGame = TridorGame.gameAt(next, next.actions.length);
    if (!nextGame) return false;
    const previousContinue = game.canContinueForSecond();
    record = next;
    ply = record.actions.length;
    game = nextGame;
    selectedBarricade = false;
    endDismissed = false;
    persistSession();
    if (!game.awaitingDecision()) endSession();
    let notes = "";
    if (previousContinue) {
      notes = firstPlaceText();
      if (game.lastSettle && game.lastSettle.passes.length) {
        notes += " " + passNotes(game.lastSettle);
      }
    } else if (game.lastSettle && game.lastSettle.passes.length) {
      notes = passNotes(game.lastSettle);
    }
    presentStand(notes);
    return true;
  }

  function continueForSecond() {
    hide(endOverlay);
    applyDecision({ type: "continue" });
  }

  function triangleCorners() {
    if (!game) return null;
    const matrix = boardSvg.getScreenCTM();
    if (!matrix) return null;
    return game.board.outerCorners.map(function (point) {
      const { x, y } = svgPoint(point, game.board);
      return new DOMPoint(x, y).matrixTransform(matrix);
    });
  }

  function pointInTriangle(point, a, b, c) {
    function sign(p1, p2, p3) {
      return (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
    }
    const d1 = sign(point, a, b);
    const d2 = sign(point, b, c);
    const d3 = sign(point, c, a);
    const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
    const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(hasNeg && hasPos);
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

  function rectHitsTriangle(rect, triangle) {
    const corners = [
      { x: rect.left, y: rect.top },
      { x: rect.right, y: rect.top },
      { x: rect.right, y: rect.bottom },
      { x: rect.left, y: rect.bottom },
    ];
    if (
      corners.some(function (point) {
        return pointInTriangle(point, triangle[0], triangle[1], triangle[2]);
      })
    ) {
      return true;
    }
    if (
      triangle.some(function (point) {
        return (
          point.x >= rect.left &&
          point.x <= rect.right &&
          point.y >= rect.top &&
          point.y <= rect.bottom
        );
      })
    ) {
      return true;
    }
    const edges = [
      [corners[0], corners[1]],
      [corners[1], corners[2]],
      [corners[2], corners[3]],
      [corners[3], corners[0]],
    ];
    const sides = [
      [triangle[0], triangle[1]],
      [triangle[1], triangle[2]],
      [triangle[2], triangle[0]],
    ];
    for (let i = 0; i < edges.length; i += 1) {
      for (let j = 0; j < sides.length; j += 1) {
        if (segmentsCross(edges[i][0], edges[i][1], sides[j][0], sides[j][1])) {
          return true;
        }
      }
    }
    return false;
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
      const triangle = scaled.map(point => ({ x: point.x + x, y: point.y + y }));
      if (cards.some(rect => rectHitsTriangle(rect, triangle))) return;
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
    const corners = triangleCorners();
    if (!corners) return;
    const box = boardSvg.getBoundingClientRect();
    const layout = {
      corners,
      center: { x: box.left + box.width / 2, y: box.top + box.height / 2 },
      panel: inset(boardPanel.getBoundingClientRect(), BOARD_EDGE_GAP),
      cards: hudCardRects(HUD_BOARD_GAP),
    };
    if (corners.every(point => pointInRect(point, layout.panel)) &&
        !layout.cards.some(rect => rectHitsTriangle(rect, corners))) return;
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

  function showCommitStamp(iso) {
    const stamp = document.getElementById("commit-stamp");
    const date = new Date(iso);
    if (!stamp || Number.isNaN(date.getTime())) return;
    stamp.dateTime = date.toISOString();
    stamp.textContent = formatSavedAt(date.getTime());
    stamp.title = "Zuletzt geändert";
    stamp.hidden = false;
  }

  function newestTime(times) {
    return times.reduce(function (best, value) {
      if (!Number.isFinite(value)) return best;
      return Number.isFinite(best) && best > value ? best : value;
    }, NaN);
  }

  function loadCommitStamp() {
    const documentTime = Date.parse(document.lastModified);
    if (Number.isFinite(documentTime)) showCommitStamp(documentTime);
    if (location.protocol === "file:") return;
    const files = ["index.html", "styles.css", "js/board.js", "js/game.js", "js/store.js", "js/app.js"];
    Promise.all(
      files.map(function (path) {
        return fetch(path, { method: "HEAD" })
          .then(function (response) {
            const value = response.headers.get("Last-Modified");
            return value ? Date.parse(value) : NaN;
          })
          .catch(function () {
            return NaN;
          });
      })
    ).then(function (times) {
      const latest = newestTime(times.concat(documentTime));
      if (Number.isFinite(latest)) showCommitStamp(latest);
    });
  }

  function recordStatus(item) {
    const endGame = TridorGame.gameAt(item, item.actions.length);
    if (!endGame) return "";
    if (endGame.continuingForSecond && endGame.finishOrder.length >= 2) return "1.2.3.";
    if (endGame.awaitingDecision() && !endGame.canContinueForSecond()) return "...";
    if (endGame.firstFinisher() !== null) return "1.";
    return "ohne Sieger";
  }

  function renderGames() {
    const playable = archive.filter(playableRecord);
    gamesEmpty.hidden = playable.length > 0;
    gameList.hidden = playable.length === 0;
    const html = playable
      .map(function (item) {
        const current = record && record.id === item.id ? " is-current" : "";
        const zuege = zugCount(item);
        const status = recordStatus(item);
        return (
          "<li>" +
          '<button type="button" class="game-load' +
          current +
          '" data-id="' +
          item.id +
          '"><strong>' +
          formatSavedAt(item.savedAt) +
          "</strong><small>N = " +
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
    if (html !== renderedGamesHtml) {
      const scrollTop = gameList.scrollTop;
      renderedGamesHtml = html;
      gameList.innerHTML = html;
      gameList.scrollTop = scrollTop;
    }
  }

  function renderAnalysis() {
    const analyzing = canAnalyze();
    analysisPanel.hidden = !analyzing;
    if (!analyzing) {
      analysisSeekId = null;
      return;
    }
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
    renderGames();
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
    const previous = ply;
    ply = target;
    endDismissed = false;
    if (!syncView()) {
      ply = previous;
      syncView();
      return;
    }
    if (!choosingStand()) persistSession();
    presentStand("");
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
    persistSession();
    presentStand("");
  }

  function loadSaved(id) {
    const item = archive.find(function (entry) {
      return entry.id === id;
    });
    if (!item || !playableRecord(item)) return;
    endSession();
    cancelGesture();
    selectedBarricade = false;
    endDismissed = false;
    hideBoardMenu();
    record = cloneRecord(item);
    ply = record.actions.length;
    live = false;
    if (!syncView()) {
      clearStand();
      render();
      return;
    }
    hide(setupOverlay);
    persistSession();
    presentStand("");
  }

  function clearStand() {
    cancelGesture();
    selectedBarricade = false;
    hideBoardMenu();
    hide(endOverlay);
    record = null;
    game = null;
    ply = 0;
    live = false;
    persistSession();
  }

  function deleteSaved(id) {
    if (!window.confirm("Diese gespeicherte Partie löschen?")) return;
    archive = TridorStore.removeGame(archive, id);
    persistArchiveOrStatus();
    if (record && record.id === id) {
      clearStand();
      render();
      openSetup();
      return;
    }
    renderGames();
    requestAnimationFrame(fitBoardToHud);
  }

  function closeSetup() {
    if (!game) return;
    hide(setupOverlay);
    setupError.hidden = true;
    setupError.textContent = "";
    presentStand("");
  }

  function openSetup() {
    cancelGesture();
    selectedBarricade = false;
    hideBoardMenu();
    hide(endOverlay);
    setupCancel.hidden = !game;
    show(setupOverlay);
    // Leave the on-screen keyboard closed until a number field is tapped.
    if (!directInput) inputN.focus();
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

  function readSetup() {
    const nRaw = inputN.value.trim();
    const bRaw = inputB.value.trim();
    const settings = {
      n: nRaw === "" ? NaN : Number(nRaw),
      b: bRaw === "" ? NaN : Number(bRaw),
      first: Number(inputFirstSeat.value),
      firstColor: Number(inputFirstColor.value),
      secondColor: Number(inputSecondColor.value),
    };
    return {
      settings: settings,
      error: TridorGame.settingsError(settings),
    };
  }

  document.getElementById("btn-rules").addEventListener("click", openRules);
  document.getElementById("setup-rules").addEventListener("click", openRules);
  document.getElementById("end-rules").addEventListener("click", openRules);
  rulesClose.addEventListener("click", closeRules);
  document.getElementById("btn-new").addEventListener("click", openSetup);
  endNew.addEventListener("click", openSetup);
  endContinue.addEventListener("click", continueForSecond);
  continueChoice.addEventListener("click", continueForSecond);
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

  function syncStepper(input) {
    const wrap = input.closest(".stepper");
    if (!wrap) return;
    const value = Number(input.value);
    const min = Number(input.min);
    const max = Number(input.max);
    const up = wrap.querySelector(".stepper-up");
    const down = wrap.querySelector(".stepper-down");
    up.disabled = Number.isInteger(value) && value >= max;
    down.disabled = Number.isInteger(value) && value <= min;
  }

  function stepInput(input, delta) {
    const min = Number(input.min);
    const max = Number(input.max);
    const current = Number(input.value);
    const base = Number.isInteger(current) ? current : min;
    input.value = String(Math.min(max, Math.max(min, base + delta)));
    syncStepper(input);
  }

  document.querySelectorAll(".stepper-btn").forEach(function (button) {
    button.addEventListener("click", function () {
      const input = document.getElementById(button.getAttribute("data-target"));
      if (!input) return;
      stepInput(input, button.classList.contains("stepper-up") ? 1 : -1);
      if (!directInput) input.focus();
    });
  });

  inputN.addEventListener("input", function () {
    syncStepper(inputN);
  });
  inputB.addEventListener("input", function () {
    syncStepper(inputB);
  });
  inputN.min = String(LIMITS.nMin);
  inputN.max = String(LIMITS.nMax);
  inputN.value = String(DEFAULTS.n);
  inputB.min = String(LIMITS.bMin);
  inputB.max = String(LIMITS.bMax);
  inputB.value = String(DEFAULTS.b);
  fillColorSelect(
    inputFirstColor,
    COLORS.map(function (_color, index) {
      return index;
    }),
    DEFAULTS.firstColor
  );
  fillSeatSelect(inputFirstSeat, DEFAULTS.first);
  fillColorSelect(inputSecondColor, TridorGame.otherColors(DEFAULTS.firstColor), DEFAULTS.secondColor);
  syncSecondColor();
  syncStepper(inputN);
  syncStepper(inputB);

  inputFirstColor.addEventListener("change", syncSecondColor);
  inputFirstSeat.addEventListener("change", updateSetupPlayers);
  inputSecondColor.addEventListener("change", updateSetupPlayers);

  setupForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const parsed = readSetup();
    if (parsed.error) {
      setupError.hidden = false;
      setupError.textContent = parsed.error;
      return;
    }
    setupError.hidden = true;
    setupError.textContent = "";
    startFromSettings(parsed.settings);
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
    archive = loaded.records.filter(playableRecord);
    if (loaded.ok && archive.length !== loaded.storedCount) persistArchiveOrStatus();
    const session = TridorStore.loadSession();
    if (session && TridorGame.gameAt(session.record, session.record.actions.length)) {
      record = cloneRecord(session.record);
      ply = Math.max(0, Math.min(session.k, record.actions.length));
      live = Boolean(session.live);
      if (!syncView()) {
        record = null;
        game = null;
        live = false;
        TridorStore.saveSession(null);
      } else if (live) {
        if (!record.actions.length) {
          record = null;
          game = null;
          live = false;
          ply = 0;
          TridorStore.saveSession(null);
        } else {
          ply = record.actions.length;
          syncView();
          endSession();
        }
      }
    } else if (session) {
      TridorStore.saveSession(null);
    }
    if (game) {
      hide(setupOverlay);
      persistSession();
      presentStand("");
      return;
    }
    render();
    openSetup();
  }

  loadCommitStamp();
  restoreSession();
})();
