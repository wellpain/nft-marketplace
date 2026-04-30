import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { parseEther } from "ethers";
import { api } from "../services/api";
import { useWallet } from "../hooks/useWallet";
import { useContracts } from "../hooks/useContract";

export default function NFTDetail() {
  const { id } = useParams<{ id: string }>();
  const { address } = useWallet();
  const { listItem, buyItem, approveMarketplace } = useContracts();
  const navigate = useNavigate();

  const [item, setItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [price, setPrice] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    api.getCollection(Number(id)).then((data) => {
      setItem(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  if (loading) return <p style={{ textAlign: "center", padding: 40 }}>加载中...</p>;
  if (!item) return <p style={{ textAlign: "center", padding: 40 }}>未找到藏品</p>;

  const isOwner = address?.toLowerCase() === item.owner_address?.toLowerCase();
  const isMinted = item.status === "minted";
  const shortOwner = item.owner_address ? item.owner_address.slice(0, 6) + "..." + item.owner_address.slice(-4) : "";
  const shortCreator = item.creator_address ? item.creator_address.slice(0, 6) + "..." + item.creator_address.slice(-4) : "";

  const handleList = async () => {
    if (!price || Number(price) <= 0) { alert("请输入有效价格"); return; }
    setActionLoading(true);
    try {
      await approveMarketplace(item.token_id ?? 0);
      const receipt = await listItem(item.token_id ?? 0, parseEther(price));
      await api.recordTransaction({
        type: "list",
        collection_id: item.id,
        from_address: address!,
        to_address: "",
        price: parseEther(price).toString(),
        tx_hash: receipt.hash,
      });
      alert("上架成功!");
      navigate("/");
    } catch (err: any) {
      alert("上架失败: " + err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleBuy = async () => {
    if (!price) { alert("价格未设置"); return; }
    setActionLoading(true);
    try {
      const wei = parseEther(price);
      const receipt = await buyItem(item.token_id ?? 0, wei);
      await api.recordTransaction({
        type: "buy",
        collection_id: item.id,
        from_address: item.owner_address,
        to_address: address!,
        price: wei.toString(),
        tx_hash: receipt.hash,
      });
      alert("购买成功!");
      navigate("/my-nfts");
    } catch (err: any) {
      alert("购买失败: " + err.message);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div style={containerStyle}>
      <div style={imageSection}>
        <img src={item.image_url} alt={item.name} style={imgStyle}
          onError={(e) => { (e.target as HTMLImageElement).src = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><rect fill='%23ddd' width='400' height='400'/><text x='200' y='200' text-anchor='middle' dy='.3em' fill='%23999'>暂无图片</text></svg>"; }}
        />
      </div>
      <div style={infoSection}>
        <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>{item.name}</h1>
        {item.token_id > 0 && <span style={{ color: "#1a73e8", fontSize: 14 }}>Token #{item.token_id}</span>}
        {item.description && <p style={{ color: "#666", marginTop: 12 }}>{item.description}</p>}

        <div style={detailBox}>
          <div style={detailRow}><span>创作者</span><span>{shortCreator}</span></div>
          <div style={detailRow}><span>持有者</span><span>{shortOwner}</span></div>
          <div style={detailRow}><span>状态</span><span style={{ color: item.status === "minted" ? "#27ae60" : "#e67e22" }}>{item.status}</span></div>
        </div>

        {isOwner && isMinted && (
          <div style={actionBox}>
            <input style={priceInput} type="number" placeholder="上架价格 (ETH)" value={price} onChange={(e) => setPrice(e.target.value)} />
            <button onClick={handleList} disabled={actionLoading} style={actionBtn}>
              {actionLoading ? "处理中..." : "上架出售"}
            </button>
          </div>
        )}

        {!isOwner && isMinted && (
          <div style={actionBox}>
            <input style={priceInput} type="number" placeholder="购买价格 (ETH)" value={price} onChange={(e) => setPrice(e.target.value)} />
            <button onClick={handleBuy} disabled={actionLoading} style={{ ...actionBtn, background: "#27ae60" }}>
              {actionLoading ? "处理中..." : "立即购买"}
            </button>
          </div>
        )}

        {item.status === "pending" && <p style={{ color: "#e67e22", marginTop: 16 }}>该藏品正在等待审核</p>}
      </div>
    </div>
  );
}

const containerStyle: React.CSSProperties = { display: "flex", gap: 40, flexWrap: "wrap" };
const imageSection: React.CSSProperties = { flex: "1 1 400px", maxWidth: 500 };
const imgStyle: React.CSSProperties = { width: "100%", borderRadius: 16 };
const infoSection: React.CSSProperties = { flex: "1 1 300px" };
const detailBox: React.CSSProperties = { background: "#fff", borderRadius: 12, padding: 20, marginTop: 20 };
const detailRow: React.CSSProperties = { display: "flex", justifyContent: "space-between", padding: "8px 0", fontSize: 14, borderBottom: "1px solid #f0f0f0" };
const actionBox: React.CSSProperties = { marginTop: 20, display: "flex", gap: 12, alignItems: "center" };
const priceInput: React.CSSProperties = { flex: 1, padding: "10px 12px", border: "1px solid #ddd", borderRadius: 8, fontSize: 14 };
const actionBtn: React.CSSProperties = { padding: "10px 24px", background: "#1a73e8", color: "#fff", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 600, whiteSpace: "nowrap" };
