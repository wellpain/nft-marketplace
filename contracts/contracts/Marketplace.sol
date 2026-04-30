// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract Marketplace is ReentrancyGuard {
    struct Listing {
        address seller;
        uint256 price;
        bool active;
    }

    mapping(address => mapping(uint256 => Listing)) private _listings;

    event ItemListed(
        address indexed nftContract,
        uint256 indexed tokenId,
        address indexed seller,
        uint256 price
    );
    event ItemSold(
        address indexed nftContract,
        uint256 indexed tokenId,
        address indexed seller,
        address buyer,
        uint256 price
    );
    event ListingCancelled(
        address indexed nftContract,
        uint256 indexed tokenId,
        address indexed seller
    );

    function listItem(
        address nftContract,
        uint256 tokenId,
        uint256 price
    ) external {
        require(price > 0, "Price must be greater than 0");
        IERC721 nft = IERC721(nftContract);
        require(nft.ownerOf(tokenId) == msg.sender, "Not the owner");
        require(
            nft.getApproved(tokenId) == address(this) ||
                nft.isApprovedForAll(msg.sender, address(this)),
            "Marketplace not approved"
        );

        _listings[nftContract][tokenId] = Listing(msg.sender, price, true);
        emit ItemListed(nftContract, tokenId, msg.sender, price);
    }

    function cancelListing(
        address nftContract,
        uint256 tokenId
    ) external {
        Listing storage listing = _listings[nftContract][tokenId];
        require(listing.active, "Not listed");
        require(listing.seller == msg.sender, "Not the seller");

        listing.active = false;
        emit ListingCancelled(nftContract, tokenId, msg.sender);
    }

    function buyItem(
        address nftContract,
        uint256 tokenId
    ) external payable nonReentrant {
        Listing storage listing = _listings[nftContract][tokenId];
        require(listing.active, "Not listed");
        require(listing.seller != msg.sender, "Cannot buy own item");
        require(msg.value >= listing.price, "Insufficient payment");

        address seller = listing.seller;
        uint256 price = listing.price;

        listing.active = false;

        IERC721(nftContract).safeTransferFrom(seller, msg.sender, tokenId);

        uint256 excess = msg.value - price;
        if (excess > 0) {
            payable(msg.sender).transfer(excess);
        }
        payable(seller).transfer(price);

        emit ItemSold(nftContract, tokenId, seller, msg.sender, price);
    }

    function getListing(
        address nftContract,
        uint256 tokenId
    ) external view returns (Listing memory) {
        return _listings[nftContract][tokenId];
    }

    function getListingPrice(
        address nftContract,
        uint256 tokenId
    ) external view returns (uint256) {
        Listing memory listing = _listings[nftContract][tokenId];
        require(listing.active, "Not listed");
        return listing.price;
    }
}
