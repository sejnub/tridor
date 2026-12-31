(function () {
  const { counts, colors, seatNames, config, playersFor, supportsChainJumps, settingsError } = window.TridorVariants;
  const overlay = document.getElementById("setup-overlay");
  const fields = overlay.querySelector(".setup-fields");
  const countGroup = document.getElementById("player-count");
  const lastSetupButton = document.getElementById("setup-last");
  const defaultSetupButton = document.getElementById("setup-default");
  const sizeHint = document.getElementById("board-size-hint");
  const inputN = document.getElementById("input-n");
  const inputB = document.getElementById("input-b");
  const chainJumps = document.getElementById("input-chain-jumps");
  const rows = document.getElementById("setup-players");
  const rules = document.querySelector("#rules-overlay .rules-body");
  const edited = new Set();
  let players = [];

  function stepper(input) {
    const up = input.parentElement.querySelector(".stepper-up");
    const down = input.parentElement.querySelector(".stepper-down");

    function sync() {
      up.disabled = input.valueAsNumber >= Number(input.max);
      down.disabled = input.valueAsNumber <= Number(input.min);
    }

    function change() {
      edited.add(input);
      sync();
    }

    function step(direction) {
      if (input.value === "") input.value = input.min;
      else if (direction > 0) input.stepUp();
      else input.stepDown();
      change();
    }

    up.addEventListener("click", () => step(1));
    down.addEventListener("click", () => step(-1));
    input.addEventListener("input", change);
    input.addEventListener("keydown", event => {
      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
      event.preventDefault();
      step(event.key === "ArrowUp" ? 1 : -1);
    });

    return {
      configure(min, max, stepSize, initial) {
        input.min = min;
        input.max = max;
        input.step = stepSize;
        if (!edited.has(input)) input.value = initial;
        sync();
      },
      sync,
    };
  }

  const configureN = stepper(inputN);
  const configureB = stepper(inputB);

  function choice(label, values, selected, name, onChange) {
    if (values.length === 1) {
      const fixed = document.createElement("span");
      fixed.className = "setup-fixed";
      fixed.textContent = name(selected);
      return fixed;
    }
    const select = document.createElement("select");
    select.setAttribute("aria-label", label);
    for (const value of values) select.add(new Option(name(value), value));
    select.value = selected;
    select.addEventListener("change", () => onChange(values[select.selectedIndex]));
    return select;
  }

  // Only later rows depend on this choice. Keep the active select and its focus.
  function renderPlayers(count, firstSeat, preferred, from = 0) {
    players = playersFor(count, firstSeat, preferred);
    const { palette, seats } = config(count);
    while (rows.children.length > from) rows.lastElementChild.remove();
    for (let i = from; i < count; i++) {
      const { color, seat } = players[i];
      const available = palette.filter(c => !players.slice(0, i).some(p => p.color === c));
      const row = document.createElement("div");
      row.className = "setup-player";
      const title = document.createElement("span");
      title.textContent = `${i + 1}. Spieler`;
      const pair = document.createElement("div");
      pair.className = "setup-pair";
      pair.append(
        choice(`Farbe des ${i + 1}. Spielers`, available, color, c => colors[c].name, next => {
          const preferences = players.map(p => p.color);
          preferences[i] = next;
          renderPlayers(count, players[0].seat, preferences, i + 1);
        }),
        choice("Position des 1. Spielers", i === 0 ? seats : [seat], seat, s => seatNames[s], next => {
          renderPlayers(count, next, players.map(p => p.color), 1);
        })
      );
      row.append(title, pair);
      rows.append(row);
    }
  }

  function showForCount(root, count) {
    for (const item of root.querySelectorAll("[data-count]")) {
      item.hidden = !item.dataset.count.split(" ").includes(String(count));
    }
  }

  function setCount(count) {
    const options = config(count);
    configureN.configure(options.nMin, options.nMax, options.nStep, options.n);
    configureB.configure(options.bMin, options.bMax, 1, options.b);
    chainJumps.disabled = !supportsChainJumps(count);
    if (chainJumps.disabled) chainJumps.checked = false;
    showForCount(fields, count);
    const shape = options.variant === "square" ? "Quadrat, ungerade" : "Dreieck";
    sizeHint.textContent = `(${shape}, ${options.nMin}–${options.nMax})`;
    renderPlayers(count, players[0]?.seat, players.map(p => p.color));
  }

  function defaultsFor(count) {
    const options = config(count);
    return {
      variant: options.variant,
      n: options.n,
      b: options.b,
      chainJumps: false,
      players: playersFor(count),
    };
  }

  function selectedCount() {
    return Number(countGroup.querySelector("input:checked").value);
  }

  function validLastSetup(count) {
    const settings = window.TridorStore.loadLastSetup(count);
    return settings && !settingsError(settings) ? settings : null;
  }

  function syncLastButton() {
    lastSetupButton.disabled = !validLastSetup(selectedCount());
  }

  function applySettings(settings) {
    edited.clear();
    const count = settings.players.length;
    const active = countGroup.querySelector(`input[value="${count}"]`);
    active.checked = true;
    players = settings.players.map(({ seat, color }) => ({ seat, color }));
    setCount(count);
    inputN.value = settings.n;
    inputB.value = settings.b;
    chainJumps.checked = Boolean(settings.chainJumps) && supportsChainJumps(count);
    configureN.sync();
    configureB.sync();
    syncLastButton();
    return active;
  }

  for (const count of counts) {
    const label = document.createElement("label");
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "player-count";
    radio.value = count;
    radio.addEventListener("change", () => {
      setCount(count);
      syncLastButton();
    });
    const text = document.createElement("span");
    text.textContent = count;
    label.append(radio, text);
    countGroup.append(label);
  }

  function open() {
    const lastCount = window.TridorStore.loadLastCount();
    const count = counts.includes(lastCount) ? lastCount : 3;
    const active = applySettings(validLastSetup(count) || defaultsFor(count));
    fields.scrollTop = 0;
    active.focus();
  }

  function read() {
    return {
      variant: config(players.length).variant,
      n: inputN.valueAsNumber,
      b: inputB.valueAsNumber,
      chainJumps: chainJumps.checked,
      players,
    };
  }

  function showRules(game) {
    const settings = overlay.hidden ? game : read();
    const count = settings.players.length;
    rules.querySelector("#rules-count").textContent = count;
    rules.querySelector("#rules-b").textContent = config(count).b;
    rules.querySelector("#rules-chain-status").textContent = settings.chainJumps ? "erlaubt" : "nicht erlaubt";
    rules.querySelector("#rules-chain-jumps").hidden = !settings.chainJumps;
    for (const item of rules.querySelectorAll("[data-variant]")) {
      item.hidden = item.dataset.variant !== settings.variant;
    }
    showForCount(rules, count);
    rules.scrollTop = 0;
  }

  lastSetupButton.addEventListener("click", function () {
    const last = validLastSetup(selectedCount());
    if (last) applySettings(last);
  });
  defaultSetupButton.addEventListener("click", function () {
    applySettings(defaultsFor(selectedCount()));
  });

  window.TridorSetup = { open, read, showRules };
})();
