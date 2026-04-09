const nodes = {
  A: { name: "Esplanade",       lat: 22.5626, lng: 88.3510 },
  B: { name: "Shyambazar",      lat: 22.6089, lng: 88.3737 },
  C: { name: "Salt Lake Sec V", lat: 22.5788, lng: 88.4283 },
  D: { name: "Howrah Station",  lat: 22.5839, lng: 88.2636 },
  E: { name: "Netaji Airport",  lat: 22.6542, lng: 88.4467 },
  F: { name: "Jadavpur",        lat: 22.4975, lng: 88.3714 },
  G: { name: "Dum Dum",         lat: 22.6275, lng: 88.3990 },
  H: { name: "Park Street",     lat: 22.5553, lng: 88.3517 },
  I: { name: "New Town",        lat: 22.5776, lng: 88.4648 },
  J: { name: "Behala",          lat: 22.5052, lng: 88.3130 },
  K: { name: "Kalighat",        lat: 22.5245, lng: 88.3426 },
  L: { name: "Gariahat",        lat: 22.5185, lng: 88.3673 },
  M: { name: "Tollygunge",      lat: 22.4956, lng: 88.3429 },
  N: { name: "Sealdah",         lat: 22.5650, lng: 88.3697 },
  O: { name: "Science City",    lat: 22.5358, lng: 88.3978 },
  P: { name: "Ballygunge",      lat: 22.5270, lng: 88.3673 },
};
const edges = [
  // A Esplanade
  { from:"A", to:"B", distance:5.2, speed:40, traffic:"normal"  },
  { from:"A", to:"D", distance:3.8, speed:30, traffic:"traffic" },
  { from:"A", to:"H", distance:1.5, speed:20, traffic:"traffic" },
  { from:"A", to:"N", distance:2.8, speed:30, traffic:"traffic" },
  { from:"A", to:"K", distance:3.5, speed:25, traffic:"normal"  },
  // B Shyambazar
  { from:"B", to:"A", distance:5.2, speed:40, traffic:"normal"  },
  { from:"B", to:"E", distance:9.0, speed:50, traffic:"normal"  },
  { from:"B", to:"G", distance:4.2, speed:35, traffic:"normal"  },
  { from:"B", to:"N", distance:4.5, speed:35, traffic:"normal"  },
  // C Salt Lake
  { from:"C", to:"A", distance:8.5, speed:40, traffic:"normal"  },
  { from:"C", to:"E", distance:7.2, speed:55, traffic:"normal"  },
  { from:"C", to:"I", distance:3.8, speed:45, traffic:"normal"  },
  { from:"C", to:"N", distance:5.5, speed:40, traffic:"normal"  },
  { from:"C", to:"O", distance:4.2, speed:40, traffic:"normal"  },
  // D Howrah
  { from:"D", to:"A", distance:3.8, speed:30, traffic:"normal"  },
  { from:"D", to:"H", distance:4.5, speed:25, traffic:"normal"  },
  { from:"D", to:"J", distance:6.2, speed:35, traffic:"normal"  },
  { from:"D", to:"G", distance:9.5, speed:35, traffic:"blocked" },
  // E Airport
  { from:"E", to:"B", distance:9.0, speed:50, traffic:"normal"  },
  { from:"E", to:"C", distance:7.2, speed:55, traffic:"normal"  },
  { from:"E", to:"G", distance:5.8, speed:50, traffic:"normal"  },
  { from:"E", to:"I", distance:5.5, speed:60, traffic:"normal"  },
  // F Jadavpur
  { from:"F", to:"L", distance:3.2, speed:30, traffic:"normal"  },
  { from:"F", to:"M", distance:2.5, speed:30, traffic:"normal"  },
  { from:"F", to:"O", distance:5.8, speed:35, traffic:"normal"  },
  { from:"F", to:"P", distance:3.8, speed:30, traffic:"normal"  },
  // G Dum Dum
  { from:"G", to:"B", distance:4.2, speed:35, traffic:"normal"  },
  { from:"G", to:"E", distance:5.8, speed:50, traffic:"normal"  },
  { from:"G", to:"D", distance:9.5, speed:35, traffic:"blocked" },
  // H Park Street
  { from:"H", to:"A", distance:1.5, speed:20, traffic:"traffic" },
  { from:"H", to:"D", distance:4.5, speed:25, traffic:"normal"  },
  { from:"H", to:"K", distance:2.8, speed:25, traffic:"traffic" },
  { from:"H", to:"N", distance:2.2, speed:25, traffic:"traffic" },
  { from:"H", to:"P", distance:2.5, speed:25, traffic:"normal"  },
  // I New Town
  { from:"I", to:"C", distance:3.8, speed:45, traffic:"normal"  },
  { from:"I", to:"E", distance:5.5, speed:60, traffic:"normal"  },
  { from:"I", to:"O", distance:6.5, speed:40, traffic:"normal"  },
  // J Behala
  { from:"J", to:"D", distance:6.2, speed:35, traffic:"normal"  },
  { from:"J", to:"K", distance:4.8, speed:30, traffic:"normal"  },
  { from:"J", to:"M", distance:3.5, speed:30, traffic:"normal"  },
  // K Kalighat
  { from:"K", to:"A", distance:3.5, speed:25, traffic:"normal"  },
  { from:"K", to:"H", distance:2.8, speed:25, traffic:"traffic" },
  { from:"K", to:"J", distance:4.8, speed:30, traffic:"normal"  },
  { from:"K", to:"L", distance:2.2, speed:25, traffic:"normal"  },
  { from:"K", to:"M", distance:3.0, speed:25, traffic:"normal"  },
  // L Gariahat
  { from:"L", to:"F", distance:3.2, speed:30, traffic:"normal"  },
  { from:"L", to:"K", distance:2.2, speed:25, traffic:"normal"  },
  { from:"L", to:"O", distance:4.5, speed:35, traffic:"normal"  },
  { from:"L", to:"P", distance:1.8, speed:25, traffic:"normal"  },
  // M Tollygunge
  { from:"M", to:"F", distance:2.5, speed:30, traffic:"normal"  },
  { from:"M", to:"J", distance:3.5, speed:30, traffic:"normal"  },
  { from:"M", to:"K", distance:3.0, speed:25, traffic:"normal"  },
  // N Sealdah
  { from:"N", to:"A", distance:2.8, speed:30, traffic:"traffic" },
  { from:"N", to:"B", distance:4.5, speed:35, traffic:"normal"  },
  { from:"N", to:"C", distance:5.5, speed:40, traffic:"normal"  },
  { from:"N", to:"H", distance:2.2, speed:25, traffic:"traffic" },
  { from:"N", to:"O", distance:4.8, speed:35, traffic:"normal"  },
  // O Science City
  { from:"O", to:"C", distance:4.2, speed:40, traffic:"normal"  },
  { from:"O", to:"F", distance:5.8, speed:35, traffic:"normal"  },
  { from:"O", to:"L", distance:4.5, speed:35, traffic:"normal"  },
  { from:"O", to:"N", distance:4.8, speed:35, traffic:"normal"  },
  { from:"O", to:"P", distance:3.2, speed:30, traffic:"normal"  },
  // P Ballygunge
  { from:"P", to:"F", distance:3.8, speed:30, traffic:"normal"  },
  { from:"P", to:"H", distance:2.5, speed:25, traffic:"normal"  },
  { from:"P", to:"L", distance:1.8, speed:25, traffic:"normal"  },
  { from:"P", to:"O", distance:3.2, speed:30, traffic:"normal"  },
];
const TRAFFIC_FACTORS = { normal:1.0, traffic:2.0, blocked:Infinity };
function buildGraph(){
  const graph={};
  Object.keys(nodes).forEach(id=>{graph[id]=[];});
  edges.forEach(e=>{
    const base=(e.distance/e.speed)*60;
    graph[e.from].push({to:e.to,distance:e.distance,timeWeight:base*TRAFFIC_FACTORS[e.traffic],baseTime:base,traffic:e.traffic,speed:e.speed});
  });
  return graph;
}
module.exports={nodes,edges,buildGraph,TRAFFIC_FACTORS};
 