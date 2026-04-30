import NFTCard from "./NFTCard";

interface Collection {
  id: number;
  name: string;
  image_url: string;
  owner_address: string;
  token_id?: number;
  status?: string;
}

interface NFTGridProps {
  items: Collection[];
  loading?: boolean;
}

export default function NFTGrid({ items, loading }: NFTGridProps) {
  if (loading) return <p style={{ textAlign: "center", padding: 40, color: "#999" }}>加载中...</p>;
  if (items.length === 0) return <p style={{ textAlign: "center", padding: 40, color: "#999" }}>暂无数据</p>;

  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
      gap: 24,
      marginTop: 24,
    }}>
      {items.map((item) => (
        <NFTCard key={item.id} {...item} />
      ))}
    </div>
  );
}
