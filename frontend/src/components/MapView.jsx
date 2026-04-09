// ============================================================
// MapView.jsx — Leaflet Map with Route Visualization
// ============================================================
// Shows:
//   - All city nodes as clickable markers
//   - All roads as thin grey lines (graph edges)
//   - BLUE polyline = Shortest Path (distance-based)
//   - RED polyline  = Fastest Path (traffic-aware)
//   - GREEN polyline = A* route
//   - Source marker = Green pin
//   - Destination marker = Red pin
//   - Click on any edge to block that road (re-routing demo)
// ============================================================

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { EDGES_DATA, NODES_DATA } from "./graphData";

// Fix Leaflet default marker icon issue in React/Webpack
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:       "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:     "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

export default function MapView({
  routeData,
  showShortest,
  showFastest,
  source,
  destination,
  blockedRoads,
  onBlockRoad,
}) {
  const mapRef       = useRef(null); // DOM element
  const mapInstance  = useRef(null); // Leaflet map instance
  const layersRef    = useRef({ edges: [], routes: [], markers: [] });
  const [mapReady, setMapReady]   = useState(false);

  // ---- Initialize Leaflet Map (once) ----------------------
  useEffect(() => {
    if (mapInstance.current) return; // already initialized

    const map = L.map(mapRef.current, {
      center: [12.978, 77.595],
      zoom:   13,
      zoomControl: true,
    });

    // OpenStreetMap tile layer
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
      maxZoom: 18,
    }).addTo(map);

    mapInstance.current = map;
    setMapReady(true);
  }, []);

  // ---- Draw Graph Edges (all roads) ----------------------
  useEffect(() => {
    if (!mapReady) return;
    const map = mapInstance.current;

    // Remove old edge layers
    layersRef.current.edges.forEach((l) => map.removeLayer(l));
    layersRef.current.edges = [];

    // Draw each road as a thin grey polyline
    EDGES_DATA.forEach((edge) => {
      const fromNode = NODES_DATA[edge.from];
      const toNode   = NODES_DATA[edge.to];
      if (!fromNode || !toNode) return;

      const isBlocked = blockedRoads.some(
        (r) => r.from === edge.from && r.to === edge.to
      );

      // Color code by traffic status
      const color =
        isBlocked            ? "#ef4444" : // red = blocked
        edge.traffic === "blocked"  ? "#f97316" : // orange = originally blocked
        edge.traffic === "traffic"  ? "#f59e0b" : // yellow = congested
        "#94a3b8";                                 // grey = normal

      const weight = isBlocked ? 3 : edge.traffic === "traffic" ? 2.5 : 1.5;
      const dashArray = edge.traffic === "blocked" || isBlocked ? "6,4" : null;

      const line = L.polyline(
        [
          [fromNode.lat, fromNode.lng],
          [toNode.lat, toNode.lng],
        ],
        { color, weight, dashArray, opacity: 0.7 }
      );

      // Popup on click: show edge info + option to block
      line.bindPopup(`
        <div style="font-family:monospace; font-size:13px; line-height:1.6">
          <b>${fromNode.name} → ${toNode.name}</b><br/>
          Distance: ${edge.distance} km<br/>
          Speed: ${edge.speed} km/h<br/>
          Traffic: <b style="color:${color}">${edge.traffic.toUpperCase()}</b><br/>
          <hr style="margin:6px 0"/>
          <button
            onclick="window.blockRoad('${edge.from}','${edge.to}')"
            style="background:#ef4444;color:#fff;border:none;padding:4px 10px;border-radius:4px;cursor:pointer;font-size:12px"
          >
            🚧 Block This Road
          </button>
        </div>
      `);

      line.addTo(map);
      layersRef.current.edges.push(line);
    });

    // Expose blockRoad to the popup button (bridge to React)
    window.blockRoad = (from, to) => {
      onBlockRoad(from, to);
      map.closePopup();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapReady, blockedRoads]);

  // ---- Draw Node Markers ---------------------------------
  useEffect(() => {
    if (!mapReady) return;
    const map = mapInstance.current;

    layersRef.current.markers.forEach((l) => map.removeLayer(l));
    layersRef.current.markers = [];

    Object.entries(NODES_DATA).forEach(([id, node]) => {
      const isSource = id === source;
      const isDest   = id === destination;

      // Custom circle marker
      const circle = L.circleMarker([node.lat, node.lng], {
        radius:      isSource || isDest ? 10 : 7,
        fillColor:   isSource ? "#22c55e" : isDest ? "#ef4444" : "#3b82f6",
        color:       "#fff",
        weight:      2,
        opacity:     1,
        fillOpacity: 0.9,
      });

      circle.bindTooltip(`
        <b>${id}: ${node.name}</b>
        ${isSource ? "<br/>🟢 SOURCE" : ""}
        ${isDest   ? "<br/>🔴 DESTINATION" : ""}
      `, { permanent: false, direction: "top" });

      circle.addTo(map);
      layersRef.current.markers.push(circle);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapReady, source, destination]);

  // ---- Draw Route Polylines ------------------------------
  useEffect(() => {
    if (!mapReady) return;
    const map = mapInstance.current;

    // Clear old route layers
    layersRef.current.routes.forEach((l) => map.removeLayer(l));
    layersRef.current.routes = [];

    if (!routeData) return;

    // Helper: draw a route as a bold polyline
    const drawRoute = (routeInfo, color, label) => {
      if (!routeInfo || !routeInfo.coordinates || routeInfo.coordinates.length < 2) return;

      const latlngs = routeInfo.coordinates.map((c) => [c.lat, c.lng]);

      // Outer glow effect (thicker, translucent)
      const glow = L.polyline(latlngs, {
        color, weight: 10, opacity: 0.2, lineJoin: "round", lineCap: "round",
      }).addTo(map);

      // Main route line
      const line = L.polyline(latlngs, {
        color, weight: 5, opacity: 0.9, lineJoin: "round", lineCap: "round",
      }).addTo(map);

      // Add info popup on click
      line.bindPopup(`
        <div style="font-family:monospace; font-size:13px; line-height:1.6">
          <b style="color:${color}">${label}</b><br/>
          Distance: <b>${routeInfo.totalDistance} km</b><br/>
          Time: <b>${routeInfo.totalTime} min</b><br/>
          Path: ${routeInfo.path.join(" → ")}
        </div>
      `);

      // Direction arrows along the path
      routeInfo.coordinates.forEach((coord, i) => {
        if (i === 0 || i === routeInfo.coordinates.length - 1) return;
        const dot = L.circleMarker([coord.lat, coord.lng], {
          radius: 3, fillColor: color, color: "#fff",
          weight: 1, fillOpacity: 0.8,
        }).addTo(map);
        layersRef.current.routes.push(dot);
      });

      layersRef.current.routes.push(glow, line);
    };

    // Draw based on toggle switches
    if (showShortest && routeData.shortest) {
      drawRoute(routeData.shortest, "#3b82f6", "Shortest Path (Distance)");
    }
    if (showFastest && routeData.fastest) {
      drawRoute(routeData.fastest, "#ef4444", "Fastest Path (Traffic-Aware)");
    }
    if (routeData.astar) {
      drawRoute(routeData.astar, "#22c55e", "A* Path (Heuristic)");
    }

    // Fit map to show full route
    const activeRoute = routeData.fastest || routeData.shortest;
    if (activeRoute?.coordinates?.length > 0) {
      const bounds = L.latLngBounds(
        activeRoute.coordinates.map((c) => [c.lat, c.lng])
      );
      map.fitBounds(bounds, { padding: [60, 60] });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapReady, routeData, showShortest, showFastest]);

  return (
    <div className="map-container">
      <div ref={mapRef} className="leaflet-map" />

      {/* Map Legend */}
      <div className="map-legend">
        <div className="legend-item">
          <span className="legend-line" style={{ background: "#3b82f6" }} />
          Shortest (km)
        </div>
        <div className="legend-item">
          <span className="legend-line" style={{ background: "#ef4444" }} />
          Fastest (traffic)
        </div>
        <div className="legend-item">
          <span className="legend-line" style={{ background: "#22c55e" }} />
          A* Route
        </div>
        <div className="legend-item">
          <span className="legend-line" style={{ background: "#f59e0b" }} />
          Congested road
        </div>
        <div className="legend-item">
          <span className="legend-line legend-dashed" style={{ borderColor: "#ef4444" }} />
          Blocked road
        </div>
        <p className="legend-tip">💡 Click any road to block it</p>
      </div>
    </div>
  );
}
