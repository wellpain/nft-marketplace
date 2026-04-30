package services

import (
	"context"
	"crypto/ecdsa"
	"fmt"
	"math/big"
	"strings"

	"github.com/ethereum/go-ethereum"
	"github.com/ethereum/go-ethereum/common"
	"github.com/ethereum/go-ethereum/core/types"
	"github.com/ethereum/go-ethereum/crypto"
	"github.com/ethereum/go-ethereum/ethclient"
)

type BlockchainService struct {
	client     *ethclient.Client
	nftAddr    common.Address
	marketAddr common.Address
	privKey    *ecdsa.PrivateKey
	chainID    *big.Int
}

func NewBlockchainService(rpcURL, nftAddr, marketAddr, privateKey string) (*BlockchainService, error) {
	client, err := ethclient.Dial(rpcURL)
	if err != nil {
		return nil, fmt.Errorf("failed to connect to RPC: %w", err)
	}

	chainID, err := client.ChainID(context.Background())
	if err != nil {
		return nil, fmt.Errorf("failed to get chain ID: %w", err)
	}

	s := &BlockchainService{
		client:     client,
		nftAddr:    common.HexToAddress(nftAddr),
		marketAddr: common.HexToAddress(marketAddr),
		chainID:    chainID,
	}

	if privateKey != "" {
		privKey, err := crypto.HexToECDSA(strings.TrimPrefix(privateKey, "0x"))
		if err != nil {
			return nil, fmt.Errorf("invalid private key: %w", err)
		}
		s.privKey = privKey
	}

	return s, nil
}

func (s *BlockchainService) MintNFT(to common.Address, tokenURI string) (string, error) {
	data, err := NFTABI.Pack("mint", to, tokenURI)
	if err != nil {
		return "", fmt.Errorf("pack mint: %w", err)
	}

	nonce, err := s.client.PendingNonceAt(context.Background(), crypto.PubkeyToAddress(s.privKey.PublicKey))
	if err != nil {
		return "", fmt.Errorf("get nonce: %w", err)
	}

	tipCap, err := s.client.SuggestGasTipCap(context.Background())
	if err != nil {
		return "", fmt.Errorf("get tip cap: %w", err)
	}
	header, err := s.client.HeaderByNumber(context.Background(), nil)
	if err != nil {
		return "", fmt.Errorf("get header: %w", err)
	}
	feeCap := new(big.Int).Add(header.BaseFee, tipCap)

	gasLimit := uint64(300000)
	tx := types.NewTx(&types.DynamicFeeTx{
		ChainID:   s.chainID,
		Nonce:     nonce,
		GasTipCap: tipCap,
		GasFeeCap: feeCap,
		Gas:       gasLimit,
		To:        &s.nftAddr,
		Value:     big.NewInt(0),
		Data:      data,
	})

	signedTx, err := types.SignTx(tx, types.LatestSignerForChainID(s.chainID), s.privKey)
	if err != nil {
		return "", fmt.Errorf("sign tx: %w", err)
	}

	if err := s.client.SendTransaction(context.Background(), signedTx); err != nil {
		return "", fmt.Errorf("send tx: %w", err)
	}

	receipt, err := s.waitForReceipt(signedTx.Hash())
	if err != nil {
		return "", fmt.Errorf("wait receipt: %w", err)
	}

	if receipt.Status != 1 {
		return "", fmt.Errorf("tx reverted")
	}

	return signedTx.Hash().Hex(), nil
}

func (s *BlockchainService) OwnerOf(tokenID *big.Int) (common.Address, error) {
	data, err := NFTABI.Pack("ownerOf", tokenID)
	if err != nil {
		return common.Address{}, err
	}

	result, err := s.client.CallContract(context.Background(), ethereum.CallMsg{
		To:   &s.nftAddr,
		Data: data,
	}, nil)
	if err != nil {
		return common.Address{}, err
	}

	return common.BytesToAddress(result), nil
}

func (s *BlockchainService) waitForReceipt(txHash common.Hash) (*types.Receipt, error) {
	for i := 0; i < 30; i++ {
		receipt, err := s.client.TransactionReceipt(context.Background(), txHash)
		if err == nil {
			return receipt, nil
		}
	}
	return nil, fmt.Errorf("timeout waiting for receipt")
}
