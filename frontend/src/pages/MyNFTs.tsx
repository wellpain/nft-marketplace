import { useState, useEffect } from "react";
import NFTGrid from "../components/NFTGrid";
import { api } from "../services/api";

export default function MyNFTs() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getMyCollections().then((data) => {
      setItems(Array.isArray(data) ? data : []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>我的藏品</h1>
      <p style={{ color: "#888" }}>你铸造和购买的藏品</p>
      <NFTGrid items={items} loading={loading} />
    </div>
  );
}
