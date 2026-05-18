/**
 * Contract addresses — set these env vars after deploying to Arc Testnet.
 *
 * VITE_NFT_CONTRACT_ADDRESS   — ArcNFT ERC-721 contract
 * VITE_MARKETPLACE_ADDRESS    — ArcMarketplace contract
 *
 * Add them via: Replit Secrets (or .env.local for local dev)
 */
export const ARC_NFT_ADDRESS = (
  import.meta.env.VITE_NFT_CONTRACT_ADDRESS ||
  "0x0000000000000000000000000000000000000000"
) as `0x${string}`;

export const MARKETPLACE_ADDRESS = (
  import.meta.env.VITE_MARKETPLACE_ADDRESS ||
  "0x0000000000000000000000000000000000000000"
) as `0x${string}`;

/** True once both contract addresses have been set in env vars */
export const CONTRACTS_DEPLOYED =
  !!import.meta.env.VITE_NFT_CONTRACT_ADDRESS &&
  import.meta.env.VITE_NFT_CONTRACT_ADDRESS !==
    "0x0000000000000000000000000000000000000000" &&
  !!import.meta.env.VITE_MARKETPLACE_ADDRESS &&
  import.meta.env.VITE_MARKETPLACE_ADDRESS !==
    "0x0000000000000000000000000000000000000000";

export const ARC_NFT_ABI = [
  {
    inputs: [
      { internalType: "address", name: "to", type: "address" },
      { internalType: "string", name: "tokenURI", type: "string" },
    ],
    name: "mint",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "tokenId", type: "uint256" }],
    name: "ownerOf",
    outputs: [{ internalType: "address", name: "", type: "address" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "tokenId", type: "uint256" }],
    name: "tokenURI",
    outputs: [{ internalType: "string", name: "", type: "string" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { internalType: "address", name: "to", type: "address" },
      { internalType: "uint256", name: "tokenId", type: "uint256" },
    ],
    name: "approve",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "address", name: "from", type: "address" },
      { internalType: "address", name: "to", type: "address" },
      { internalType: "uint256", name: "tokenId", type: "uint256" },
    ],
    name: "safeTransferFrom",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "owner", type: "address" }],
    name: "balanceOf",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "totalSupply",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { internalType: "address", name: "operator", type: "address" },
      { internalType: "bool", name: "approved", type: "bool" },
    ],
    name: "setApprovalForAll",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
] as const;

export const MARKETPLACE_ABI = [
  {
    inputs: [
      { internalType: "address", name: "nftContract", type: "address" },
      { internalType: "uint256", name: "tokenId", type: "uint256" },
      { internalType: "uint256", name: "price", type: "uint256" },
    ],
    name: "listItem",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "address", name: "nftContract", type: "address" },
      { internalType: "uint256", name: "tokenId", type: "uint256" },
    ],
    name: "buyItem",
    outputs: [],
    stateMutability: "payable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "address", name: "nftContract", type: "address" },
      { internalType: "uint256", name: "tokenId", type: "uint256" },
    ],
    name: "getListing",
    outputs: [
      {
        components: [
          { internalType: "address", name: "seller", type: "address" },
          { internalType: "address", name: "nftContract", type: "address" },
          { internalType: "uint256", name: "tokenId", type: "uint256" },
          { internalType: "uint256", name: "price", type: "uint256" },
          { internalType: "bool", name: "active", type: "bool" },
        ],
        internalType: "struct ArcMarketplace.Listing",
        name: "",
        type: "tuple",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { internalType: "address", name: "nftContract", type: "address" },
      { internalType: "uint256", name: "tokenId", type: "uint256" },
    ],
    name: "cancelListing",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "address", name: "nftContract", type: "address" },
      { internalType: "uint256", name: "tokenId", type: "uint256" },
      { internalType: "uint256", name: "offerPrice", type: "uint256" },
    ],
    name: "makeOffer",
    outputs: [],
    stateMutability: "payable",
    type: "function",
  },
  {
    inputs: [],
    name: "feePercent",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "feeRecipient",
    outputs: [{ internalType: "address", name: "", type: "address" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "newRecipient", type: "address" }],
    name: "setFeeRecipient",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "newFeePercent", type: "uint256" }],
    name: "setFeePercent",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "address", name: "nftContract", type: "address" },
      { internalType: "uint256", name: "tokenId", type: "uint256" },
      { internalType: "uint256", name: "offerIndex", type: "uint256" },
    ],
    name: "cancelOffer",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
] as const;

/**
 * Solidity source — deploy both contracts to Arc Testnet
 * RPC: https://rpc.testnet.arc.network  |  Chain ID: 5042002
 *
 * Option A — Remix IDE (easiest, no setup):
 *   1. Go to remix.ethereum.org
 *   2. Paste this source into a new file ArcContracts.sol
 *   3. Install OpenZeppelin: in "npm" deps panel add @openzeppelin/contracts
 *   4. Compile with Solidity 0.8.20
 *   5. In Deploy tab: Environment → Injected Provider (MetaMask on Arc Testnet)
 *   6. Deploy ArcNFT first, then ArcMarketplace
 *   7. Copy both addresses → set as VITE_NFT_CONTRACT_ADDRESS + VITE_MARKETPLACE_ADDRESS
 *
 * Option B — Foundry:
 *   forge create ArcNFT --rpc-url https://rpc.testnet.arc.network --private-key $PK
 *   forge create ArcMarketplace --rpc-url https://rpc.testnet.arc.network --private-key $PK
 */
export const SOLIDITY_SOURCE = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

// ── Minimal reentrancy guard (no OpenZeppelin import needed) ─────────────────
abstract contract ReentrancyGuard {
    uint256 private _status = 1;
    modifier nonReentrant() {
        require(_status == 1, "ReentrancyGuard: reentrant call");
        _status = 2;
        _;
        _status = 1;
    }
}

// ── Minimal IERC721 interface ─────────────────────────────────────────────────
interface IERC721 {
    function transferFrom(address from, address to, uint256 tokenId) external;
    function balanceOf(address owner) external view returns (uint256);
    function ownerOf(uint256 tokenId) external view returns (address);
    function approve(address to, uint256 tokenId) external;
    function setApprovalForAll(address operator, bool approved) external;
}

/**
 * @title ArcNFT
 * @notice Permissionless ERC-721 — Arc Testnet (Chain ID 5042002)
 * @dev Anyone can mint; no allowlist needed for open testnet marketplace.
 *      To deploy: use ArcContracts.sol in Remix with plain solc 0.8.20.
 */
contract ArcNFT {
    // ERC-721 state
    string public name = "ArcNFT";
    string public symbol = "ARCNFT";

    uint256 private _tokenIds;
    mapping(uint256 => address) private _owners;
    mapping(address => uint256) private _balances;
    mapping(uint256 => address) private _approvals;
    mapping(address => mapping(address => bool)) private _operatorApprovals;
    mapping(uint256 => string) private _tokenURIs;

    event Transfer(address indexed from, address indexed to, uint256 indexed tokenId);
    event Approval(address indexed owner, address indexed approved, uint256 indexed tokenId);
    event ApprovalForAll(address indexed owner, address indexed operator, bool approved);
    event Minted(address indexed to, uint256 indexed tokenId);

    function ownerOf(uint256 tokenId) public view returns (address) {
        address owner = _owners[tokenId];
        require(owner != address(0), "ERC721: nonexistent token");
        return owner;
    }

    function balanceOf(address owner) public view returns (uint256) {
        require(owner != address(0), "ERC721: zero address");
        return _balances[owner];
    }

    function tokenURI(uint256 tokenId) public view returns (string memory) {
        require(tokenId > 0 && tokenId <= _tokenIds, "ERC721: nonexistent token");
        return _tokenURIs[tokenId];
    }

    function totalSupply() external view returns (uint256) { return _tokenIds; }

    function approve(address to, uint256 tokenId) external {
        address owner = ownerOf(tokenId);
        require(msg.sender == owner || _operatorApprovals[owner][msg.sender], "ERC721: not owner");
        _approvals[tokenId] = to;
        emit Approval(owner, to, tokenId);
    }

    function setApprovalForAll(address operator, bool approved) external {
        _operatorApprovals[msg.sender][operator] = approved;
        emit ApprovalForAll(msg.sender, operator, approved);
    }

    function getApproved(uint256 tokenId) public view returns (address) { return _approvals[tokenId]; }
    function isApprovedForAll(address owner, address operator) public view returns (bool) {
        return _operatorApprovals[owner][operator];
    }

    function transferFrom(address from, address to, uint256 tokenId) public {
        address owner = ownerOf(tokenId);
        require(
            msg.sender == owner || getApproved(tokenId) == msg.sender || isApprovedForAll(owner, msg.sender),
            "ERC721: not approved"
        );
        require(owner == from, "ERC721: wrong owner");
        require(to != address(0), "ERC721: zero address");
        delete _approvals[tokenId];
        _balances[from]--;
        _balances[to]++;
        _owners[tokenId] = to;
        emit Transfer(from, to, tokenId);
    }

    /// @notice Mint a new NFT. Permissionless — any caller can mint to any address.
    function mint(address to, string calldata tokenURI_) external returns (uint256) {
        require(to != address(0), "ArcNFT: mint to zero address");
        _tokenIds++;
        uint256 newId = _tokenIds;
        _balances[to]++;
        _owners[newId] = to;
        _tokenURIs[newId] = tokenURI_;
        emit Transfer(address(0), to, newId);
        emit Minted(to, newId);
        return newId;
    }
}

/**
 * @title ArcMarketplace (v2 — hardened)
 * @notice NFT marketplace for Arc Testnet. 2.5% fee on sales.
 *
 * Changes vs v1:
 *  - ReentrancyGuard on all payable state-changing functions
 *  - call{value:...} replaces deprecated transfer() — works with smart contract wallets
 *  - CEI pattern: state updated first, then NFT transferred, then ETH sent
 *  - cancelOffer: offer makers can reclaim locked funds (critical — v1 locked funds forever)
 *  - setFeePercent with 10% hard cap (MAX_FEE constant)
 *  - Zero-address guard on setFeeRecipient
 *  - Duplicate-listing guard in listItem
 *  - Overpayment refund in makeOffer
 */
contract ArcMarketplace is ReentrancyGuard {
    struct Listing {
        address seller;
        address nftContract;
        uint256 tokenId;
        uint256 price;
        bool active;
    }

    struct Offer {
        address buyer;
        uint256 offerPrice;
        bool active;
    }

    mapping(address => mapping(uint256 => Listing)) public listings;
    mapping(address => mapping(uint256 => Offer[])) public offers;

    uint256 public feePercent = 250;
    uint256 public constant MAX_FEE = 1000; // 10% hard cap
    address public feeRecipient;

    event ItemListed(address indexed seller, address indexed nftContract, uint256 indexed tokenId, uint256 price);
    event ItemSold(address indexed buyer, address indexed nftContract, uint256 indexed tokenId, uint256 price);
    event ListingCancelled(address indexed seller, address indexed nftContract, uint256 indexed tokenId);
    event OfferMade(address indexed buyer, address indexed nftContract, uint256 indexed tokenId, uint256 offerPrice);
    event OfferCancelled(address indexed buyer, address indexed nftContract, uint256 indexed tokenId, uint256 offerIndex);

    constructor() { feeRecipient = msg.sender; }

    function listItem(address nftContract, uint256 tokenId, uint256 price) external nonReentrant {
        require(price > 0, "Price must be > 0");
        require(!listings[nftContract][tokenId].active, "Already listed");
        IERC721(nftContract).transferFrom(msg.sender, address(this), tokenId);
        listings[nftContract][tokenId] = Listing(msg.sender, nftContract, tokenId, price, true);
        emit ItemListed(msg.sender, nftContract, tokenId, price);
    }

    function buyItem(address nftContract, uint256 tokenId) external payable nonReentrant {
        Listing storage listing = listings[nftContract][tokenId];
        require(listing.active, "Not listed");
        require(msg.value >= listing.price, "Insufficient payment");

        address seller = listing.seller;
        uint256 price  = listing.price;
        listing.active = false;                          // effects first

        uint256 fee = (price * feePercent) / 10_000;
        IERC721(nftContract).transferFrom(address(this), msg.sender, tokenId); // interaction 1: NFT
        _sendValue(payable(feeRecipient), fee);                                 // interaction 2: fee
        _sendValue(payable(seller), price - fee);                               // interaction 3: seller
        if (msg.value > price) _sendValue(payable(msg.sender), msg.value - price); // refund overpay

        emit ItemSold(msg.sender, nftContract, tokenId, price);
    }

    function cancelListing(address nftContract, uint256 tokenId) external nonReentrant {
        Listing storage listing = listings[nftContract][tokenId];
        require(listing.seller == msg.sender, "Not seller");
        require(listing.active, "Not listed");
        listing.active = false;
        IERC721(nftContract).transferFrom(address(this), msg.sender, tokenId);
        emit ListingCancelled(msg.sender, nftContract, tokenId);
    }

    function makeOffer(address nftContract, uint256 tokenId, uint256 offerPrice) external payable nonReentrant {
        require(offerPrice > 0, "Offer must be > 0");
        require(msg.value >= offerPrice, "Insufficient value");
        offers[nftContract][tokenId].push(Offer(msg.sender, offerPrice, true));
        uint256 overpay = msg.value - offerPrice;
        if (overpay > 0) _sendValue(payable(msg.sender), overpay);
        emit OfferMade(msg.sender, nftContract, tokenId, offerPrice);
    }

    function cancelOffer(address nftContract, uint256 tokenId, uint256 offerIndex) external nonReentrant {
        Offer[] storage offerList = offers[nftContract][tokenId];
        require(offerIndex < offerList.length, "Invalid index");
        Offer storage offer = offerList[offerIndex];
        require(offer.buyer == msg.sender, "Not offer maker");
        require(offer.active, "Already cancelled");
        uint256 refund = offer.offerPrice;
        offer.active     = false;
        offer.offerPrice = 0;
        _sendValue(payable(msg.sender), refund);
        emit OfferCancelled(msg.sender, nftContract, tokenId, offerIndex);
    }

    function getListing(address nftContract, uint256 tokenId) external view returns (Listing memory) {
        return listings[nftContract][tokenId];
    }

    function getOffers(address nftContract, uint256 tokenId) external view returns (Offer[] memory) {
        return offers[nftContract][tokenId];
    }

    function setFeePercent(uint256 newFee) external {
        require(msg.sender == feeRecipient, "Not fee recipient");
        require(newFee <= MAX_FEE, "Exceeds 10% cap");
        feePercent = newFee;
    }

    function setFeeRecipient(address newRecipient) external {
        require(msg.sender == feeRecipient, "Not fee recipient");
        require(newRecipient != address(0), "Zero address");
        feeRecipient = newRecipient;
    }

    function _sendValue(address payable recipient, uint256 amount) internal {
        if (amount == 0) return;
        (bool ok, ) = recipient.call{value: amount}("");
        require(ok, "ETH transfer failed");
    }
}
`;
