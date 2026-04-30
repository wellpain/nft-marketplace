import { Link, Outlet } from "react-router-dom";
import WalletButton from "./WalletButton";
import { useWallet } from "../hooks/useWallet";

const styles: Record<string, React.CSSProperties> = {
  header: {
    background: "#fff",
    borderBottom: "1px solid #e0e0e0",
    padding: "0 24px",
    height: 64,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    position: "sticky",
    top: 0,
    zIndex: 100,
  },
  logo: { fontSize: 20, fontWeight: 700, color: "#1a73e8" },
  nav: { display: "flex", gap: 24, alignItems: "center" },
  navLink: { fontSize: 14, color: "#555", padding: "8px 0" },
  main: { minHeight: "calc(100vh - 64px)", padding: "24px" },
};

export default function Layout() {
  const { address, role } = useWallet();

  return (
    <div>
      <header style={styles.header}>
        <Link to="/" style={styles.logo}>数字藏品平台</Link>
        <nav style={styles.nav}>
          <Link to="/" style={styles.navLink}>市场</Link>
          {address && (
            <>
              <Link to="/create" style={styles.navLink}>铸造</Link>
              <Link to="/my-nfts" style={styles.navLink}>我的藏品</Link>
              <Link to="/history" style={styles.navLink}>交易记录</Link>
              {role === "admin" && (
                <Link to="/admin" style={{ ...styles.navLink, color: "#e67e22" }}>
                  管理后台
                </Link>
              )}
            </>
          )}
          <WalletButton />
        </nav>
      </header>
      <main style={styles.main}>
        <div className="container">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
