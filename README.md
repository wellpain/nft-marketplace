# 去中心化数字藏品交易平台 (MVP)

基于联盟链的数字藏品（NFT）铸造与交易平台，实现从钱包登录到铸造、上架、购买的最简闭环。

## 技术栈

| 层 | 技术 |
|---|------|
| 智能合约 | Solidity 0.8.26 + Hardhat + OpenZeppelin ERC-721 |
| 后端 | Go + Gin + GORM + SQLite |
| 前端 | React 18 + TypeScript + Vite + ethers.js v6 |

## 项目结构

```
nft-marketplace/
├── contracts/                  # 智能合约
│   ├── contracts/NFT.sol       # ERC-721 NFT 合约
│   ├── contracts/Marketplace.sol # 挂单/购买/取消
│   ├── scripts/deploy.ts       # 部署脚本
│   └── test/                   # 合约单元测试
├── backend/                    # Go API 服务
│   ├── cmd/server/main.go      # 入口
│   └── internal/
│       ├── handlers/           # HTTP 处理层
│       ├── services/           # 业务逻辑 + 链交互
│       ├── models/             # 数据模型
│       ├── middleware/         # JWT/CORS/权限
│       ├── database/           # GORM + 自动迁移
│       └── router/             # 路由注册
├── frontend/                   # React 前端
│   └── src/
│       ├── context/            # 钱包状态管理
│       ├── hooks/              # useWallet / useContract
│       ├── services/           # API + 合约 ABI
│       ├── components/         # 公共组件
│       └── pages/              # 页面
└── README.md
```

## 主要功能

### 用户端
- **钱包连接** — MetaMask 一键登录，显示地址和角色
- **铸造 NFT** — 上传图片 + 填写名称，提交审核后上链
- **市场浏览** — 首页展示所有已铸造藏品，分页加载
- **藏品详情** — 查看图片、持有者、Token ID
- **一口价交易** — 上架设置价格，买家支付 ETH 购买，藏品自动划转
- **我的藏品** — 查看已铸造和已购买的 NFT
- **交易记录** — 铸造/上架/购买/转让历史，可复制交易哈希

### 管理后台
- **藏品审核** — 通过触发链上铸造，拒绝可填理由
- **数据看板** — 总用户/藏品/交易额 + 近 7 天趋势图

## 快速启动

### 1. 启动本地链

```bash
cd contracts
npx hardhat node
```

### 2. 部署合约

```bash
cd contracts
npx hardhat run scripts/deploy.ts --network localhost
```

将输出的合约地址填入 `frontend/src/services/contract.ts`。

### 3. 启动后端

```bash
cd backend

# 设置环境变量 (Windows CMD)
set PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
set NFT_CONTRACT_ADDR=<NFT合约地址>
set MARKETPLACE_ADDR=<Marketplace合约地址>
set ADMIN_ADDRESS=0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266

go run ./cmd/server/
```

### 4. 启动前端

```bash
cd frontend
npm install
npx vite
```

打开 `http://localhost:5173`。

## MetaMask 配置

添加自定义网络：
- **RPC URL**: `http://127.0.0.1:8545`
- **Chain ID**: `31337`
- **Currency**: ETH

## 测试账户

Hardhat 本地链预置 20 个账户，每个持有 10000 ETH：

| 用途 | 地址 | 私钥 |
|------|------|------|
| 管理员 | `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266` | `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80` |
| 收藏者 A | `0x70997970C51812dc3A010C7d01b50e0d17dc79C8` | `0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d` |

## 操作流程

### 铸造 + 购买完整流程

1. **连接钱包** — 点击右上角「连接钱包」，MetaMask 确认
2. **铸造申请** — 进入「铸造」页面，上传图片、填写名称，点击提交
3. **管理员审核** — 管理员登录 `/admin`，在「藏品审核」中点击「通过」
4. **查看藏品** — 创作者进入「我的藏品」，可看到已铸造的 NFT
5. **上架出售** — 点击藏品进入详情页，输入价格，点击「上架出售」→ MetaMask 签名
6. **购买** — 切换到收藏者账户，在市场首页找到藏品，进入详情页点击「立即购买」→ 确认支付
7. **查看记录** — 进入「交易记录」查看历史

### 管理员设置

首个登录用户默认为 `collector` 角色。设置为管理员需要直接修改数据库：

```bash
# 在 backend 目录下，使用 SQLite 直接修改
sqlite3 nft-marketplace.db "UPDATE users SET role='admin' WHERE wallet_address='0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266';"
```

## API 端点

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/login` | 钱包登录 |
| GET | `/api/auth/me` | 当前用户 |
| POST | `/api/collections` | 提交铸造 |
| GET | `/api/collections` | 市场列表 |
| GET | `/api/collections/mine` | 我的藏品 |
| GET | `/api/collections/:id` | 藏品详情 |
| POST | `/api/marketplace/transactions` | 记录链上交易 |
| GET | `/api/marketplace/listings` | 在售列表 |
| GET | `/api/transactions` | 交易历史 |
| GET | `/api/admin/pending` | 待审核列表 |
| POST | `/api/admin/review/:id` | 审核操作 |
| GET | `/api/admin/dashboard` | 数据看板 |
