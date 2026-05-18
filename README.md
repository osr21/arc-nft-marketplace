# ArcMarket — NFT Marketplace on Arc Network Testnet

> The premier NFT marketplace DApp on Arc Network Testnet (Chain ID: 5042002).
> Browse, buy, sell, and mint NFTs with **USDC as native gas**.

---

## Live Demo

Deployed on Replit — connect MetaMask or Rabby wallet and switch to Arc Testnet to interact.

**Arc Testnet config (add to MetaMask manually):**

| Field    | Value                              |
|----------|------------------------------------|
| Network  | Arc Testnet                        |
| RPC URL  | `https://rpc.testnet.arc.network`  |
| Chain ID | `5042002`                          |
| Symbol   | `USDC`                             |
| Explorer | `https://testnet.arcscan.app`      |

---

## Features

| Feature | Description |
|---|---|
| **Browse** | Explore 120+ NFTs across 6 collections with filters, search, and grid/list toggle |
| **Mint** | Create NFTs on-chain with custom name, description, image, traits, and royalties |
| **Buy Now** | Purchase listed NFTs — 2.5% marketplace fee, seller receives net proceeds instantly |
| **Make Offer** | Place offers on any NFT; offer funds are locked until accepted or withdrawn |
| **Cancel Offer** | Fully reclaim offer funds at any time via `cancelOffer` |
| **Profile** | Live on-chain portfolio — reads your owned NFTs directly from the ArcNFT contract |
| **Activity Feed** | Live transaction feed with type filters (sales, mints, transfers, offers) |
| **Dark / Light mode** | System-aware theme with manual toggle |

---

## Tech Stack

```
Frontend         React 18 + Vite + TypeScript
Styling          Tailwind CSS v4 + shadcn/ui
Wallet           wagmi v2 + viem v2 + RainbowKit v2
Chain            Arc Testnet (Chain ID 5042002, USDC native gas)
Animations       Framer Motion
Routing          Wouter v3
State            TanStack Query v5
Forms            React Hook Form + Zod
Contracts        Solidity 0.8.20 (no OpenZeppelin dependency)
```

---

## Deployed Contracts (Arc Testnet)

| Contract | Address |
|---|---|
| ArcNFT (ERC-721) | `0x6e9ee015911f9c42ac32b61b03b0541ef855f57b` |
| ArcMarketplace | `0xf219324227fba4d719c85592dfa3095ad2e11c49` |

Both contracts are verified and live on Arc Testnet. Fee recipient is `0xf4a14B84108885AF2f18843DD18761706e47d5F6`.

---

## Project Structure

```
artifacts/
└── arc-nft-marketplace/
    ├── contracts/
    │   └── ArcContracts.sol       # ArcNFT + ArcMarketplace (v2 hardened)
    └── src/
        ├── lib/
        │   ├── wagmi.ts           # Arc Testnet chain config
        │   ├── contracts.ts       # ABIs + contract addresses
        │   └── mockData.ts        # Demo collections (6) and NFTs (120)
        ├── pages/
        │   ├── Home.tsx           # Hero, stats, trending, activity feed
        │   ├── Explore.tsx        # 120 NFTs — filter, search, sort
        │   ├── CollectionPage.tsx # Collection banner, floor/volume, items grid
        │   ├── NFTDetailPage.tsx  # Buy / Offer / fee breakdown
        │   ├── CreateNFT.tsx      # On-chain mint form
        │   ├── ProfilePage.tsx    # Live on-chain portfolio
        │   └── ActivityPage.tsx   # Transaction feed
        ├── components/
        │   ├── Navbar.tsx
        │   ├── Footer.tsx
        │   ├── NFTCard.tsx
        │   ├── OnChainNFTCard.tsx # Real minted NFT card
        │   ├── CollectionCard.tsx
        │   └── WalletStatus.tsx   # Chain / connection indicator
        └── hooks/
            └── useOwnedNFTs.ts    # On-chain portfolio hook
```

---

## Getting Started

### 1. Clone and install

```bash
git clone https://github.com/<your-org>/arcmarket.git
cd arcmarket
pnpm install
```

### 2. Set environment variables

```bash
# .env.local
VITE_NFT_CONTRACT_ADDRESS=0x6e9ee015911f9c42ac32b61b03b0541ef855f57b
VITE_MARKETPLACE_ADDRESS=0xf219324227fba4d719c85592dfa3095ad2e11c49
```

### 3. Run the dev server

```bash
pnpm --filter @workspace/arc-nft-marketplace run dev
```

### 4. Typecheck

```bash
pnpm run typecheck
```

---

## Contract Deployment (one-time)

The contracts in `artifacts/arc-nft-marketplace/contracts/ArcContracts.sol` are standalone (no OpenZeppelin imports needed). Deploy with Remix:

1. Go to [remix.ethereum.org](https://remix.ethereum.org)
2. Create `ArcContracts.sol` and paste the source
3. Compile with Solidity `0.8.20`, enable optimizer
4. Deploy tab → **Injected Provider** (MetaMask on Arc Testnet)
5. Deploy `ArcNFT` → copy address → set `VITE_NFT_CONTRACT_ADDRESS`
6. Deploy `ArcMarketplace` → copy address → set `VITE_MARKETPLACE_ADDRESS`
7. Restart the dev server

Or with Foundry:

```bash
forge create ArcNFT \
  --rpc-url https://rpc.testnet.arc.network \
  --private-key $DEPLOY_PRIVATE_KEY

forge create ArcMarketplace \
  --rpc-url https://rpc.testnet.arc.network \
  --private-key $DEPLOY_PRIVATE_KEY
```

---

## Smart Contracts

### ArcNFT

ERC-721 implementation with on-chain tokenURI storage. Permissionless — anyone can mint.

| Function | Description |
|---|---|
| `mint(address to, string tokenURI_)` | Mint a new NFT to `to` with metadata URI |
| `tokenURI(uint256 tokenId)` | Returns the metadata URI for a token |
| `ownerOf(uint256 tokenId)` | Returns the owner address |
| `balanceOf(address owner)` | Returns number of tokens owned |
| `totalSupply()` | Returns total minted count |
| `approve / setApprovalForAll` | Standard ERC-721 approval |

### ArcMarketplace (v2)

NFT marketplace with 2.5% fee on sales. Security hardened vs v1.

| Function | Description |
|---|---|
| `listItem(nftContract, tokenId, price)` | Escrow NFT and list it for sale |
| `buyItem(nftContract, tokenId)` | Buy a listed NFT — sends fee to `feeRecipient`, remainder to seller |
| `cancelListing(nftContract, tokenId)` | Cancel a listing, return NFT to seller |
| `makeOffer(nftContract, tokenId, offerPrice)` | Lock USDC as an offer |
| `cancelOffer(nftContract, tokenId, offerIndex)` | Withdraw offer and reclaim funds |
| `setFeePercent(uint256)` | Update fee — capped at 10% (`MAX_FEE = 1000`) |
| `setFeeRecipient(address)` | Update fee recipient — zero-address protected |

**Security features (v2):**
- `ReentrancyGuard` on all payable state-changing functions
- `call{value:...}` instead of deprecated `transfer()` — works with smart contract wallets
- CEI pattern: state update → NFT transfer → ETH sent
- `cancelOffer` — offer funds are no longer locked forever
- 10% hard cap on `feePercent`
- Zero-address guard on `setFeeRecipient`
- Duplicate-listing guard in `listItem`

---

## Architecture Notes

- **Pure frontend DApp** — no backend server; all reads/writes go directly to Arc Testnet via RPC
- **WalletConnect excluded** — only MetaMask and Rabby (injected wallets) for simplicity
- **Contract addresses from env vars** — app shows a banner and disables tx buttons when not set
- **ERC-721 metadata** — tokenURI is a base64-encoded `data:application/json;base64,...` URI (no IPFS dependency on testnet)
- **On-chain portfolio** — ProfilePage reads `totalSupply → ownerOf (batch) → tokenURI (batch)` directly from the chain; no indexer required at testnet scale
- **Mock data** — 6 collections, 120 NFTs used for Explore/Home browsing; real contract used for actual transactions
- **USDC decimals** — Arc Network uses USDC with 6 decimals as native gas; always `parseUnits(amount, 6)`

---

## Wallet Support

| Wallet | Status |
|---|---|
| MetaMask | Supported |
| Rabby | Supported |
| Any injected wallet | Supported |
| WalletConnect | Intentionally excluded |

---

## Known Limitations (Testnet)

- Images stored as deterministic Picsum URLs (not IPFS) to keep calldata small and gas costs low
- No real indexer — portfolio scanning loops through all tokens; practical for testnet but not mainnet scale
- Activity feed uses mock data — real on-chain event indexing not yet implemented

---

## License

MIT
