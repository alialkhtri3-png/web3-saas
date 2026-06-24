export class Graph {
  constructor() {
    this.nodes = new Map();   // wallet or tx
    this.edges = [];          // flow
  }

  addNode(id, data = {}) {
    if (!this.nodes.has(id)) {
      this.nodes.set(id, {
        ...data,
        in: 0,
        out: 0
      });
    }
  }

  addEdge(from, to, meta = {}) {
    this.edges.push({ from, to, meta });

    this.addNode(from);
    this.addNode(to);

    this.nodes.get(from).out += 1;
    this.nodes.get(to).in += 1;
  }

  getTopHubs(limit = 5) {
    return [...this.nodes.entries()]
      .sort((a, b) => (b[1].in + b[1].out) - (a[1].in + a[1].out))
      .slice(0, limit);
  }

  printStats() {
    console.log("📊 Nodes:", this.nodes.size);
    console.log("🔗 Edges:", this.edges.length);
    console.log("🔥 Top Hubs:", this.getTopHubs());
  }
}
