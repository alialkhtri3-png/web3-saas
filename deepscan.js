import { getTransactions } from "./scanner.js";

export class DeepScanner {
  constructor() {
    this.visited = new Set();
    this.edges = [];
    this.nodes = new Map();
    this.maxDepth = 5;
  }

  async crawl(address, depth = 0) {
    if (depth > this.maxDepth) return;
    if (this.visited.has(address)) return;

    this.visited.add(address);

    console.log(`🔍 deep scan: ${address} (depth ${depth})`);

    const txs = await getTransactions(address);

    for (const tx of txs) {
      const from = tx.owner?.address;
      const to = tx.recipient;
      const value = parseFloat(tx.quantity?.winston || 0) / 1e12;

      if (!from || !to) continue;

      this.edges.push({ from, to, value, depth });

      this._addNode(from);
      this._addNode(to);

      this.nodes.get(from).out += value;
      this.nodes.get(to).in += value;

      // 🔁 RECURSIVE TRACING (core power)
      await this.crawl(from, depth + 1);
    }
  }

  _addNode(addr) {
    if (!this.nodes.has(addr)) {
      this.nodes.set(addr, { id: addr, in: 0, out: 0 });
    }
  }

  exportGraph() {
    return {
      nodes: [...this.nodes.values()],
      edges: this.edges
    };
  }
}
