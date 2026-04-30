import { createContext, useState, useCallback, useEffect, ReactNode } from "react";
import { BrowserProvider } from "ethers";
import { api } from "../services/api";

interface WalletState {
  address: string | null;
  provider: BrowserProvider | null;
  chainId: number | null;
  role: string;
  isConnecting: boolean;
  initializing: boolean;
}

interface WalletContextType extends WalletState {
  connect: () => Promise<void>;
  disconnect: () => void;
}

export const WalletContext = createContext<WalletContextType>({
  address: null,
  provider: null,
  chainId: null,
  role: "collector",
  isConnecting: false,
  initializing: true,
  connect: async () => {},
  disconnect: () => {},
});

declare global {
  interface Window {
    ethereum?: any;
  }
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WalletState>({
    address: null,
    provider: null,
    chainId: null,
    role: "collector",
    isConnecting: false,
    initializing: true,
  });

  const handleAccountsChanged = useCallback((accounts: string[]) => {
    if (accounts.length === 0) {
      setState((s) => ({ ...s, address: null, provider: null, role: "collector" }));
      localStorage.removeItem("token");
    } else {
      const addr = accounts[0];
      const provider = new BrowserProvider(window.ethereum);
      // Re-login to refresh role when account changes
      api.login(addr).then(({ token, user }) => {
        localStorage.setItem("token", token);
        setState((s) => ({ ...s, address: addr, provider, role: user.role }));
      }).catch(() => {
        setState((s) => ({ ...s, address: addr, provider, role: "collector" }));
        localStorage.removeItem("token");
      });
    }
  }, []);

  const handleChainChanged = useCallback(() => {
    window.location.reload();
  }, []);

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on("accountsChanged", handleAccountsChanged);
      window.ethereum.on("chainChanged", handleChainChanged);
      window.ethereum.request({ method: "eth_accounts" }).then((accounts: string[]) => {
        if (accounts.length > 0) {
          const addr = accounts[0];
          const provider = new BrowserProvider(window.ethereum);
          api.login(addr).then(({ token, user }) => {
            localStorage.setItem("token", token);
            setState((s) => ({ ...s, address: addr, provider, role: user.role, initializing: false }));
          }).catch(() => {
            setState((s) => ({ ...s, address: addr, provider, initializing: false }));
          });
        } else {
          setState((s) => ({ ...s, initializing: false }));
        }
      }).catch(() => {
        setState((s) => ({ ...s, initializing: false }));
      });
    } else {
      setState((s) => ({ ...s, initializing: false }));
    }
    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
        window.ethereum.removeListener("chainChanged", handleChainChanged);
      }
    };
  }, [handleAccountsChanged, handleChainChanged]);

  const connect = async () => {
    if (!window.ethereum) {
      alert("Please install MetaMask!");
      return;
    }
    setState((s) => ({ ...s, isConnecting: true }));
    try {
      const provider = new BrowserProvider(window.ethereum);
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      const network = await provider.getNetwork();
      const { token, user } = await api.login(accounts[0]);
      localStorage.setItem("token", token);
      setState((s) => ({
        ...s,
        address: accounts[0],
        provider,
        chainId: Number(network.chainId),
        role: user.role,
        isConnecting: false,
      }));
    } catch (err) {
      console.error("Failed to connect wallet:", err);
      setState((s) => ({ ...s, isConnecting: false }));
    }
  };

  const disconnect = () => {
    localStorage.removeItem("token");
    setState((s) => ({
      ...s,
      address: null,
      provider: null,
      chainId: null,
      role: "collector",
    }));
  };

  if (state.initializing) {
    return <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", color: "#999", fontSize: 16 }}>加载中...</div>;
  }

  return (
    <WalletContext.Provider value={{ ...state, connect, disconnect }}>
      {children}
    </WalletContext.Provider>
  );
}
