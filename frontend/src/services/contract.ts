export const NFT_ABI = [
  "function mint(address to, string uri) returns (uint256)",
  "function ownerOf(uint256 tokenId) view returns (address)",
  "function tokenURI(uint256 tokenId) view returns (string)",
  "function approve(address to, uint256 tokenId)",
  "function getApproved(uint256 tokenId) view returns (address)",
  "function setApprovalForAll(address operator, bool approved)",
  "event NFTMinted(address indexed to, uint256 indexed tokenId, string uri)",
  "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)",
];

export const MARKETPLACE_ABI = [
  "function listItem(address nftContract, uint256 tokenId, uint256 price)",
  "function cancelListing(address nftContract, uint256 tokenId)",
  "function buyItem(address nftContract, uint256 tokenId)",
  "function getListing(address nftContract, uint256 tokenId) view returns (tuple(address seller, uint256 price, bool active))",
  "event ItemListed(address indexed nftContract, uint256 indexed tokenId, address indexed seller, uint256 price)",
  "event ItemSold(address indexed nftContract, uint256 indexed tokenId, address indexed seller, address buyer, uint256 price)",
];

// Update these after deploying contracts
export const NFT_CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
export const MARKETPLACE_CONTRACT_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
