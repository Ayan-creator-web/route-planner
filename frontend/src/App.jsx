// ============================================================
// App.jsx — Main Application Component
// ============================================================
// State management hub: handles API calls and passes data
// to child components (Sidebar + MapView)
// ============================================================

import { useState, useEffect } from "react";
import MapView  from "./components/MapView";
import Sidebar  from "./components/Sidebar";
import "./App.css";

const API_BASE = "http://localhost:5000";

export default function App() {
  // All city nodes (for dropdown options)
  const [nodeList,     setNodeList]     = useState([]);

  // User selections
  const [source,       setSource]       = useState("A");
  const [destination,  setDestination]  = useState("F"); // A→F shows DIFFERENT shortest vs fastest!

  // Route results from backend
  const [routeData,    setRouteData]    = useState(null);

  // Which routes to show on map
  const [showShortest, setShowShortest] = useState(true);
  const [showFastest,  setShowFastest]  = useState(true);

  // Dynamically blocked roads (re-routing feature)
  const [blockedRoads, setBlockedRoads] = useState([]);

  // UI state
  const [loading,      setLoading]      = useState(false);
  const [error,        setError]        = useState("");

  // Fetch node list once on mount
  useEffect(() => {
    fetch(`${API_BASE}/api/nodes`)
      .then((r) => r.json())
      .then((data) => {
        setNodeList(data);
      })
      .catch(() => setError("Cannot connect to backend. Is it running on port 5000?"));
  }, []);

  // Fetch routes whenever source/destination/blockedRoads changes
  useEffect(() => {
    if (source && destination && source !== destination) {
      findRoute();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source, destination, blockedRoads]);

  // ---- API CALL: Find Route --------------------------------
  async function findRoute() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE}/api/route`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ source, destination, blockedRoads }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to find route");
        setRouteData(null);
      } else {
        setRouteData(data);
      }
    } catch {
      setError("Cannot connect to backend. Make sure the server is running.");
      setRouteData(null);
    } finally {
      setLoading(false);
    }
  }

  // ---- Block a Road (re-routing feature) ------------------
  function blockRoad(from, to) {
    setBlockedRoads((prev) => {
      const already = prev.some((r) => r.from === from && r.to === to);
      if (already) return prev;
      return [...prev, { from, to }];
    });
  }

  // ---- Unblock All Roads ----------------------------------
  function clearBlocks() {
    setBlockedRoads([]);
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="header-logo">
            <span className="logo-icon">◈</span>
            <div>
              <h1>RouteIQ</h1>
              <span className="header-subtitle">Intelligent Route Planner</span>
            </div>
          </div>
          <div className="header-badges">
            <span className="badge">Dijkstra</span>
            <span className="badge">A*</span>
            <span className="badge">Graph DSA</span>
          </div>
        </div>
      </header>

      <main className="app-main">
        {/* LEFT: Controls + Results */}
        <Sidebar
          nodeList={nodeList}
          source={source}
          destination={destination}
          onSourceChange={setSource}
          onDestinationChange={setDestination}
          onFindRoute={findRoute}
          routeData={routeData}
          loading={loading}
          error={error}
          showShortest={showShortest}
          showFastest={showFastest}
          onToggleShortest={() => setShowShortest((v) => !v)}
          onToggleFastest={() => setShowFastest((v) => !v)}
          blockedRoads={blockedRoads}
          onClearBlocks={clearBlocks}
        />

        {/* RIGHT: Leaflet Map */}
        <MapView
          routeData={routeData}
          showShortest={showShortest}
          showFastest={showFastest}
          source={source}
          destination={destination}
          blockedRoads={blockedRoads}
          onBlockRoad={blockRoad}
        />
      </main>
    </div>
  );
}
