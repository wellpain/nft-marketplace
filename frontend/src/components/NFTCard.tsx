import { Link } from "react-router-dom";

interface NFTCardProps {
  id: number;
  name: string;
  image_url: string;
  owner_address: string;
  token_id?: number;
  status?: string;
}

export default function NFTCard({ id, name, image_url, owner_address, token_id, status }: NFTCardProps) {
  const shortAddr = owner_address ? owner_address.slice(0, 6) + "..." + owner_address.slice(-4) : "";

  return (
    <Link to={`/nft/${id}`} style={cardStyle}>
      <div style={imgWrap}>
        <img
          src={image_url}
          alt={name}
          style={imgStyle}
          onError={(e) => { (e.target as HTMLImageElement).src = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><rect fill='%23ddd' width='200' height='200'/><text x='100' y='100' text-anchor='middle' dy='.3em' fill='%23999' font-size='14'>暂无图片</text></svg>"; }}
        />
      </div>
      <div style={infoStyle}>
        <h3 style={nameStyle}>{name}</h3>
        {token_id !== undefined && <span style={tokenStyle}>Token #{token_id}</span>}
        <p style={addrStyle}>持有者: {shortAddr}</p>
        {status && <span style={badgeStyle}>{status}</span>}
      </div>
    </Link>
  );
}

const cardStyle: React.CSSProperties = {
  background: "#fff",
  borderRadius: 12,
  overflow: "hidden",
  boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
  transition: "transform 0.2s, box-shadow 0.2s",
  cursor: "pointer",
};

const imgWrap: React.CSSProperties = {
  width: "100%",
  aspectRatio: "1",
  overflow: "hidden",
  background: "#f0f0f0",
};

const imgStyle: React.CSSProperties = {
  width: "100%",
  height: "100%",
  objectFit: "cover",
};

const infoStyle: React.CSSProperties = { padding: 16 };
const nameStyle: React.CSSProperties = { fontSize: 16, fontWeight: 600, marginBottom: 4 };
const tokenStyle: React.CSSProperties = { fontSize: 12, color: "#1a73e8" };
const addrStyle: React.CSSProperties = { fontSize: 12, color: "#999", marginTop: 4 };
const badgeStyle: React.CSSProperties = {
  display: "inline-block",
  padding: "2px 8px",
  borderRadius: 4,
  fontSize: 11,
  background: "#fff3e0",
  color: "#e67e22",
  marginTop: 6,
};
