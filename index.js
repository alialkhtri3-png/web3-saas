
import axios from "axios";
const LIMIT = 100;
const ENDPOINT = "https://arweave.net/graphql";

// =====================
// FETCH
// =====================
async function fetchTxs() {
  try {
    const res = await axios.post(ENDPOINT, {
      query: `
        query {
          transactions(first: ${LIMIT}) {
            edges {
              node {
                id
                owner { address }
                recipient
                quantity { ar }
              }
            }
          }
        }
      `
    });

    return res.data?.data?.transactions?.edges || [];
  } catch (e) {
    console.log("⚠️ Using fallback dataset");

    return [
      { node: { owner: { address: "A" }, recipient: "B", quantity: { ar: "10" } } },
      { node: { owner: { address: "B" }, recipient: "C", quantity: { ar: "5" } } },
      { node: { owner: { address: "C" }, recipient: "A", quantity: { ar: "2" } } },
      { node: { owner: { address: "A" }, recipient: "D", quantity: { ar: "100" } } },
      { node: { owner: { address: "D" }, recipient: "E", quantity: { ar: "1" } } }
    ];
  }
}

// =====================
// GRAPH
// =====================
function buildGraph(edges) {
  const graph = new Map();
  const inDeg = new Map();
  const outDeg = new Map();
  const weight = new Map();

  for (const e of edges) {
    const f = e.node.owner.address;
    const t = e.node.recipient;
    const v = parseFloat(e.node.quantity?.ar || 0);

    if (!graph.has(f)) graph.set(f, []);
    graph.get(f).push(t);

    outDeg.set(f, (outDeg.get(f) || 0) + 1);
    inDeg.set(t, (inDeg.get(t) || 0) + 1);

    weight.set(f, (weight.get(f) || 0) + v);
  }

  return { graph, inDeg, outDeg, weight };
}

// =====================
// CYCLE DETECTION
// =====================
function hasCycle(graph, start, visited = new Set(), stack = new Set()) {
  if (stack.has(start)) return true;
  if (visited.has(start)) return false;

  visited.add(start);
  stack.add(start);

  const neighbors = graph.get(start) || [];

  for (const n of neighbors) {
    if (hasCycle(graph, n, visited, stack)) return true;
  }

  stack.delete(start);
  return false;
}

// =====================
// HUB SCORE
// =====================
function hubScore(inDeg, outDeg, addr) {
  const inC = inDeg.get(addr) || 0;
  const outC = outDeg.get(addr) || 0;

  return inC + outC;
}

// =====================
// ANOMALY SCORE (AI-like heuristic)
// =====================
function anomalyScore(addr, inDeg, outDeg, weight, graph) {
  let score = 0;

  const inC = inDeg.get(addr) || 0;
  const outC = outDeg.get(addr) || 0;
  const w = weight.get(addr) || 0;

  // imbalance
  if (outC > inC * 4) score += 30;

  // high value movement
  if (w > 200) score += 25;

  // dead wallet
  if (inC === 0 && outC > 3) score += 20;

  // cycle behavior
  if (hasCycle(graph, addr)) score += 25;

  return score;
}

// =====================
// FINGERPRINT
// =====================
function fingerprint(addr, inDeg, outDeg, weight) {
  const inC = inDeg.get(addr) || 0;
  const outC = outDeg.get(addr) || 0;
  const w = weight.get(addr) || 0;

  return `${inC}-${outC}-${Math.floor(w)}`;
}

// =====================
// MAIN
// =====================
async function main() {
  console.log("🚀 Wallet AI Forensics v3\n");

  const edges = await fetchTxs();
  const { graph, inDeg, outDeg, weight } = buildGraph(edges);

  const wallets = new Set([
    ...graph.keys(),
    ...inDeg.keys(),
    ...outDeg.keys()
  ]);

  const report = [];

  for (const w of wallets) {
    const anomaly = anomalyScore(w, inDeg, outDeg, weight, graph);
    const hub = hubScore(inDeg, outDeg, w);

    report.push({
      wallet: w,
      anomalyScore: anomaly,
      hubScore: hub,
      fingerprint: fingerprint(w, inDeg, outDeg, weight),
      label:
        anomaly > 60 ? "🔴 SUSPECT" :
        anomaly > 30 ? "🟠 ACTIVE" :
        "🟢 NORMAL"
    });
  }

  // sort by anomaly
  report.sort((a, b) => b.anomalyScore - a.anomalyScore);

  console.log("🧠 FORENSIC REPORT");
  console.table(report.slice(0, 15));

  const suspects = report.filter(x => x.anomalyScore > 60);

  console.log("\n🔥 RESULTS:");
  console.log("- Wallets analyzed:", report.length);
  console.log("- Suspects:", suspects.length);
  console.log("- Hubs:", report.filter(x => x.hubScore > 5).length);

  console.log("\n🧩 SAMPLE FINGERPRINTS:");
  console.table(report.slice(0, 5).map(x => ({
    wallet: x.wallet,
    fingerprint: x.fingerprint
  })));

  console.log("\n✅ DONE");
}

main().catch(console.error);
