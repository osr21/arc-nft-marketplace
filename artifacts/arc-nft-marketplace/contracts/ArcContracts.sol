// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/interfaces/IERC721.sol";

/**
 * @title ArcNFT
 * @notice ERC-721 NFT contract — Arc Testnet (Chain ID: 5042002)
 * @dev Permissionless mint: any user can create NFTs directly from ArcMarket.
 *
 * Deploy steps (Remix):
 *   1. remix.ethereum.org → new file → paste this entire file
 *   2. Compile tab → Solidity 0.8.20 → Compile ArcContracts.sol
 *   3. Deploy tab → Environment: Injected Provider (MetaMask on Arc Testnet)
 *   4. Deploy ArcNFT first, then ArcMarketplace
 *   5. Copy both addresses → add to Replit Secrets:
 *        VITE_NFT_CONTRACT_ADDRESS   = <ArcNFT address>
 *        VITE_MARKETPLACE_ADDRESS    = <ArcMarketplace address>
 *
 * Arc Testnet network config (add to MetaMask if needed):
 *   Network Name : Arc Testnet
 *   RPC URL      : https://rpc.testnet.arc.network
 *   Chain ID     : 5042002
 *   Symbol       : USDC
 *   Explorer     : https://testnet.arcscan.app
 */
contract ArcNFT is ERC721URIStorage, Ownable {
    uint256 private _tokenIds;

    event Minted(address indexed to, uint256 indexed tokenId, string tokenURI);

    constructor() ERC721("ArcNFT", "ARCNFT") Ownable(msg.sender) {}

    /// @notice Mint a new NFT to `to` with ERC-721 metadata URI `tokenURI_`
    /// @dev Anyone can call this — no access restriction for open marketplace minting
    function mint(address to, string memory tokenURI_) public returns (uint256) {
        _tokenIds++;
        uint256 newId = _tokenIds;
        _mint(to, newId);
        _setTokenURI(newId, tokenURI_);
        emit Minted(to, newId, tokenURI_);
        return newId;
    }

    /// @notice Total number of NFTs minted
    function totalSupply() public view returns (uint256) {
        return _tokenIds;
    }
}

/**
 * @title ArcMarketplace
 * @notice NFT marketplace — list, buy, make offers, cancel listings.
 * @dev Arc Network uses USDC as the native gas/value token (6 decimals).
 *      Prices and offer amounts are denominated in USDC micro-units (1 USDC = 1_000_000).
 */
contract ArcMarketplace {
    struct Listing {
        address seller;
        address nftContract;
        uint256 tokenId;
        uint256 price;   // in USDC micro-units (6 decimals)
        bool active;
    }

    struct Offer {
        address buyer;
        uint256 offerPrice; // in USDC micro-units
        bool active;
    }

    mapping(address => mapping(uint256 => Listing)) public listings;
    mapping(address => mapping(uint256 => Offer[])) public offers;

    uint256 public feePercent = 250;   // 2.5% in basis points (250 / 10000)
    address public feeRecipient;

    event ItemListed(
        address indexed seller,
        address indexed nftContract,
        uint256 indexed tokenId,
        uint256 price
    );
    event ItemSold(
        address indexed buyer,
        address indexed nftContract,
        uint256 indexed tokenId,
        uint256 price
    );
    event ListingCancelled(
        address indexed seller,
        address indexed nftContract,
        uint256 indexed tokenId
    );
    event OfferMade(
        address indexed buyer,
        address indexed nftContract,
        uint256 indexed tokenId,
        uint256 offerPrice
    );

    constructor() {
        feeRecipient = msg.sender;
    }

    /// @notice List an NFT for sale. Caller must have approved this contract first.
    function listItem(address nftContract, uint256 tokenId, uint256 price) external {
        require(price > 0, "Price must be > 0");
        IERC721(nftContract).transferFrom(msg.sender, address(this), tokenId);
        listings[nftContract][tokenId] = Listing({
            seller: msg.sender,
            nftContract: nftContract,
            tokenId: tokenId,
            price: price,
            active: true
        });
        emit ItemListed(msg.sender, nftContract, tokenId, price);
    }

    /// @notice Buy a listed NFT. Send exactly `listing.price` as msg.value.
    function buyItem(address nftContract, uint256 tokenId) external payable {
        Listing storage listing = listings[nftContract][tokenId];
        require(listing.active, "Not listed");
        require(msg.value >= listing.price, "Insufficient payment");
        listing.active = false;
        uint256 fee = (listing.price * feePercent) / 10000;
        payable(feeRecipient).transfer(fee);
        payable(listing.seller).transfer(listing.price - fee);
        // Refund overpayment
        if (msg.value > listing.price) {
            payable(msg.sender).transfer(msg.value - listing.price);
        }
        IERC721(nftContract).transferFrom(address(this), msg.sender, tokenId);
        emit ItemSold(msg.sender, nftContract, tokenId, listing.price);
    }

    /// @notice Cancel an active listing and return the NFT to the seller.
    function cancelListing(address nftContract, uint256 tokenId) external {
        Listing storage listing = listings[nftContract][tokenId];
        require(listing.seller == msg.sender, "Not seller");
        require(listing.active, "Not listed");
        listing.active = false;
        IERC721(nftContract).transferFrom(address(this), msg.sender, tokenId);
        emit ListingCancelled(msg.sender, nftContract, tokenId);
    }

    /// @notice Make an offer on any NFT. Send `offerPrice` as msg.value.
    function makeOffer(address nftContract, uint256 tokenId, uint256 offerPrice) external payable {
        require(msg.value >= offerPrice, "Insufficient offer");
        offers[nftContract][tokenId].push(Offer({
            buyer: msg.sender,
            offerPrice: offerPrice,
            active: true
        }));
        emit OfferMade(msg.sender, nftContract, tokenId, offerPrice);
    }

    /// @notice Read a listing
    function getListing(address nftContract, uint256 tokenId)
        external
        view
        returns (Listing memory)
    {
        return listings[nftContract][tokenId];
    }

    /// @notice Read all offers for an NFT
    function getOffers(address nftContract, uint256 tokenId)
        external
        view
        returns (Offer[] memory)
    {
        return offers[nftContract][tokenId];
    }

    /// @notice Owner can update the fee recipient
    function setFeeRecipient(address newRecipient) external {
        require(msg.sender == feeRecipient, "Not fee recipient");
        feeRecipient = newRecipient;
    }
}
