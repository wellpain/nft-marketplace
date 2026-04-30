import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { useWallet } from "../hooks/useWallet";

export default function Admin() {
  const { role } = useWallet();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"review" | "dashboard">("review");
  const [pending, setPending] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [reviewMsg, setReviewMsg] = useState("");

  useEffect(() => {
    if (role !== "admin") {
      navigate("/", { replace: true });
      return;
    }
  }, [role, navigate]);

  useEffect(() => {
    if (tab === "review") {
      api.getPending().then((d) => setPending(d.items || []));
    } else {
      api.getDashboard().then(setStats);
    }
  }, [tab]);

  const handleReview = async (id: number, action: string) => {
    try {
      const res = await api.review(id, action);
      setReviewMsg(res.message || "操作成功");
      setPending((prev) => prev.filter((p) => p.id !== id));
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 20 }}>管理后台</h1>

      <div style={{ display: "flex", gap: 12, marginBottom: 24 }}>
        <button onClick={() => setTab("review")} style={tabBtn(tab === "review")}>藏品审核</button>
        <button onClick={() => setTab("dashboard")} style={tabBtn(tab === "dashboard")}>数据看板</button>
      </div>

      {reviewMsg && <div style={{ padding: "10px 16px", background: "#e8f5e9", borderRadius: 8, marginBottom: 16, color: "#2e7d32" }}>{reviewMsg}</div>}

      {tab === "review" && (
        <div>
          {pending.length === 0 ? (
            <p style={{ color: "#999", textAlign: "center", padding: 40 }}>暂无待审核藏品</p>
          ) : (
            <div style={{ display: "grid", gap: 16 }}>
              {pending.map((item: any) => (
                <div key={item.id} style={reviewCard}>
                  <img src={item.image_url} alt={item.name} style={{ width: 80, height: 80, borderRadius: 8, objectFit: "cover" }}
                    onError={(e) => { (e.target as HTMLImageElement).src = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><rect fill='%23ddd' width='80' height='80'/></svg>"; }}
                  />
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 600 }}>{item.name}</h3>
                    <p style={{ fontSize: 13, color: "#888" }}>创作者: {item.creator_address?.slice(0, 10)}...</p>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => handleReview(item.id, "approve")} style={approveBtn}>通过</button>
                    <button onClick={() => handleReview(item.id, "reject")} style={rejectBtn}>拒绝</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "dashboard" && stats && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
            <div style={statCard}>
              <div style={statNumber}>{stats.total_users}</div>
              <div style={statLabel}>总用户数</div>
            </div>
            <div style={statCard}>
              <div style={statNumber}>{stats.total_nfts}</div>
              <div style={statLabel}>总藏品数</div>
            </div>
            <div style={statCard}>
              <div style={statNumber}>{stats.total_volume}</div>
              <div style={statLabel}>总交易额 (ETH)</div>
            </div>
          </div>

          <div style={{ marginTop: 24 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>近7天趋势</h3>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 150, background: "#fff", borderRadius: 12, padding: 20 }}>
              {stats.weekly_volumes?.map((v: number, i: number) => {
                const max = Math.max(...stats.weekly_volumes, 1);
                const h = (v / max) * 100;
                return (
                  <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                    <span style={{ fontSize: 11, color: "#888" }}>{v}</span>
                    <div style={{ width: "100%", height: h, background: "#1a73e8", borderRadius: "4px 4px 0 0", minHeight: 2 }} />
                    <span style={{ fontSize: 10, color: "#aaa" }}>D-{6 - i}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const tabBtn = (active: boolean): React.CSSProperties => ({
  padding: "8px 20px",
  borderRadius: 8,
  border: "none",
  background: active ? "#1a73e8" : "#eee",
  color: active ? "#fff" : "#555",
  fontSize: 14,
  fontWeight: 500,
});

const reviewCard: React.CSSProperties = {
  background: "#fff", borderRadius: 12, padding: 16, display: "flex", gap: 16, alignItems: "center", boxShadow: "0 1px 4px rgba(0,0,0,0.06)"
};

const approveBtn: React.CSSProperties = { padding: "8px 16px", background: "#27ae60", color: "#fff", border: "none", borderRadius: 6, fontSize: 13 };
const rejectBtn: React.CSSProperties = { padding: "8px 16px", background: "#e74c3c", color: "#fff", border: "none", borderRadius: 6, fontSize: 13 };

const statCard: React.CSSProperties = { background: "#fff", borderRadius: 12, padding: 24, textAlign: "center", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" };
const statNumber: React.CSSProperties = { fontSize: 32, fontWeight: 700, color: "#1a73e8" };
const statLabel: React.CSSProperties = { fontSize: 14, color: "#888", marginTop: 4 };
