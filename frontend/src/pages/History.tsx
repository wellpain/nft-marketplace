import { useState, useEffect } from "react";
import { api } from "../services/api";

const typeMap: Record<string, string> = {
  mint: "铸造",
  list: "上架",
  buy: "购买",
  cancel: "取消上架",
  transfer: "转让",
};

export default function History() {
  const [txs, setTxs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getTransactions().then((data) => {
      setTxs(data.items || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <p style={{ textAlign: "center", padding: 40 }}>加载中...</p>;

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 24 }}>交易记录</h1>
      {txs.length === 0 ? (
        <p style={{ color: "#999", textAlign: "center", padding: 40 }}>暂无交易记录</p>
      ) : (
        <div style={{ background: "#fff", borderRadius: 12, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#fafafa", borderBottom: "1px solid #eee" }}>
                <th style={thStyle}>类型</th>
                <th style={thStyle}>藏品ID</th>
                <th style={thStyle}>时间</th>
                <th style={thStyle}>交易哈希</th>
              </tr>
            </thead>
            <tbody>
              {txs.map((tx: any) => (
                <tr key={tx.id} style={{ borderBottom: "1px solid #f0f0f0" }}>
                  <td style={tdStyle}>{typeMap[tx.type] || tx.type}</td>
                  <td style={tdStyle}>#{tx.collection_id}</td>
                  <td style={tdStyle}>{new Date(tx.created_at).toLocaleString()}</td>
                  <td style={tdStyle}>
                    {tx.tx_hash ? (
                      <a href="#" style={{ color: "#1a73e8", fontSize: 13 }}
                        onClick={(e) => { e.preventDefault(); navigator.clipboard.writeText(tx.tx_hash); }}>
                        {tx.tx_hash.slice(0, 10)}...
                      </a>
                    ) : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const thStyle: React.CSSProperties = { padding: "12px 16px", textAlign: "left", fontSize: 13, color: "#888", fontWeight: 600 };
const tdStyle: React.CSSProperties = { padding: "12px 16px", fontSize: 14 };
