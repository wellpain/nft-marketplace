import { expect } from "chai";
import { ethers } from "hardhat";

describe("Marketplace", function () {
  async function deployFixture() {
    const [owner, seller, buyer] = await ethers.getSigners();

    const NFTFactory = await ethers.getContractFactory("NFT");
    const nft = await NFTFactory.deploy("TestNFT", "TNFT", "http://localhost:8080/api/metadata/");
    await nft.waitForDeployment();

    const MarketplaceFactory = await ethers.getContractFactory("Marketplace");
    const marketplace = await MarketplaceFactory.deploy();
    await marketplace.waitForDeployment();

    const nftAddr = await nft.getAddress();
    const marketAddr = await marketplace.getAddress();

    // Mint NFT to seller
    await nft.mint(seller.address, "ipfs://token-1");

    // Seller approves marketplace
    await nft.connect(seller).approve(marketAddr, 0);

    return { nft, marketplace, owner, seller, buyer, nftAddr, marketAddr };
  }

  it("Should list an item", async function () {
    const { marketplace, seller, nftAddr } = await deployFixture();

    await expect(
      marketplace.connect(seller).listItem(nftAddr, 0, ethers.parseEther("1.0"))
    )
      .to.emit(marketplace, "ItemListed")
      .withArgs(nftAddr, 0, seller.address, ethers.parseEther("1.0"));

    const listing = await marketplace.getListing(nftAddr, 0);
    expect(listing.seller).to.equal(seller.address);
    expect(listing.price).to.equal(ethers.parseEther("1.0"));
    expect(listing.active).to.be.true;
  });

  it("Should buy an item", async function () {
    const { marketplace, seller, buyer, nft, nftAddr } = await deployFixture();

    await marketplace.connect(seller).listItem(nftAddr, 0, ethers.parseEther("1.0"));
    await nft.connect(seller).approve(await marketplace.getAddress(), 0);

    await expect(
      marketplace.connect(buyer).buyItem(nftAddr, 0, { value: ethers.parseEther("1.0") })
    )
      .to.emit(marketplace, "ItemSold")
      .withArgs(nftAddr, 0, seller.address, buyer.address, ethers.parseEther("1.0"));

    expect(await nft.ownerOf(0)).to.equal(buyer.address);
  });

  it("Should cancel a listing", async function () {
    const { marketplace, seller, nftAddr } = await deployFixture();

    await marketplace.connect(seller).listItem(nftAddr, 0, ethers.parseEther("1.0"));
    await marketplace.connect(seller).cancelListing(nftAddr, 0);

    const listing = await marketplace.getListing(nftAddr, 0);
    expect(listing.active).to.be.false;
  });

  it("Should reject insufficient payment", async function () {
    const { marketplace, seller, buyer, nftAddr } = await deployFixture();

    await marketplace.connect(seller).listItem(nftAddr, 0, ethers.parseEther("1.0"));

    await expect(
      marketplace.connect(buyer).buyItem(nftAddr, 0, { value: ethers.parseEther("0.5") })
    ).to.be.revertedWith("Insufficient payment");
  });
});
