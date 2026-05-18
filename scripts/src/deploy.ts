import { createWalletClient, createPublicClient, http, defineChain } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { execSync } from "child_process";
import { readFileSync, writeFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const arcTestnet = defineChain({
  id: 5042002,
  name: "Arc Testnet",
  nativeCurrency: { name: "USDC", symbol: "USDC", decimals: 6 },
  rpcUrls: {
    default: { http: ["https://rpc.testnet.arc.network"] },
  },
  blockExplorers: {
    default: { name: "ArcScan", url: "https://testnet.arcscan.app" },
  },
});

const PRIVATE_KEY = process.env.DEPLOY_PRIVATE_KEY as `0x${string}`;
if (!PRIVATE_KEY || !PRIVATE_KEY.startsWith("0x")) {
  console.error("❌  DEPLOY_PRIVATE_KEY secret not set or invalid (must start with 0x)");
  process.exit(1);
}

const account = privateKeyToAccount(PRIVATE_KEY);

const publicClient = createPublicClient({
  chain: arcTestnet,
  transport: http(),
});

const walletClient = createWalletClient({
  account,
  chain: arcTestnet,
  transport: http(),
});

async function checkBalance() {
  const balance = await publicClient.getBalance({ address: account.address });
  console.log(`\n🔑  Deployer: ${account.address}`);
  console.log(`💰  Balance:  ${Number(balance) / 1e6} USDC\n`);
  if (balance === 0n) {
    console.error("❌  No USDC balance. Get testnet USDC from: https://faucet.arc.io");
    console.error(`    Fund address: ${account.address}`);
    process.exit(1);
  }
  return balance;
}

async function deployContract(bytecode: `0x${string}`, name: string): Promise<`0x${string}`> {
  console.log(`📦  Deploying ${name}...`);
  const hash = await walletClient.deployContract({
    abi: [],
    bytecode,
    account,
  });
  console.log(`   TX: ${hash}`);
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  if (!receipt.contractAddress) throw new Error(`No contract address in receipt for ${name}`);
  console.log(`✅  ${name} deployed at: ${receipt.contractAddress}\n`);
  return receipt.contractAddress;
}

// Read compiled artifacts after hardhat compile
function getArtifactBytecode(contractName: string): `0x${string}` {
  const artifactPath = resolve(
    __dirname,
    "../../artifacts-hardhat",
    "contracts",
    "ArcContracts.sol",
    `${contractName}.json`
  );
  try {
    const artifact = JSON.parse(readFileSync(artifactPath, "utf-8"));
    return artifact.bytecode as `0x${string}`;
  } catch {
    console.error(`❌  Could not read artifact for ${contractName} at ${artifactPath}`);
    console.error("    Run 'pnpm compile' first.");
    process.exit(1);
  }
}

async function main() {
  console.log("═══════════════════════════════════════");
  console.log("  ArcMarket — Contract Deployer");
  console.log("  Network: Arc Testnet (Chain ID 5042002)");
  console.log("═══════════════════════════════════════");

  await checkBalance();

  const arcNFTBytecode = getArtifactBytecode("ArcNFT");
  const arcNFTAddress = await deployContract(arcNFTBytecode, "ArcNFT");

  const arcMarketplaceBytecode = getArtifactBytecode("ArcMarketplace");
  const arcMarketplaceAddress = await deployContract(arcMarketplaceBytecode, "ArcMarketplace");

  console.log("═══════════════════════════════════════");
  console.log("  Deployment complete!");
  console.log(`  ArcNFT:          ${arcNFTAddress}`);
  console.log(`  ArcMarketplace:  ${arcMarketplaceAddress}`);
  console.log("═══════════════════════════════════════");
  console.log("\n🔗  Explorer:");
  console.log(`  ArcNFT:         https://testnet.arcscan.app/address/${arcNFTAddress}`);
  console.log(`  ArcMarketplace: https://testnet.arcscan.app/address/${arcMarketplaceAddress}`);

  // Write addresses to a file for the post-deploy env-var step
  const output = JSON.stringify({
    VITE_NFT_CONTRACT_ADDRESS: arcNFTAddress,
    VITE_MARKETPLACE_ADDRESS: arcMarketplaceAddress,
  }, null, 2);
  writeFileSync(resolve(__dirname, "../../.deploy-output.json"), output);
  console.log("\n✅  Addresses written to .deploy-output.json");
  console.log("   Next: set them as Replit Secrets (VITE_NFT_CONTRACT_ADDRESS, VITE_MARKETPLACE_ADDRESS)");
}

main().catch((err) => {
  console.error("Deploy failed:", err.message ?? err);
  process.exit(1);
});
