# Deployment Guide

## Prerequisites

- Node.js 18+ and pnpm
- MetaMask or Rabby browser wallet
- Arc Testnet USDC for gas (get from the [testnet faucet](https://testnet.arcscan.app))

---

## 1. Contract Deployment

Contracts live in `artifacts/arc-nft-marketplace/contracts/ArcContracts.sol`.
They are self-contained — no OpenZeppelin import needed.

### Option A — Remix IDE (Recommended)

1. Open [remix.ethereum.org](https://remix.ethereum.org)
2. Create a new file `ArcContracts.sol`, paste in the source
3. Go to the **Solidity Compiler** tab:
   - Version: `0.8.20`
   - Enable optimizer: `200` runs
4. Go to **Deploy & Run Transactions**:
   - Environment: **Injected Provider — MetaMask** (make sure MetaMask is on Arc Testnet)
5. Deploy `ArcNFT` first → copy the contract address
6. Deploy `ArcMarketplace` → copy the contract address
7. Set environment variables (see step 2 below)

### Option B — Foundry

```bash
# Install Foundry
curl -L https://foundry.paradigm.xyz | bash && foundryup

# Deploy ArcNFT
forge create artifacts/arc-nft-marketplace/contracts/ArcContracts.sol:ArcNFT \
  --rpc-url https://rpc.testnet.arc.network \
  --private-key $DEPLOY_PRIVATE_KEY

# Deploy ArcMarketplace
forge create artifacts/arc-nft-marketplace/contracts/ArcContracts.sol:ArcMarketplace \
  --rpc-url https://rpc.testnet.arc.network \
  --private-key $DEPLOY_PRIVATE_KEY
```

---

## 2. Environment Variables

After deploying contracts, set the addresses so the frontend can find them.

### On Replit

1. Open the **Secrets** panel (lock icon in sidebar)
2. Add two entries (or set as env vars):

| Key | Value |
|---|---|
| `VITE_NFT_CONTRACT_ADDRESS` | Your ArcNFT contract address |
| `VITE_MARKETPLACE_ADDRESS` | Your ArcMarketplace contract address |

3. Restart the workflow so Vite re-bundles the env vars

### Local Development

Create `artifacts/arc-nft-marketplace/.env.local`:

```env
VITE_NFT_CONTRACT_ADDRESS=0x...
VITE_MARKETPLACE_ADDRESS=0x...
```

---

## 3. Running Locally

```bash
# Install all workspace dependencies
pnpm install

# Start the NFT marketplace frontend
pnpm --filter @workspace/arc-nft-marketplace run dev

# Full TypeScript check
pnpm run typecheck
```

---

## 4. Deploying to Replit

1. Make sure the Replit Secrets panel has both `VITE_*` env vars set (see step 2)
2. Click **Deploy** in the Replit interface
3. The app builds with Vite and is served as a static site

The deployed app will be available at your `.replit.app` domain or custom domain.

---

## 5. Verifying Contracts on Arc Explorer

1. Go to [testnet.arcscan.app](https://testnet.arcscan.app)
2. Search for your contract address
3. Click **Contract** → **Verify and Publish**
4. Paste the source from `ArcContracts.sol`, select compiler `0.8.20`

---

## Testnet Resources

| Resource | URL |
|---|---|
| Arc Testnet RPC | `https://rpc.testnet.arc.network` |
| Block Explorer | `https://testnet.arcscan.app` |
| Testnet Faucet | `https://testnet.arcscan.app/faucet` (if available) |
| Chain ID | `5042002` |
| Native Currency | USDC (6 decimals) |
