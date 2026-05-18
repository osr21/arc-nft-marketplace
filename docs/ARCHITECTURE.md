# Architecture Overview

ArcMarket is a **pure frontend DApp** — there is no backend server. All reads and writes go directly to Arc Testnet via RPC.

```
User Browser
    │
    ├── wagmi + viem ──────────────────────► Arc Testnet RPC
    │   (useReadContract / useWriteContract)  (https://rpc.testnet.arc.network)
    │                                                │
    │                                    ┌───────────┴───────────┐
    │                                    │                       │
    │                               ArcNFT                ArcMarketplace
    │                            (ERC-721)                (listings, offers)
    │
    └── Vite static bundle ◄──────── Build time
            (React + Tailwind)        VITE_NFT_CONTRACT_ADDRESS
                                      VITE_MARKETPLACE_ADDRESS
```

---

## Data Flow

### Minting an NFT

```
User fills form (name, description, traits)
    │
    ▼
CreateNFT.tsx builds metadata JSON
    │
    ▼
btoa(TextEncoder) → base64 data URI   ← no IPFS, testnet-friendly
    │
    ▼
useWriteContract → ArcNFT.mint(address, tokenURI)
    │
    ▼
useWaitForTransactionReceipt → success toast + tx hash link
```

### Buying an NFT

```
User clicks "Buy Now" on NFTDetailPage
    │
    ├── Chain guard: chainId === 5042002?
    ├── Price validation: parseFloat(nft.price) > 0?
    │
    ▼
useWriteContract → ArcMarketplace.buyItem{value: price}(nftContract, tokenId)
    │
On-chain:
    ├── listing.active = false
    ├── NFT.transferFrom(contract → buyer)
    ├── fee (2.5%) → feeRecipient
    └── proceeds (97.5%) → seller
```

### Portfolio Loading (ProfilePage)

```
useOwnedNFTs(address)
    │
    ├── useReadContract: totalSupply()
    │       → N tokens exist
    │
    ├── useReadContracts: ownerOf(1), ownerOf(2), ... ownerOf(N)
    │       → filter to tokens owned by address
    │       → ownedTokenIds[]
    │
    ├── useReadContracts: tokenURI(id1), tokenURI(id2), ...
    │       → base64 data URIs
    │
    └── parse each URI → OnChainNFT[]
            → rendered as OnChainNFTCard grid
```

---

## Component Tree

```
App
├── WagmiProvider (config — Arc Testnet + Arc Mainnet)
│   └── RainbowKitProvider (MetaMask + Rabby only)
│       └── QueryClientProvider
│           └── ThemeProvider
│               ├── Navbar
│               ├── Router (Wouter)
│               │   ├── / ─────────── Home
│               │   ├── /explore ──── Explore
│               │   ├── /collection/:id ── CollectionPage
│               │   ├── /nft/:collectionId/:tokenId ── NFTDetailPage
│               │   ├── /create ───── CreateNFT
│               │   ├── /profile ──── ProfilePage
│               │   ├── /profile/:address ── ProfilePage
│               │   └── /activity ─── ActivityPage
│               └── Footer
```

---

## Key Libraries

### wagmi v2

Used for all EVM interactions:

```typescript
// Read a contract value
const { data } = useReadContract({
  address: ARC_NFT_ADDRESS,
  abi: ARC_NFT_ABI,
  functionName: "totalSupply",
});

// Write (send a transaction)
const { writeContract } = useWriteContract();
writeContract({
  address: ARC_NFT_ADDRESS,
  abi: ARC_NFT_ABI,
  functionName: "mint",
  args: [address, tokenURI],
  gas: 500_000n,
  chainId: arcTestnet.id,
});

// Batch reads (multicall)
const { data } = useReadContracts({ contracts: [...] });
```

### RainbowKit v2

Only MetaMask and Rabby are enabled — WalletConnect is intentionally excluded:

```typescript
const connectors = connectorsForWallets(
  [{ groupName: "Supported Wallets", wallets: [metaMaskWallet, rabbyWallet, injectedWallet] }],
  { appName: "ArcMarket", projectId: "arcmarket-injected-only" }
);
```

### Viem

Used for unit conversion:

```typescript
parseUnits("100", 6)  // → 100_000_000n  (100 USDC)
```

---

## Chain Configuration

```typescript
export const arcTestnet = defineChain({
  id: 5042002,
  name: "Arc Testnet",
  nativeCurrency: { decimals: 6, name: "USDC", symbol: "USDC" },
  rpcUrls: {
    default: { http: ["https://rpc.testnet.arc.network"] },
    public:  { http: ["https://arc-testnet.drpc.org"] },
  },
  blockExplorers: {
    default: { name: "Arc Testnet Explorer", url: "https://testnet.arcscan.app" },
  },
  testnet: true,
});
```

Arc uses **USDC with 6 decimals** as its native gas token. This is non-standard compared to Ethereum's ETH (18 decimals) — always use `parseUnits(amount, 6)`, never assume 18 decimals.

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `VITE_NFT_CONTRACT_ADDRESS` | Yes | ArcNFT ERC-721 contract address |
| `VITE_MARKETPLACE_ADDRESS` | Yes | ArcMarketplace contract address |

Both are `VITE_*` prefixed so Vite exposes them to the browser bundle at build time. Neither is a secret (they are public blockchain addresses).

The `CONTRACTS_DEPLOYED` flag gates all transaction buttons:

```typescript
export const CONTRACTS_DEPLOYED =
  !!import.meta.env.VITE_NFT_CONTRACT_ADDRESS &&
  import.meta.env.VITE_NFT_CONTRACT_ADDRESS !== "0x000...000" &&
  !!import.meta.env.VITE_MARKETPLACE_ADDRESS &&
  import.meta.env.VITE_MARKETPLACE_ADDRESS !== "0x000...000";
```

---

## Mock Data

The `src/lib/mockData.ts` file provides 6 collections and 120 NFTs for browsing on Explore/Home. These are display-only — real transactions always use the deployed contract addresses.

The distinction:
- **Mock NFTs** → used for `NFTCard` display, collection pages, explore grid
- **On-chain NFTs** → minted via `CreateNFT`, shown on `ProfilePage` via `useOwnedNFTs` hook

As on-chain indexing matures, the mock data layer can be replaced with a real subgraph or event log reader.
