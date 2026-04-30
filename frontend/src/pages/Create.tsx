import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";

export default function Create() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 50 * 1024 * 1024) { alert("文件不超过50MB"); return; }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleSubmit = async () => {
    if (!name.trim()) { alert("请输入名称"); return; }
    if (!file) { alert("请选择图片"); return; }
    setSubmitting(true);

    const fd = new FormData();
    fd.append("name", name);
    fd.append("description", description);
    fd.append("image", file);

    try {
      await api.createCollection(fd);
      alert("提交成功，等待审核");
      navigate("/my-nfts");
    } catch (err: any) {
      alert("提交失败: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: 600, margin: "0 auto" }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 24 }}>铸造数字藏品</h1>
      <div style={formStyle}>
        <label style={labelStyle}>名称 *</label>
        <input style={inputStyle} value={name} onChange={(e) => setName(e.target.value)} placeholder="藏品名称" />

        <label style={labelStyle}>简介</label>
        <textarea style={{ ...inputStyle, height: 80 }} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="描述你的藏品..." />

        <label style={labelStyle}>图片 (≤50MB)</label>
        <input type="file" ref={fileRef} onChange={handleFile} accept="image/*" style={{ marginBottom: 12 }} />
        {preview && <img src={preview} alt="preview" style={{ width: 200, borderRadius: 8, marginBottom: 16 }} />}

        <button onClick={handleSubmit} disabled={submitting} style={submitBtn}>
          {submitting ? "提交中..." : "提交铸造申请"}
        </button>
      </div>
    </div>
  );
}

const formStyle: React.CSSProperties = { display: "flex", flexDirection: "column", gap: 8 };
const labelStyle: React.CSSProperties = { fontWeight: 600, fontSize: 14, marginTop: 8 };
const inputStyle: React.CSSProperties = {
  padding: "10px 12px",
  border: "1px solid #ddd",
  borderRadius: 8,
  fontSize: 14,
  outline: "none",
};
const submitBtn: React.CSSProperties = {
  marginTop: 24,
  padding: "12px 24px",
  background: "#1a73e8",
  color: "#fff",
  border: "none",
  borderRadius: 8,
  fontSize: 16,
  fontWeight: 600,
};
