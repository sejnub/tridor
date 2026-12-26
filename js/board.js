(function (global) {
  const SQRT3 = Math.sqrt(3);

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

  function generateBoard(n) {
    const cells = [];
    const edgeMap = new Map();

    function addCell(kind, verts) {
      const id = cells.length;
      const points = verts.map(function (v) {
        return rawPoint(v.i, v.j);
      });
      const cell = {
        id: id,
        kind: kind,
        verts: verts,
        points: points,
        center: centroid(points),
        outerSides: [],
      };
      cells.push(cell);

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
        addCell("up", [
          { i: i, j: j },
          { i: i + 1, j: j },
          { i: i, j: j + 1 },
        ]);
      }
      for (let i = 0; i < n - j - 1; i += 1) {
        addCell("down", [
          { i: i + 1, j: j },
          { i: i, j: j + 1 },
          { i: i + 1, j: j + 1 },
        ]);
      }
    }

    const neighbors = cells.map(function () {
      return [];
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
        innerEdges.push(edge);
        innerEdgeKeys.add(edge.key);
      } else if (edge.cells.length === 1) {
        const side = sideOfEdge(edge.a, edge.b, n);
        edge.side = side;
        cells[edge.cells[0]].outerSides.push(side);
        outerEdges.push(edge);
      }
    });

    const starts = [null, null, null];
    const goals = [[], [], []];

    cells.forEach(function (cell) {
      const sides = cell.outerSides;
      if (sides.indexOf("bottom") !== -1 && sides.indexOf("left") !== -1) {
        starts[0] = cell.id;
      }
      if (sides.indexOf("bottom") !== -1 && sides.indexOf("right") !== -1) {
        starts[1] = cell.id;
      }
      if (sides.indexOf("left") !== -1 && sides.indexOf("right") !== -1) {
        starts[2] = cell.id;
      }
      if (sides.indexOf("right") !== -1) goals[0].push(cell.id);
      if (sides.indexOf("left") !== -1) goals[1].push(cell.id);
      if (sides.indexOf("bottom") !== -1) goals[2].push(cell.id);
    });

    return {
      n: n,
      cells: cells,
      neighbors: neighbors,
      innerEdges: innerEdges,
      outerEdges: outerEdges,
      innerEdgeKeys: innerEdgeKeys,
      starts: starts,
      goals: goals,
      width: n,
      height: (n * SQRT3) / 2,
    };
  }

  global.TritorBoard = {
    generateBoard: generateBoard,
    edgeKey: edgeKey,
  };
})(window);
