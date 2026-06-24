export class Analyzer {
  constructor(graph) {
    this.graph = graph;
  }

  // 🔥 تحديد المحافظ المؤثرة
  findWhales(minConnections = 10) {
    return [...this.graph.nodes.entries()]
      .filter(([_, data]) => (data.in + data.out) >= minConnections)
      .sort((a, b) => (b[1].in + b[1].out) - (a[1].in + a[1].out));
  }

  // 🧬 إيجاد جذور التمويل (first source wallets)
  findRoots() {
    return [...this.graph.nodes.entries()]
      .filter(([_, data]) => data.in === 0);
  }

  // 🔥 اكتشاف دوائر التمويل (loops)
  findCycles() {
    const cycles = [];

    for (const edge of this.graph.edges) {
      const reverse = this.graph.edges.find(
        e => e.from === edge.to && e.to === edge.from
      );

      if (reverse) cycles.push(edge);
    }

    return cycles;
  }

  report() {
    console.log("\n🧠 ANALYSIS REPORT");
    console.log("==================");

    console.log("\n🔥 WHALES:");
    console.table(this.findWhales(5));

    console.log("\n🌱 ROOT WALLETS:");
    console.table(this.findRoots());

    console.log("\n🔁 CYCLES:");
    console.log(this.findCycles().length);
  }
}
