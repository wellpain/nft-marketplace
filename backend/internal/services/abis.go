package services

import (
	"strings"

	"github.com/ethereum/go-ethereum/accounts/abi"
)

var NFTABI abi.ABI
var MarketplaceABI abi.ABI

func init() {
	var err error
	NFTABI, err = abi.JSON(strings.NewReader(nftABIJSON))
	if err != nil {
		panic(err)
	}
	MarketplaceABI, err = abi.JSON(strings.NewReader(marketplaceABIJSON))
	if err != nil {
		panic(err)
	}
}

const nftABIJSON = `[
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "name": "to", "type": "address"},
      {"indexed": true, "name": "tokenId", "type": "uint256"},
      {"indexed": false, "name": "uri", "type": "string"}
    ],
    "name": "NFTMinted",
    "type": "event"
  },
  {
    "inputs": [{"name": "to", "type": "address"}, {"name": "uri", "type": "string"}],
    "name": "mint",
    "outputs": [{"name": "", "type": "uint256"}],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{"name": "tokenId", "type": "uint256"}],
    "name": "ownerOf",
    "outputs": [{"name": "", "type": "address"}],
    "stateMutability": "view",
    "type": "function"
  }
]`

const marketplaceABIJSON = `[
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "name": "nftContract", "type": "address"},
      {"indexed": true, "name": "tokenId", "type": "uint256"},
      {"indexed": true, "name": "seller", "type": "address"},
      {"indexed": false, "name": "price", "type": "uint256"}
    ],
    "name": "ItemListed",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "name": "nftContract", "type": "address"},
      {"indexed": true, "name": "tokenId", "type": "uint256"},
      {"indexed": true, "name": "seller", "type": "address"},
      {"indexed": false, "name": "buyer", "type": "address"},
      {"indexed": false, "name": "price", "type": "uint256"}
    ],
    "name": "ItemSold",
    "type": "event"
  }
]`
