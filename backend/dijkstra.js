// ============================================================
// dijkstra.js — Dijkstra's Shortest Path Algorithm
// ============================================================
// CONCEPT (Explain this in interviews!):
//
// Dijkstra finds the cheapest path from source → destination
// in a graph with non-negative edge weights.
//
// HOW IT WORKS (step by step):
//   1. Set cost[source] = 0, cost[all others] = Infinity
//   2. Use a Priority Queue (min-heap) — always pick the cheapest node
//   3. For each neighbor of current node:
//      - newCost = cost[current] + edgeWeight
//      - If newCost < cost[neighbor] → update cost and enqueue
//   4. Mark current node as VISITED (never revisit)
//   5. Stop when destination is dequeued
//   6. Reconstruct path using a "previous" pointer map
//
// TIME COMPLEXITY: O((V + E) log V) with proper priority queue
//   V = number of nodes, E = number of edges
// ============================================================

// Simple Priority Queue using sorted array
// Interview note: In production, use a Binary Heap for O(log n) insert/extract
class PriorityQueue {
  constructor() {
    this.items = [];
  }

  // Add node with its cost/priority
  enqueue(node, priority) {
    this.items.push({ node, priority });
    // Keep sorted: lowest priority (cheapest) at front
    this.items.sort((a, b) => a.priority - b.priority);
  }

  // Remove and return the cheapest node
  dequeue() {
    return this.items.shift();
  }

  isEmpty() {
    return this.items.length === 0;
  }
}

// ============================================================
// MAIN DIJKSTRA FUNCTION
// @param graph     - Adjacency list from graph.js buildGraph()
// @param source    - Starting node ID (e.g., "A")
// @param dest      - Destination node ID (e.g., "E")
// @param mode      - "distance" (shortest) OR "time" (fastest)
// @returns         - { path, totalDistance, totalTime, found }
// ============================================================
function dijkstra(graph, source, dest, mode = "distance") {
  // Step 1: Initialize costs as Infinity for all nodes
  const costs    = {};   // cheapest known cost to each node
  const previous = {};   // which node we came from (for path reconstruction)
  const visited  = new Set(); // nodes whose optimal path is finalized

  Object.keys(graph).forEach((node) => {
    costs[node]    = Infinity;
    previous[node] = null;
  });

  // Cost to reach source itself is 0
  costs[source] = 0;

  // Step 2: Start priority queue with source node
  const pq = new PriorityQueue();
  pq.enqueue(source, 0);

  // Step 3: Main loop — process cheapest unvisited node each iteration
  while (!pq.isEmpty()) {
    const { node: current } = pq.dequeue();

    // Skip if we've already finalized this node
    if (visited.has(current)) continue;
    visited.add(current);

    // 🎯 Early exit: once destination is settled, we're done
    if (current === dest) break;

    // Step 4: Explore all neighbors (outgoing edges)
    const neighbors = graph[current] || [];

    for (const neighbor of neighbors) {
      if (visited.has(neighbor.to)) continue; // already optimal

      // Pick the right weight based on mode:
      // - "distance" mode → use raw km (finds SHORTEST physical path)
      // - "time" mode     → use time with traffic (finds FASTEST path)
      const edgeWeight =
        mode === "distance" ? neighbor.distance : neighbor.timeWeight;

      // Skip blocked roads (Infinity weight — impassable)
      if (!isFinite(edgeWeight)) continue;

      // Calculate potential new cost via current node
      const newCost = costs[current] + edgeWeight;

      // Step 5: Relaxation — update if we found a cheaper path
      if (newCost < costs[neighbor.to]) {
        costs[neighbor.to]    = newCost;
        previous[neighbor.to] = current; // remember we came from current
        pq.enqueue(neighbor.to, newCost);
      }
    }
  }

  // Step 6: Check if destination was reachable
  if (!isFinite(costs[dest])) {
    return { path: [], totalDistance: 0, totalTime: 0, found: false };
  }

  // Step 7: Reconstruct path by tracing backwards using 'previous'
  // Destination → ... → Source, then reverse
  const path = [];
  let current = dest;
  while (current !== null) {
    path.unshift(current); // add to front of array
    current = previous[current];
  }

  // Step 8: Calculate actual distance + time for the final path
  let totalDistance = 0;
  let totalTime     = 0;

  for (let i = 0; i < path.length - 1; i++) {
    const from = path[i];
    const to   = path[i + 1];
    // Find the edge between consecutive nodes
    const edge = graph[from].find((e) => e.to === to);
    if (edge) {
      totalDistance += edge.distance;
      totalTime     += edge.timeWeight; // actual time with traffic
    }
  }

  return {
    path,
    totalDistance: Math.round(totalDistance * 10) / 10, // 1 decimal
    totalTime:     Math.round(totalTime),                // whole minutes
    found:         true,
  };
}

module.exports = { dijkstra };
