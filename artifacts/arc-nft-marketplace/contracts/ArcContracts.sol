// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

// ─────────────────────────────────────────────────────────────────────────────
//  Minimal inline ERC-721  (no OpenZeppelin import — compiles with plain solc)
// ─────────────────────────────────────────────────────────────────────────────

interface IERC165 {
    function supportsInterface(bytes4 interfaceId) external view returns (bool);
}

interface IERC721 is IERC165 {
    event Transfer(address indexed from, address indexed to, uint256 indexed tokenId);
    event Approval(address indexed owner, address indexed approved, uint256 indexed tokenId);
    event ApprovalForAll(address indexed owner, address indexed operator, bool approved);
    function balanceOf(address owner) external view returns (uint256);
    function ownerOf(uint256 tokenId) external view returns (address);
    function safeTransferFrom(address from, address to, uint256 tokenId, bytes calldata data) external;
    function safeTransferFrom(address from, address to, uint256 tokenId) external;
    function transferFrom(address from, address to, uint256 tokenId) external;
    function approve(address to, uint256 tokenId) external;
    function setApprovalForAll(address operator, bool approved) external;
    function getApproved(uint256 tokenId) external view returns (address);
    function isApprovedForAll(address owner, address operator) external view returns (bool);
}

interface IERC721Receiver {
    function onERC721Received(address operator, address from, uint256 tokenId, bytes calldata data) external returns (bytes4);
}

// Simple reentrancy guard
abstract contract ReentrancyGuard {
    uint256 private _status = 1;
    modifier nonReentrant() {
        require(_status == 1, "ReentrancyGuard: reentrant call");
        _status = 2;
        _;
        _status = 1;
    }
}

abstract contract ERC721Base is IERC721 {
    string public name;
    string public symbol;

    mapping(uint256 => address) private _owners;
    mapping(address => uint256) private _balances;
    mapping(uint256 => address) private _tokenApprovals;
    mapping(address => mapping(address => bool)) private _operatorApprovals;

    constructor(string memory name_, string memory symbol_) {
        name = name_;
        symbol = symbol_;
    }

    function supportsInterface(bytes4 interfaceId) public pure override returns (bool) {
        return interfaceId == type(IERC721).interfaceId || interfaceId == type(IERC165).interfaceId;
    }

    function balanceOf(address owner) public view override returns (uint256) {
        require(owner != address(0), "ERC721: zero address");
        return _balances[owner];
    }

    function ownerOf(uint256 tokenId) public view override returns (address) {
        address owner = _owners[tokenId];
        require(owner != address(0), "ERC721: nonexistent token");
        return owner;
    }

    function approve(address to, uint256 tokenId) public override {
        address owner = ownerOf(tokenId);
        require(to != owner, "ERC721: approve to current owner");
        require(msg.sender == owner || isApprovedForAll(owner, msg.sender), "ERC721: not owner");
        _tokenApprovals[tokenId] = to;
        emit Approval(owner, to, tokenId);
    }

    function getApproved(uint256 tokenId) public view override returns (address) {
        require(_owners[tokenId] != address(0), "ERC721: nonexistent token");
        return _tokenApprovals[tokenId];
    }

    function setApprovalForAll(address operator, bool approved) public override {
        require(operator != msg.sender, "ERC721: approve to caller");
        _operatorApprovals[msg.sender][operator] = approved;
        emit ApprovalForAll(msg.sender, operator, approved);
    }

    function isApprovedForAll(address owner, address operator) public view override returns (bool) {
        return _operatorApprovals[owner][operator];
    }

    function transferFrom(address from, address to, uint256 tokenId) public override {
        require(_isApprovedOrOwner(msg.sender, tokenId), "ERC721: not approved");
        _transfer(from, to, tokenId);
    }

    function safeTransferFrom(address from, address to, uint256 tokenId) public override {
        safeTransferFrom(from, to, tokenId, "");
    }

    function safeTransferFrom(address from, address to, uint256 tokenId, bytes memory data) public override {
        require(_isApprovedOrOwner(msg.sender, tokenId), "ERC721: not approved");
        _safeTransfer(from, to, tokenId, data);
    }

    function _safeTransfer(address from, address to, uint256 tokenId, bytes memory data) internal {
        _transfer(from, to, tokenId);
        require(_checkOnERC721Received(from, to, tokenId, data), "ERC721: non-receiver");
    }

    function _isApprovedOrOwner(address spender, uint256 tokenId) internal view returns (bool) {
        address owner = ownerOf(tokenId);
        return (spender == owner || getApproved(tokenId) == spender || isApprovedForAll(owner, spender));
    }

    function _mint(address to, uint256 tokenId) internal {
        require(to != address(0), "ERC721: mint to zero");
        require(_owners[tokenId] == address(0), "ERC721: already minted");
        _balances[to]++;
        _owners[tokenId] = to;
        emit Transfer(address(0), to, tokenId);
    }

    function _transfer(address from, address to, uint256 tokenId) internal {
        require(ownerOf(tokenId) == from, "ERC721: wrong owner");
        require(to != address(0), "ERC721: zero address");
        delete _tokenApprovals[tokenId];
        _balances[from]--;
        _balances[to]++;
        _owners[tokenId] = to;
        emit Transfer(from, to, tokenId);
    }

    function _checkOnERC721Received(address from, address to, uint256 tokenId, bytes memory data) private returns (bool) {
        if (to.code.length == 0) return true;
        try IERC721Receiver(to).onERC721Received(msg.sender, from, tokenId, data) returns (bytes4 retval) {
            return retval == IERC721Receiver.onERC721Received.selector;
        } catch {
            return false;
        }
    }
}

// ─────────────────────────────────────────────────────────────────────────────
//  ArcNFT — ERC-721 with tokenURI storage
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @title ArcNFT
 * @notice Permissionless ERC-721 for the ArcMarket NFT Marketplace.
 * @dev Deployed on Arc Testnet (Chain ID 5042002).
 *      Anyone can mint — no allowlist needed for open testnet marketplace.
 */
contract ArcNFT is ERC721Base {
    uint256 private _tokenIds;
    mapping(uint256 => string) private _tokenURIs;

    event Minted(address indexed to, uint256 indexed tokenId, string tokenURI);

    constructor() ERC721Base("ArcNFT", "ARCNFT") {}

    function tokenURI(uint256 tokenId) public view returns (string memory) {
        require(tokenId > 0 && tokenId <= _tokenIds, "ERC721: nonexistent token");
        return _tokenURIs[tokenId];
    }

    /// @notice Mint a new NFT. Permissionless — any caller can mint to any address.
    function mint(address to, string calldata tokenURI_) external returns (uint256) {
        require(to != address(0), "ArcNFT: mint to zero address");
        _tokenIds++;
        uint256 newId = _tokenIds;
        _mint(to, newId);
        _tokenURIs[newId] = tokenURI_;
        emit Minted(to, newId, tokenURI_);
        return newId;
    }

    function totalSupply() external view returns (uint256) {
        return _tokenIds;
    }
}

// ─────────────────────────────────────────────────────────────────────────────
//  ArcMarketplace — list, buy, offer, cancel, withdraw offer
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @title ArcMarketplace
 * @notice NFT marketplace for Arc Testnet. 2.5% fee on sales.
 *
 * Security fixes vs v1:
 *  - ReentrancyGuard on all state-changing payable functions
 *  - call{value:...} instead of deprecated transfer() for smart-contract wallet support
 *  - CEI pattern: state updated → NFT transferred → ETH sent
 *  - cancelOffer: buyers can reclaim locked offer funds
 *  - setFeePercent with 10% hard cap
 *  - zero-address guard on setFeeRecipient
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

    uint256 public feePercent = 250;    // 2.5%  (basis points, denominator 10 000)
    uint256 public constant MAX_FEE = 1000; // 10% hard cap — protects sellers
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
    event OfferCancelled(
        address indexed buyer,
        address indexed nftContract,
        uint256 indexed tokenId,
        uint256 offerIndex
    );

    constructor() {
        feeRecipient = msg.sender;
    }

    // ── Listing ──────────────────────────────────────────────────────────────

    /// @notice List an NFT for sale. Caller must approve this contract first.
    function listItem(address nftContract, uint256 tokenId, uint256 price)
        external
        nonReentrant
    {
        require(price > 0, "Price must be > 0");
        require(
            !listings[nftContract][tokenId].active,
            "Already listed — cancel first"
        );
        // Pull the NFT into escrow
        IERC721(nftContract).transferFrom(msg.sender, address(this), tokenId);
        listings[nftContract][tokenId] = Listing({
            seller:      msg.sender,
            nftContract: nftContract,
            tokenId:     tokenId,
            price:       price,
            active:      true
        });
        emit ItemListed(msg.sender, nftContract, tokenId, price);
    }

    /// @notice Buy a listed NFT. Send exactly listing.price as msg.value.
    function buyItem(address nftContract, uint256 tokenId)
        external
        payable
        nonReentrant
    {
        Listing storage listing = listings[nftContract][tokenId];
        require(listing.active, "Not listed");
        require(msg.value >= listing.price, "Insufficient payment");

        // ── Effects ──────────────────────────────────────────────────────────
        address seller = listing.seller;
        uint256 price  = listing.price;
        listing.active = false;

        uint256 fee            = (price * feePercent) / 10_000;
        uint256 sellerProceeds = price - fee;

        // ── Interactions — NFT first, then ETH ────────────────────────────
        IERC721(nftContract).transferFrom(address(this), msg.sender, tokenId);

        // ETH transfers via call (not transfer) for smart-contract wallet compat
        _sendValue(payable(feeRecipient), fee);
        _sendValue(payable(seller), sellerProceeds);

        // Refund overpayment
        uint256 overpay = msg.value - price;
        if (overpay > 0) _sendValue(payable(msg.sender), overpay);

        emit ItemSold(msg.sender, nftContract, tokenId, price);
    }

    /// @notice Cancel an active listing and return the NFT to the seller.
    function cancelListing(address nftContract, uint256 tokenId)
        external
        nonReentrant
    {
        Listing storage listing = listings[nftContract][tokenId];
        require(listing.seller == msg.sender, "Not seller");
        require(listing.active, "Not listed");

        listing.active = false;
        IERC721(nftContract).transferFrom(address(this), msg.sender, tokenId);
        emit ListingCancelled(msg.sender, nftContract, tokenId);
    }

    // ── Offers ───────────────────────────────────────────────────────────────

    /// @notice Make an offer on any NFT. Send offerPrice as msg.value.
    function makeOffer(address nftContract, uint256 tokenId, uint256 offerPrice)
        external
        payable
        nonReentrant
    {
        require(offerPrice > 0, "Offer must be > 0");
        require(msg.value >= offerPrice, "Insufficient value");

        offers[nftContract][tokenId].push(Offer({
            buyer:      msg.sender,
            offerPrice: offerPrice,
            active:     true
        }));

        // Refund any overpayment above stated offerPrice
        uint256 overpay = msg.value - offerPrice;
        if (overpay > 0) _sendValue(payable(msg.sender), overpay);

        emit OfferMade(msg.sender, nftContract, tokenId, offerPrice);
    }

    /// @notice Cancel an offer and reclaim funds. Only the offer maker can call.
    /// @param offerIndex index in the offers array for this nftContract/tokenId
    function cancelOffer(address nftContract, uint256 tokenId, uint256 offerIndex)
        external
        nonReentrant
    {
        Offer[] storage offerList = offers[nftContract][tokenId];
        require(offerIndex < offerList.length, "Invalid index");
        Offer storage offer = offerList[offerIndex];
        require(offer.buyer == msg.sender, "Not offer maker");
        require(offer.active, "Offer already cancelled");

        uint256 refund = offer.offerPrice;
        offer.active     = false;
        offer.offerPrice = 0;

        _sendValue(payable(msg.sender), refund);
        emit OfferCancelled(msg.sender, nftContract, tokenId, offerIndex);
    }

    // ── Views ────────────────────────────────────────────────────────────────

    function getListing(address nftContract, uint256 tokenId)
        external
        view
        returns (Listing memory)
    {
        return listings[nftContract][tokenId];
    }

    function getOffers(address nftContract, uint256 tokenId)
        external
        view
        returns (Offer[] memory)
    {
        return offers[nftContract][tokenId];
    }

    // ── Admin ────────────────────────────────────────────────────────────────

    /// @notice Update fee percentage. Hard-capped at MAX_FEE (10%).
    function setFeePercent(uint256 newFeePercent) external {
        require(msg.sender == feeRecipient, "Not fee recipient");
        require(newFeePercent <= MAX_FEE, "Fee exceeds 10% cap");
        feePercent = newFeePercent;
    }

    /// @notice Reassign the fee recipient address.
    function setFeeRecipient(address newRecipient) external {
        require(msg.sender == feeRecipient, "Not fee recipient");
        require(newRecipient != address(0), "Zero address not allowed");
        feeRecipient = newRecipient;
    }

    // ── Internal ─────────────────────────────────────────────────────────────

    /// @dev Safe ETH transfer using call instead of deprecated transfer().
    function _sendValue(address payable recipient, uint256 amount) internal {
        if (amount == 0) return;
        (bool success, ) = recipient.call{value: amount}("");
        require(success, "ETH transfer failed");
    }
}
