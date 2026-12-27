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

  function samePoint(a, b) {
    return Math.abs(a.x - b.x) < 1e-9 && Math.abs(a.y - b.y) < 1e-9;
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

  function sideVertices(n, side) {
    const verts = [];
    if (side === "bottom") {
      for (let i = 0; i <= n; i += 1) verts.push({ i: i, j: 0 });
    } else if (side === "left") {
      for (let j = 0; j <= n; j += 1) verts.push({ i: 0, j: j });
    } else {
      for (let j = 0; j <= n; j += 1) verts.push({ i: n - j, j: j });
    }
    return verts;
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
    return SIDES.find(function (other) {
      if (other === side) return false;
      const points = board.sidePoints[other];
      return samePoint(points[0], corner) || samePoint(points[points.length - 1], corner);
    }) || null;
  }

  function offsetSidePoints(board, side, distance) {
    const points = board.sidePoints[side];
    if (!points || points.length < 2) return [];
    const normal = board.sideNormals[side];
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
      const otherPoints = board.sidePoints[other];
      const otherNormal = board.sideNormals[other];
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
        {
          x: otherPoints[otherPoints.length - 1].x - otherPoints[0].x,
          y: otherPoints[otherPoints.length - 1].y - otherPoints[0].y,
        }
      );
    }

    const startMiter = miterAt(points[0]);
    const endMiter = miterAt(points[points.length - 1]);
    if (startMiter) offset[0] = startMiter;
    if (endMiter) offset[offset.length - 1] = endMiter;
    return offset;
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

    if (cells.length !== n * n) {
      throw new Error("Spielfeld unvollständig.");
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

    if (innerEdges.length !== (3 * n * (n - 1)) / 2) {
      throw new Error("Innere Kanten unvollständig.");
    }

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

    const board = {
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
      sidePoints: {},
      sideNormals: {},
      outerCorners: [rawPoint(0, 0), rawPoint(n, 0), rawPoint(0, n)],
    };

    SIDES.forEach(function (side) {
      board.sidePoints[side] = sideVertices(n, side).map(function (vert) {
        return rawPoint(vert.i, vert.j);
      });
      const sample = outerEdges.find(function (edge) {
        return edge.side === side;
      });
      const cell = cells[sample.cells[0]];
      const dx = sample.mid.x - cell.center.x;
      const dy = sample.mid.y - cell.center.y;
      const len = Math.hypot(dx, dy) || 1;
      board.sideNormals[side] = { x: dx / len, y: dy / len };
    });

    board.offsetSidePoints = function (side, distance) {
      return offsetSidePoints(board, side, distance);
    };

    return board;
  }

  global.TridorBoard = {
    generateBoard: generateBoard,
  };
})(window);
