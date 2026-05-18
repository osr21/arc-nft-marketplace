# ArcMarket — NFT Marketplace on Arc Testnet

> The premier NFT marketplace DApp on Arc Network Testnet (Chain ID: 5042002).
> Browse, buy, sell, and mint NFTs with **USDC as native gas**.

![Arc Testnet](https://img.shields.io/badge/Arc%20Testnet-Chain%205042002-00e5b0?style=flat-square)
![Solidity](https://img.shields.io/badge/Solidity-0.8.20-363636?style=flat-square&logo=solidity)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![wagmi](https://img.shields.io/badge/wagmi-v2-1C1C1E?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)

---

## Overview

ArcMarket is a fully on-chain NFT marketplace built for [Arc Network Testnet](https://arc.network). It is a **pure frontend DApp** — no backend server, no indexer, no database. All reads and writes go directly to Arc Testnet via RPC using wagmi's batched `useReadContracts` multicall.

**Live app:** deployed on Replit  
**Block explorer:** [testnet.arcscan.app](https://testnet.arcscan.app)

---

## Features

| Feature | Description |
|---|---|
| **Mint NFTs** | Fill in metadata + paste a hosted image URL → on-chain ERC-721 mint |
| **List for Sale** | Approve + transfer NFT into marketplace escrow at a USDC price |
| **Buy Now** | Purchase any listed NFT in one transaction; 2.5% marketplace fee |
| **Make Offer** | Lock USDC on-chain as an offer; reclaim it any time via Cancel Offer |
| **Cancel Listing** | Reclaim your NFT from escrow and delist it |
| **Explore** | Browse all live on-chain listings — search by name / address / token ID, sort by price or recency |
| **Profile** | View all NFTs owned by any wallet, with List for Sale on your own tokens |
| **Activity Feed** | Live on-chain transaction feed with event type filters |
| **Dark / Light mode** | System-aware theme with manual toggle |

---

## Tech Stack

```
Frontend         React 18 + Vite + TypeScript
Styling          Tailwind CSS v4 + shadcn/ui
Wallet           wagmi v2 + viem v2 + RainbowKit v2 (MetaMask + Rabby only)
Chain            Arc Testnet (Chain ID 5042002, USDC native gas, 6 decimals)
Animations       Framer Motion
Routing          Wouter v3
Data fetching    TanStack Query v5
Forms            React Hook Form + Zod
Package manager  pnpm (monorepo workspace)
Contracts        Solidity 0.8.20, standalone (no OpenZeppelin imports)
```

---

## Deployed Contracts (Arc Testnet)

| Contract | Address |
|---|---|
| **ArcNFT** (ERC-721) | [`0x6e9ee015911f9c42ac32b61b03b0541ef855f57b`](https://testnet.arcscan.app/address/0x6e9ee015911f9c42ac32b61b03b0541ef855f57b) |
| **ArcMarketplace** | [`0xf219324227fba4d719c85592dfa3095ad2e11c49`](https://testnet.arcscan.app/address/0xf219324227fba4d719c85592dfa3095ad2e11c49) |

Both contracts are permissionless — anyone can mint and trade. The deployer wallet is the `feeRecipient` and receives 2.5% of every sale.

---

## Arc Testnet Network Config

Add this network to MetaMask or Rabby manually:

| Field | Value |
|---|---|
| Network Name | Arc Testnet |
| RPC URL | `https://rpc.testnet.arc.network` |
| Chain ID | `5042002` |
| Currency Symbol | `USDC` |
| Block Explorer | `https://testnet.arcscan.app` |

> Arc Network uses USDC (6 decimals) as its native gas currency. All prices use `parseUnits(amount, 6)`.

---

## Project Structure

```
artifacts/arc-nft-marketplace/
├── contracts/
│   └── ArcContracts.sol       # ArcNFT + ArcMarketplace full Solidity source
└── src/
    ├── lib/
    │   ├── wagmi.ts           # Arc Testnet chain config + RainbowKit connectors
    │   ├── contracts.ts       # ABI definitions + addresses from env vars
    │   └── utils.ts           # shortenAddress, cn, etc.
    ├── hooks/
    │   ├── useListedNFTs.ts   # totalSupply → batch getListing → parse metadata
    │   └── useOwnedNFTs.ts    # balanceOf + batch tokenURI → parse metadata
    ├── pages/
    │   ├── Home.tsx           # Hero, stats bar, live listings, activity feed
    │   ├── Explore.tsx        # All active on-chain listings, search + sort
    │   ├── CreateNFT.tsx      # Mint form (image URL + metadata → mint())
    │   ├── ProfilePage.tsx    # Owned NFTs + list/delist per wallet
    │   ├── NFTDetailPage.tsx  # Full detail with buy / offer buttons
    │   ├── CollectionPage.tsx # Collection stats + items grid
    │   └── ActivityPage.tsx   # Transaction event feed
    └── components/
        ├── Navbar.tsx
        ├── ListedNFTCard.tsx  # Buy Now / Make Offer / Cancel Listing
        ├── OnChainNFTCard.tsx # Profile card with List for Sale
        └── WalletStatus.tsx
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm 8+
- MetaMask or Rabby wallet (browser extension)
- Arc Testnet added to your wallet (see network config above)

### 1. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/arc-nft-marketplace.git
cd arc-nft-marketplace
pnpm install
```

### 2. Set environment variables

```bash
cp artifacts/arc-nft-marketplace/.env.example artifacts/arc-nft-marketplace/.env.local
```

Edit `.env.local`:

```env
VITE_NFT_CONTRACT_ADDRESS=0x6e9ee015911f9c42ac32b61b03b0541ef855f57b
VITE_MARKETPLACE_ADDRESS=0xf219324227fba4d719c85592dfa3095ad2e11c49
```

Leave both blank to run in demo mode — the UI renders but transaction buttons are disabled.

### 3. Run the dev server

```bash
pnpm --filter @workspace/arc-nft-marketplace run dev
```

### 4. Typecheck

```bash
pnpm run typecheck
```

---

## Deploying Your Own Contracts

The Solidity source in `artifacts/arc-nft-marketplace/contracts/ArcContracts.sol` has no external imports — it compiles with plain `solc`.

### Option A — Remix IDE (no setup)

1. Open [remix.ethereum.org](https://remix.ethereum.org)
2. Create `ArcContracts.sol` and paste the source
3. Compile with Solidity **0.8.20**, enable optimizer (200 runs)
4. Deploy tab → Environment: **Injected Provider** (MetaMask on Arc Testnet)
5. Deploy **ArcNFT** → copy address → set `VITE_NFT_CONTRACT_ADDRESS`
6. Deploy **ArcMarketplace** → copy address → set `VITE_MARKETPLACE_ADDRESS`

### Option B — Foundry

```bash
forge create artifacts/arc-nft-marketplace/contracts/ArcContracts.sol:ArcNFT \
  --rpc-url https://rpc.testnet.arc.network \
  --private-key $DEPLOY_PRIVATE_KEY

forge create artifacts/arc-nft-marketplace/contracts/ArcContracts.sol:ArcMarketplace \
  --rpc-url https://rpc.testnet.arc.network \
  --private-key $DEPLOY_PRIVATE_KEY
```

---

## How to Use the Marketplace

### Minting an NFT

1. Connect your wallet and switch to Arc Testnet
2. Go to **Create** in the nav
3. Fill in name, description, collection, and price
4. **Paste a public image URL** — images must be hosted externally (free options: [imgbb.com](https://imgbb.com), [postimages.org](https://postimages.org), [imgur.com](https://imgur.com))
5. Add optional traits/properties
6. Click **Mint NFT** and confirm in wallet (~150k gas)

> **Why a URL and not a file upload?** Storing raw image bytes on-chain costs ~20,000 gas per 32-byte EVM storage slot. A typical image would cost millions of gas. Storing a URL (~80 bytes) keeps the total mint cost under 200k gas.

### Listing for Sale

1. Go to your **Profile** page
2. Find the NFT you want to sell and click **List for Sale**
3. Enter your price in USDC
4. Two transactions: **Approve** (allow the marketplace to move the NFT), then **List**
5. Your NFT moves into escrow — it appears in Explore immediately

### Buying an NFT

1. Browse **Explore** for live listings
2. Click **Buy Now** on any card
3. Review the price breakdown (item price + 2.5% marketplace fee)
4. Confirm in wallet — the NFT transfers to you and the seller receives payment instantly

### Making an Offer

1. Click **Offer** on any listed NFT card
2. Enter an amount in USDC
3. Confirm in wallet — your USDC is locked on-chain
4. Cancel at any time to reclaim your funds via the contract's `cancelOffer` function

---

## Smart Contract Reference

### ArcNFT (ERC-721)

Permissionless ERC-721 with on-chain tokenURI storage. No allowlist — anyone can mint.

```solidity
function mint(address to, string calldata tokenURI_) external returns (uint256)
function tokenURI(uint256 tokenId) public view returns (string memory)
function totalSupply() external view returns (uint256)
function ownerOf(uint256 tokenId) public view returns (address)
function balanceOf(address owner) public view returns (uint256)
function approve(address to, uint256 tokenId) external
function setApprovalForAll(address operator, bool approved) external
```

### ArcMarketplace

2.5% fee on every sale (basis points: `feePercent = 250`, denominator `10_000`).

```solidity
function listItem(address nftContract, uint256 tokenId, uint256 price) external
function buyItem(address nftContract, uint256 tokenId) external payable
function cancelListing(address nftContract, uint256 tokenId) external
function makeOffer(address nftContract, uint256 tokenId, uint256 offerPrice) external payable
function cancelOffer(address nftContract, uint256 tokenId, uint256 offerIndex) external
function getListing(address nftContract, uint256 tokenId) external view returns (Listing memory)
function getOffers(address nftContract, uint256 tokenId) external view returns (Offer[] memory)
function setFeePercent(uint256 newFeePercent) external   // max 10%, only feeRecipient
function setFeeRecipient(address newRecipient) external  // only feeRecipient
```

**Security hardening (v2):**
- `ReentrancyGuard` on all payable state-changing functions
- CEI pattern throughout (Check → Effects → Interactions)
- `call{value:...}` instead of `transfer()` — compatible with smart contract wallets
- `cancelOffer` — offer funds are never permanently locked
- Hard cap: `MAX_FEE = 1000` (10%) — can never be set higher
- Zero-address guard on `setFeeRecipient`
- Duplicate-listing guard in `listItem`
- Overpayment refunds on `buyItem` and `makeOffer`

---

## Architecture Notes

**No indexer** — At testnet scale, all data is read directly from the chain using wagmi's `useReadContracts` (batched multicall). The listing scan flow:
1. `totalSupply()` → know the token range
2. Batch `getListing(nftContract, 1..N)` → filter `active: true`
3. Batch `tokenURI(tokenId)` for active tokens → decode base64 JSON metadata

**tokenURI format** — metadata is stored as `data:application/json;base64,<base64(JSON)>`. The `image` field is always a URL (never raw bytes) to keep calldata small.

**USDC precision** — Arc Network uses USDC with 6 decimals as native gas. All contract interactions use `parseUnits(amount, 6)` and `formatUnits(raw, 6)`.

**RainbowKit projectId** — WalletConnect is intentionally excluded. The `projectId` in the wagmi config is a non-empty placeholder string (required by the RainbowKit API even without WalletConnect).

---

## Known Limitations (Testnet)

- **No event indexer** — activity feed uses mock data; real on-chain event history not yet indexed
- **No IPFS** — images are URL references to any public host; IPFS/Arweave integration would be needed for mainnet
- **No offer acceptance UI** — sellers can accept offers via direct contract interaction on the explorer; UI flow coming soon
- **Linear scan** — portfolio and listing discovery loops through all token IDs; fine for testnet, not mainnet scale

---

## Wallet Support

| Wallet | Support |
|---|---|
| MetaMask | Full |
| Rabby | Full |
| Any injected wallet | Full |
| WalletConnect | Intentionally excluded |

---

## License

MIT
