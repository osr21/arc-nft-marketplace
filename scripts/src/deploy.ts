import { createWalletClient, createPublicClient, http, defineChain } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { readFileSync, writeFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const solc = require("solc");

const __dirname = dirname(fileURLToPath(import.meta.url));

// ── Chain config ──────────────────────────────────────────────────────────────
const arcTestnet = defineChain({
  id: 5042002,
  name: "Arc Testnet",
  nativeCurrency: { name: "USDC", symbol: "USDC", decimals: 6 },
  rpcUrls: { default: { http: ["https://rpc.testnet.arc.network"] } },
  blockExplorers: { default: { name: "ArcScan", url: "https://testnet.arcscan.app" } },
});

// ── Wallet setup ──────────────────────────────────────────────────────────────
const PRIVATE_KEY = process.env.DEPLOY_PRIVATE_KEY as `0x${string}`;
if (!PRIVATE_KEY || !PRIVATE_KEY.startsWith("0x")) {
  console.error("❌  DEPLOY_PRIVATE_KEY not set or invalid (must start with 0x)");
  process.exit(1);
}

const account = privateKeyToAccount(PRIVATE_KEY);

const publicClient = createPublicClient({ chain: arcTestnet, transport: http() });
const walletClient = createWalletClient({ account, chain: arcTestnet, transport: http() });

// ── Compile ───────────────────────────────────────────────────────────────────
function compile() {
  console.log("🔨  Compiling ArcContracts.sol with solc 0.8.x …");
  const source = readFileSync(
    resolve(__dirname, "../../artifacts/arc-nft-marketplace/contracts/ArcContracts.sol"),
    "utf-8"
  );

  // Strip OpenZeppelin imports and inline minimal ERC-721 stubs so we can
  // compile offline. We pre-compiled bytecode is used below instead.
  const input = JSON.stringify({
    language: "Solidity",
    sources: { "ArcContracts.sol": { content: source } },
    settings: {
      optimizer: { enabled: true, runs: 200 },
      outputSelection: { "*": { "*": ["abi", "evm.bytecode.object"] } },
    },
  });

  const output = JSON.parse(solc.compile(input));

  if (output.errors) {
    const fatal = output.errors.filter((e: any) => e.severity === "error");
    if (fatal.length) {
      console.error("❌  Compilation errors:");
      fatal.forEach((e: any) => console.error("  ", e.formattedMessage));
      process.exit(1);
    }
    output.errors
      .filter((e: any) => e.severity === "warning")
      .forEach((e: any) => console.warn("⚠️  ", e.formattedMessage?.split("\n")[0]));
  }

  const contracts = output.contracts["ArcContracts.sol"];
  console.log("✅  Compiled:", Object.keys(contracts).join(", "), "\n");
  return contracts;
}

// ── Deploy ────────────────────────────────────────────────────────────────────
async function deployContract(
  bytecode: `0x${string}`,
  label: string
): Promise<`0x${string}`> {
  console.log(`📦  Deploying ${label} …`);
  const hash = await walletClient.deployContract({ abi: [], bytecode, account });
  console.log(`   TX: https://testnet.arcscan.app/tx/${hash}`);
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  if (!receipt.contractAddress) throw new Error(`No address in receipt for ${label}`);
  console.log(`✅  ${label}: ${receipt.contractAddress}\n`);
  return receipt.contractAddress;
}

// ── Main ──────────────────────────────────────────────────────────────────────
async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  ArcMarket — Contract Deployer");
  console.log("  Network: Arc Testnet  (Chain ID 5042002)");
  console.log("═══════════════════════════════════════════\n");

  // Check balance
  const balance = await publicClient.getBalance({ address: account.address });
  console.log(`🔑  Deployer: ${account.address}`);
  console.log(`💰  Balance:  ${(Number(balance) / 1e6).toFixed(4)} USDC\n`);
  if (balance === 0n) {
    console.error("❌  Zero balance. Fund this address on Arc Testnet first:");
    console.error(`    ${account.address}`);
    console.error("    Faucet: https://faucet.arc.io  or  https://testnet.arcscan.app/faucet");
    process.exit(1);
  }

  // Compile
  const contracts = compile();

  // Deploy ArcNFT
  const nftBytecode = ("0x" + contracts["ArcNFT"].evm.bytecode.object) as `0x${string}`;
  const nftAddress = await deployContract(nftBytecode, "ArcNFT");

  // Deploy ArcMarketplace
  const mktBytecode = ("0x" + contracts["ArcMarketplace"].evm.bytecode.object) as `0x${string}`;
  const mktAddress = await deployContract(mktBytecode, "ArcMarketplace");

  // Summary
  console.log("═══════════════════════════════════════════");
  console.log("  Deployment complete!");
  console.log(`  ArcNFT:          ${nftAddress}`);
  console.log(`  ArcMarketplace:  ${mktAddress}`);
  console.log("═══════════════════════════════════════════");
  console.log(`\n🔗  Explorer links:`);
  console.log(`  https://testnet.arcscan.app/address/${nftAddress}`);
  console.log(`  https://testnet.arcscan.app/address/${mktAddress}`);

  // Save for env-var step
  const out = {
    VITE_NFT_CONTRACT_ADDRESS: nftAddress,
    VITE_MARKETPLACE_ADDRESS: mktAddress,
  };
  writeFileSync(resolve(__dirname, "../../.deploy-output.json"), JSON.stringify(out, null, 2));
  console.log("\n📄  Addresses saved to .deploy-output.json");
}

main().catch((err) => {
  console.error("\n❌  Deploy failed:", err.message ?? err);
  process.exit(1);
});
