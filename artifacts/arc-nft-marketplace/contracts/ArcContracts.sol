// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

// ─────────────────────────────────────────────────────────────────────────────
//  Minimal inline ERC-721 (no OpenZeppelin import needed for deployment)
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
 * @dev Deploy to Arc Testnet (Chain ID 5042002) via Remix or the deploy script.
 */
contract ArcNFT is ERC721Base {
    uint256 private _tokenIds;
    mapping(uint256 => string) private _tokenURIs;

    event Minted(address indexed to, uint256 indexed tokenId, string tokenURI);

    constructor() ERC721Base("ArcNFT", "ARCNFT") {}

    function tokenURI(uint256 tokenId) public view returns (string memory) {
        require(_tokenIds >= tokenId && tokenId > 0, "ERC721: nonexistent token");
        return _tokenURIs[tokenId];
    }

    /// @notice Mint a new NFT. Anyone can call — permissionless for open marketplace.
    function mint(address to, string memory tokenURI_) public returns (uint256) {
        _tokenIds++;
        uint256 newId = _tokenIds;
        _mint(to, newId);
        _tokenURIs[newId] = tokenURI_;
        emit Minted(to, newId, tokenURI_);
        return newId;
    }

    function totalSupply() public view returns (uint256) {
        return _tokenIds;
    }
}

// ─────────────────────────────────────────────────────────────────────────────
//  ArcMarketplace — list, buy, offer, cancel
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @title ArcMarketplace
 * @notice NFT marketplace for Arc Testnet. 2.5% fee on sales.
 * @dev Arc Network uses USDC as native gas (6 decimals).
 *      Prices in USDC micro-units: 1 USDC = 1_000_000.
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

    uint256 public feePercent = 250; // 2.5% (basis points / 10000)
    address public feeRecipient;

    event ItemListed(address indexed seller, address indexed nftContract, uint256 indexed tokenId, uint256 price);
    event ItemSold(address indexed buyer, address indexed nftContract, uint256 indexed tokenId, uint256 price);
    event ListingCancelled(address indexed seller, address indexed nftContract, uint256 indexed tokenId);
    event OfferMade(address indexed buyer, address indexed nftContract, uint256 indexed tokenId, uint256 offerPrice);

    constructor() {
        feeRecipient = msg.sender;
    }

    /// @notice List an NFT for sale. Caller must approve this contract first.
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

    /// @notice Buy a listed NFT. Send exactly listing.price as msg.value.
    function buyItem(address nftContract, uint256 tokenId) external payable {
        Listing storage listing = listings[nftContract][tokenId];
        require(listing.active, "Not listed");
        require(msg.value >= listing.price, "Insufficient payment");
        listing.active = false;
        uint256 fee = (listing.price * feePercent) / 10000;
        payable(feeRecipient).transfer(fee);
        payable(listing.seller).transfer(listing.price - fee);
        if (msg.value > listing.price) {
            payable(msg.sender).transfer(msg.value - listing.price);
        }
        IERC721(nftContract).transferFrom(address(this), msg.sender, tokenId);
        emit ItemSold(msg.sender, nftContract, tokenId, listing.price);
    }

    /// @notice Cancel a listing and return the NFT to the seller.
    function cancelListing(address nftContract, uint256 tokenId) external {
        Listing storage listing = listings[nftContract][tokenId];
        require(listing.seller == msg.sender, "Not seller");
        require(listing.active, "Not listed");
        listing.active = false;
        IERC721(nftContract).transferFrom(address(this), msg.sender, tokenId);
        emit ListingCancelled(msg.sender, nftContract, tokenId);
    }

    /// @notice Make an offer on any NFT. Send offerPrice as msg.value.
    function makeOffer(address nftContract, uint256 tokenId, uint256 offerPrice) external payable {
        require(msg.value >= offerPrice, "Insufficient offer");
        offers[nftContract][tokenId].push(Offer({buyer: msg.sender, offerPrice: offerPrice, active: true}));
        emit OfferMade(msg.sender, nftContract, tokenId, offerPrice);
    }

    function getListing(address nftContract, uint256 tokenId) external view returns (Listing memory) {
        return listings[nftContract][tokenId];
    }

    function getOffers(address nftContract, uint256 tokenId) external view returns (Offer[] memory) {
        return offers[nftContract][tokenId];
    }

    function setFeeRecipient(address newRecipient) external {
        require(msg.sender == feeRecipient, "Not fee recipient");
        feeRecipient = newRecipient;
    }
}
