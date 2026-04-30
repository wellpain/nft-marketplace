import { expect } from "chai";
import { ethers } from "hardhat";

describe("NFT", function () {
  it("Should deploy with correct name and symbol", async function () {
    const [owner] = await ethers.getSigners();
    const NFT = await ethers.getContractFactory("NFT");
    const nft = await NFT.deploy("DigitalCollectible", "DCNFT", "http://localhost:8080/api/metadata/");
    await nft.waitForDeployment();

    expect(await nft.name()).to.equal("DigitalCollectible");
    expect(await nft.symbol()).to.equal("DCNFT");
  });

  it("Should mint NFT (onlyOwner)", async function () {
    const [owner, addr1] = await ethers.getSigners();
    const NFT = await ethers.getContractFactory("NFT");
    const nft = await NFT.deploy("DigitalCollectible", "DCNFT", "http://localhost:8080/api/metadata/");
    await nft.waitForDeployment();

    await nft.mint(addr1.address, "ipfs://token-1");
    expect(await nft.ownerOf(0)).to.equal(addr1.address);
    expect(await nft.tokenURI(0)).to.equal("http://localhost:8080/api/metadata/ipfs://token-1");
  });

  it("Should prevent non-owner from minting", async function () {
    const [, addr1] = await ethers.getSigners();
    const NFT = await ethers.getContractFactory("NFT");
    const nft = await NFT.deploy("DigitalCollectible", "DCNFT", "http://localhost:8080/api/metadata/");
    await nft.waitForDeployment();

    await expect(
      nft.connect(addr1).mint(addr1.address, "ipfs://token-1")
    ).to.be.reverted;
  });
});
