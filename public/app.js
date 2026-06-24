
const socket = io();

const container = document.getElementById("data");

socket.on("connect", () => {
  console.log("🟢 Connected to Web3 Live Engine");
});

socket.on("wallet-update", (data) => {
  container.innerHTML = "";

  data.forEach(w => {
    const el = document.createElement("div");
    el.innerHTML = `
      <h3>${w.wallet}</h3>
      <p>Risk: ${w.anomalyScore}</p>
      <p>Hub: ${w.hubScore}</p>
      <hr/>
    `;
    container.appendChild(el);
  });
});
