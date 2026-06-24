export function clusterAI(nodes, edges) {
  console.log("🧠 Running Cluster AI analysis...");

  const clusters = [];

  // simple grouping logic (placeholder AI clustering)
  const visited = new Set();

  for (const node of nodes) {
    if (visited.has(node)) continue;

    const cluster = {
      root: node,
      members: [],
    };

    for (const edge of edges) {
      if (edge.from === node) {
        cluster.members.push(edge.to);
        visited.add(edge.to);
      }
    }

    clusters.push(cluster);
  }

  return clusters;
}
