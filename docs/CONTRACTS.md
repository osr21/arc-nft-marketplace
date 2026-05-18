# Smart Contract Reference

Both contracts are deployed on **Arc Testnet (Chain ID 5042002)** and live at the addresses below.

## Deployed Addresses

| Contract | Address | Explorer |
|---|---|---|
| ArcNFT | `0x6e9ee015911f9c42ac32b61b03b0541ef855f57b` | [View](https://testnet.arcscan.app/address/0x6e9ee015911f9c42ac32b61b03b0541ef855f57b) |
| ArcMarketplace | `0xf219324227fba4d719c85592dfa3095ad2e11c49` | [View](https://testnet.arcscan.app/address/0xf219324227fba4d719c85592dfa3095ad2e11c49) |

---

## ArcNFT

A permissionless ERC-721 contract. Anyone can mint — no allowlist, no owner restriction.

### State

| Variable | Type | Description |
|---|---|---|
| `name` | `string` | "ArcNFT" |
| `symbol` | `string` | "ARCNFT" |
| `_tokenIds` | `uint256` | Auto-incrementing mint counter |
| `_tokenURIs` | `mapping(uint256 => string)` | Stores metadata URI per token |

### Events

| Event | Parameters | Emitted when |
|---|---|---|
| `Transfer` | `from, to, tokenId` | Token minted or transferred |
| `Approval` | `owner, approved, tokenId` | Per-token approval set |
| `ApprovalForAll` | `owner, operator, approved` | Operator approval set |
| `Minted` | `to, tokenId` | New token minted |

### Functions

#### `mint(address to, string calldata tokenURI_) → uint256`

Mint a new NFT to `to` with metadata URI `tokenURI_`.

```solidity
// Example — mint to yourself with a JSON data URI
uint256 tokenId = arcNFT.mint(
    msg.sender,
    "data:application/json;base64,eyJuYW1lIjoiTXkgTkZUIn0="
);
```

Returns the newly assigned `tokenId`.

#### `tokenURI(uint256 tokenId) → string`

Returns the metadata URI for `tokenId`. Reverts if token does not exist.

#### `totalSupply() → uint256`

Returns the total number of minted tokens.

---

## ArcMarketplace (v2)

A full-featured NFT marketplace. Takes a 2.5% fee on all sales.

### State

| Variable | Type | Description |
|---|---|---|
| `feePercent` | `uint256` | Fee in basis points (250 = 2.5%) |
| `MAX_FEE` | `uint256 constant` | 1000 (10% hard cap) |
| `feeRecipient` | `address` | Receives marketplace fees |
| `listings` | `mapping(address => mapping(uint256 => Listing))` | Active listings by NFT contract + tokenId |
| `offers` | `mapping(address => mapping(uint256 => Offer[]))` | Offers per NFT |

### Structs

```solidity
struct Listing {
    address seller;
    address nftContract;
    uint256 tokenId;
    uint256 price;      // in USDC micro-units (6 decimals)
    bool active;
}

struct Offer {
    address buyer;
    uint256 offerPrice; // in USDC micro-units
    bool active;
}
```

### Events

| Event | Emitted when |
|---|---|
| `ItemListed(seller, nftContract, tokenId, price)` | NFT listed for sale |
| `ItemSold(buyer, nftContract, tokenId, price)` | NFT purchased |
| `ListingCancelled(seller, nftContract, tokenId)` | Listing cancelled |
| `OfferMade(buyer, nftContract, tokenId, offerPrice)` | Offer placed |
| `OfferCancelled(buyer, nftContract, tokenId, offerIndex)` | Offer withdrawn |

### Functions

#### `listItem(address nftContract, uint256 tokenId, uint256 price)`

List an NFT for sale. The NFT is transferred into contract escrow.

**Requirements:**
- Caller must have approved the marketplace (`approve` or `setApprovalForAll`)
- `price > 0`
- Token not already listed

```solidity
// Step 1 — approve marketplace
arcNFT.approve(MARKETPLACE_ADDRESS, tokenId);

// Step 2 — list
marketplace.listItem(ARC_NFT_ADDRESS, tokenId, 100_000_000); // 100 USDC
```

#### `buyItem(address nftContract, uint256 tokenId) payable`

Purchase a listed NFT. Send `listing.price` as `msg.value`.

Fee split:
- `2.5%` → `feeRecipient`
- `97.5%` → `listing.seller`
- Any overpayment is refunded

```solidity
marketplace.buyItem{value: 100_000_000}(ARC_NFT_ADDRESS, tokenId);
```

#### `cancelListing(address nftContract, uint256 tokenId)`

Cancel an active listing. NFT is returned to the seller. Only callable by the seller.

#### `makeOffer(address nftContract, uint256 tokenId, uint256 offerPrice) payable`

Place an offer on any NFT. `msg.value` is locked in the contract until the offer is cancelled.

```solidity
marketplace.makeOffer{value: 50_000_000}(ARC_NFT_ADDRESS, tokenId, 50_000_000);
```

#### `cancelOffer(address nftContract, uint256 tokenId, uint256 offerIndex)`

Withdraw an active offer and reclaim locked funds. Only callable by the offer maker.

`offerIndex` is the position of the offer in the `offers[nftContract][tokenId]` array (from `getOffers`).

#### `getListing(address nftContract, uint256 tokenId) → Listing`

Returns the `Listing` struct for a given NFT. Check `.active` before relying on other fields.

#### `getOffers(address nftContract, uint256 tokenId) → Offer[]`

Returns all offers for a given NFT, including inactive (cancelled) ones.

#### `setFeePercent(uint256 newFee)`

Update the marketplace fee. Only callable by `feeRecipient`. Hard-capped at `MAX_FEE` (1000 = 10%).

#### `setFeeRecipient(address newRecipient)`

Update the fee recipient. Only callable by current `feeRecipient`. Zero address is rejected.

---

## Security Model

### v2 Improvements Over v1

| Issue (v1) | Fix (v2) |
|---|---|
| `makeOffer` locked funds permanently | Added `cancelOffer` — full refund at any time |
| `transfer()` used for ETH — fails for smart contract wallets | Replaced with `call{value:...}("")` via `_sendValue()` |
| No reentrancy guard on payable functions | `ReentrancyGuard` with `nonReentrant` on all state-changing payable functions |
| CEI violated — ETH sent before NFT transferred | Reordered: state → NFT transfer → ETH payments |
| No `setFeePercent` — fee rate locked forever | Added `setFeePercent` with 10% hard cap |
| `setFeeRecipient(address(0))` would burn all fees | Added zero-address require |
| `listItem` could silently overwrite a listing | Added `require(!listings[...].active)` guard |
| Overpayment in `makeOffer` absorbed silently | Refunds `msg.value - offerPrice` excess |

### Remaining Limitations (Testnet Scope)

- No indexer — `getOffers` returns all offers including inactive ones; callers must filter by `.active`
- `tokenURI` returns a URL reference, not the raw image (intentional — keeps calldata small)
- No royalty enforcement on secondary sales in the marketplace contract

---

## Interacting via the Arc Testnet Explorer

1. Go to [testnet.arcscan.app](https://testnet.arcscan.app)
2. Search for either contract address
3. Click the **Contract** tab → **Read Contract** or **Write Contract**
4. Connect MetaMask for write operations

---

## USDC Decimals

Arc Network uses USDC as its native gas token with **6 decimals**.

| Human amount | On-chain value |
|---|---|
| 1 USDC | `1_000_000` |
| 0.5 USDC | `500_000` |
| 100 USDC | `100_000_000` |

Always use `parseUnits(amount, 6)` in frontend code and never assume 18 decimals.
