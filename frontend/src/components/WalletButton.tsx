import { useWallet } from "../hooks/useWallet";

export default function WalletButton() {
  const { address, isConnecting, connect, disconnect } = useWallet();

  if (isConnecting) {
    return <button style={btnStyle}>连接中...</button>;
  }

  if (address) {
    const short = address.slice(0, 6) + "..." + address.slice(-4);
    return (
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <span style={{ fontSize: 13, color: "#666" }}>{short}</span>
        <button onClick={disconnect} style={{ ...btnStyle, background: "#eee", color: "#333" }}>
          断开
        </button>
      </div>
    );
  }

  return (
    <button onClick={connect} style={btnStyle}>
      连接钱包
    </button>
  );
}

const btnStyle: React.CSSProperties = {
  padding: "8px 16px",
  borderRadius: 8,
  border: "none",
  background: "#1a73e8",
  color: "#fff",
  fontSize: 14,
  fontWeight: 500,
};
