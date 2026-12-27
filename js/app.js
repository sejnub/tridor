(function () {
  const boardSvg = document.getElementById("board");
  const turnBox = document.getElementById("turn-box");
  const statusLine = document.getElementById("status-line");
  const playerList = document.getElementById("player-list");
  const modeHint = document.getElementById("mode-hint");
  const barricadeTray = document.getElementById("barricade-tray");
  const dragGhost = document.getElementById("drag-ghost");
  if (!dragGhost) {
    throw new Error("Zieh-Anzeige fehlt.");
  }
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
  const PLAYERS = TridorGame.PLAYERS;
  const COLORS = TridorGame.COLORS;
  const NEXT = TridorGame.NEXT;
  const DEFAULTS = TridorGame.DEFAULTS;
  const LIMITS = TridorGame.LIMITS;
  const DROP_RADIUS = 0.36;
  const RIGHT_CLICK_RADIUS = 0.12;
  const DRAG_THRESHOLD = 5;
  const GOAL_STROKE = 0.16;
  const CELL_STROKE = 0.026;
  const PAD = 0.7;

  let game = null;
  let drag = null;
  let selectedBarricade = false;
  let ignoreBoardClick = false;
  let lastFocus = null;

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
    cancelDrag();
    clearBarricadeSelection();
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

  function sameBoardPoint(a, b) {
    return Math.abs(a.x - b.x) < 1e-9 && Math.abs(a.y - b.y) < 1e-9;
  }

  function sideNormal(board, side) {
    const edge = board.outerEdges.find(function (item) {
      return item.side === side;
    });
    if (!edge) return { x: 0, y: 0 };
    const cell = board.cells[edge.cells[0]];
    const dx = edge.mid.x - cell.center.x;
    const dy = edge.mid.y - cell.center.y;
    const len = Math.hypot(dx, dy) || 1;
    return { x: dx / len, y: dy / len };
  }

  function orderedSidePoints(board, side) {
    const unused = board.outerEdges.filter(function (edge) {
      return edge.side === side;
    });
    if (!unused.length) return [];
    const first = unused.pop();
    const points = [first.points[0], first.points[1]];
    while (unused.length) {
      const end = points[points.length - 1];
      const start = points[0];
      let found = -1;
      let append = null;
      let prepend = null;
      for (let i = 0; i < unused.length; i += 1) {
        const edge = unused[i];
        if (sameBoardPoint(edge.points[0], end)) {
          append = edge.points[1];
          found = i;
          break;
        }
        if (sameBoardPoint(edge.points[1], end)) {
          append = edge.points[0];
          found = i;
          break;
        }
        if (sameBoardPoint(edge.points[0], start)) {
          prepend = edge.points[1];
          found = i;
          break;
        }
        if (sameBoardPoint(edge.points[1], start)) {
          prepend = edge.points[0];
          found = i;
          break;
        }
      }
      if (found === -1) break;
      unused.splice(found, 1);
      if (append) points.push(append);
      if (prepend) points.unshift(prepend);
    }
    return points;
  }

  function lineIntersection(p1, d1, p2, d2) {
    const cross = d1.x * d2.y - d1.y * d2.x;
    if (Math.abs(cross) < 1e-9) return null;
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const t = (dx * d2.y - dy * d2.x) / cross;
    return { x: p1.x + t * d1.x, y: p1.y + t * d1.y };
  }

  function neighborSide(board, side, corner) {
    const sides = ["bottom", "left", "right"];
    for (let i = 0; i < sides.length; i += 1) {
      if (sides[i] === side) continue;
      const points = orderedSidePoints(board, sides[i]);
      if (
        points.length &&
        (sameBoardPoint(points[0], corner) ||
          sameBoardPoint(points[points.length - 1], corner))
      ) {
        return sides[i];
      }
    }
    return null;
  }

  function offsetSidePoints(board, side, distance) {
    const points = orderedSidePoints(board, side);
    if (points.length < 2) return [];
    const normal = sideNormal(board, side);
    const offset = points.map(function (point) {
      return {
        x: point.x + normal.x * distance,
        y: point.y + normal.y * distance,
      };
    });
    const dir = {
      x: points[points.length - 1].x - points[0].x,
      y: points[points.length - 1].y - points[0].y,
    };

    function miterAt(corner) {
      const other = neighborSide(board, side, corner);
      if (!other) return null;
      const otherPoints = orderedSidePoints(board, other);
      const otherNormal = sideNormal(board, other);
      const otherDir = {
        x: otherPoints[otherPoints.length - 1].x - otherPoints[0].x,
        y: otherPoints[otherPoints.length - 1].y - otherPoints[0].y,
      };
      return lineIntersection(
        {
          x: corner.x + normal.x * distance,
          y: corner.y + normal.y * distance,
        },
        dir,
        {
          x: corner.x + otherNormal.x * distance,
          y: corner.y + otherNormal.y * distance,
        },
        otherDir
      );
    }

    const startMiter = miterAt(points[0]);
    const endMiter = miterAt(points[points.length - 1]);
    if (startMiter) offset[0] = startMiter;
    if (endMiter) offset[offset.length - 1] = endMiter;
    return offset;
  }

  function gameOver() {
    return !game || game.isOver();
  }

  function canUseBarricade() {
    return !gameOver() && game.legalBarricades().length > 0;
  }

  function aimingBarricade() {
    return Boolean(drag) || selectedBarricade;
  }

  function clearBarricadeSelection() {
    if (!selectedBarricade) return;
    selectedBarricade = false;
    if (game) {
      renderTray();
      updateHint();
      renderBoard();
    }
  }

  function updateHint() {
    if (!game) {
      modeHint.textContent =
        "Klicke ein Feld mit Punkt oder setze eine Barrikade per Rechtsklick auf eine innere Kante.";
      return;
    }
    if (game.isOver()) {
      modeHint.textContent = "Die Partie ist beendet.";
      return;
    }
    if (selectedBarricade) {
      modeHint.textContent = "Klicke eine innere Kante, um die Barrikade zu setzen.";
      return;
    }
    const canMove = game.legalMoves(game.current).length > 0;
    const canWall = canUseBarricade();
    const hasWalls = game.barricadesLeft[game.current] > 0;
    if (canMove && canWall) {
      modeHint.textContent =
        "Klicke ein Feld mit Punkt oder setze eine Barrikade per Rechtsklick auf eine innere Kante.";
    } else if (canMove && hasWalls) {
      modeHint.textContent =
        "Klicke ein Feld mit Punkt. Derzeit ist keine Barrikade setzbar.";
    } else if (canMove) {
      modeHint.textContent = "Klicke ein Feld mit Punkt.";
    } else if (canWall) {
      modeHint.textContent =
        "Setze eine Barrikade per Rechtsklick auf eine innere Kante.";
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
    const player = game.playerForGoalSide(side);
    return player === -1 ? "#5a4a38" : colorOf(player).color;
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

  function setTurnStatus() {
    if (!game || game.isOver()) return;
    if (game.lastAction && game.lastAction.type === "pass") return;
    statusLine.textContent =
      "N = " + game.n + " · " + turnName(game.current) + " ist am Zug.";
  }

  function startGame(n, b, first, firstColor, secondColor) {
    cancelDrag();
    selectedBarricade = false;
    game = new TridorGame({
      n: n,
      b: b,
      first: first,
      firstColor: firstColor,
      secondColor: secondColor,
    });
    hide(setupOverlay);
    hide(endOverlay);
    maybePass();
    setTurnStatus();
    render();
  }

  function maybePass() {
    if (!game || game.isOver()) return;
    const notes = [];
    let guard = 0;
    while (guard < PLAYERS.length && game.passIfStuck()) {
      const passer = turnName(game.lastAction.player);
      if (game.stalemate) {
        notes.push(passer + " konnte weder ziehen noch eine Barrikade setzen und setzt aus.");
      } else {
        notes.push(
          passer +
            " konnte weder ziehen noch eine Barrikade setzen und setzt aus. " +
            turnName(game.current) +
            " ist am Zug."
        );
      }
      guard += 1;
    }
    if (game.stalemate) {
      notes.push(stalemateText());
    }
    if (notes.length) {
      statusLine.textContent = notes.join(" ");
    }
  }

  function playerForPlace(place) {
    return game.order.find(function (player) {
      return game.placeOf(player) === place;
    });
  }

  function fillPodiumPlace(place, pieceId) {
    const piece = document.getElementById(pieceId);
    const player = playerForPlace(place);
    if (player === undefined) {
      piece.hidden = true;
      piece.removeAttribute("aria-label");
      return;
    }
    const color = colorOf(player);
    piece.hidden = false;
    piece.style.background = color.color;
    piece.setAttribute(
      "aria-label",
      place + ". Platz: " + color.name + ", " + turnName(player)
    );
  }

  function renderPodium() {
    const showPodium = Boolean(
      game && game.playForSecond && game.finishOrder.length >= 2
    );
    endPodium.hidden = !showPodium;
    endText.hidden = showPodium;
    if (!showPodium) return;
    fillPodiumPlace(1, "podium-first-piece");
    fillPodiumPlace(2, "podium-second-piece");
    fillPodiumPlace(3, "podium-third-piece");
  }

  function showEnd(title, text) {
    const canContinue = Boolean(game && game.canContinueForSecond());
    endTitle.textContent = title;
    endText.textContent = text;
    renderPodium();
    endContinue.hidden = !canContinue;
    endNew.classList.toggle("btn-primary", !canContinue);
    endNew.classList.toggle("btn-ghost", canContinue);
    show(endOverlay);
    if (canContinue) endContinue.focus();
  }

  function winnerHeadline(player) {
    const name = colorOf(player).name;
    const adjective = name === "Blau" ? "Blauer" : name === "Gelb" ? "Gelber" : "Roter";
    return adjective + " Spieler gewinnt";
  }

  function winText(player) {
    return (
      turnName(player) +
      " hat ein Zielfeld der " +
      PLAYERS[player].goal +
      " erreicht."
    );
  }

  function rankingText() {
    return game.order
      .slice()
      .sort(function (a, b) {
        const placeA = game.placeOf(a);
        const placeB = game.placeOf(b);
        if (placeA === null && placeB === null) return 0;
        if (placeA === null) return 1;
        if (placeB === null) return -1;
        return placeA - placeB;
      })
      .map(function (player) {
        const place = game.placeOf(player);
        if (place === null) {
          return turnName(player) + ": ohne Platz";
        }
        return place + ". Platz: " + turnName(player);
      })
      .join(" · ");
  }

  function endMessage() {
    if (game.stalemate) return stalemateText();
    if (game.playForSecond && game.finishOrder.length >= 2) {
      return rankingText() + ".";
    }
    return winText(game.winner);
  }

  function stalemateText() {
    if (game.winner !== null) {
      return (
        turnName(game.winner) +
        " hat den 1. Platz. Die übrigen Spieler können nicht mehr ziehen. Der 2. Platz bleibt offen."
      );
    }
    return "Niemand kann ziehen. Die Partie endet ohne Sieger.";
  }

  function firstPlaceText() {
    return (
      turnName(game.winner) +
      " hat den 1. Platz. " +
      turnName(game.current) +
      " ist am Zug. Es geht um den 2. Platz."
    );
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

  function renderTurn() {
    if (game.isOver() && game.winner !== null && game.playForSecond && game.finishOrder.length >= 2) {
      const color = colorOf(game.winner);
      turnBox.innerHTML =
        '<span class="swatch" style="background:' +
        color.color +
        '"></span><span>' +
        turnName(game.winner) +
        " hat den 1. Platz</span>";
      return;
    }
    if (game.winner !== null && game.isOver()) {
      const color = colorOf(game.winner);
      turnBox.innerHTML =
        '<span class="swatch" style="background:' +
        color.color +
        '"></span><span>' +
        turnName(game.winner) +
        (game.playForSecond ? " hat den 1. Platz" : " gewinnt") +
        "</span>";
      return;
    }
    if (game.stalemate) {
      turnBox.innerHTML = "<span>Kein Sieger</span>";
      return;
    }
    const color = colorOf(game.current);
    turnBox.innerHTML =
      '<span class="swatch" style="background:' +
      color.color +
      '"></span><span>' +
      turnName(game.current) +
      "</span>";
  }

  function renderTray() {
    barricadeTray.innerHTML = "";
    if (!game || gameOver()) {
      return;
    }
    const left = game.barricadesLeft[game.current];
    if (left <= 0) {
      const empty = document.createElement("p");
      empty.className = "tray-empty";
      empty.textContent = "Keine Barrikaden mehr.";
      barricadeTray.appendChild(empty);
      return;
    }
    const color = mutedBarricadeColor(colorOf(game.current).color);
    const canPlace = canUseBarricade();
    for (let i = 0; i < left; i += 1) {
      const token = document.createElement("button");
      token.type = "button";
      token.className = "barricade-token" + (selectedBarricade ? " is-selected" : "");
      token.style.background = color;
      token.disabled = !canPlace;
      token.setAttribute(
        "aria-label",
        canPlace ? "Barrikade setzen" : "Derzeit keine Barrikade setzbar"
      );
      token.setAttribute("aria-pressed", selectedBarricade ? "true" : "false");
      if (canPlace) {
        token.addEventListener("pointerdown", onBarricadePointerDown);
        token.addEventListener("keydown", onBarricadeKeyDown);
      }
      barricadeTray.appendChild(token);
    }
  }

  function clientToSvg(clientX, clientY) {
    const point = boardSvg.createSVGPoint();
    point.x = clientX;
    point.y = clientY;
    const matrix = boardSvg.getScreenCTM();
    if (!matrix) return null;
    return point.matrixTransform(matrix.inverse());
  }

  function distToSegment(point, a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const length2 = dx * dx + dy * dy;
    if (length2 === 0) {
      return Math.hypot(point.x - a.x, point.y - a.y);
    }
    let t = ((point.x - a.x) * dx + (point.y - a.y) * dy) / length2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(point.x - (a.x + t * dx), point.y - (a.y + t * dy));
  }

  function nearestInnerEdge(svgPt, radius) {
    if (!game || !svgPt) return null;
    const limit = radius === undefined ? DROP_RADIUS : radius;
    let best = null;
    let bestDist = Infinity;
    game.board.innerEdges.forEach(function (edge) {
      const a = svgPoint(edge.points[0], game.board);
      const b = svgPoint(edge.points[1], game.board);
      const dist = distToSegment(svgPt, a, b);
      if (dist < bestDist) {
        bestDist = dist;
        best = edge;
      }
    });
    return bestDist <= limit ? best : null;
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
    const preview = document.createElementNS("http://www.w3.org/2000/svg", "line");
    preview.setAttribute("x1", a.x);
    preview.setAttribute("y1", a.y);
    preview.setAttribute("x2", b.x);
    preview.setAttribute("y2", b.y);
    preview.setAttribute("class", "edge-preview");
    if (game.canPlaceBarricade(edge.key)) {
      preview.setAttribute(
        "stroke",
        mutedBarricadeColor(colorOf(game.current).color)
      );
    } else {
      preview.classList.add("is-illegal");
    }
    boardSvg.appendChild(preview);
  }

  function moveGhost(clientX, clientY) {
    dragGhost.style.left = clientX + "px";
    dragGhost.style.top = clientY + "px";
  }

  function cancelDrag() {
    if (!drag) return;
    drag = null;
    document.body.classList.remove("is-dragging-wall");
    hide(dragGhost);
    clearDragPreview();
    if (game) renderBoard();
  }

  function suppressNextBoardClick() {
    ignoreBoardClick = true;
    window.setTimeout(function () {
      ignoreBoardClick = false;
    }, 100);
  }

  function onBarricadePointerDown(event) {
    if (!canUseBarricade() || event.button !== 0) return;
    event.preventDefault();
    drag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
    };
    document.body.classList.add("is-dragging-wall");
    dragGhost.style.background = mutedBarricadeColor(colorOf(game.current).color);
    moveGhost(event.clientX, event.clientY);
    show(dragGhost);
    renderBoard();
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onBarricadeKeyDown(event) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    if (!canUseBarricade()) return;
    selectedBarricade = !selectedBarricade;
    renderTray();
    updateHint();
    renderBoard();
  }

  function onPointerMove(event) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (Math.hypot(dx, dy) >= DRAG_THRESHOLD) drag.moved = true;
    moveGhost(event.clientX, event.clientY);
    showDropPreview(nearestInnerEdge(clientToSvg(event.clientX, event.clientY)));
  }

  function rejectBarricade(edgeKey) {
    if (game.blocked.has(edgeKey)) {
      statusLine.textContent = "Auf dieser Kante liegt bereits eine Barrikade.";
    } else if (game.barricadesLeft[game.current] <= 0) {
      statusLine.textContent = "Du hast keine Barrikaden mehr.";
    } else if (!game.isInnerEdge(edgeKey)) {
      statusLine.textContent = "Barrikaden dürfen nur auf innere Kanten.";
    } else {
      statusLine.textContent =
        "Diese Barrikade ist nicht erlaubt. Jeder Spieler muss einen Weg zum Ziel behalten.";
    }
  }

  function tryPlaceEdge(edgeKey) {
    if (!game || gameOver() || drag) return false;
    if (game.placeBarricade(edgeKey)) {
      selectedBarricade = false;
      afterAction();
      return true;
    }
    rejectBarricade(edgeKey);
    renderBoard();
    return false;
  }

  function tryPlaceAt(clientX, clientY, radius) {
    const edge = nearestInnerEdge(clientToSvg(clientX, clientY), radius);
    if (!edge) {
      statusLine.textContent = "Bitte eine innere Kante wählen.";
      renderBoard();
      return false;
    }
    return tryPlaceEdge(edge.key);
  }

  function onPointerUp(event) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const moved = drag.moved;
    const edge = nearestInnerEdge(clientToSvg(event.clientX, event.clientY));
    drag = null;
    document.body.classList.remove("is-dragging-wall");
    hide(dragGhost);
    clearDragPreview();
    suppressNextBoardClick();
    if (edge) {
      tryPlaceEdge(edge.key);
      return;
    }
    if (!moved) {
      selectedBarricade = !selectedBarricade;
      renderTray();
      updateHint();
    }
    renderBoard();
  }

  function onBoardClick(event) {
    if (ignoreBoardClick || drag || gameOver()) return;
    if (!selectedBarricade) return;
    tryPlaceAt(event.clientX, event.clientY);
  }

  function onBoardContextMenu(event) {
    event.preventDefault();
    if (ignoreBoardClick || drag || gameOver()) return;
    if (!canUseBarricade() && game.barricadesLeft[game.current] <= 0) {
      statusLine.textContent = "Du hast keine Barrikaden mehr.";
      return;
    }
    const edge = nearestInnerEdge(
      clientToSvg(event.clientX, event.clientY),
      RIGHT_CLICK_RADIUS
    );
    if (!edge) return;
    tryPlaceEdge(edge.key);
  }

  function tryMove(cellId) {
    if (ignoreBoardClick || drag || gameOver() || selectedBarricade) return;
    if (game.moveTo(cellId)) {
      afterAction();
    }
  }

  function renderBoard() {
    if (!game) return;
    const board = game.board;
    const width = board.width + PAD * 2;
    const height = board.height + PAD * 2;
    boardSvg.setAttribute("viewBox", "0 0 " + width + " " + height);
    boardSvg.style.aspectRatio = width + " / " + height;
    boardSvg.innerHTML = "";

    const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
    boardSvg.appendChild(defs);

    const legalMoves = gameOver() || selectedBarricade ? [] : game.legalMoves(game.current);
    const legalWalls = aimingBarricade() && canUseBarricade()
      ? new Set(game.legalBarricades())
      : new Set();

    board.cells.forEach(function (cell) {
      const polygon = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
      polygon.setAttribute("points", polygonPoints(cell, board));
      polygon.setAttribute("class", "cell");
      polygon.dataset.cell = String(cell.id);

      const owners = game.goalPlayersForCell(cell.id);
      if (owners.length === 1) {
        polygon.classList.add("is-goal");
        polygon.style.setProperty("--goal-fill", colorOf(owners[0]).goalFill);
      } else if (owners.length === 2 && cell.outerEdges.length === 2) {
        const from = svgPoint(cell.outerEdges[0].mid, board);
        const to = svgPoint(cell.outerEdges[1].mid, board);
        const gradient = document.createElementNS("http://www.w3.org/2000/svg", "linearGradient");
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
          const stop = document.createElementNS("http://www.w3.org/2000/svg", "stop");
          stop.setAttribute("offset", index === 0 ? "0%" : "100%");
          stop.setAttribute("stop-color", fill);
          gradient.appendChild(stop);
        });
        defs.appendChild(gradient);
        polygon.classList.add("is-goal");
        polygon.style.setProperty("--goal-fill", "url(#" + id + ")");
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
      const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      dot.setAttribute("cx", center.x);
      dot.setAttribute("cy", center.y);
      dot.setAttribute("r", 0.075);
      dot.setAttribute("class", "move-dot");
      boardSvg.appendChild(dot);
    });

    board.sides.forEach(function (side) {
      const points = offsetSidePoints(
        board,
        side,
        GOAL_STROKE / 2 - CELL_STROKE / 2
      );
      if (points.length < 2) return;
      const line = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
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
        const wall = document.createElementNS("http://www.w3.org/2000/svg", "line");
        const owner = game.wallOwner.get(edge.key);
        wall.setAttribute("x1", a.x);
        wall.setAttribute("y1", a.y);
        wall.setAttribute("x2", b.x);
        wall.setAttribute("y2", b.y);
        wall.setAttribute("class", "edge-wall");
        wall.setAttribute(
          "stroke",
          mutedBarricadeColor(owner === undefined ? "#2b2118" : colorOf(owner).color)
        );
        boardSvg.appendChild(wall);
      } else if (legalWalls.has(edge.key)) {
        const mark = document.createElementNS("http://www.w3.org/2000/svg", "line");
        mark.setAttribute("x1", a.x);
        mark.setAttribute("y1", a.y);
        mark.setAttribute("x2", b.x);
        mark.setAttribute("y2", b.y);
        mark.setAttribute("class", "edge-legal");
        boardSvg.appendChild(mark);
      }
    });

    game.positions.forEach(function (cellId, player) {
      const cell = board.cells[cellId];
      const center = svgPoint(cell.center, board);
      const piece = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      piece.setAttribute("cx", center.x);
      piece.setAttribute("cy", center.y);
      piece.setAttribute("r", 0.22);
      piece.setAttribute(
        "class",
        "piece" + (!game.isOver() && player === game.current ? " is-current" : "")
      );
      piece.setAttribute("fill", colorOf(player).color);
      boardSvg.appendChild(piece);
    });
  }

  function showGameEnd() {
    if (game.stalemate) {
      statusLine.textContent = stalemateText();
      render();
      showEnd("Partie beendet", endMessage());
      return;
    }
    if (game.playForSecond && game.finishOrder.length >= 2) {
      statusLine.textContent = "Partie beendet.";
      render();
      showEnd("Partie beendet", endMessage());
      return;
    }
    statusLine.textContent = winnerHeadline(game.winner) + ".";
    render();
    showEnd(winnerHeadline(game.winner), endMessage());
  }

  function continueForSecond() {
    if (!game || !game.continueForSecond()) return;
    hide(endOverlay);
    maybePass();
    if (game.isOver()) {
      showGameEnd();
      return;
    }
    if (game.lastAction && game.lastAction.type === "pass") {
      statusLine.textContent = firstPlaceText() + " " + statusLine.textContent;
    } else {
      statusLine.textContent = firstPlaceText();
    }
    render();
  }

  function afterAction() {
    selectedBarricade = false;
    maybePass();
    if (game.isOver()) {
      showGameEnd();
      return;
    }
    setTurnStatus();
    render();
  }

  function svgPointToClient(point) {
    const matrix = boardSvg.getScreenCTM();
    if (!matrix) return null;
    const mapped = boardSvg.createSVGPoint();
    mapped.x = point.x;
    mapped.y = point.y;
    const client = mapped.matrixTransform(matrix);
    return { x: client.x, y: client.y };
  }

  function triangleCorners() {
    const raw = [];
    boardSvg.querySelectorAll(".side-goal").forEach(function (line) {
      const points = line.points;
      if (!points || points.numberOfItems < 2) return;
      [points.getItem(0), points.getItem(points.numberOfItems - 1)].forEach(function (point) {
        const client = svgPointToClient(point);
        if (client) raw.push(client);
      });
    });
    const corners = [];
    raw.forEach(function (point) {
      const known = corners.some(function (other) {
        return Math.hypot(other.x - point.x, other.y - point.y) < 2;
      });
      if (!known) corners.push(point);
    });
    return corners.length === 3 ? corners : null;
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

  function hudOverlapsBoard() {
    const triangle = triangleCorners();
    if (!triangle) return false;
    const cards = boardSvg.parentElement.querySelectorAll(".hud-left .card, .hud-right .card");
    const gap = 10;
    for (let i = 0; i < cards.length; i += 1) {
      const box = cards[i].getBoundingClientRect();
      const rect = {
        left: box.left - gap,
        top: box.top - gap,
        right: box.right + gap,
        bottom: box.bottom + gap,
      };
      if (rectHitsTriangle(rect, triangle)) return true;
    }
    return false;
  }

  function fitBoardToHud() {
    if (!game || !boardSvg.parentElement) return;
    boardSvg.style.transform = "";
    if (window.matchMedia("(max-width: 900px)").matches) return;
    if (!hudOverlapsBoard()) return;
    let low = 0.55;
    let high = 1;
    let best = 0.55;
    for (let i = 0; i < 10; i += 1) {
      const mid = (low + high) / 2;
      boardSvg.style.transform = "scale(" + mid + ")";
      if (hudOverlapsBoard()) {
        high = mid;
      } else {
        best = mid;
        low = mid;
      }
    }
    boardSvg.style.transform = "scale(" + best + ")";
  }

  function render() {
    if (!game) return;
    renderTurn();
    renderPlayers();
    renderTray();
    updateHint();
    renderBoard();
    requestAnimationFrame(fitBoardToHud);
  }

  function closeSetup() {
    if (!game) return;
    hide(setupOverlay);
    setupError.hidden = true;
    setupError.textContent = "";
    if (game.isOver()) {
      showGameEnd();
    }
  }

  function openSetup() {
    cancelDrag();
    selectedBarricade = false;
    hide(endOverlay);
    setupCancel.hidden = !game;
    show(setupOverlay);
    inputN.focus();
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
    return false;
  }

  document.getElementById("btn-rules").addEventListener("click", openRules);
  document.getElementById("setup-rules").addEventListener("click", openRules);
  document.getElementById("end-rules").addEventListener("click", openRules);
  rulesClose.addEventListener("click", closeRules);
  document.getElementById("btn-new").addEventListener("click", openSetup);
  endNew.addEventListener("click", openSetup);
  endContinue.addEventListener("click", continueForSecond);
  setupCancel.addEventListener("click", closeSetup);
  document.getElementById("end-board").addEventListener("click", function () {
    hide(endOverlay);
  });

  boardSvg.addEventListener("click", onBoardClick);
  boardSvg.addEventListener("contextmenu", onBoardContextMenu);
  window.addEventListener("resize", function () {
    requestAnimationFrame(fitBoardToHud);
  });
  document.addEventListener("pointermove", onPointerMove);
  document.addEventListener("pointerup", onPointerUp);
  document.addEventListener("pointercancel", function (event) {
    if (drag && event.pointerId === drag.pointerId) cancelDrag();
  });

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
      input.focus();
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
    const nRaw = inputN.value.trim();
    const bRaw = inputB.value.trim();
    const n = Number(nRaw);
    const b = Number(bRaw);
    const firstColor = Number(inputFirstColor.value);
    const first = Number(inputFirstSeat.value);
    const secondColor = Number(inputSecondColor.value);
    if (nRaw === "" || !Number.isInteger(n) || n < LIMITS.nMin || n > LIMITS.nMax) {
      setupError.hidden = false;
      setupError.textContent =
        "N muss eine ganze Zahl von " + LIMITS.nMin + " bis " + LIMITS.nMax + " sein.";
      return;
    }
    if (bRaw === "" || !Number.isInteger(b) || b < LIMITS.bMin || b > LIMITS.bMax) {
      setupError.hidden = false;
      setupError.textContent =
        "B muss eine ganze Zahl von " + LIMITS.bMin + " bis " + LIMITS.bMax + " sein.";
      return;
    }
    if (!COLORS[firstColor] || !COLORS[secondColor] || firstColor === secondColor) {
      setupError.hidden = false;
      setupError.textContent = "Bitte zwei verschiedene Farben wählen.";
      return;
    }
    if (!Number.isInteger(first) || !PLAYERS[first]) {
      setupError.hidden = false;
      setupError.textContent = "Bitte eine Position wählen.";
      return;
    }
    setupError.hidden = true;
    setupError.textContent = "";
    startGame(n, b, first, firstColor, secondColor);
  });

  rulesOverlay.addEventListener("click", function (event) {
    if (event.target === rulesOverlay) closeRules();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (closeTopOverlay()) return;
      cancelDrag();
      clearBarricadeSelection();
      return;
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

  show(setupOverlay);
  inputN.focus();
})();
