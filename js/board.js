(function (global) {
  // Integer lattice coordinates identify edges independently of SVG rendering.
  function edgeKey([i, j], [k, l]) {
    const a = `${i},${j}`;
    const b = `${k},${l}`;
    return a < b ? `${a}|${b}` : `${b}|${a}`;
  }

  function center(points) {
    const sum = points.reduce((s, p) => ({ x: s.x + p.x, y: s.y + p.y }), { x: 0, y: 0 });
    return { x: sum.x / points.length, y: sum.y / points.length };
  }

  function triangle(n) {
    const height = n * Math.sqrt(3) / 2;
    return {
      height,
      point: ([i, j]) => ({ x: i + j / 2, y: j * Math.sqrt(3) / 2 }),
      corners: [[0, 0], [n, 0], [0, n]],
      sides: ["bottom", "right", "left"],
      sideOf: ([i, j], [k, l]) => j === l ? "bottom" : i === k ? "left" : "right",
      start: (cells, seat) => cells.find(c => c.outerEdges.length === 2 && !c.sides.includes(opposite[seat])),
      cells(add) {
        for (let j = 0; j < n; j++) {
          for (let i = 0; i < n - j; i++) add([[i, j], [i + 1, j], [i, j + 1]]);
          for (let i = 0; i < n - j - 1; i++) add([[i + 1, j], [i + 1, j + 1], [i, j + 1]]);
        }
      },
      placements(innerEdges, add) {
        for (const edge of innerEdges) add(edge.key, edge.points, [edge.key]);
      },
    };
  }

  function square(n) {
    return {
      height: n,
      point: ([x, y]) => ({ x, y }),
      corners: [[0, 0], [n, 0], [n, n], [0, n]],
      sides: ["bottom", "right", "top", "left"],
      sideOf: ([i, j], [k]) => i === k ? (i ? "right" : "left") : (j ? "top" : "bottom"),
      start: (cells, seat) => cells.filter(c => c.sides.includes(seat))[(n - 1) / 2],
      cells(add) {
        for (let j = 0; j < n; j++) {
          for (let i = 0; i < n; i++) add([[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]);
        }
      },
      placements(_innerEdges, add) {
        for (let x = 1; x < n; x++) {
          for (let y = 1; y < n; y++) {
            const mid = [x, y];
            for (const [axis, dx, dy] of [["h", 1, 0], ["v", 0, 1]]) {
              const a = [x - dx, y - dy];
              const b = [x + dx, y + dy];
              add(`${axis}:${x},${y}`, [a, b].map(this.point),
                [edgeKey(a, mid), edgeKey(mid, b)], `${x},${y}`);
            }
          }
        }
      },
    };
  }

  const opposite = { top: "bottom", bottom: "top", left: "right", right: "left" };

  function generateBoard({ variant, n, players }) {
    const geometry = variant === "triangle" ? triangle(n) : square(n);
    const cells = [];
    const edges = new Map();
    geometry.cells(vertices => {
      const points = vertices.map(geometry.point);
      const cell = { id: cells.length, points, center: center(points), outerEdges: [], sides: [] };
      cells.push(cell);
      vertices.forEach((a, i) => {
        const b = vertices[(i + 1) % vertices.length];
        const key = edgeKey(a, b);
        if (!edges.has(key)) edges.set(key, { key, a, b, cells: [] });
        edges.get(key).cells.push(cell.id);
      });
    });

    const links = cells.map(() => new Map());
    const innerEdges = [];
    for (const { key, a, b, cells: [first, second] } of edges.values()) {
      const points = [a, b].map(geometry.point);
      if (second !== undefined) {
        links[first].set(second, key);
        links[second].set(first, key);
        innerEdges.push({ key, points });
      } else {
        const side = geometry.sideOf(a, b);
        cells[first].outerEdges.push({ side, mid: center(points) });
        cells[first].sides.push(side);
      }
    }

    const placements = new Map();
    geometry.placements(innerEdges, (key, points, edges, crossing) => {
      placements.set(key, { key, points, edges, crossing });
    });
    const goalSides = players.map(p => opposite[p.seat]);
    const goals = goalSides.map(side => new Set(cells.filter(c => c.sides.includes(side)).map(c => c.id)));
    const starts = players.map(p => geometry.start(cells, p.seat).id);
    const outerCorners = geometry.corners.map(geometry.point);
    const origin = center(outerCorners);
    // Both regular polygons have a common inradius (distance to the bottom side).
    function offsetSidePoints(side, distance) {
      const index = geometry.sides.indexOf(side);
      const scale = 1 + distance / origin.y;
      return [outerCorners[index], outerCorners[(index + 1) % outerCorners.length]].map(p => ({
        x: origin.x + scale * (p.x - origin.x), y: origin.y + scale * (p.y - origin.y),
      }));
    }
    return {
      width: n, height: geometry.height, sides: geometry.sides, outerCorners, offsetSidePoints,
      cells, links, starts, goalSides, goals, placements,
    };
  }

  global.TridorBoard = { generateBoard };
})(window);
