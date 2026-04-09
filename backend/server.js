// ============================================================
// server.js — Express Backend API
// ============================================================
// Endpoints:
//   GET  /api/graph          → Returns all nodes + edges (for map display)
//   POST /api/route          → Runs Dijkstra for both shortest + fastest path
//   POST /api/block-road     → Dynamically block a road and re-route
// ============================================================

const express = require("express");
const cors    = require("cors");

const { nodes, edges, buildGraph } = require("./graph");
const { dijkstra } = require("./dijkstra");
const { astar }    = require("./astar");

const app  = express();
const PORT = 5000;

// Middleware
app.use(cors());          // allow React frontend on different port
app.use(express.json());  // parse JSON request bodies

// ============================================================
// GET /api/graph
// Returns all nodes and edges for the frontend to display
// on the Leaflet map (markers + polylines for all roads)
// ============================================================
app.get("/api/graph", (req, res) => {
  res.json({ nodes, edges });
});

// ============================================================
// POST /api/route
// Body: { source: "A", destination: "E", blockedRoads: [] }
//
// Returns TWO routes:
//   shortest → Dijkstra with distance weights (ignore traffic)
//   fastest  → Dijkstra with time weights (traffic matters!)
//
// Interview explanation:
//   "Shortest path minimizes total km, ignoring traffic.
//    Fastest path minimizes total travel time, where congested
//    roads have 2x weight and blocked roads are skipped."
// ============================================================
app.post("/api/route", (req, res) => {
  const { source, destination, blockedRoads = [] } = req.body;

  // Validate inputs
  if (!source || !destination) {
    return res.status(400).json({ error: "source and destination are required" });
  }
  if (!nodes[source] || !nodes[destination]) {
    return res.status(400).json({ error: "Invalid node IDs" });
  }
  if (source === destination) {
    return res.status(400).json({ error: "Source and destination must be different" });
  }

  // Build the graph (adjacency list)
  const graph = buildGraph();

  // Apply dynamic road blocks: remove specified edges from the graph
  // This simulates real-time road closures (re-routing feature)
  blockedRoads.forEach(({ from, to }) => {
    if (graph[from]) {
      graph[from] = graph[from].filter((edge) => edge.to !== to);
    }
  });

  // ----- ROUTE 1: Shortest Path (distance-based Dijkstra) -----
  // Uses edge.distance as weight → finds minimum km route
  const shortestResult = dijkstra(graph, source, destination, "distance");

  // ----- ROUTE 2: Fastest Path (time-based Dijkstra) ----------
  // Uses edge.timeWeight (base time × traffic factor) as weight
  // Traffic: normal=1x, congested=2x, blocked=∞ (skipped)
  const fastestResult = dijkstra(graph, source, destination, "time");

  // ----- ROUTE 3: A* Path (bonus — distance optimized with heuristic) ---
  const astarResult = astar(graph, source, destination);

  // If no path found at all → error
  if (!shortestResult.found && !fastestResult.found) {
    return res.status(404).json({
      error: "No path found between the selected locations",
    });
  }

  // Build response with full path details including GPS coordinates
  // The frontend needs lat/lng to draw polylines on the Leaflet map
  const buildPathDetails = (result) => {
    if (!result.found) return null;
    return {
      path:          result.path,
      pathNames:     result.path.map((id) => nodes[id]?.name || id),
      coordinates:   result.path.map((id) => ({
        id,
        name: nodes[id]?.name || id,
        lat:  nodes[id]?.lat,
        lng:  nodes[id]?.lng,
      })),
      totalDistance: result.totalDistance, // km
      totalTime:     result.totalTime,     // minutes (with traffic for fastest)
      found:         true,
    };
  };

  res.json({
    source:      { id: source, name: nodes[source].name },
    destination: { id: destination, name: nodes[destination].name },
    shortest:    buildPathDetails(shortestResult), // minimize km
    fastest:     buildPathDetails(fastestResult),  // minimize time with traffic
    astar:       buildPathDetails(astarResult),    // A* bonus route
  });
});

// ============================================================
// GET /api/nodes — Returns just the nodes list
// Used by frontend to populate source/destination dropdowns
// ============================================================
app.get("/api/nodes", (req, res) => {
  const nodeList = Object.entries(nodes).map(([id, data]) => ({
    id,
    name: data.name,
    lat:  data.lat,
    lng:  data.lng,
  }));
  res.json(nodeList);
});

// Health check
app.get("/", (req, res) => {
  res.json({ message: "Route Planner API is running!", port: PORT });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🗺️  Route Planner Backend running at http://localhost:${PORT}`);
  console.log("📡 Available endpoints:");
  console.log("   GET  /api/nodes   → List all city nodes");
  console.log("   GET  /api/graph   → Full graph (nodes + edges)");
  console.log("   POST /api/route   → Find shortest + fastest route\n");
});
