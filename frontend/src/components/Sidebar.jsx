// ============================================================
// Sidebar.jsx — Controls Panel + Route Results
// ============================================================

export default function Sidebar({
  nodeList,
  source,
  destination,
  onSourceChange,
  onDestinationChange,
  onFindRoute,
  routeData,
  loading,
  error,
  showShortest,
  showFastest,
  onToggleShortest,
  onToggleFastest,
  blockedRoads,
  onClearBlocks,
}) {
  return (
    <aside className="sidebar">
      {/* ---- INPUT SECTION ---- */}
      <div className="card">
        <h2 className="card-title">
          <span className="card-icon">⌖</span> Plan Route
        </h2>

        <div className="form-group">
          <label className="form-label">Source</label>
          <select
            className="form-select"
            value={source}
            onChange={(e) => onSourceChange(e.target.value)}
          >
            {nodeList.map((n) => (
              <option key={n.id} value={n.id} disabled={n.id === destination}>
                {n.name} ({n.id})
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Destination</label>
          <select
            className="form-select"
            value={destination}
            onChange={(e) => onDestinationChange(e.target.value)}
          >
            {nodeList.map((n) => (
              <option key={n.id} value={n.id} disabled={n.id === source}>
                {n.name} ({n.id})
              </option>
            ))}
          </select>
        </div>

        <button
          className="btn-primary"
          onClick={onFindRoute}
          disabled={loading || source === destination}
        >
          {loading ? (
            <span className="loading-dots">Computing<span>.</span><span>.</span><span>.</span></span>
          ) : (
            "▶ Find Routes"
          )}
        </button>

        {error && <p className="error-msg">⚠ {error}</p>}
      </div>

      {/* ---- TOGGLE DISPLAY SECTION ---- */}
      <div className="card">
        <h2 className="card-title">
          <span className="card-icon">◎</span> Display
        </h2>
        <div className="toggle-row">
          <button
            className={`toggle-btn toggle-blue ${showShortest ? "active" : ""}`}
            onClick={onToggleShortest}
          >
            ── Shortest Path
          </button>
        </div>
        <div className="toggle-row">
          <button
            className={`toggle-btn toggle-red ${showFastest ? "active" : ""}`}
            onClick={onToggleFastest}
          >
            ── Fastest Path
          </button>
        </div>
      </div>

      {/* ---- ROUTE RESULTS ---- */}
      {routeData && (
        <>
          {/* Shortest Path Card */}
          {routeData.shortest && (
            <div className="card route-card shortest-card">
              <h2 className="card-title">
                <span className="route-dot dot-blue" /> Shortest Path
              </h2>
              <div className="route-stats">
                <div className="stat">
                  <span className="stat-value">{routeData.shortest.totalDistance} km</span>
                  <span className="stat-label">Distance</span>
                </div>
                <div className="stat">
                  <span className="stat-value">{routeData.shortest.totalTime} min</span>
                  <span className="stat-label">Est. Time</span>
                </div>
                <div className="stat">
                  <span className="stat-value">{routeData.shortest.path.length}</span>
                  <span className="stat-label">Stops</span>
                </div>
              </div>
              <div className="path-sequence">
                {routeData.shortest.path.map((id, i) => (
                  <span key={id}>
                    <span className="node-chip">{id}</span>
                    {i < routeData.shortest.path.length - 1 && (
                      <span className="arrow">→</span>
                    )}
                  </span>
                ))}
              </div>
              <p className="path-names">
                {routeData.shortest.pathNames.join(" → ")}
              </p>
            </div>
          )}

          {/* Fastest Path Card */}
          {routeData.fastest && (
            <div className="card route-card fastest-card">
              <h2 className="card-title">
                <span className="route-dot dot-red" /> Fastest Path
                <span className="tag-traffic">traffic-aware</span>
              </h2>
              <div className="route-stats">
                <div className="stat">
                  <span className="stat-value">{routeData.fastest.totalDistance} km</span>
                  <span className="stat-label">Distance</span>
                </div>
                <div className="stat">
                  <span className="stat-value">{routeData.fastest.totalTime} min</span>
                  <span className="stat-label">Est. Time</span>
                </div>
                <div className="stat">
                  <span className="stat-value">{routeData.fastest.path.length}</span>
                  <span className="stat-label">Stops</span>
                </div>
              </div>
              <div className="path-sequence">
                {routeData.fastest.path.map((id, i) => (
                  <span key={id}>
                    <span className="node-chip">{id}</span>
                    {i < routeData.fastest.path.length - 1 && (
                      <span className="arrow">→</span>
                    )}
                  </span>
                ))}
              </div>
              <p className="path-names">
                {routeData.fastest.pathNames.join(" → ")}
              </p>

              {/* Explain difference when paths differ */}
              {routeData.shortest &&
                JSON.stringify(routeData.shortest.path) !==
                  JSON.stringify(routeData.fastest.path) && (
                  <p className="diff-note">
                    ℹ Different from shortest — avoids congested roads
                  </p>
                )}
              {routeData.shortest &&
                JSON.stringify(routeData.shortest.path) ===
                  JSON.stringify(routeData.fastest.path) && (
                  <p className="diff-note same">
                    ✓ Same route — no significant traffic on this path
                  </p>
                )}
            </div>
          )}

          {/* A* Card */}
          {routeData.astar && (
            <div className="card route-card astar-card">
              <h2 className="card-title">
                <span className="route-dot dot-green" /> A* Route
                <span className="tag-astar">heuristic</span>
              </h2>
              <div className="route-stats">
                <div className="stat">
                  <span className="stat-value">{routeData.astar.totalDistance} km</span>
                  <span className="stat-label">Distance</span>
                </div>
                <div className="stat">
                  <span className="stat-value">{routeData.astar.totalTime} min</span>
                  <span className="stat-label">Est. Time</span>
                </div>
              </div>
              <p className="astar-note">
                Uses straight-line GPS heuristic to find path faster than pure Dijkstra
              </p>
            </div>
          )}
        </>
      )}

      {/* ---- BLOCKED ROADS SECTION ---- */}
      {blockedRoads.length > 0 && (
        <div className="card">
          <h2 className="card-title">
            <span className="card-icon">🚧</span> Blocked Roads
          </h2>
          {blockedRoads.map((r) => (
            <div key={`${r.from}-${r.to}`} className="blocked-item">
              {r.from} → {r.to}
            </div>
          ))}
          <button className="btn-secondary" onClick={onClearBlocks}>
            ✕ Clear All Blocks
          </button>
        </div>
      )}

      {/* ---- ALGORITHM INFO ---- */}
      <div className="card algo-card">
        <h2 className="card-title">
          <span className="card-icon">◈</span> How It Works
        </h2>
        <div className="algo-row">
          <strong>Shortest</strong>
          <span>Dijkstra on distance weights</span>
        </div>
        <div className="algo-row">
          <strong>Fastest</strong>
          <span>Dijkstra on time × traffic factor</span>
        </div>
        <div className="algo-row">
          <strong>A*</strong>
          <span>Haversine heuristic + distance</span>
        </div>
        <div className="algo-row">
          <strong>Traffic</strong>
          <span>Normal 1×, Congested 2×, Blocked ∞</span>
        </div>
      </div>
    </aside>
  );
}
