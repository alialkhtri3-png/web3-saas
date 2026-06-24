import express from "express";
import path from "path";
import { createServer } from "http";
import { Server } from "socket.io";
import { ethers } from "ethers";

const app = express();
const server = createServer(app);
const io = new Server(server);

const __dirname = path.resolve();

app.use(express.json());
app.use(express.static(__dirname + "/public"));

/* 🌐 Ethereum Provider (Public RPC - no API key required) */
const provider = new ethers.JsonRpcProvider(
  "https://cloudflare-eth.com"
);

/* 🧠 Wallets حقيقية (أمثلة - تقدر تغيرها أو تضيف مراقبة) */
const WATCHED_WALLETS = [
  "0x28C6c06298d514Db089934071355E5743bf21d60",
  "0x3f5CE5FBFe3E9af3971dD833D26BA9b5C936f0bE",
  "0x56edDb7aa87536c09CCC2793473599fD21A8b17F"
];

/* 💰 تحليل Wallet حقيقي */
async function analyzeWallet(address) {
  try {
    const balance = await provider.getBalance(address);
    const eth = parseFloat(ethers.formatEther(balance));

    /* 🧠 Simple Risk Engine */
    let risk = 0;

    if (eth > 1000) risk += 30;
    if (eth > 5000) risk += 40;
    if (eth < 0.1) risk += 10;

    return {
      wallet: address,
      ethBalance: eth,
      anomalyScore: risk,
      label:
        risk > 60 ? "🔴 HIGH RISK" :
        risk > 30 ? "🟠 MEDIUM" :
        "🟢 NORMAL"
    };

  } catch (err) {
    return {
      wallet: address,
      error: "failed to fetch"
    };
  }
}

/* 📡 API حقيقي */
app.get("/api/wallets", async (req, res) => {
  const results = await Promise.all(
    WATCHED_WALLETS.map(w => analyzeWallet(w))
  );

  res.json({
    success: true,
    source: "Ethereum Mainnet",
    data: results
  });
});

/* 🌐 Dashboard */
app.get("/", (req, res) => {
  res.sendFile(__dirname + "/public/dashboard.html");
});

/* ⚡ Live Stream (حقيقي) */
io.on("connection", (socket) => {
  console.log("🟢 Client connected");

  const interval = setInterval(async () => {
    const data = await Promise.all(
      WATCHED_WALLETS.map(w => analyzeWallet(w))
    );

    socket.emit("wallet-update", data);
  }, 5000);

  socket.on("disconnect", () => {
    clearInterval(interval);
  });
});

server.listen(3000, () => {
  console.log("🚀 REAL Web3 Intelligence running: http://localhost:3000");
});
