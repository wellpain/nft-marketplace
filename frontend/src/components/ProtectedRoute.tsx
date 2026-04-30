import { Navigate } from "react-router-dom";
import { useWallet } from "../hooks/useWallet";

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { address } = useWallet();
  if (!address) return <Navigate to="/" replace />;
  return <>{children}</>;
}
