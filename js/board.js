(function (global) {
  const SQRT3 = Math.sqrt(3);
  const SIDES = ["left", "right", "bottom"];
  const CORNERS = [
    ["bottom", "left"],
    ["bottom", "right"],
    ["left", "right"],
  ];
  const GOAL_SIDES = ["right", "left", "bottom"];

  function vertexKey(i, j) {
    return i + "," + j;
  }

  function edgeKey(a, b) {
    const ka = vertexKey(a.i, a.j);
    const kb = vertexKey(b.i, b.j);
    return ka < kb ? ka + "|" + kb : kb + "|" + ka;
  }

  function rawPoint(i, j) {
    return {
      x: i + j / 2,
      y: (j * SQRT3) / 2,
    };
  }

  function sideOfEdge(a, b, n) {
    if (a.j === 0 && b.j === 0) return "bottom";
    if (a.i === 0 && b.i === 0) return "left";
    if (a.i + a.j === n && b.i + b.j === n) return "right";
    return null;
  }

  function centroid(points) {
    return {
      x: (points[0].x + points[1].x + points[2].x) / 3,
      y: (points[0].y + points[1].y + points[2].y) / 3,
    };
  }

  function hasSides(cell, sides) {
    return sides.every(function (side) {
      return cell.outerSides.indexOf(side) !== -1;
    });
  }

  function generateBoard(n) {
    if (!Number.isInteger(n) || n < 3) {
      throw new Error("N muss eine ganze Zahl ab 3 sein.");
    }

    const cells = [];
    const edgeMap = new Map();

    function addCell(verts) {
      const id = cells.length;
      const points = verts.map(function (v) {
        return rawPoint(v.i, v.j);
      });
      cells.push({
        id: id,
        verts: verts,
        points: points,
        center: centroid(points),
        outerSides: [],
        outerEdges: [],
      });

      for (let e = 0; e < 3; e += 1) {
        const a = verts[e];
        const b = verts[(e + 1) % 3];
        const key = edgeKey(a, b);
        if (!edgeMap.has(key)) {
          edgeMap.set(key, { key: key, a: a, b: b, cells: [] });
        }
        edgeMap.get(key).cells.push(id);
      }
    }

    for (let j = 0; j < n; j += 1) {
      for (let i = 0; i < n - j; i += 1) {
        addCell([
          { i: i, j: j },
          { i: i + 1, j: j },
          { i: i, j: j + 1 },
        ]);
      }
      for (let i = 0; i < n - j - 1; i += 1) {
        addCell([
          { i: i + 1, j: j },
          { i: i, j: j + 1 },
          { i: i + 1, j: j + 1 },
        ]);
      }
    }

    const neighbors = cells.map(function () {
      return [];
    });
    const edgeBetween = cells.map(function () {
      return new Map();
    });
    const innerEdges = [];
    const outerEdges = [];
    const innerEdgeKeys = new Set();

    edgeMap.forEach(function (edge) {
      const pa = rawPoint(edge.a.i, edge.a.j);
      const pb = rawPoint(edge.b.i, edge.b.j);
      edge.points = [pa, pb];
      edge.mid = { x: (pa.x + pb.x) / 2, y: (pa.y + pb.y) / 2 };

      if (edge.cells.length === 2) {
        const a = edge.cells[0];
        const b = edge.cells[1];
        neighbors[a].push(b);
        neighbors[b].push(a);
        edgeBetween[a].set(b, edge.key);
        edgeBetween[b].set(a, edge.key);
        innerEdges.push(edge);
        innerEdgeKeys.add(edge.key);
        return;
      }

      if (edge.cells.length !== 1) {
        throw new Error("Ungültige Kante auf dem Spielfeld.");
      }

      const side = sideOfEdge(edge.a, edge.b, n);
      if (!side) {
        throw new Error("Äußere Kante ohne Seite.");
      }
      edge.side = side;
      cells[edge.cells[0]].outerSides.push(side);
      cells[edge.cells[0]].outerEdges.push(edge);
      outerEdges.push(edge);
    });

    const starts = CORNERS.map(function (corner) {
      const cell = cells.find(function (item) {
        return hasSides(item, corner);
      });
      if (!cell) {
        throw new Error("Startecke fehlt.");
      }
      return cell.id;
    });

    const goals = GOAL_SIDES.map(function (side) {
      return cells
        .filter(function (cell) {
          return cell.outerSides.indexOf(side) !== -1;
        })
        .map(function (cell) {
          return cell.id;
        });
    });

    if (goals.some(function (list) { return list.length !== n; })) {
      throw new Error("Zielfelder unvollständig.");
    }

    return {
      n: n,
      cells: cells,
      neighbors: neighbors,
      edgeBetween: edgeBetween,
      innerEdges: innerEdges,
      outerEdges: outerEdges,
      innerEdgeKeys: innerEdgeKeys,
      starts: starts,
      goals: goals,
      sides: SIDES,
      width: n,
      height: (n * SQRT3) / 2,
    };
  }

  global.TridorBoard = {
    generateBoard: generateBoard,
    SIDES: SIDES,
  };
})(window);
