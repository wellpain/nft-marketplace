import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Create from "./pages/Create";
import MyNFTs from "./pages/MyNFTs";
import NFTDetail from "./pages/NFTDetail";
import History from "./pages/History";
import Admin from "./pages/Admin";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="nft/:id" element={<NFTDetail />} />
        <Route path="create" element={<ProtectedRoute><Create /></ProtectedRoute>} />
        <Route path="my-nfts" element={<ProtectedRoute><MyNFTs /></ProtectedRoute>} />
        <Route path="history" element={<ProtectedRoute><History /></ProtectedRoute>} />
        <Route path="admin" element={<ProtectedRoute><Admin /></ProtectedRoute>} />
      </Route>
    </Routes>
  );
}
