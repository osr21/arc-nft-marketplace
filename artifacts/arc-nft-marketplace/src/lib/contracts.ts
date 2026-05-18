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

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/interfaces/IERC721.sol";

/**
 * @title ArcNFT
 * @notice ERC-721 NFT contract — Arc Testnet (Chain ID: 5042002)
 * @dev Permissionless mint so any user can create NFTs directly.
 */
contract ArcNFT is ERC721URIStorage, Ownable {
    uint256 private _tokenIds;

    constructor() ERC721("ArcNFT", "ARCNFT") Ownable(msg.sender) {}

    /// @notice Mint a new NFT to \`to\` with metadata URI \`tokenURI\`
    function mint(address to, string memory tokenURI_) public returns (uint256) {
        _tokenIds++;
        uint256 newId = _tokenIds;
        _mint(to, newId);
        _setTokenURI(newId, tokenURI_);
        return newId;
    }

    function totalSupply() public view returns (uint256) {
        return _tokenIds;
    }
}

/**
 * @title ArcMarketplace
 * @notice NFT marketplace — list, buy, make offers, cancel.
 * @dev Arc Network uses USDC as the native gas/value token (6 decimals).
 */
contract ArcMarketplace {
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

    uint256 public feePercent = 250; // 2.5% in basis points
    address public feeRecipient;

    event ItemListed(address indexed seller, address indexed nftContract, uint256 tokenId, uint256 price);
    event ItemSold(address indexed buyer, address indexed nftContract, uint256 tokenId, uint256 price);
    event ListingCancelled(address indexed seller, address indexed nftContract, uint256 tokenId);
    event OfferMade(address indexed buyer, address indexed nftContract, uint256 tokenId, uint256 offerPrice);

    constructor() { feeRecipient = msg.sender; }

    function listItem(address nftContract, uint256 tokenId, uint256 price) external {
        require(price > 0, "Price must be > 0");
        IERC721(nftContract).transferFrom(msg.sender, address(this), tokenId);
        listings[nftContract][tokenId] = Listing(msg.sender, nftContract, tokenId, price, true);
        emit ItemListed(msg.sender, nftContract, tokenId, price);
    }

    function buyItem(address nftContract, uint256 tokenId) external payable {
        Listing storage listing = listings[nftContract][tokenId];
        require(listing.active, "Not listed");
        require(msg.value >= listing.price, "Insufficient payment");
        listing.active = false;
        uint256 fee = (listing.price * feePercent) / 10000;
        payable(feeRecipient).transfer(fee);
        payable(listing.seller).transfer(listing.price - fee);
        IERC721(nftContract).transferFrom(address(this), msg.sender, tokenId);
        emit ItemSold(msg.sender, nftContract, tokenId, listing.price);
    }

    function cancelListing(address nftContract, uint256 tokenId) external {
        Listing storage listing = listings[nftContract][tokenId];
        require(listing.seller == msg.sender, "Not seller");
        require(listing.active, "Not listed");
        listing.active = false;
        IERC721(nftContract).transferFrom(address(this), msg.sender, tokenId);
        emit ListingCancelled(msg.sender, nftContract, tokenId);
    }

    function makeOffer(address nftContract, uint256 tokenId, uint256 offerPrice) external payable {
        require(msg.value >= offerPrice, "Insufficient offer");
        offers[nftContract][tokenId].push(Offer(msg.sender, offerPrice, true));
        emit OfferMade(msg.sender, nftContract, tokenId, offerPrice);
    }

    function getListing(address nftContract, uint256 tokenId) external view returns (Listing memory) {
        return listings[nftContract][tokenId];
    }
}
`;
