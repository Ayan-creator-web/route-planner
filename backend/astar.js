// ============================================================
// astar.js — A* (A-Star) Algorithm (Bonus / Optional)
// ============================================================
// CONCEPT (Explain this in interviews!):
//
// A* is an INFORMED version of Dijkstra.
// It uses a HEURISTIC FUNCTION h(n) that estimates the remaining
// cost from node n to the destination.
//
// Key formula:  f(n) = g(n) + h(n)
//   g(n) = actual cost from source to node n (like Dijkstra)
//   h(n) = estimated cost from n to destination (heuristic)
//   f(n) = total estimated cost through n
//
// WHY A* IS FASTER THAN DIJKSTRA:
//   Dijkstra explores ALL nodes equally.
//   A* prioritizes nodes that are both cheap AND close to the goal.
//   Result: explores FEWER nodes → faster on geographic/spatial graphs.
//
// HEURISTIC USED HERE: Haversine distance (straight-line GPS distance)
//   → Always an UNDERESTIMATE of actual road distance
//   → This keeps A* ADMISSIBLE (guarantees optimal result)
// ============================================================

const { nodes } = require("./graph");

// --------------- HAVERSINE FORMULA -------------------------
// Calculates straight-line distance between two GPS points
// Used as the A* heuristic (optimistic estimate of remaining distance)
function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth radius in km
  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;

  return 2 * R * Math.asin(Math.sqrt(a));
}

// --------------- HEURISTIC FUNCTION ------------------------
// Returns optimistic estimate of remaining distance from node → dest
// (straight-line is always ≤ actual road distance → admissible)
function heuristic(nodeId, destId) {
  const n = nodes[nodeId];
  const d = nodes[destId];
  if (!n || !d) return 0;
  return haversineKm(n.lat, n.lng, d.lat, d.lng);
}

// Simple priority queue (same as dijkstra.js)
class PriorityQueue {
  constructor() {
    this.items = [];
  }
  enqueue(node, priority) {
    this.items.push({ node, priority });
    this.items.sort((a, b) => a.priority - b.priority);
  }
  dequeue() {
    return this.items.shift();
  }
  isEmpty() {
    return this.items.length === 0;
  }
}

// ============================================================
// A* ALGORITHM
// @param graph   - Adjacency list from graph.js
// @param source  - Start node ID
// @param dest    - Destination node ID
// @returns       - { path, totalDistance, totalTime, found }
//
// Note: A* here optimizes for DISTANCE with haversine heuristic
// (can be extended for time with a time-based heuristic)
// ============================================================
function astar(graph, source, dest) {
  const gCost   = {};  // g(n): actual cost from source to n
  const fCost   = {};  // f(n) = g(n) + h(n): total estimated cost
  const previous = {};
  const visited  = new Set();

  // Initialize
  Object.keys(graph).forEach((node) => {
    gCost[node]    = Infinity;
    fCost[node]    = Infinity;
    previous[node] = null;
  });

  gCost[source] = 0;
  fCost[source] = heuristic(source, dest); // only heuristic at start

  const pq = new PriorityQueue();
  pq.enqueue(source, fCost[source]);

  while (!pq.isEmpty()) {
    const { node: current } = pq.dequeue();

    if (visited.has(current)) continue;
    visited.add(current);

    if (current === dest) break; // destination reached!

    const neighbors = graph[current] || [];

    for (const neighbor of neighbors) {
      if (visited.has(neighbor.to)) continue;

      const edgeWeight = neighbor.distance; // A* uses distance here
      if (!isFinite(edgeWeight)) continue;   // skip blocked roads

      const newG = gCost[current] + edgeWeight;

      if (newG < gCost[neighbor.to]) {
        gCost[neighbor.to]    = newG;
        // f = g (actual so far) + h (estimated remaining)
        fCost[neighbor.to]    = newG + heuristic(neighbor.to, dest);
        previous[neighbor.to] = current;
        pq.enqueue(neighbor.to, fCost[neighbor.to]);
      }
    }
  }

  if (!isFinite(gCost[dest])) {
    return { path: [], totalDistance: 0, totalTime: 0, found: false };
  }

  // Reconstruct path
  const path = [];
  let cur = dest;
  while (cur !== null) {
    path.unshift(cur);
    cur = previous[cur];
  }

  // Calculate stats for the path
  let totalDistance = 0;
  let totalTime     = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const edge = graph[path[i]].find((e) => e.to === path[i + 1]);
    if (edge) {
      totalDistance += edge.distance;
      totalTime     += edge.timeWeight;
    }
  }

  return {
    path,
    totalDistance: Math.round(totalDistance * 10) / 10,
    totalTime:     Math.round(totalTime),
    found:         true,
  };
}

module.exports = { astar };
