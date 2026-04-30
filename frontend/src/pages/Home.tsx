import { useState, useEffect } from "react";
import NFTGrid from "../components/NFTGrid";
import { api } from "../services/api";

export default function Home() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getCollections().then((data) => {
      setItems(data.items || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>数字藏品市场</h1>
      <p style={{ color: "#888" }}>探索和收藏独一无二的数字藏品</p>
      <NFTGrid items={items} loading={loading} />
    </div>
  );
}
