// Deploy number_whisperer.py to Bradbury Testnet
const { readFileSync, writeFileSync, existsSync } = require("fs");
const path = require("path");
const { createClient, createAccount, chains } = require("./node_modules/genlayer-js/dist/index.cjs");

// Load .env (simple parser, no extra deps)
try {
  const envPath = path.resolve(__dirname, ".env");
  if (existsSync(envPath)) {
    for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
} catch { /* ignore */ }

const PRIVATE_KEY = process.env.DEPLOYER_PRIVATE_KEY;
if (!PRIVATE_KEY) {
  console.error("❌ Missing DEPLOYER_PRIVATE_KEY. Copy .env.example to .env and add your testnet key.");
  process.exit(1);
}

async function main() {
  console.log("🔑 Creating account...");
  const account = createAccount(PRIVATE_KEY);
  console.log("   Deployer address:", account.address);

  const client = createClient({ chain: chains.testnetBradbury, account });

  const contractPath = path.resolve(__dirname, "contracts/number_whisperer.py");
  const code = new Uint8Array(readFileSync(contractPath));
  console.log("📄 Contract size:", code.length, "bytes");

  console.log("🚀 Deploying to Bradbury Testnet...");
  let hash;
  try {
    hash = await client.deployContract({ code, args: [] });
  } catch (e) {
    console.error("❌ Deploy error:", e.message || e);
    process.exit(1);
  }
  console.log("   TX hash:", hash);

  console.log("⏳ Waiting for receipt (up to 5 min)...");
  let receipt;
  try {
    receipt = await client.waitForTransactionReceipt({ hash, retries: 300, interval: 1000 });
  } catch (e) {
    console.error("❌ Receipt error:", e.message || e);
    process.exit(1);
  }

  console.log("   Status:", receipt.statusName ?? receipt.status);

  // Bradbury testnet returns the contract address as `recipient`
  const contractAddress = receipt?.recipient ?? receipt?.data?.contract_address ?? receipt?.contractAddress;
  if (!contractAddress) {
    const safeReceipt = JSON.stringify(receipt, (_, v) => typeof v === "bigint" ? v.toString() : v, 2);
    console.error("❌ No contract_address in receipt:", safeReceipt);
    process.exit(1);
  }

  console.log("\n✅ Contract deployed at:", contractAddress);
  console.log("🔗 Explorer: https://explorer-bradbury.genlayer.com/address/" + contractAddress);

  // Save address to config.json
  const configPath = path.resolve(__dirname, "config.json");
  writeFileSync(configPath, JSON.stringify({ contractAddress, deployedAt: new Date().toISOString() }, null, 2));
  console.log("💾 Saved to config.json");
}

main().catch((e) => { console.error(e); process.exit(1); });
