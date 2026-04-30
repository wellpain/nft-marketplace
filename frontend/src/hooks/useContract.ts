import { Contract } from "ethers";
import { useWallet } from "./useWallet";
import { NFT_ABI, MARKETPLACE_ABI, NFT_CONTRACT_ADDRESS, MARKETPLACE_CONTRACT_ADDRESS } from "../services/contract";

export function useContracts() {
  const { provider } = useWallet();

  const getSigner = async () => {
    if (!provider) throw new Error("Wallet not connected");
    return provider.getSigner();
  };

  const getNFTContract = async () => {
    const signer = await getSigner();
    return new Contract(NFT_CONTRACT_ADDRESS, NFT_ABI, signer);
  };

  const getMarketplaceContract = async () => {
    const signer = await getSigner();
    return new Contract(MARKETPLACE_CONTRACT_ADDRESS, MARKETPLACE_ABI, signer);
  };

  const listItem = async (tokenId: number, price: string) => {
    const market = await getMarketplaceContract();
    const tx = await market.listItem(NFT_CONTRACT_ADDRESS, tokenId, price);
    return tx.wait();
  };

  const cancelListing = async (tokenId: number) => {
    const market = await getMarketplaceContract();
    const tx = await market.cancelListing(NFT_CONTRACT_ADDRESS, tokenId);
    return tx.wait();
  };

  const buyItem = async (tokenId: number, price: string) => {
    const market = await getMarketplaceContract();
    const tx = await market.buyItem(NFT_CONTRACT_ADDRESS, tokenId, { value: price });
    return tx.wait();
  };

  const approveMarketplace = async (tokenId: number) => {
    const nft = await getNFTContract();
    const tx = await nft.approve(MARKETPLACE_CONTRACT_ADDRESS, tokenId);
    return tx.wait();
  };

  return { getNFTContract, getMarketplaceContract, listItem, cancelListing, buyItem, approveMarketplace };
}
