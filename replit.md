# ArcMarket — NFT Marketplace on Arc Testnet

The premier NFT marketplace DApp on Arc Network Testnet (Chain ID: 5042002). Browse, buy, sell, and mint NFTs with USDC as native gas.

## Run & Operate

- `pnpm --filter @workspace/arc-nft-marketplace run dev` — run the frontend DApp (port via workflow)
- `pnpm run typecheck` — full typecheck across all packages

## Stack

- React + Vite, TypeScript
- wagmi v2 + viem v2 (EVM wallet/contract hooks)
- RainbowKit v2 (MetaMask + Rabby wallet only — no WalletConnect)
- TanStack Query v5
- Wouter v3 (routing)
- Tailwind CSS v4 + shadcn/ui
- Framer Motion

## Where things live

- `artifacts/arc-nft-marketplace/src/` — all frontend source
  - `lib/wagmi.ts` — Arc Testnet chain config (Chain ID 5042002, USDC native gas)
  - `lib/contracts.ts` — ERC-721 + Marketplace ABIs, contract addresses (from env vars)
  - `lib/mockData.ts` — 6 collections, 120 NFTs, activity feed (displayed until contracts are deployed)
  - `pages/` — Home, Explore, CollectionPage, NFTDetailPage, CreateNFT, ProfilePage, ActivityPage
  - `components/` — Navbar, Footer, NFTCard, CollectionCard, WalletStatus, ThemeProvider
- `artifacts/arc-nft-marketplace/contracts/ArcContracts.sol` — Solidity source for ArcNFT + ArcMarketplace (deploy via Remix)

## Environment Variables (Secrets)

| Variable | Purpose |
|---|---|
| `VITE_NFT_CONTRACT_ADDRESS` | ArcNFT ERC-721 contract on Arc Testnet |
| `VITE_MARKETPLACE_ADDRESS` | ArcMarketplace contract on Arc Testnet |

Set both via Replit Secrets after deploying contracts. The app auto-detects them and enables real minting/buying.

## Contract Deployment (one-time setup)

1. Open [remix.ethereum.org](https://remix.ethereum.org)
2. Create `ArcContracts.sol` — paste from `contracts/ArcContracts.sol`
3. Compile with Solidity **0.8.20**, enable optimization
4. Deploy tab → **Injected Provider** (MetaMask on Arc Testnet)
5. Deploy `ArcNFT` first → copy address → set as `VITE_NFT_CONTRACT_ADDRESS`
6. Deploy `ArcMarketplace` → copy address → set as `VITE_MARKETPLACE_ADDRESS`
7. Restart workflow

**Arc Testnet config** (add to MetaMask/Rabby manually):
- RPC: `https://rpc.testnet.arc.network`
- Chain ID: `5042002`
- Symbol: `USDC`
- Explorer: `https://testnet.arcscan.app`

## Architecture decisions

- Pure frontend DApp — no backend server needed; all reads/writes go directly to Arc Testnet via RPC
- WalletConnect intentionally excluded — only MetaMask and Rabby (injected wallets) for simplicity
- Contract addresses loaded from `VITE_*` env vars; app shows a banner and disables tx buttons when not set
- ERC-721 metadata encoded as base64 data URIs for testnet use (no IPFS dependency)
- Mock data displayed on Explore/Home until real contract indexing is added

## Product

- **Home** — Hero, stats bar, trending collections, featured NFTs, live activity feed
- **Explore** — 120 NFTs filterable by category/rarity, search, sort, grid/list toggle
- **Collection** — Banner, floor/volume/supply stats, items grid
- **NFT Detail** — Full detail with buy now / place bid / make offer (real `useWriteContract`)
- **Create NFT** — Mint form with image upload, traits, real on-chain `mint()` call
- **Activity** — Live transaction feed with type filters
- **Profile** — Owned / listed NFTs, activity, explorer link

## User preferences

- MetaMask and Rabby only (no WalletConnect)
- Arc Testnet only for now (Chain ID 5042002)

## Gotchas

- `CONTRACTS_DEPLOYED` flag in `contracts.ts` — set to true only when both env vars are non-zero addresses
- RainbowKit still requires a `projectId` in `connectorsForWallets` even without WalletConnect; use any non-empty string
- Arc Testnet USDC has 6 decimals — always use `parseUnits(amount, 6)` for contract values
- Wouter v3: use `<Link href="...">` directly, never nest `<a>` inside `<Link>`
